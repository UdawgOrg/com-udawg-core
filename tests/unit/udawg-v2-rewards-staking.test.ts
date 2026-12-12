/** ==============================================================
 * 🧪 Unit tests: UDAWG v2 rewards, energy rental, and staking
 * ---------------------------------------------------------------
 * Verifies `UdawgRewards`, `TronStakeV2` rental & freeze maths,
 * and `TRC20Stakeable` lazy reward accrual against exact formulas.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it } from "vitest";
import {
  toSun,
  toUdawgBase,
  UDAWG_V2,
  udawgV2BatchBountyCapBase,
  udawgV2CreditRewardPerToken,
  udawgV2EarnedSun,
  udawgV2FreezeTargetSun,
  udawgV2RentalSplit,
  udawgV2RentCost,
  udawgV2StakeEarned,
} from "../../src/index.js";

describe("UDAWG v2 rewards, rental, and staking maths", () => {
  it("computes UdawgRewards accumulator updates and earned TRX", () => {
    const pool = {
      totalSupplyBase: toUdawgBase("1000000"),
      contractPoolBase: toUdawgBase("200000"),
      rewardPerToken: 0n,
    };
    const nextRps = udawgV2CreditRewardPerToken(pool, toSun("800"));
    expect(nextRps).toBe((toSun("800") * UDAWG_V2.accPrecision) / toUdawgBase("800000"));

    const earned = udawgV2EarnedSun(
      { ...pool, rewardPerToken: nextRps },
      {
        rewardBalanceBase: toUdawgBase("100000"),
        unclaimedSun: toSun("12.5"),
        paidRewardPerToken: 0n,
      },
    );
    expect(earned).toBe(toSun("112.5"));
  });

  it("handles zero credit or zero reward supply safely in udawgV2CreditRewardPerToken", () => {
    const emptyEligible = {
      totalSupplyBase: toUdawgBase("1000"),
      contractPoolBase: toUdawgBase("1000"),
      rewardPerToken: 42n,
    };
    expect(udawgV2CreditRewardPerToken(emptyEligible, toSun("100"))).toBe(42n);
  });

  it("quotes TronStakeV2 rent cost and validates whole-TRX and 1..14 day bounds", () => {
    const quote = udawgV2RentCost(toSun("10000"), 7n, 15n);
    // 10_000 TRX * 15 bps/day * 7 days / 10_000 = 105 TRX
    expect(quote.costSun).toBe(toSun("105"));

    expect(() => udawgV2RentCost(toSun("1.5"), 3n, 10n)).toThrow(RangeError);
    expect(() => udawgV2RentCost(toSun("0"), 3n, 10n)).toThrow(RangeError);
    expect(() => udawgV2RentCost(toSun("10"), 0n, 10n)).toThrow(RangeError);
    expect(() => udawgV2RentCost(toSun("10"), 15n, 10n)).toThrow(RangeError);
  });

  it("splits rental revenue across stakers, keeper bounty, and unminted backing", () => {
    const split = udawgV2RentalSplit({
      incomeSun: toSun("1000"),
      reserveBeforeSun: toSun("100000"),
      totalSupplyBase: toUdawgBase("1000000"),
      stakedSupplyBase: toUdawgBase("500000"),
      neverMintBps: UDAWG_V2.defaultNeverMintBps,
      bountyBps: UDAWG_V2.defaultBountyBps,
    });
    // grossValue = 1000 * 1_000_000 / 100_000 = 10_000 UDAWG
    // mintedGross (80%) = 8_000 UDAWG; bounty (1%) = 80 UDAWG; toStakers = 7_920 UDAWG; unminted = 2_000 UDAWG
    expect(split.grossValueBase).toBe(toUdawgBase("10000"));
    expect(split.mintedGrossBase).toBe(toUdawgBase("8000"));
    expect(split.bountyBase).toBe(toUdawgBase("80"));
    expect(split.toStakersBase).toBe(toUdawgBase("7920"));
    expect(split.unmintedBase).toBe(toUdawgBase("2000"));

    // Zero staked supply mints nothing
    const noStakers = udawgV2RentalSplit({
      incomeSun: toSun("1000"),
      reserveBeforeSun: toSun("100000"),
      totalSupplyBase: toUdawgBase("1000000"),
      stakedSupplyBase: toUdawgBase("0"),
      neverMintBps: UDAWG_V2.defaultNeverMintBps,
      bountyBps: UDAWG_V2.defaultBountyBps,
    });
    expect(noStakers.mintedGrossBase).toBe(0n);
  });

  it("computes batch bounty cap and whole-TRX freeze target", () => {
    expect(
      udawgV2BatchBountyCapBase(
        toUdawgBase("1000000"),
        toSun("100000"),
        UDAWG_V2.defaultBountyCapSun,
      ),
    ).toBe(toUdawgBase("100"));

    // 3_333_333 / 10_000_000 * 100_000 TRX = 33_333.333 TRX -> floors to 33_333 TRX
    expect(
      udawgV2FreezeTargetSun(toUdawgBase("3333333"), toSun("100000"), toUdawgBase("10000000")),
    ).toBe(toSun("33333"));
    expect(udawgV2FreezeTargetSun(toUdawgBase("100"), toSun("100"), toUdawgBase("0"))).toBe(0n);
  });

  it("computes lazy TRC20Stakeable earned rewards including unaccounted balance delta", () => {
    const earned = udawgV2StakeEarned(
      {
        stakedSupplyBase: toUdawgBase("500000"),
        rewardPerShare: 0n,
        accountedBalanceBase: toUdawgBase("500000"),
        currentBalanceBase: toUdawgBase("505000"),
      },
      {
        stakedBase: toUdawgBase("100000"),
        owedBase: toUdawgBase("25"),
        paidRewardPerShare: 0n,
      },
    );
    // 5_000 pending * 20% stake = 1_000 + 25 owed = 1_025 UDAWG
    expect(earned).toBe(toUdawgBase("1025"));
  });
});
