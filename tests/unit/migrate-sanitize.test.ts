/** ==============================================================
 * 🧪 Legacy migration: values, sanitizer, balances
 * ---------------------------------------------------------------
 * Legacy numbers keep their source digits, the four bot date
 * formats read as one instant, bad wallets and config keys are
 * rejected with a reason, and the statement replays to balances.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it } from "vitest";
import { findBalanceMismatches, recomputeBalances } from "../../src/migrate/balances.js";
import { LegacyNumber } from "../../src/migrate/legacy-number.js";
import {
  legacyBaseUnits,
  legacyDate,
  legacyDecimal,
  legacyInt,
  legacyString,
  parseLegacyJson,
  parseUtcOffset,
  toPlain,
} from "../../src/migrate/legacy-value.js";
import { sanitizeLegacy } from "../../src/migrate/sanitize.js";

const WALLET_A = "TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3k";
const WALLET_B = "TWKUfeAWJTsXjhoQx4p3spP3ySSsR2oZhd";

/**
 * Builds the seven legacy files, empty unless overridden.
 *
 * @param files - File name to parsed content.
 * @returns File name to JSON text.
 */
function legacyFiles(files: Record<string, unknown>): Record<string, string> {
  const base: Record<string, unknown> = {
    "users.json": {},
    "statement.json": { transactions: [] },
    "boosterRecords.json": [],
    "lotteries.json": {},
    "tweets.json": {},
    "groups.json": {},
    "settings.json": {},
    ...files,
  };
  return Object.fromEntries(
    Object.entries(base).map(([name, value]) => [name, JSON.stringify(value)]),
  );
}

describe("legacy value readers", () => {
  it("keeps every number's source digits", () => {
    const parsed = parseLegacyJson('{"a":7.000000000000001,"b":12345678901234567890}');
    expect(toPlain(parsed)).toEqual({ a: "7.000000000000001", b: "12345678901234567890" });
  });

  it("reads amounts as 6-place decimals, dropping extra digits toward zero", () => {
    expect(legacyDecimal(new LegacyNumber("7.000000000000001"))).toBe("7");
    expect(legacyDecimal(new LegacyNumber("1.9999999"))).toBe("1.999999");
    expect(legacyDecimal(new LegacyNumber("-0.5"))).toBe("-0.5");
    expect(legacyDecimal(new LegacyNumber("1.5e-7"))).toBe("0");
    expect(legacyDecimal(new LegacyNumber("2.5E3"))).toBe("2500");
    expect(legacyDecimal("12.25")).toBe("12.25");
    expect(legacyDecimal(undefined)).toBe("0");
    expect(legacyDecimal("abc", null)).toBeNull();
    expect(legacyBaseUnits(new LegacyNumber("-1.0000019"))).toBe(-1_000_001n);
  });

  it("reads whole numbers and strings strictly", () => {
    expect(legacyInt(new LegacyNumber("12"))).toBe(12);
    expect(legacyInt(new LegacyNumber("1.5"))).toBeNull();
    expect(legacyInt(new LegacyNumber("99999999999999999999"))).toBeNull();
    expect(legacyString(new LegacyNumber("7710123456"))).toBe("7710123456");
    expect(legacyString("  ")).toBeNull();
    expect(legacyString(true)).toBeNull();
  });

  it("reads the four bot date formats", () => {
    const iso = "2025-10-13T14:31:26.000Z";
    expect(legacyDate(new LegacyNumber("1760365886000"), 0)?.toISOString()).toBe(iso);
    expect(legacyDate("1760365886000", 0)?.toISOString()).toBe(iso);
    expect(legacyDate(iso, 0)?.toISOString()).toBe(iso);
    expect(legacyDate("2025/10/13 14:31:26", 0)?.toISOString()).toBe(iso);
    expect(legacyDate("10/13/2025, 2:31:26 PM", 0)?.toISOString()).toBe(iso);
    expect(legacyDate("10/13/2025, 12:05:00 AM", 0)?.toISOString()).toBe(
      "2025-10-13T00:05:00.000Z",
    );
  });

  it("reads zone-less dates in the given offset", () => {
    expect(legacyDate("2025/10/13 20:01:26", 330)?.toISOString()).toBe("2025-10-13T14:31:26.000Z");
    expect(parseUtcOffset("+05:30")).toBe(330);
    expect(parseUtcOffset("-03:00")).toBe(-180);
    expect(() => parseUtcOffset("5")).toThrow(RangeError);
  });

  it("returns null for unreadable dates", () => {
    expect(legacyDate("yesterday", 0)).toBeNull();
    expect(legacyDate(new LegacyNumber("0"), 0)).toBeNull();
    expect(legacyDate(undefined, 0)).toBeNull();
  });
});

