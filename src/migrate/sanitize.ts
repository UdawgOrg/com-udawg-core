/** ==============================================================
 * 🧹 Sanitize the legacy bot JSON
 * ---------------------------------------------------------------
 * Turns the seven bot files into the `com-udawg-legacy-bot-db` collections and the
 * auth wallet links, with a report of what was skipped or flagged.
 * Pure: it reads strings and opens nothing, so the dry-run never
 * touches MongoDB (ARCHITECTURE.md §4.1).
 *
 * HOW TO RUN:
 *   const result = sanitizeLegacy(await readLegacyFiles(dir), 0);
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { isTronAddress, normalizeTronAddress } from "../address/tron-address.js";
import { LegacyNumber } from "./legacy-number.js";
import {
  isRecord,
  legacyDate,
  legacyDecimal,
  legacyInt,
  legacyString,
  parseLegacyJson,
  toPlain,
} from "./legacy-value.js";
import type { MigrationIssue } from "./migration-issue.js";
import type { SanitizedLegacy } from "./sanitized-legacy.js";

/** The seven files the bot keeps under `data/udawg-game-bot/`. */
export const LEGACY_FILES = [
  "users.json",
  "statement.json",
  "boosterRecords.json",
  "lotteries.json",
  "tweets.json",
  "groups.json",
  "settings.json",
] as const;

/** Keys in `users.json` that hold bot configuration, not a user. */
export const NON_USER_KEYS = ["limits", "prizepool"] as const;

/** The statement types the bot writes (ARCHITECTURE.md §3.4). */
export const STATEMENT_TYPES = [
  "DEPOSIT",
  "WITHDRAWAL",
  "TRANSFER",
  "LOTTERY_ENTRY",
  "LOTTERY_WINNING",
  "CREATOR_LOTTERY_REWARD",
  "BOOST_PURCHASE",
  "SPONSOR_LOTTERY",
  "SPONSOR_LEADERBOARD",
] as const;

const USER_FIELDS = new Set([
  "name",
  "rp",
  "xp",
  "level",
  "twitter",
  "tronWallet",
  "tronForum",
  "referredBy",
  "botWalletBalanceTRX",
  "deposits",
  "withdraw",
  "joinedAt",
  "lastModifiedAt",
]);

const LOTTERY_FIELDS = new Set([
  "id",
  "name",
  "status",
  "entryFee",
  "entryFeeToken",
  "prizeSharePercent",
  "botSharePercent",
  "participants",
  "sponsors",
  "winner",
  "winners",
  "drawDateTime",
]);

/**
 * Collects the fields a mapping did not name, so nothing in the archive is lost.
 *
 * @param record - The legacy record.
 * @param known - Fields already mapped.
 * @returns The rest, with numbers as their source strings.
 */
function extraFields(record: Record<string, unknown>, known: Set<string>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(record)
      .filter(([key]) => !known.has(key))
      .map(([key, value]) => [key, toPlain(value)]),
  );
}

/**
 * Reads one file into its entries: an object's `[key, value]` pairs, or an array's `[index, value]`.
 *
 * @param raw - File contents keyed by file name.
 * @param file - The file to read.
 * @param listKey - For `statement.json`, the array inside the wrapper object.
 * @returns The entries.
 */
function entries(
  raw: Readonly<Record<string, string>>,
  file: string,
  listKey?: string,
): [string, unknown][] {
  const text = raw[file];
  if (text === undefined) {
    throw new Error(`missing legacy file: ${file}`);
  }
  let parsed = parseLegacyJson(text);
  if (listKey !== undefined && isRecord(parsed)) {
    parsed = parsed[listKey];
  }
  if (Array.isArray(parsed)) {
    return parsed.map((value, index) => [String(index), value]);
  }
  if (isRecord(parsed)) {
    return Object.entries(parsed);
  }
  throw new Error(`${file} is neither an object nor an array`);
}

/**
 * Sanitizes the seven legacy files.
 *
 * @param raw - File contents keyed by file name, as read from the bot's data folder.
 * @param offsetMinutes - The bot host's UTC offset, for the two zone-less date formats.
 * @returns The collections, the auth links, and the report.
 */
