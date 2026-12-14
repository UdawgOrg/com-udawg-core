/** ==============================================================
 * 🥩 UDAWG v2 energy rental and staking maths
 * ---------------------------------------------------------------
 * Pure `bigint` mirrors of `TronStakeV2` rental pricing, rental
 * split, keeper bounty cap, freeze target, and `TRC20Stakeable`
 * lazy staking reward accrual.
 *
 * HOW TO RUN:
 *   import { udawgV2RentCost, udawgV2StakeEarned } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { SUN_PER_TRX } from "../money/units.js";
import type { Sun } from "../types/sun.js";
import type { UdawgBase } from "../types/udawg-base.js";
import type { UdawgV2RentQuote } from "../types/udawg-v2-rent-quote.js";
import type { UdawgV2RentalSplitInput } from "../types/udawg-v2-rental-split-input.js";
import type { UdawgV2RentalSplit } from "../types/udawg-v2-rental-split.js";
import type { UdawgV2StakeAccount } from "../types/udawg-v2-stake-account.js";
import type { UdawgV2StakePool } from "../types/udawg-v2-stake-pool.js";
import { UDAWG_V2 } from "./constants.js";

const base = (value: bigint): UdawgBase => value as UdawgBase;
const toSunCast = (value: bigint): Sun => value as Sun;

/**
 * Mirrors `TronStakeV2.rent()` cost calculation for delegating Energy.
 *
 * @param amountSun - Whole-TRX amount in sun (`>= 1 TRX`, `amountSun % 1_000_000n === 0n`).
 * @param rentDays - Duration in days (`1n` to `14n`).
 * @param rentBpsPerDay - Daily rental rate in basis points.
 * @returns Quote including upfront TRX rental fee in sun.
 */
export function udawgV2RentCost(
  amountSun: Sun,
  rentDays: bigint,
  rentBpsPerDay: bigint,
): UdawgV2RentQuote {
  if (amountSun < SUN_PER_TRX || amountSun % SUN_PER_TRX !== 0n) {
    throw new RangeError("amountSun must be a positive whole-TRX multiple in sun");
  }
  if (rentDays < 1n || rentDays > UDAWG_V2.maxRentDays) {
    throw new RangeError(`rentDays must be between 1 and ${UDAWG_V2.maxRentDays.toString()}`);
  }
  if (rentBpsPerDay < 0n) {
    throw new RangeError("rentBpsPerDay must not be negative");
  }
  const cost = (amountSun * rentBpsPerDay * rentDays) / UDAWG_V2.bpsDenominator;
  return {
    amountSun,
    rentDays,
    rentBpsPerDay,
    costSun: toSunCast(cost),
  };
}

/**
 * Mirrors `TronStakeV2._creditRental()` mint split between stakers, bounty, and unminted backing.
 *
 * @param input - Rental income, pre-income reserve, supply metrics, and split parameters.
 * @returns Token breakdown across minted staker rewards, bounty, and unminted appreciation.
 */
export function udawgV2RentalSplit(input: UdawgV2RentalSplitInput): UdawgV2RentalSplit {
  if (input.incomeSun < 0n || input.stakedSupplyBase < 0n) {
    throw new RangeError("incomeSun and stakedSupplyBase must not be negative");
  }
  if (input.reserveBeforeSun <= 0n || input.totalSupplyBase <= 0n) {
    throw new RangeError("reserveBeforeSun and totalSupplyBase must be positive");
  }
  if (
    input.neverMintBps < UDAWG_V2.minNeverMintBps ||
    input.neverMintBps > UDAWG_V2.bpsDenominator
  ) {
    throw new RangeError("neverMintBps out of range (1000..10000)");
  }
  if (input.bountyBps < 0n || input.bountyBps > UDAWG_V2.maxBountyBps) {
    throw new RangeError("bountyBps out of range (0..200)");
  }
  if (input.incomeSun === 0n || input.stakedSupplyBase === 0n) {
    return {
      incomeSun: input.incomeSun,
      grossValueBase: base(0n),
      mintedGrossBase: base(0n),
      bountyBase: base(0n),
      toStakersBase: base(0n),
      unmintedBase: base(0n),
    };
  }
  const grossValue = (input.incomeSun * input.totalSupplyBase) / input.reserveBeforeSun;
  const mintedGross =
    (grossValue * (UDAWG_V2.bpsDenominator - input.neverMintBps)) / UDAWG_V2.bpsDenominator;
  const bounty = (mintedGross * input.bountyBps) / UDAWG_V2.bpsDenominator;
  return {
    incomeSun: input.incomeSun,
    grossValueBase: base(grossValue),
    mintedGrossBase: base(mintedGross),
    bountyBase: base(bounty),
    toStakersBase: base(mintedGross - bounty),
    unmintedBase: base(grossValue - mintedGross),
  };
}

