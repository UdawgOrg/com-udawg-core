/** ==============================================================
 * 🚚 Load and verify
 * ---------------------------------------------------------------
 * Writes the sanitized legacy data into `com-udawg-legacy-bot-db` plus `com-udawg-auth-db.users`
 * and `com-udawg-auth-db.identityLinks`, all or nothing, and counts it back.
 * It refuses to load over existing data and writes no activities,
 * entries, or point-ledger rows.
 *
 * HOW TO RUN:
 *   await executeLoad(target, sanitized, new Date());
 *   const rows = await verifyLoad(target, sanitized);
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { DATABASES } from "../db/databases.js";
import type { LoadTarget } from "./load-target.js";
import type { SanitizedLegacy } from "./sanitized-legacy.js";

/** The one write of a collection the load makes. */
interface Write {
  readonly db: string;
  readonly collection: string;
  readonly docs: readonly Record<string, unknown>[];
}

/**
 * Builds the auth user and its `tron` and `telegram` identity links for each linked wallet.
 *
 * @param sanitized - The dry-run result.
 * @param now - The load time, for `createdAt`, `updatedAt` and `linkedAt`.
 * @param newId - Creates the auth user id.
 * @returns The `com-udawg-auth-db.users` and `com-udawg-auth-db.identityLinks` documents.
 */
export function buildAuthRows(
  sanitized: SanitizedLegacy,
  now: Date,
  newId: () => unknown,
): { users: Record<string, unknown>[]; identityLinks: Record<string, unknown>[] } {
  const users: Record<string, unknown>[] = [];
  const identityLinks: Record<string, unknown>[] = [];
  for (const link of sanitized.authLinks) {
    const userId = newId();
    users.push({
      _id: userId,
      primaryAddress: link.tronAddress,
      telegramUserId: link.telegramUserId,
      name: link.name,
      role: "user",
      status: "active",
      joinedAt: link.joinedAt ?? now,
      createdAt: now,
      updatedAt: now,
    });
    identityLinks.push(
      { _id: newId(), userId, provider: "tron", providerId: link.tronAddress, linkedAt: now },
      {
        _id: newId(),
        userId,
        provider: "telegram",
        providerId: link.telegramUserId,
        linkedAt: now,
      },
    );
  }
  return { users, identityLinks };
}

/**
 * Throws when any target collection already holds data this load would write.
 *
 * @param target - The database.
 * @param sanitized - The dry-run result.
 */
async function assertEmpty(target: LoadTarget, sanitized: SanitizedLegacy): Promise<void> {
  const problems: string[] = [];
  for (const name of Object.keys(sanitized.collections)) {
    const existing = await target.count(DATABASES.legacyBot, name);
    if (existing > 0) {
      problems.push(`${DATABASES.legacyBot}.${name} already has ${String(existing)} documents`);
    }
  }
  const telegramIds = sanitized.authLinks.map((link) => link.telegramUserId);
  const addresses = sanitized.authLinks.map((link) => link.tronAddress);
  const users = await target.count(DATABASES.auth, "users", {
    telegramUserId: { $in: telegramIds },
  });
  const tron = await target.count(DATABASES.auth, "identityLinks", {
    provider: "tron",
    providerId: { $in: addresses },
  });
  const telegram = await target.count(DATABASES.auth, "identityLinks", {
    provider: "telegram",
    providerId: { $in: telegramIds },
  });
  if (users + tron + telegram > 0) {
    problems.push(
      `auth already holds ${String(users)} users, ${String(tron)} tron links and ${String(telegram)} telegram links from this snapshot`,
    );
  }
  if (problems.length > 0) {
    throw new Error(`refusing to load: ${problems.join("; ")}`);
  }
}

/**
 * Loads the sanitized data. With a replica set it is one transaction. On a standalone server it
 * deletes every document it wrote when a write fails, so a failed run leaves nothing behind.
 *
 * @param target - The database, logged in as `com-udawg-migrate`.
 * @param sanitized - The dry-run result.
 * @param now - The load time.
 * @returns How the writes were made atomic, and the documents written per collection.
 * @throws When the target is not empty, or when a write fails (after the rollback).
 */
export async function executeLoad(
  target: LoadTarget,
  sanitized: SanitizedLegacy,
  now: Date,
): Promise<{ mode: "transaction" | "compensating"; written: Record<string, number> }> {
  await assertEmpty(target, sanitized);
  const auth = buildAuthRows(sanitized, now, () => target.newId());
  const writes: Write[] = [
    ...Object.entries(sanitized.collections).map(([collection, docs]) => ({
      db: DATABASES.legacyBot,
      collection,
      docs,
    })),
    { db: DATABASES.auth, collection: "users", docs: auth.users },
    { db: DATABASES.auth, collection: "identityLinks", docs: auth.identityLinks },
  ].filter((write) => write.docs.length > 0);
  const written = Object.fromEntries(
    writes.map((write) => [`${write.db}.${write.collection}`, write.docs.length]),
  );

  if (await target.supportsTransactions()) {
    await target.inTransaction(async (session) => {
      for (const write of writes) {
        await session.insert(write.db, write.collection, write.docs);
      }
    });
    return { mode: "transaction", written };
  }

  const attempted: Write[] = [];
  try {
    for (const write of writes) {
      attempted.push(write);
      await target.insert(write.db, write.collection, write.docs);
    }
  } catch (error) {
    const failed = attempted.at(-1);
    for (const write of [...attempted].reverse()) {
      await target.remove(
        write.db,
        write.collection,
        write.docs.map((doc) => doc._id),
      );
    }
    throw new Error(
      `load failed at ${failed ? `${failed.db}.${failed.collection}` : "the first write"} and was rolled back: ${
        error instanceof Error ? error.message : String(error)
      }`,
      { cause: error },
    );
  }
  return { mode: "compensating", written };
}

/**
 * Counts the loaded documents against the dry-run result.
 *
 * @param target - The database.
 * @param sanitized - The dry-run result of the same source.
 * @returns One row per collection with the expected and actual counts.
 */
export async function verifyLoad(
  target: LoadTarget,
  sanitized: SanitizedLegacy,
): Promise<{ collection: string; expected: number; actual: number }[]> {
  const rows: { collection: string; expected: number; actual: number }[] = [];
  for (const [name, docs] of Object.entries(sanitized.collections)) {
    rows.push({
      collection: `${DATABASES.legacyBot}.${name}`,
      expected: docs.length,
      actual: await target.count(DATABASES.legacyBot, name),
    });
  }
  const telegramIds = sanitized.authLinks.map((link) => link.telegramUserId);
  const addresses = sanitized.authLinks.map((link) => link.tronAddress);
  rows.push(
    {
      collection: "com-udawg-auth-db.users",
      expected: sanitized.authLinks.length,
      actual: await target.count(DATABASES.auth, "users", { telegramUserId: { $in: telegramIds } }),
    },
    {
      collection: "com-udawg-auth-db.identityLinks (tron)",
      expected: sanitized.authLinks.length,
      actual: await target.count(DATABASES.auth, "identityLinks", {
        provider: "tron",
        providerId: { $in: addresses },
      }),
    },
    {
      collection: "com-udawg-auth-db.identityLinks (telegram)",
      expected: sanitized.authLinks.length,
      actual: await target.count(DATABASES.auth, "identityLinks", {
        provider: "telegram",
        providerId: { $in: telegramIds },
      }),
    },
  );
  return rows;
}
