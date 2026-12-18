/** ==============================================================
 * 🧪 Legacy migration: load and verify
 * ---------------------------------------------------------------
 * Runs the load against an in-memory target: it writes every
 * collection plus the auth rows, refuses to load over existing
 * data, rolls back on a failed write, and verify counts it all.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it } from "vitest";
import { executeLoad, verifyLoad } from "../../src/migrate/load.js";
import type { LoadTarget } from "../../src/migrate/load-target.js";
import type { SanitizedLegacy } from "../../src/migrate/sanitized-legacy.js";

const NOW = new Date("2026-12-09T00:00:00.000Z");

/**
 * Tells whether a document matches an equality or `$in` filter.
 *
 * @param doc - The document.
 * @param filter - Field to value, or to `{ $in: [...] }`.
 * @returns `true` when every field matches.
 */
function matches(doc: Record<string, unknown>, filter: Record<string, unknown>): boolean {
  return Object.entries(filter).every(([field, want]) => {
    const have = doc[field];
    if (typeof want === "object" && want !== null && "$in" in want) {
      return (want.$in as unknown[]).includes(have);
    }
    return have === want;
  });
}

/**
 * An in-memory LoadTarget. `failOn` makes one collection's insert fail.
 */
class MemoryTarget implements LoadTarget {
  public readonly data = new Map<string, Record<string, unknown>[]>();
  private nextId = 0;

  public constructor(
    private readonly transactions: boolean,
    private readonly failOn?: string,
  ) {}

  public rows(db: string, collection: string): Record<string, unknown>[] {
    return this.data.get(`${db}.${collection}`) ?? [];
  }

  public supportsTransactions(): Promise<boolean> {
    return Promise.resolve(this.transactions);
  }

  public count(db: string, collection: string, filter: Record<string, unknown> = {}) {
    return Promise.resolve(this.rows(db, collection).filter((doc) => matches(doc, filter)).length);
  }

  public insert(db: string, collection: string, docs: readonly Record<string, unknown>[]) {
    const key = `${db}.${collection}`;
    const rows = this.rows(db, collection);
    // Like an ordered insertMany, the first document lands before the failure.
    if (this.failOn === key) {
      this.data.set(key, [...rows, ...docs.slice(0, 1)]);
      return Promise.reject(new Error("E11000 duplicate key"));
    }
    this.data.set(key, [...rows, ...docs]);
    return Promise.resolve();
  }

  public remove(db: string, collection: string, ids: readonly unknown[]) {
    const key = `${db}.${collection}`;
    this.data.set(
      key,
      this.rows(db, collection).filter((doc) => !ids.includes(doc._id)),
    );
    return Promise.resolve();
  }

  public async inTransaction(work: (target: LoadTarget) => Promise<void>) {
    const snapshot = new Map(this.data);
    try {
      await work(this);
    } catch (error) {
      this.data.clear();
      snapshot.forEach((value, key) => this.data.set(key, value));
      throw error;
    }
  }

  public newId(): unknown {
    this.nextId += 1;
    return `id${String(this.nextId)}`;
  }
}

const SANITIZED: SanitizedLegacy = {
  collections: {
    users: [
      { _id: "101", name: "Ann" },
      { _id: "102", name: "Bob" },
    ],
    statement: [{ _id: "t1" }],
    boosterRecords: [],
    lotteries: [{ _id: "L1" }],
    tweets: [],
    groups: [],
    settings: [],
  },
  authLinks: [
    {
      telegramUserId: "101",
      tronAddress: "TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3k",
      name: "Ann",
      joinedAt: null,
    },
  ],
  issues: [],
};

describe("executeLoad", () => {
  it("writes legacy collections and auth rows without transactions", async () => {
    const target = new MemoryTarget(false);
    const result = await executeLoad(target, SANITIZED, NOW);

    expect(result).toEqual({
      mode: "compensating",
      written: {
        "com-udawg-legacy-bot-db.users": 2,
        "com-udawg-legacy-bot-db.statement": 1,
        "com-udawg-legacy-bot-db.lotteries": 1,
        "com-udawg-auth-db.users": 1,
        "com-udawg-auth-db.identityLinks": 2,
      },
    });
    expect(target.rows("com-udawg-auth-db", "users")[0]).toMatchObject({
      primaryAddress: "TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3k",
      telegramUserId: "101",
      role: "user",
      status: "active",
      joinedAt: NOW,
    });
    expect(target.rows("com-udawg-auth-db", "identityLinks").map((link) => link.provider)).toEqual([
      "tron",
      "telegram",
    ]);
    const report = await verifyLoad(target, SANITIZED);
    expect(report.every((row) => row.expected === row.actual)).toBe(true);
  });

  it("uses a transaction when the server supports one", async () => {
    const target = new MemoryTarget(true);
    const result = await executeLoad(target, SANITIZED, NOW);
    expect(result.mode).toBe("transaction");
  });

  it("rolls every write back when one fails", async () => {
    const target = new MemoryTarget(false, "com-udawg-auth-db.users");
    await expect(executeLoad(target, SANITIZED, NOW)).rejects.toThrow(
      "load failed at com-udawg-auth-db.users and was rolled back: E11000 duplicate key",
    );
    for (const rows of target.data.values()) {
      expect(rows).toEqual([]);
    }
  });

  it("refuses to load over existing legacy data", async () => {
    const target = new MemoryTarget(false);
    await target.insert("com-udawg-legacy-bot-db", "users", [{ _id: "999" }]);
    await expect(executeLoad(target, SANITIZED, NOW)).rejects.toThrow(
      "refusing to load: com-udawg-legacy-bot-db.users already has 1 documents",
    );
    expect(target.rows("com-udawg-legacy-bot-db", "users")).toEqual([{ _id: "999" }]);
  });

  it("refuses to load when auth already holds a linked user", async () => {
    const target = new MemoryTarget(false);
    await target.insert("com-udawg-auth-db", "users", [{ _id: "x", telegramUserId: "101" }]);
    await expect(executeLoad(target, SANITIZED, NOW)).rejects.toThrow(/auth already holds 1 users/);
  });

  it("reports a count gap in verify", async () => {
    const target = new MemoryTarget(false);
    await executeLoad(target, SANITIZED, NOW);
    await target.remove("com-udawg-legacy-bot-db", "statement", ["t1"]);
    const report = await verifyLoad(target, SANITIZED);
    expect(report.find((row) => row.collection === "com-udawg-legacy-bot-db.statement")).toEqual({
      collection: "com-udawg-legacy-bot-db.statement",
      expected: 1,
      actual: 0,
    });
  });
});
