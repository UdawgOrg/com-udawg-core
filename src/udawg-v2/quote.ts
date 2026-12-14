/** ==============================================================
 * ⚡ UDAWG v2 quotes and price maths
 * ---------------------------------------------------------------
 * Pure `bigint` mirrors of `TronStakeV2` reserve, price, buy, and
 * sell formulas, plus `UdawgV2` wallet-to-wallet transfer tax. All
 * divisions follow the Solidity integer order.
 *
 * HOW TO RUN:
 *   import { quoteV2Buy, quoteV2Sell, udawgV2PricePerToken } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Sun } from "../types/sun.js";
import type { UdawgBase } from "../types/udawg-base.js";
import type { UdawgV2BuyQuote } from "../types/udawg-v2-buy-quote.js";
import type { UdawgV2SellQuote } from "../types/udawg-v2-sell-quote.js";
import type { UdawgV2State } from "../types/udawg-v2-state.js";
import type { UdawgV2TransferQuote } from "../types/udawg-v2-transfer-quote.js";
import { UDAWG_V2 } from "./constants.js";

const base = (value: bigint): UdawgBase => value as UdawgBase;
const toSunCast = (value: bigint): Sun => value as Sun;

function assertTaxBps(taxBps: bigint): void {
  if (taxBps < 0n || taxBps > UDAWG_V2.taxCapBps) {
    throw new RangeError(`taxBps out of range (0..100): ${taxBps.toString()}`);
  }
}

/**
 * Computes `TronStakeV2.reserve()`: `liquid + frozen + unfreezing`.
 *
 * @param state - Same-block TRX reserve buckets in sun.
 * @returns Total backing reserve in sun.
 */
export function udawgV2TotalReserveSun(
  state: Pick<UdawgV2State, "liquidSun" | "frozenSun" | "unfreezingSun">,
): Sun {
  if (state.liquidSun < 0n || state.frozenSun < 0n || state.unfreezingSun < 0n) {
    throw new RangeError("reserve buckets must not be negative");
  }
  return toSunCast(state.liquidSun + state.frozenSun + state.unfreezingSun);
}

/**
 * Mirrors `TronStakeV2.price()`: `(reserve * 10^18) / supply` (or `0n` when supply is zero).
 *
 * @param reserveSun - Total reserve in sun.
 * @param totalSupplyBase - Total UDAWG v2 supply in base units.
 * @returns Scaled TRX-per-token backing price (`10^18` unit).
 */
export function udawgV2PricePerToken(reserveSun: Sun, totalSupplyBase: UdawgBase): bigint {
  if (reserveSun < 0n || totalSupplyBase < 0n) {
    throw new RangeError("reserve and totalSupply must not be negative");
  }
  if (totalSupplyBase === 0n) {
    return 0n;
  }
  return (reserveSun * UDAWG_V2.priceUnit) / totalSupplyBase;
}

/**
 * Quotes `TronStakeV2.buy()` from a pre-deposit `state` snapshot.
 *
 * @param state - Reserve buckets before deposit, total supply, and active tax.
 * @param trxInSun - TRX sent with `buy()`, in sun.
 * @returns Gross mint, tax withheld, and net buyer tokens.
 */
export function quoteV2Buy(
  state: Pick<
    UdawgV2State,
    "liquidSun" | "frozenSun" | "unfreezingSun" | "totalSupplyBase" | "taxBps"
  >,
  trxInSun: Sun,
): UdawgV2BuyQuote {
  assertTaxBps(state.taxBps);
  if (trxInSun < 0n) {
    throw new RangeError("TRX in cannot be negative");
  }
  const baseReserve = udawgV2TotalReserveSun(state);
  if (baseReserve <= 0n || state.totalSupplyBase <= 0n) {
    throw new RangeError("reserve and total supply must be positive");
  }
  const gross = (trxInSun * state.totalSupplyBase) / baseReserve;
  const tax = (gross * state.taxBps) / UDAWG_V2.bpsDenominator;
  return {
    trxInSun,
    grossBase: base(gross),
    taxBase: base(tax),
    tokensOutBase: base(gross - tax),
  };
}

/**
 * Quotes `TronStakeV2.sell()` against total reserve and supply.
 *
 * @param state - Reserve buckets, total supply, and active tax.
 * @param udawgInBase - Gross UDAWG v2 submitted to `sell()`, in base units.
 * @returns Tax withheld, net burned tokens, and TRX paid out in sun.
 */
export function quoteV2Sell(
  state: Pick<
    UdawgV2State,
    "liquidSun" | "frozenSun" | "unfreezingSun" | "totalSupplyBase" | "taxBps"
  >,
  udawgInBase: UdawgBase,
): UdawgV2SellQuote {
  assertTaxBps(state.taxBps);
  if (udawgInBase < 0n) {
    throw new RangeError("UDAWG in cannot be negative");
  }
  if (state.totalSupplyBase <= 0n) {
    throw new RangeError("total supply must be positive");
  }
  const reserve = udawgV2TotalReserveSun(state);
  const tax = (udawgInBase * state.taxBps) / UDAWG_V2.bpsDenominator;
  const netBurned = udawgInBase - tax;
  if (netBurned > state.totalSupplyBase) {
    throw new RangeError("net burned amount exceeds total supply");
  }
  const trxOut = (reserve * netBurned) / state.totalSupplyBase;
  return {
    udawgInBase,
    taxBase: base(tax),
    netBurnedBase: base(netBurned),
    trxOutSun: toSunCast(trxOut),
  };
}

/**
 * Quotes the `UdawgV2` wallet-to-wallet transfer tax breakdown.
 *
 * @param udawgInBase - Gross transfer amount in base units.
 * @param taxBps - Active `UdawgV2.taxBps` (`0n` to `100n`).
 * @returns Tax credited to the holder pool and net amount delivered.
 */
export function quoteV2Transfer(udawgInBase: UdawgBase, taxBps: bigint): UdawgV2TransferQuote {
  assertTaxBps(taxBps);
  if (udawgInBase < 0n) {
    throw new RangeError("transfer amount cannot be negative");
  }
  const tax = (udawgInBase * taxBps) / UDAWG_V2.bpsDenominator;
  return {
    udawgInBase,
    taxBase: base(tax),
    receivedBase: base(udawgInBase - tax),
  };
}
