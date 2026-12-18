/** ==============================================================
 * 📜 Shared legacy statement DTO
 * ---------------------------------------------------------------
 * Serializable representation of `com-udawg-legacy-bot-db.statement` archive rows
 * (ARCHITECTURE.md §3.4). Amounts and fees stay decimal strings.
 *
 * HOW TO RUN:
 *   import type { LegacyStatementDto } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { LegacyStatementType } from "./legacy-statement-type.js";

/** Read-only archive DTO representing one historical game-bot statement row. */
export interface LegacyStatementDto {
  /** Archived statement record id string. */
  readonly id: string;
  /** Owning Telegram user id string. */
  readonly telegramUserId: string;
  /** Legacy statement action type. */
  readonly type: LegacyStatementType;
  /** Token or unit symbol recorded on the ledger row. */
  readonly token: string;
  /** Gross amount as a decimal string (never floats). */
  readonly amount: string;
  /** Fee charged as a decimal string. */
  readonly fee: string;
  /** On-chain transaction hash, when settled on TRON. */
  readonly txid?: string | null;
  /** Counterparty Telegram user id string, when applicable. */
  readonly recipientId?: string | null;
  /** Related lottery id string, when applicable. */
  readonly lotteryId?: string | null;
  /** Archived free-form note, when present. */
  readonly note?: string | null;
  /** ISO-8601 creation timestamp, when recorded. */
  readonly createdAt?: string | null;
}
