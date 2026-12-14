/** ==============================================================
 * 🎁 UDAWG v2 holder reward accumulator maths
 * ---------------------------------------------------------------
 * Pure `bigint` mirrors of `UdawgRewards.earned()` and
 * `UdawgRewards._creditReward()`.
 *
 * HOW TO RUN:
 *   import { udawgV2EarnedSun, udawgV2CreditRewardPerToken } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Sun } from "../types/sun.js";
import type { UdawgV2RewardAccount } from "../types/udawg-v2-reward-account.js";
import type { UdawgV2RewardPool } from "../types/udawg-v2-reward-pool.js";
import { UDAWG_V2 } from "./constants.js";

/**
 * Mirrors `UdawgRewards.earned(account)` in sun.
 *
 * @param pool - Global supply and `rewardPerToken` accumulator (`10^36` scale).
 * @param account - Holder balance, previously accrued `unclaimed`, and `paidRewardPerToken`.
 * @returns Claimable TRX reward in sun.
 */
export function udawgV2EarnedSun(pool: UdawgV2RewardPool, account: UdawgV2RewardAccount): Sun {
  if (
    account.rewardBalanceBase < 0n ||
    account.unclaimedSun < 0n ||
    account.paidRewardPerToken < 0n ||
    pool.rewardPerToken < account.paidRewardPerToken
  ) {
    throw new RangeError("invalid reward pool or account accumulator state");
  }
  const delta = pool.rewardPerToken - account.paidRewardPerToken;
  const accrued = (account.rewardBalanceBase * delta) / UDAWG_V2.accPrecision;
  return (account.unclaimedSun + accrued) as Sun;
}

/**
 * Mirrors `UdawgRewards._creditReward(amount)`: computes the updated `rewardPerToken`.
 *
 * @param pool - Current supply, contract-held pool balance, and `rewardPerToken`.
 * @param creditSun - Newly credited TRX amount in sun.
 * @returns Updated `rewardPerToken` accumulator (`10^36` scale).
 */
export function udawgV2CreditRewardPerToken(pool: UdawgV2RewardPool, creditSun: Sun): bigint {
  if (creditSun < 0n || pool.totalSupplyBase < 0n || pool.contractPoolBase < 0n) {
    throw new RangeError("credit amount and supply balances must not be negative");
  }
  if (pool.contractPoolBase > pool.totalSupplyBase) {
    throw new RangeError("contract pool balance exceeds total supply");
  }
  const rewardSupply = pool.totalSupplyBase - pool.contractPoolBase;
  if (creditSun === 0n || rewardSupply === 0n) {
    return pool.rewardPerToken;
  }
  return pool.rewardPerToken + (creditSun * UDAWG_V2.accPrecision) / rewardSupply;
}