describe("sanitizeLegacy", () => {
  it("rejects config keys and bad wallets, and links only unique wallets", () => {
    const result = sanitizeLegacy(
      legacyFiles({
        "users.json": {
          limits: { daily: 5 },
          prizepool: 10,
          "101": { name: "Ann", tronWallet: WALLET_A, botWalletBalanceTRX: 1.5, joinedAt: 1 },
          "102": { name: "Bob", tronWallet: "ContactAdminToSet" },
          "103": { tronWallet: WALLET_B, joinedAt: "2025/10/13 14:31:26" },
          "104": { name: "Cy", tronWallet: WALLET_B, joinedAt: "2025/10/13 14:31:26" },
          "105": { name: "Di", custom: 3 },
        },
      }),
      0,
    );

    expect(result.collections.users.map((user) => user._id)).toEqual([
      "101",
      "102",
      "103",
      "104",
      "105",
    ]);
    expect(result.authLinks).toEqual([
      { telegramUserId: "101", tronAddress: WALLET_A, name: "Ann", joinedAt: new Date(1) },
    ]);
    const reasons = result.issues.map((item) => `${item.key}:${item.reason}`);
    expect(reasons).toEqual(
      expect.arrayContaining([
        "limits:not-a-user",
        "prizepool:not-a-user",
        "102:invalid-tron-wallet",
        "103:duplicate-tron-wallet",
        "104:duplicate-tron-wallet",
        "103:missing-name",
        "105:missing-joined-at",
      ]),
    );

    const bob = result.collections.users.find((user) => user._id === "102");
    expect(bob).toMatchObject({ tronWallet: null, tronWalletRaw: "ContactAdminToSet" });
    const ann = result.collections.users.find((user) => user._id === "101");
    expect(ann).toMatchObject({ botWalletBalanceTRX: "1.5", depositsTrx: "0" });
    const di = result.collections.users.find((user) => user._id === "105");
    expect(di?.extra).toEqual({ custom: "3" });
  });

  it("maps every file and flags duplicate txids and unknown types", () => {
    const result = sanitizeLegacy(
      legacyFiles({
        "statement.json": {
          transactions: [
            { id: "t1", userId: 101, type: "DEPOSIT", token: "TRX", amount: 5, txid: "aa" },
            { id: "t2", userId: 101, type: "DEPOSIT", token: "TRX", amount: 5, txid: "aa" },
            { id: "t3", userId: 101, type: "MYSTERY", token: "TRX", amount: 1 },
          ],
        },
        "boosterRecords.json": [{ userId: 101, amount: 2, purchaseTime: 1 }],
        "lotteries.json": { L1: { id: "L1", participants: [101, 102], extraField: true } },
        "tweets.json": { "101_1": { userId: 101, verified: true } },
        "groups.json": { "-100": { id: -100, title: "Main" } },
        "settings.json": { fee: 3 },
      }),
      0,
    );

    const { statement, boosterRecords, lotteries, tweets, groups, settings } = result.collections;
    expect(statement).toHaveLength(3);
    expect(statement[0]).toMatchObject({ _id: "t1", telegramUserId: "101", amount: "5" });
    expect(boosterRecords[0]).toMatchObject({ _id: "booster_0", amount: "2" });
    expect(lotteries[0]).toMatchObject({
      _id: "L1",
      participants: ["101", "102"],
      extra: { extraField: true },
    });
    expect(tweets[0]).toMatchObject({ _id: "101_1", verified: true });
    expect(groups[0]).toMatchObject({ _id: "-100", title: "Main" });
    expect(settings).toEqual([{ _id: "fee", value: "3" }]);

    const reasons = result.issues.map((item) => `${item.key}:${item.reason}`);
    expect(reasons).toEqual(["t3:unknown-type", "t1:duplicate-txid", "t2:duplicate-txid"]);
  });

  it("fails when a file is missing", () => {
    const files = legacyFiles({});
    delete files["groups.json"];
    expect(() => sanitizeLegacy(files, 0)).toThrow("missing legacy file: groups.json");
  });
});

describe("balances", () => {
  const line = (fields: Record<string, unknown>): Record<string, unknown> => ({
    token: "TRX",
    fee: "0",
    ...fields,
  });

  it("replays credits, debits, withdrawals with fees, and transfers", () => {
    const balances = recomputeBalances([
      line({ telegramUserId: "1", type: "DEPOSIT", amount: "10" }),
      line({ telegramUserId: "1", type: "LOTTERY_ENTRY", amount: "1.5" }),
      line({ telegramUserId: "1", type: "WITHDRAWAL", amount: "2", fee: "0.1" }),
      line({ telegramUserId: "1", type: "TRANSFER", amount: "3", recipientId: "2" }),
      line({ telegramUserId: "2", type: "LOTTERY_WINNING", amount: "0.25" }),
      line({ telegramUserId: "2", type: "DEPOSIT", amount: "99", token: "UDAWG" }),
    ]);
    expect(balances.get("1")).toBe(3_400_000n);
    expect(balances.get("2")).toBe(3_250_000n);
  });

  it("lists users whose stored balance differs, largest gap first", () => {
    const rows = findBalanceMismatches({
      users: [
        { _id: "1", botWalletBalanceTRX: "10" },
        { _id: "2", botWalletBalanceTRX: "1" },
        { _id: "3", botWalletBalanceTRX: "0" },
      ],
      statement: [
        line({ telegramUserId: "1", type: "DEPOSIT", amount: "10" }),
        line({ telegramUserId: "3", type: "DEPOSIT", amount: "5" }),
      ],
      boosterRecords: [],
      lotteries: [],
      tweets: [],
      groups: [],
      settings: [],
    });
    expect(rows).toEqual([
      { telegramUserId: "3", stored: "0", computed: "5", difference: "-5" },
      { telegramUserId: "2", stored: "1", computed: "0", difference: "1" },
    ]);
  });
});
