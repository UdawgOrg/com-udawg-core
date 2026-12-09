/** ==============================================================
 * ⚖️ Legacy bot-wallet balances
 * ---------------------------------------------------------------
 * Replays the statement (deposits, withdrawals, transfers and the
 * lines the bot logged) and lists every user whose stored
 * `botWalletBalanceTRX` differs. The stored value is the live
 * balance and always wins: lottery and weekly tournament rewards
 * move it without a statement line. This only reports.
 *
 * HOW TO RUN:
 *   const gaps = findStatementGaps(sanitized.collections);
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { formatDecimal } from "../money/decimal.js";
import { LEGACY_DECIMALS, legacyBaseUnits } from "./legacy-value.js";
import type { SanitizedLegacy } from "./sanitized-legacy.js";

/** Statement types that add the line's amount to the user's balance. */
const CREDITS = new Set(["DEPOSIT", "LOTTERY_WINNING", "CREATOR_LOTTERY_REWARD"]);

/** Statement types that take the line's amount off the user's balance. */
const DEBITS = new Set([
  "LOTTERY_ENTRY",
  "BOOST_PURCHASE",
  "SPONSOR_LOTTERY",
  "SPONSOR_LEADERBOARD",
]);

/**
 * Sums the TRX statement into a balance per Telegram id, in sun.
 *
 * DEPOSIT, LOTTERY_WINNING and CREATOR_LOTTERY_REWARD add the amount. LOTTERY_ENTRY,
 * BOOST_PURCHASE, SPONSOR_LOTTERY and SPONSOR_LEADERBOARD take it off. WITHDRAWAL takes off the
 * amount plus its fee. TRANSFER moves the amount from the sender to `recipientId`.
 *
 * @param statement - Sanitized statement lines.
 * @returns Balance in sun per Telegram id. Lines in another token are skipped.
 */
export function recomputeBalances(
  statement: SanitizedLegacy["collections"]["statement"],
): Map<string, bigint> {
  const balances = new Map<string, bigint>();
  const add = (id: unknown, delta: bigint): void => {
    if (typeof id === "string") {
      balances.set(id, (balances.get(id) ?? 0n) + delta);
    }
  };
  for (const line of statement) {
    if (line.token !== "TRX") {
      continue;
    }
    const amount = legacyBaseUnits(line.amount) ?? 0n;
    const fee = legacyBaseUnits(line.fee) ?? 0n;
    const type = typeof line.type === "string" ? line.type : "";
    if (CREDITS.has(type)) {
      add(line.telegramUserId, amount);
    } else if (DEBITS.has(type)) {
      add(line.telegramUserId, -amount);
    } else if (type === "WITHDRAWAL") {
      add(line.telegramUserId, -(amount + fee));
    } else if (type === "TRANSFER") {
      add(line.telegramUserId, -amount);
      add(line.recipientId, amount);
    }
  }
  return balances;
}

/**
 * Lists every user whose stored balance differs from what the statement explains.
 *
 * @param collections - The sanitized collections.
 * @returns One row per gap, amounts as TRX decimal strings, largest difference first.
 */
export function findStatementGaps(
  collections: SanitizedLegacy["collections"],
): { telegramUserId: string; stored: string; computed: string; difference: string }[] {
  const computed = recomputeBalances(collections.statement);
  const ids = new Set<string>(computed.keys());
  const stored = new Map<string, bigint>();
  for (const user of collections.users) {
    const id = String(user._id);
    stored.set(id, legacyBaseUnits(user.botWalletBalanceTRX) ?? 0n);
    ids.add(id);
  }
  const rows: { telegramUserId: string; stored: bigint; computed: bigint }[] = [];
  for (const id of ids) {
    const have = stored.get(id) ?? 0n;
    const want = computed.get(id) ?? 0n;
    if (have !== want) {
      rows.push({ telegramUserId: id, stored: have, computed: want });
    }
  }
  const abs = (value: bigint): bigint => (value < 0n ? -value : value);
  rows.sort((a, b) => {
    const gap = abs(b.stored - b.computed) - abs(a.stored - a.computed);
    return gap > 0n ? 1 : gap < 0n ? -1 : a.telegramUserId.localeCompare(b.telegramUserId);
  });
  return rows.map((row) => ({
    telegramUserId: row.telegramUserId,
    stored: formatDecimal(row.stored, LEGACY_DECIMALS),
    computed: formatDecimal(row.computed, LEGACY_DECIMALS),
    difference: formatDecimal(row.stored - row.computed, LEGACY_DECIMALS),
  }));
}
