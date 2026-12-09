/** ==============================================================
 * 🧪 UDAWG v1 quotes and fee tiers
 * ---------------------------------------------------------------
 * quoteBuy, quoteSell, the fee-tier table and the price helpers
 * follow TOKEN-AND-CONTRACTS.md §1.3 and §1.4 to the base unit,
 * and a run of buys and sells never lowers reserve ÷ supply.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it } from "vitest";
import {
  priceSunPerTrillion,
  quoteBuy,
  quoteSell,
  sun,
  toSun,
  toUdawgBase,
  udawgBase,
  udawgV1FeeTier,
  udawgValueInSun,
  type UdawgV1State,
} from "../../src/index.js";

const state: UdawgV1State = {
  reserveSun: toSun("100"),
  totalSupplyBase: toUdawgBase("1000"),
  buyFeeBps: 70n,
  sellFeeBps: 700n,
};

describe("quoteBuy", () => {
  it("mints gross − fee to the buyer and splits the fee 60/20/20", () => {
    const quote = quoteBuy(state, toSun("10"));
    expect(quote.grossBase).toBe(100_000_000n);
    expect(quote.feeBase).toBe(700_000n);
    expect(quote.buyerBase).toBe(99_300_000n);
    expect(quote.bonusBase).toBe(0n);
    expect(quote.ownerBase).toBe(420_000n);
    expect(quote.poolBase).toBe(140_000n);
    expect(quote.unmintedBase).toBe(140_000n);
  });

  it("adds the 1% bonus on an exact multiple of 108 TRX (Q3)", () => {
    const quote = quoteBuy(state, toSun("108"));
    expect(quote.grossBase).toBe(1_080_000_000n);
    expect(quote.feeBase).toBe(7_560_000n);
    expect(quote.bonusBase).toBe(10_724_400n);
    expect(quote.buyerBase).toBe(1_072_440_000n + 10_724_400n);
    expect(quoteBuy(state, toSun("108.000001")).bonusBase).toBe(0n);
  });

  it("rejects an empty reserve, a negative amount and an impossible fee", () => {
    expect(() => quoteBuy({ ...state, reserveSun: sun(0n) }, toSun("1"))).toThrow(RangeError);
    expect(() => quoteBuy(state, sun(-1n))).toThrow(RangeError);
    expect(() => quoteBuy({ ...state, buyFeeBps: 10_001n }, toSun("1"))).toThrow(RangeError);
  });
});

describe("quoteSell", () => {
  it("pays reserve × net ÷ supply and burns net plus 20% of the fee", () => {
    const quote = quoteSell(state, toUdawgBase("100"));
    expect(quote.feeBase).toBe(7_000_000n);
    expect(quote.netBase).toBe(93_000_000n);
    expect(quote.trxOutSun).toBe(9_300_000n);
    expect(quote.ownerBase).toBe(4_200_000n);
    expect(quote.poolBase).toBe(1_400_000n);
    expect(quote.burnedBase).toBe(94_400_000n);
  });

  it("burns the whole amount when the owner is renounced", () => {
    const quote = quoteSell({ ...state, ownerRenounced: true }, toUdawgBase("100"));
    expect(quote.trxOutSun).toBe(9_300_000n);
    expect(quote.ownerBase).toBe(0n);
    expect(quote.poolBase).toBe(0n);
    expect(quote.burnedBase).toBe(100_000_000n);
  });
});

describe("udawgV1FeeTier", () => {
  it("follows the §1.4 table with each lower bound inclusive", () => {
    const cases: [string, bigint, bigint][] = [
      ["0", 100n, 1_000n],
      ["0.999999", 100n, 1_000n],
      ["1", 90n, 900n],
      ["10", 80n, 800n],
      ["100", 70n, 700n],
      ["1000", 60n, 600n],
      ["35345", 50n, 500n],
      ["100000", 40n, 400n],
      ["1000000", 30n, 300n],
      ["10000000", 20n, 200n],
      ["100000000", 10n, 100n],
      ["1000000000", 9n, 90n],
      ["99999999999", 9n, 90n],
    ];
    for (const [trx, buyFeeBps, sellFeeBps] of cases) {
      expect(udawgV1FeeTier(toSun(trx))).toEqual({ buyFeeBps, sellFeeBps });
    }
    expect(() => udawgV1FeeTier(sun(-1n))).toThrow(RangeError);
  });
});

describe("price helpers", () => {
  it("prices the 2026 snapshot near 1.5 × 10^-16 TRX per UDAWG", () => {
    const price = priceSunPerTrillion(toSun("35345"), toUdawgBase("237000000000000000000"));
    expect(price).toBe(149n);
  });

  it("values UDAWG at reserve ÷ supply with no fee", () => {
    expect(udawgValueInSun(state.reserveSun, state.totalSupplyBase, toUdawgBase("10"))).toBe(
      1_000_000n,
    );
  });
});

describe("price never falls", () => {
  it("keeps reserve ÷ supply equal or higher across 500 buys and sells", () => {
    let seed = 0x5eedn;
    const next = (limit: bigint): bigint => {
      seed = (seed * 6_364_136_223_846_793_005n + 1_442_695_040_888_963_407n) % 2n ** 64n;
      return seed % limit;
    };
    let reserve = toSun("35345");
    let supply = toUdawgBase("237000000000000000000");
    for (let step = 0; step < 500; step += 1) {
      const fees = udawgV1FeeTier(reserve);
      const current: UdawgV1State = {
        reserveSun: reserve,
        totalSupplyBase: supply,
        buyFeeBps: fees.buyFeeBps,
        sellFeeBps: fees.sellFeeBps,
      };
      let nextReserve: bigint;
      let nextSupply: bigint;
      if (next(2n) === 0n) {
        const quote = quoteBuy(current, sun(next(5_000_000_000n) + 1n));
        nextReserve = reserve + quote.trxInSun;
        nextSupply = supply + quote.buyerBase + quote.ownerBase + quote.poolBase;
        if (quote.bonusBase === 0n) {
          expect(nextReserve * supply >= reserve * nextSupply).toBe(true);
        }
      } else {
        const quote = quoteSell(current, udawgBase(next(supply / 1_000n) + 1n));
        nextReserve = reserve - quote.trxOutSun;
        nextSupply = supply - quote.burnedBase;
        expect(nextReserve * supply >= reserve * nextSupply).toBe(true);
      }
      reserve = sun(nextReserve);
      supply = udawgBase(nextSupply);
    }
  });
});
