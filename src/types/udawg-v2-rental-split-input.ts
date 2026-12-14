/** ==============================================================
 * ⚡ UDAWG v2 rental credit inputs
 * ---------------------------------------------------------------
 * Inputs passed to `udawgV2RentalSplit()` matching
 * `TronStakeV2._creditRental()`.
 *
 * HOW TO RUN:
 *   import type { UdawgV2RentalSplitInput } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Sun } from "./sun.js";
import type { UdawgBase } from "./udawg-base.js";

/** Inputs for `udawgV2RentalSplit()`. */
export interface UdawgV2RentalSplitInput {
  /** Rental fee TRX credited to the reserve, in sun. */
  readonly incomeSun: Sun;
  /** Total reserve strictly before `incomeSun` is accounted, in sun. */
  readonly reserveBeforeSun: Sun;
  /** Live `UdawgV2.totalSupply()` before rental mint, in base units. */
  readonly totalSupplyBase: UdawgBase;
  /** Live `TRC20Stakeable.stakedSupply()`, in base units. */
  readonly stakedSupplyBase: UdawgBase;
  /** Share of rental value left unminted to raise backing (`1_000n`–`10_000n` bps). */
  readonly neverMintBps: bigint;
  /** Keeper bounty cut on minted staker tokens (`0n`–`200n` bps). */
  readonly bountyBps: bigint;
}
