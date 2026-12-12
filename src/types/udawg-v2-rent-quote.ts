/** ==============================================================
 * ⚡ UDAWG v2 energy rental quote
 * ---------------------------------------------------------------
 * Cost breakdown for renting frozen TRX Energy through
 * `TronStakeV2.rent()`.
 *
 * HOW TO RUN:
 *   import type { UdawgV2RentQuote } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Sun } from "./sun.js";

/** Result returned by `udawgV2RentCost()`. */
export interface UdawgV2RentQuote {
  /** TRX delegated for energy rental, in whole-TRX sun (`amountSun % 1_000_000n === 0n`). */
  readonly amountSun: Sun;
  /** Rental duration in days (`1n` to `14n`). */
  readonly rentDays: bigint;
  /** Daily rental rate in basis points (`bps / day`). */
  readonly rentBpsPerDay: bigint;
  /** Upfront rental fee payable in TRX, in sun. */
  readonly costSun: Sun;
}