export function sanitizeLegacy(
  raw: Readonly<Record<string, string>>,
  offsetMinutes: number,
): SanitizedLegacy {
  const issues: MigrationIssue[] = [];
  const issue = (
    file: string,
    key: string,
    level: MigrationIssue["level"],
    reason: string,
    detail: string,
  ): void => {
    issues.push({ file, key, level, reason, detail });
  };
  const date = (value: unknown): Date | null => legacyDate(value, offsetMinutes);

  // 👤 users.json: an object keyed by Telegram id, plus two configuration keys.
  const users: Record<string, unknown>[] = [];
  const wallets = new Map<string, string[]>();
  const names = new Map<string, { name: string | null; joinedAt: Date | null }>();
  for (const [key, value] of entries(raw, "users.json")) {
    if ((NON_USER_KEYS as readonly string[]).includes(key) || !/^\d+$/.test(key)) {
      issue(
        "users.json",
        key,
        "reject",
        "not-a-user",
        `"${key}" is bot configuration, kept only in the backup.`,
      );
      continue;
    }
    if (!isRecord(value)) {
      issue("users.json", key, "reject", "malformed", "The user entry is not an object.");
      continue;
    }
    const rawWallet = legacyString(value.tronWallet);
    let tronWallet: string | null = null;
    if (rawWallet !== null && isTronAddress(rawWallet)) {
      tronWallet = normalizeTronAddress(rawWallet);
      wallets.set(tronWallet, [...(wallets.get(tronWallet) ?? []), key]);
    } else if (rawWallet !== null) {
      issue(
        "users.json",
        key,
        "reject",
        "invalid-tron-wallet",
        `tronWallet "${rawWallet}" is not a TRON address: archived, no auth link.`,
      );
    }
    const name = legacyString(value.name);
    if (name === null) {
      issue("users.json", key, "warning", "missing-name", "The user has no name.");
    }
    const joinedAt = date(value.joinedAt);
    if (joinedAt === null) {
      issue(
        "users.json",
        key,
        "warning",
        "missing-joined-at",
        "joinedAt is missing or unreadable.",
      );
    }
    names.set(key, { name, joinedAt });
    const deposits = isRecord(value.deposits) ? value.deposits : {};
    const withdraw = isRecord(value.withdraw) ? value.withdraw : {};
    users.push({
      _id: key,
      telegramUserId: key,
      name,
      rp: legacyDecimal(value.rp),
      xp: legacyDecimal(value.xp),
      level: legacyInt(value.level),
      twitter: legacyString(value.twitter),
      tronWallet,
      tronWalletRaw: tronWallet === null ? rawWallet : null,
      tronForum: legacyString(value.tronForum),
      referredBy: legacyString(value.referredBy),
      botWalletBalanceTRX: legacyDecimal(value.botWalletBalanceTRX),
      depositsTrx: legacyDecimal(deposits.TRX),
      withdrawTrx: legacyDecimal(withdraw.TRX),
      joinedAt,
      updatedAt: date(value.lastModifiedAt),
      extra: extraFields(value, USER_FIELDS),
    });
  }

  // 🔗 Auth links: a wallet that more than one user claims links nobody.
  const authLinks: SanitizedLegacy["authLinks"][number][] = [];
  for (const [tronAddress, holders] of wallets) {
    if (holders.length > 1) {
      for (const key of holders) {
        issue(
          "users.json",
          key,
          "reject",
          "duplicate-tron-wallet",
          `${tronAddress} is claimed by ${String(holders.length)} users: archived, no auth link.`,
        );
      }
      continue;
    }
    const [telegramUserId = ""] = holders;
    const known = names.get(telegramUserId);
    authLinks.push({
      telegramUserId,
      tronAddress,
      name: known?.name ?? null,
      joinedAt: known?.joinedAt ?? null,
    });
  }

  // 🧾 statement.json: { transactions: [...] }.
  const statement: Record<string, unknown>[] = [];
  const txids = new Map<string, string[]>();
  for (const [index, value] of entries(raw, "statement.json", "transactions")) {
    if (!isRecord(value)) {
      issue("statement.json", index, "reject", "malformed", "The statement line is not an object.");
      continue;
    }
    const id = legacyString(value.id) ?? `statement_${index}`;
    const type = legacyString(value.type);
    if (type === null || !(STATEMENT_TYPES as readonly string[]).includes(type)) {
      issue(
        "statement.json",
        id,
        "warning",
        "unknown-type",
        `Statement type ${String(type)} is not a known type.`,
      );
    }
    const txid = legacyString(value.txid);
    if (txid !== null) {
      txids.set(txid, [...(txids.get(txid) ?? []), id]);
    }
    statement.push({
      _id: id,
      telegramUserId: legacyString(value.userId),
      userName: legacyString(value.userName),
      type,
      token: legacyString(value.token),
      amount: legacyDecimal(value.amount),
      fee: legacyDecimal(value.fee),
      txid,
      recipientId: legacyString(value.recipientId),
      recipientName: legacyString(value.recipientName),
      lotteryId: legacyString(value.lotteryId),
      note: legacyString(value.note),
      createdAt: date(value.timestamp),
    });
  }
  for (const [txid, ids] of txids) {
    if (ids.length > 1) {
      for (const id of ids) {
        issue(
          "statement.json",
          id,
          "warning",
          "duplicate-txid",
          `txid ${txid} appears on ${String(ids.length)} lines: archived as is, review for a double credit.`,
        );
      }
    }
  }

  // ⚡ boosterRecords.json: an array with no ids.
  const boosterRecords = entries(raw, "boosterRecords.json").flatMap(([index, value]) => {
    if (!isRecord(value)) {
      issue(
        "boosterRecords.json",
        index,
        "reject",
        "malformed",
        "The booster record is not an object.",
      );
      return [];
    }
    return [
      {
        _id: `booster_${index}`,
        telegramUserId: legacyString(value.userId),
        userName: legacyString(value.userName),
        token: legacyString(value.token),
        amount: legacyDecimal(value.amount),
        expiry: date(value.expiry ?? value.expiryTime),
        purchasedAt: date(value.purchaseTime),
        note: legacyString(value.note),
      },
    ];
  });

  // 🎟️ lotteries.json: keyed by lottery id.
  const lotteries = entries(raw, "lotteries.json").flatMap(([key, value]) => {
    if (!isRecord(value)) {
      issue("lotteries.json", key, "reject", "malformed", "The lottery is not an object.");
      return [];
    }
    const id = legacyString(value.id) ?? key;
    const participants = Array.isArray(value.participants)
      ? value.participants.map(legacyString)
      : [];
    return [
      {
        _id: id,
        name: legacyString(value.name),
        status: legacyString(value.status),
        entryFee: legacyDecimal(value.entryFee),
        entryFeeToken: legacyString(value.entryFeeToken),
        prizeSharePercent: legacyInt(value.prizeSharePercent),
        botSharePercent: legacyInt(value.botSharePercent),
        participants,
        sponsors: Array.isArray(value.sponsors) ? toPlain(value.sponsors) : [],
        winner: legacyString(value.winner),
        winners: Array.isArray(value.winners) ? toPlain(value.winners) : [],
        drawAt: date(value.drawDateTime),
        extra: extraFields(value, LOTTERY_FIELDS),
      },
    ];
  });

  // 🐦 tweets.json: keyed by `<userId>_<epoch ms>`.
  const tweets = entries(raw, "tweets.json").flatMap(([key, value]) => {
    if (!isRecord(value)) {
      issue("tweets.json", key, "reject", "malformed", "The tweet is not an object.");
      return [];
    }
    return [
      {
        _id: legacyString(value.id) ?? key,
        telegramUserId: legacyString(value.userId),
        userName: legacyString(value.userName),
        tweetUrlOrId: legacyString(value.tweetUrlOrId),
        verified: value.verified === true,
        verifications: Array.isArray(value.verifications)
          ? value.verifications.map(legacyString)
          : [],
        submittedAt: date(value.submittedAt),
      },
    ];
  });

  // 👥 groups.json: keyed by chat id.
  const groups = entries(raw, "groups.json").flatMap(([key, value]) => {
    if (!isRecord(value)) {
      issue("groups.json", key, "reject", "malformed", "The group is not an object.");
      return [];
    }
    return [
      {
        _id: legacyString(value.id) ?? key,
        title: legacyString(value.title),
        type: legacyString(value.type),
        username: legacyString(value.username),
        status: legacyString(value.status),
      },
    ];
  });

  // ⚙️ settings.json: one document per key (the snapshot is an empty object).
  const settings = entries(raw, "settings.json").map(([key, value]) => ({
    _id: key,
    value: value instanceof LegacyNumber ? value.source : toPlain(value),
  }));

  return {
    collections: { users, statement, boosterRecords, lotteries, tweets, groups, settings },
    authLinks,
    issues,
  };
}
