/** ==============================================================
 * ⭐ Shared point ledger DTO
 * ---------------------------------------------------------------
 * Serializable representation of `com-udawg-api-db.pointLedger`
 * (ARCHITECTURE.md §3.2). Amounts stay decimal strings.
 *
 * HOW TO RUN:
 *   import type { PointLedgerDto } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { PointCurrency } from "./point-currency.js";

/** Transport DTO representing an append-only live RP or XP credit/debit row. */
export interface PointLedgerDto {
  /** Stringified MongoDB ObjectId (`_id`). */
  readonly id: string;
  /** Account ObjectId string (`com-udawg-auth-db.users._id`). */
  readonly userId: string;
  /** Point ledger unit (`rp` or `xp`). */
  readonly currency: PointCurrency;
  /** Signed decimal-string quantity (`bigInt` serialized per D14). */
  readonly amount: string;
  /** Human- or machine-readable award/adjustment reason. */
  readonly reason: string;
  /** Originating activity ObjectId string, when tied to an activity. */
  readonly activityId?: string | null;
  /** ISO-8601 ledger entry timestamp. */
  readonly createdAt: string;
}
