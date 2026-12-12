/** ==============================================================
 * 🎁 UDAWG v2 reward account snapshot
 * ---------------------------------------------------------------
 * Per-account accumulator snapshot from `UdawgRewards`.
 *
 * HOW TO RUN:
 *   import type { UdawgV2RewardAccount } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Sun } from "./sun.js";
import type { UdawgBase } from "./udawg-base.js";

/** Per-holder reward state from `UdawgRewards`. */
export interface UdawgV2RewardAccount {
  /** Account's reward-eligible balance (`balanceOf(user)`), in base units. */
  readonly rewardBalanceBase: UdawgBase;
  /** Previously accrued unclaimed TRX rewards, in sun. */
  readonly unclaimedSun: Sun;
  /** Account's checkpointed `paidRewardPerToken` scaled by `10^36`. */
  readonly paidRewardPerToken: bigint;
}
