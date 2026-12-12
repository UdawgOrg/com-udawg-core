/** ==============================================================
 * 💎 UDAWG v1 exchange value and HODL rewards
 * ---------------------------------------------------------------
 * Pure `bigint` mirrors of `exchangeValue(TRXamount)` and
 * `_claimReward()` from `contracts/udawg-v1/Token.sol`. Divisions
 * follow the exact contract order.
 *
 * HOW TO RUN:
 *   import { udawgV1ExchangeValue, udawgV1PendingReward } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Sun } from "../types/sun.js";
import type { UdawgBase } from "../types/udawg-base.js";
import type { UdawgV1Account } from "../types/udawg-v1-account.js";
import type { UdawgV1RewardState } from "../types/udawg-v1-reward-state.js";
import type { UdawgV1Reward } from "../types/udawg-v1-reward.js";

/** UDAWG v1 `airDropClaim` mint per call before launch (21,000,000 UDAWG). */
export const UDAWG_V1_AIRDROP_BASE = 21_000_000_000_000n as UdawgBase;

/** Holder reward inflation divisor (`reward / 10_000n` newly minted). */
export const UDAWG_V1_INFLATION_DIVISOR = 10_000n;

const base = (value: bigint): UdawgBase => value as UdawgBase;

/**
 * Mirrors UDAWG v1 `exchangeValue(TRXamount)`: `(totalSupply * trxSun) / reserve`.
 *
 * @param reserveSun - Live TRX backing reserve, in sun.
 * @param totalSupplyBase - Live UDAWG total supply, in base units.
 * @param trxInSun - TRX amount to price, in sun.
 * @returns Token equivalent in base units, rounded down.
 */
export function udawgV1ExchangeValue(
  reserveSun: Sun,
  totalSupplyBase: UdawgBase,
  trxInSun: Sun,
): UdawgBase {
  if (reserveSun <= 0n) {
    throw new RangeError("reserve must be positive");
  }
  if (totalSupplyBase < 0n || trxInSun < 0n) {
    throw new RangeError("total supply and TRX amount must not be negative");
  }
  return base((totalSupplyBase * trxInSun) / reserveSun);
}

/**
 * Quotes UDAWG v1 `_claimReward()` for a single holder at `nowSeconds`.
 *
 * @param state - Pool balance, total supply, and claim period.
 * @param account - Holder balance and previous claim unix timestamp.
 * @param nowSeconds - Evaluation unix timestamp, in seconds.
 * @returns Pool draw, inflation mint, and combined holder credit.
 */
export function udawgV1PendingReward(
  state: UdawgV1RewardState,
  account: UdawgV1Account,
  nowSeconds: bigint,
): UdawgV1Reward {
  if (state.hodlSupplyBase < 0n || account.balanceBase < 0n || account.prevClaimSeconds < 0n) {
    throw new RangeError("balances and timestamps must not be negative");
  }
  if (account.prevClaimSeconds === 0n) {
    return {
      fromPoolBase: base(0n),
      inflationBase: base(0n),
      mintedBase: base(0n),
    };
  }
  if (nowSeconds < account.prevClaimSeconds) {
    throw new RangeError("nowSeconds must not be before prevClaimSeconds");
  }
  if (state.claimPeriodSeconds <= 0n || state.totalSupplyBase <= 0n) {
    throw new RangeError("claimPeriodSeconds and totalSupplyBase must be positive");
  }
  const duration = nowSeconds - account.prevClaimSeconds;
  const reward =
    (duration * account.balanceBase * state.hodlSupplyBase) /
    state.claimPeriodSeconds /
    state.totalSupplyBase;
  const inflation = reward / UDAWG_V1_INFLATION_DIVISOR;
  const fromPool = reward >= state.hodlSupplyBase ? state.hodlSupplyBase : reward;
  return {
    fromPoolBase: base(fromPool),
    inflationBase: base(inflation),
    mintedBase: base(fromPool + inflation),
  };
}

/**
 * Returns `totalSupply()` after `account` claims at `nowSeconds`.
 *
 * @param state - Pool balance, total supply, and claim period.
 * @param account - Holder balance and previous claim unix timestamp.
 * @param nowSeconds - Evaluation unix timestamp, in seconds.
 * @returns Post-claim `totalSupply` in base units (`totalSupplyBase + inflationBase`).
 */
export function udawgV1SupplyAfterClaim(
  state: UdawgV1RewardState,
  account: UdawgV1Account,
  nowSeconds: bigint,
): UdawgBase {
  return base(
    state.totalSupplyBase + udawgV1PendingReward(state, account, nowSeconds).inflationBase,
  );
}
