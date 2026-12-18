/** ==============================================================
 * 📜 Legacy statement entry type
 * ---------------------------------------------------------------
 * Immutable statement kinds archived in `com-udawg-legacy-bot-db.statement`
 * (ARCHITECTURE.md §3.4).
 *
 * HOW TO RUN:
 *   import type { LegacyStatementType } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** Discriminator for imported Telegram game-bot ledger statement entries. */
export type LegacyStatementType =
  | "DEPOSIT"
  | "WITHDRAWAL"
  | "TRANSFER"
  | "LOTTERY_ENTRY"
  | "LOTTERY_WINNING"
  | "CREATOR_LOTTERY_REWARD"
  | "BOOST_PURCHASE"
  | "SPONSOR_LOTTERY"
  | "SPONSOR_LEADERBOARD";
