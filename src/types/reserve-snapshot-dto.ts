/** ==============================================================
 * 📈 Shared reserve snapshot DTO
 * ---------------------------------------------------------------
 * Serializable representation of `com-udawg-api-db.reserveSnapshots`
 * (ARCHITECTURE.md §3.2). Base-unit quantities stay decimal strings.
 *
 * HOW TO RUN:
 *   import type { ReserveSnapshotDto } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** Transport DTO representing a point-in-time on-chain backing snapshot. */
export interface ReserveSnapshotDto {
  /** Stringified MongoDB ObjectId (`_id`). */
  readonly id: string;
  /** Backing TRX reserve in sun, serialized from `bigint` as a decimal string. */
  readonly trxReserveSun: string;
  /** Live total UDAWG supply in base units, serialized as a decimal string. */
  readonly totalSupplyBase: string;
  /** Contract HODL/reward pool supply in base units, serialized as a decimal string. */
  readonly hodlSupplyBase: string;
  /** Quoted price per 1,000,000 UDAWG in sun, serialized as a decimal string. */
  readonly priceSunPerTrillion: string;
  /** ISO-8601 timestamp when the snapshot was captured. */
  readonly capturedAt: string;
}
