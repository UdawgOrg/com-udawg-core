/** ==============================================================
 * ⚡ UDAWG v2 rental split breakdown
 * ---------------------------------------------------------------
 * Mint allocation from `TronStakeV2._creditRental()` between
 * stakers, keeper bounty, and unminted backing appreciation.
 *
 * HOW TO RUN:
 *   import type { UdawgV2RentalSplit } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Sun } from "./sun.js";
import type { UdawgBase } from "./udawg-base.js";

/** Result returned by `udawgV2RentalSplit()`. */
export interface UdawgV2RentalSplit {
  /** Rental fee TRX credited to the reserve, in sun. */
  readonly incomeSun: Sun;
  /** Total token value backed by `incomeSun` before `neverMintBps`, in base units. */
  readonly grossValueBase: UdawgBase;
  /** Portion actually minted (`toStakersBase + bountyBase`), in base units. */
  readonly mintedGrossBase: UdawgBase;
  /** Keeper batch bounty portion, in base units. */
  readonly bountyBase: UdawgBase;
  /** Net rewards distributed to stakers, in base units. */
  readonly toStakersBase: UdawgBase;
  /** Unminted token equivalent that raises backing for all holders, in base units. */
  readonly unmintedBase: UdawgBase;
}