/**
 * Mirrors the `TronStakeV2` keeper batch bounty cap in UDAWG base units.
 *
 * @param totalSupplyBase - Live UDAWG v2 total supply in base units.
 * @param reserveSun - Live total reserve in sun.
 * @param bountyCapSun - Maximum TRX-equivalent batch bounty in sun.
 * @returns Token cap `(bountyCapSun * totalSupplyBase) / reserveSun`.
 */
export function udawgV2BatchBountyCapBase(
  totalSupplyBase: UdawgBase,
  reserveSun: Sun,
  bountyCapSun: Sun,
): UdawgBase {
  if (totalSupplyBase < 0n || reserveSun < 0n || bountyCapSun < 0n) {
    throw new RangeError("supply, reserve, and bounty cap must not be negative");
  }
  if (reserveSun === 0n) {
    return base(0n);
  }
  return base((bountyCapSun * totalSupplyBase) / reserveSun);
}

/**
 * Mirrors `TronStakeV2.freezeTarget()`: `wholeTrx((stakedSupply * reserve) / supply)`.
 *
 * @param stakedSupplyBase - Live `TRC20Stakeable.stakedSupply()`, in base units.
 * @param reserveSun - Live total reserve in sun.
 * @param totalSupplyBase - Live UDAWG v2 total supply in base units.
 * @returns Target TRX freeze amount floored to whole TRX in sun.
 */
export function udawgV2FreezeTargetSun(
  stakedSupplyBase: UdawgBase,
  reserveSun: Sun,
  totalSupplyBase: UdawgBase,
): Sun {
  if (stakedSupplyBase < 0n || reserveSun < 0n || totalSupplyBase < 0n) {
    throw new RangeError("stakedSupply, reserve, and totalSupply must not be negative");
  }
  if (totalSupplyBase === 0n) {
    return toSunCast(0n);
  }
  const raw = (stakedSupplyBase * reserveSun) / totalSupplyBase;
  return toSunCast((raw / SUN_PER_TRX) * SUN_PER_TRX);
}

/**
 * Mirrors `TRC20Stakeable.earned(account)` including unharvested token balance delta.
 *
 * @param pool - Staked supply, stored `rewardPerShare`, accounted and live token balances.
 * @param account - Staker balance, checkpointed `owed`, and `paidRewardPerShare`.
 * @returns Claimable UDAWG v2 staking reward in base units.
 */
export function udawgV2StakeEarned(
  pool: UdawgV2StakePool,
  account: UdawgV2StakeAccount,
): UdawgBase {
  if (
    pool.stakedSupplyBase < 0n ||
    pool.rewardPerShare < 0n ||
    pool.accountedBalanceBase < 0n ||
    pool.currentBalanceBase < 0n ||
    account.stakedBase < 0n ||
    account.owedBase < 0n ||
    account.paidRewardPerShare < 0n ||
    pool.rewardPerShare < account.paidRewardPerShare
  ) {
    throw new RangeError("invalid stake pool or staker accumulator state");
  }
  const pendingPerShare =
    pool.currentBalanceBase > pool.accountedBalanceBase && pool.stakedSupplyBase > 0n
      ? ((pool.currentBalanceBase - pool.accountedBalanceBase) * UDAWG_V2.accPrecision) /
        pool.stakedSupplyBase
      : 0n;
  const rps = pool.rewardPerShare + pendingPerShare;
  return base(
    account.owedBase +
      (account.stakedBase * (rps - account.paidRewardPerShare)) / UDAWG_V2.accPrecision,
  );
}
