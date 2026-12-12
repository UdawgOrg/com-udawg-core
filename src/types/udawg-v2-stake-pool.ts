/** ==============================================================
 * 🥩 UDAWG v2 stake pool state
 * ---------------------------------------------------------------
 * Global staking reward accumulator snapshot from `TRC20Stakeable`.
 *
 * HOW TO RUN:
 *   import type { UdawgV2StakePool } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { UdawgBase } from "./udawg-base.js";

/** Global state from `TRC20Stakeable`. */
export interface UdawgV2StakePool {
  /** Live total staked UDAWG v2 (`stakedSupply()`), in base units. */
  readonly stakedSupplyBase: UdawgBase;
  /** Stored `rewardPerShare` accumulator scaled by `10^36`. */
  readonly rewardPerShare: bigint;
  /** Previously accounted UDAWG v2 reward balance, in base units. */
  readonly accountedBalanceBase: UdawgBase;
  /** Live `UdawgV2.balanceOf(stakeContract)`, in base units. */
  readonly currentBalanceBase: UdawgBase;
}
