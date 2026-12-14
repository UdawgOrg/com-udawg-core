/** ==============================================================
 * 🧪 Unit tests: UDAWG v2 quotes, price, and transfer tax
 * ---------------------------------------------------------------
 * Verifies `TronStakeV2` reserve/price/buy/sell math, `UdawgV2`
 * transfer tax, backing-price non-decrease invariant, and range checks.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it } from "vitest";
import {
  quoteV2Buy,
  quoteV2Sell,
  quoteV2Transfer,
  toSun,
  toUdawgBase,
  UDAWG_V2,
  udawgV2PricePerToken,
  udawgV2TotalReserveSun,
  type UdawgV2State,
} from "../../src/index.js";

const SAMPLE_STATE: UdawgV2State = {
  liquidSun: toSun("200000"),
  frozenSun: toSun("750000"),
  unfreezingSun: toSun("50000"),
  totalSupplyBase: toUdawgBase("10000000"),
  stakedSupplyBase: toUdawgBase("6000000"),
  taxBps: UDAWG_V2.defaultTaxBps,
};

describe("UDAWG v2 quotes and price maths", () => {
  it("matches UDAWG v2 constants from TOKEN-AND-CONTRACTS.md §6", () => {
    expect(UDAWG_V2.decimals).toBe(6);
    expect(UDAWG_V2.bpsDenominator).toBe(10_000n);
    expect(UDAWG_V2.taxCapBps).toBe(100n);
    expect(UDAWG_V2.defaultTaxBps).toBe(10n);
    expect(UDAWG_V2.accPrecision).toBe(10n ** 36n);
    expect(UDAWG_V2.priceUnit).toBe(10n ** 18n);
    expect(UDAWG_V2.batchIntervalSeconds).toBe(43_200n);
    expect(UDAWG_V2.maxSlots).toBe(30n);
    expect(UDAWG_V2.unfreezeWaitSeconds).toBe(1_209_600n);
    expect(UDAWG_V2.maxRentDays).toBe(14n);
    expect(UDAWG_V2.minNeverMintBps).toBe(1_000n);
    expect(UDAWG_V2.maxBountyBps).toBe(200n);
    expect(UDAWG_V2.unstakeDelaySeconds).toBe(1_296_000n);
  });

  it("sums reserve buckets and computes pricePerToken with zero-supply guard", () => {
    const totalReserve = udawgV2TotalReserveSun(SAMPLE_STATE);
    expect(totalReserve).toBe(toSun("1000000"));
    expect(udawgV2PricePerToken(totalReserve, SAMPLE_STATE.totalSupplyBase)).toBe(
      (toSun("1000000") * 10n ** 18n) / toUdawgBase("10000000"),
    );
    expect(udawgV2PricePerToken(totalReserve, toUdawgBase("0"))).toBe(0n);
  });

  it("quotes buy, sell, and wallet-to-wallet transfer tax identically to Solidity", () => {
    const buy = quoteV2Buy(SAMPLE_STATE, toSun("1000"));
    // gross = (1000 TRX * 10M) / 1M = 10_000 UDAWG; tax = 0.1% = 10 UDAWG; out = 9_990 UDAWG
    expect(buy.grossBase).toBe(toUdawgBase("10000"));
    expect(buy.taxBase).toBe(toUdawgBase("10"));
    expect(buy.tokensOutBase).toBe(toUdawgBase("9990"));

    const sell = quoteV2Sell(SAMPLE_STATE, toUdawgBase("10000"));
    // tax = 10 UDAWG; netBurned = 9_990 UDAWG; trxOut = 1_000_000 * 9_990 / 10_000_000 = 999 TRX
    expect(sell.taxBase).toBe(toUdawgBase("10"));
    expect(sell.netBurnedBase).toBe(toUdawgBase("9990"));
    expect(sell.trxOutSun).toBe(toSun("999"));

    const xfer = quoteV2Transfer(toUdawgBase("5000"), UDAWG_V2.defaultTaxBps);
    expect(xfer).toEqual({
      udawgInBase: toUdawgBase("5000"),
      taxBase: toUdawgBase("5"),
      receivedBase: toUdawgBase("4995"),
    });
  });

  it("preserves backing price floor across random buy and sell sequences", () => {
    let reserve = udawgV2TotalReserveSun(SAMPLE_STATE);
    let supply = SAMPLE_STATE.totalSupplyBase;
    let seed = 42n;

    for (let i = 0; i < 200; i++) {
      seed = (seed * 6364136223846793005n + 1442695040888963407n) & ((1n << 64n) - 1n);
      const state: UdawgV2State = {
        liquidSun: reserve,
        frozenSun: toSun("0"),
        unfreezingSun: toSun("0"),
        totalSupplyBase: supply,
        stakedSupplyBase: toUdawgBase("0"),
        taxBps: UDAWG_V2.defaultTaxBps,
      };
      if (i % 2 === 0) {
        const trxIn = ((seed % 50_000n) + 1n) * 1_000_000n;
        const quote = quoteV2Buy(state, trxIn as never);
        const nextReserve = reserve + trxIn;
        const nextSupply = supply + quote.grossBase;
        expect(nextReserve * supply).toBeGreaterThanOrEqual(reserve * nextSupply);
        reserve = nextReserve as never;
        supply = nextSupply as never;
      } else {
        const udawgIn = ((seed % 5_000n) + 1n) * 1_000_000n;
        const quote = quoteV2Sell(state, udawgIn as never);
        const nextReserve = reserve - quote.trxOutSun;
        const nextSupply = supply - quote.netBurnedBase;
        expect(nextReserve * supply).toBeGreaterThanOrEqual(reserve * nextSupply);
        reserve = nextReserve as never;
        supply = nextSupply as never;
      }
    }
  });

  it("rejects negative values and out-of-cap taxBps", () => {
    expect(() => quoteV2Transfer(toUdawgBase("100"), 101n)).toThrow(RangeError);
    expect(() => quoteV2Buy({ ...SAMPLE_STATE, taxBps: 101n }, toSun("1"))).toThrow(RangeError);
    expect(() => quoteV2Sell(SAMPLE_STATE, toUdawgBase("20000000"))).toThrow(RangeError);
    expect(() => udawgV2TotalReserveSun({ ...SAMPLE_STATE, unfreezingSun: -1n as never })).toThrow(
      RangeError,
    );
  });
});
