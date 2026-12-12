/** ==============================================================
 * 🧪 Unit tests: UDAWG v1 exchange value and HODL rewards
 * ---------------------------------------------------------------
 * Verifies exact Solidity integer division order and edge cases for
 * `udawgV1ExchangeValue`, `udawgV1PendingReward`, and
 * `udawgV1SupplyAfterClaim`.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it } from "vitest";
import {
  toSun,
  toUdawgBase,
  UDAWG_V1_AIRDROP_BASE,
  UDAWG_V1_INFLATION_DIVISOR,
  udawgV1ExchangeValue,
  udawgV1PendingReward,
  udawgV1SupplyAfterClaim,
  type UdawgV1Account,
  type UdawgV1RewardState,
} from "../../src/index.js";

describe("UDAWG v1 exchangeValue and HODL rewards", () => {
  it("exposes expected v1 HODL constants", () => {
    expect(UDAWG_V1_AIRDROP_BASE).toBe(21_000_000_000_000n);
    expect(UDAWG_V1_INFLATION_DIVISOR).toBe(10_000n);
  });

  it("computes exchangeValue matching (totalSupply * trxSun) / reserve", () => {
    const reserve = toSun("1000");
    const totalSupply = toUdawgBase("5000000");
    const trxIn = toSun("25");
    expect(udawgV1ExchangeValue(reserve, totalSupply, trxIn)).toBe(toUdawgBase("125000"));
  });

  it("rejects non-positive reserve or negative inputs in udawgV1ExchangeValue", () => {
    expect(() => udawgV1ExchangeValue(toSun("0"), toUdawgBase("1"), toSun("1"))).toThrow(
      RangeError,
    );
    expect(() => udawgV1ExchangeValue(toSun("10"), -1n as never, toSun("1"))).toThrow(RangeError);
    expect(() => udawgV1ExchangeValue(toSun("10"), toUdawgBase("1"), -1n as never)).toThrow(
      RangeError,
    );
  });

  it("returns zero rewards when holder prevClaimSeconds is zero", () => {
    const state: UdawgV1RewardState = {
      hodlSupplyBase: toUdawgBase("100000"),
      totalSupplyBase: toUdawgBase("1000000"),
      claimPeriodSeconds: 86_400n,
    };
    const account: UdawgV1Account = {
      balanceBase: toUdawgBase("50000"),
      prevClaimSeconds: 0n,
    };
    expect(udawgV1PendingReward(state, account, 1_700_000_000n)).toEqual({
      fromPoolBase: 0n,
      inflationBase: 0n,
      mintedBase: 0n,
    });
    expect(udawgV1SupplyAfterClaim(state, account, 1_700_000_000n)).toBe(state.totalSupplyBase);
  });

  it("divides in exact Token.sol _claimReward order and caps pool draw at hodlSupply", () => {
    const state: UdawgV1RewardState = {
      hodlSupplyBase: toUdawgBase("10000"),
      totalSupplyBase: toUdawgBase("1000000"),
      claimPeriodSeconds: 86_400n,
    };
    const account: UdawgV1Account = {
      balanceBase: toUdawgBase("100000"),
      prevClaimSeconds: 1_000n,
    };
    // 1 day = 86_400s -> reward = (86_400 * 100_000e6 * 10_000e6) / 86_400 / 1_000_000e6 = 1_000e6
    const oneDay = udawgV1PendingReward(state, account, 1_000n + 86_400n);
    expect(oneDay).toEqual({
      fromPoolBase: toUdawgBase("1000"),
      inflationBase: toUdawgBase("0.1"),
      mintedBase: toUdawgBase("1000.1"),
    });
    expect(udawgV1SupplyAfterClaim(state, account, 1_000n + 86_400n)).toBe(
      toUdawgBase("1000000.1"),
    );

    // 20 days with 10% share exceeds hodlSupply (20_000 > 10_000): pool draw caps at hodlSupply
    const twentyDays = udawgV1PendingReward(state, account, 1_000n + 20n * 86_400n);
    expect(twentyDays.fromPoolBase).toBe(state.hodlSupplyBase);
    expect(twentyDays.inflationBase).toBe(toUdawgBase("2"));
    expect(twentyDays.mintedBase).toBe(toUdawgBase("10002"));
  });

  it("rejects invalid timestamps or non-positive supply/period when claiming", () => {
    const state: UdawgV1RewardState = {
      hodlSupplyBase: toUdawgBase("10000"),
      totalSupplyBase: toUdawgBase("1000000"),
      claimPeriodSeconds: 86_400n,
    };
    const account: UdawgV1Account = {
      balanceBase: toUdawgBase("100"),
      prevClaimSeconds: 500n,
    };
    expect(() => udawgV1PendingReward(state, account, 499n)).toThrow(RangeError);
    expect(() => udawgV1PendingReward({ ...state, claimPeriodSeconds: 0n }, account, 600n)).toThrow(
      RangeError,
    );
  });
});
