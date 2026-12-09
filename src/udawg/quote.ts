/** ==============================================================
 * 🧮 UDAWG v1 quotes
 * ---------------------------------------------------------------
 * Mirrors the UDAWG v1 `buy()` and `sell()` maths from
 * TOKEN-AND-CONTRACTS.md §1.3 and the 60/20/20 fee routing from
 * §1.4, in `bigint` integer division like the contract. Read the
 * state in the same block as the quote.
 *
 * HOW TO RUN:
 *   import { quoteBuy, quoteSell, toSun } from "@udawgorg/core";
 *   quoteBuy(state, toSun("100")).buyerBase;
 *   quoteSell(state, udawgBase(balance)).trxOutSun;
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { BuyQuote } from "../types/buy-quote.js";
import type { SellQuote } from "../types/sell-quote.js";
import type { Sun } from "../types/sun.js";
import type { UdawgBase } from "../types/udawg-base.js";
import type { UdawgV1State } from "../types/udawg-v1-state.js";
import { UDAWG_V1 } from "./constants.js";

const base = (value: bigint): UdawgBase => value as UdawgBase;

/**
 * Rejects state the maths cannot use.
 *
 * @param state - Contract reads.
 * @param fee - The fee in basis points that this quote uses.
 */
function assertState(state: UdawgV1State, fee: bigint): void {
  if (state.reserveSun <= 0n || state.totalSupplyBase <= 0n) {
    throw new RangeError("reserve and total supply must be positive");
  }
  if (fee < 0n || fee > UDAWG_V1.feeDenominator) {
    throw new RangeError(`fee out of range: ${fee.toString()}`);
  }
}

/**
 * Quotes `buy()` for an amount of TRX.
 *
 * @param state - `reserve()` before the deposit, `totalSupply()`, and the live `buyFees()`.
 * @param trxInSun - TRX sent with the call.
 * @returns What the buyer, the owner, and the pool receive, and what stays unminted.
 */
export function quoteBuy(state: UdawgV1State, trxInSun: Sun): BuyQuote {
  assertState(state, state.buyFeeBps);
  if (trxInSun < 0n) {
    throw new RangeError("TRX in cannot be negative");
  }
  const gross = (trxInSun * state.totalSupplyBase) / state.reserveSun;
  const fee = (gross * state.buyFeeBps) / UDAWG_V1.feeDenominator;
  const net = gross - fee;
  const bonus = trxInSun > 0n && trxInSun % UDAWG_V1.bonusBuyStepSun === 0n ? net / 100n : 0n;
  const owner = (fee * UDAWG_V1.ownerFeePercent) / 100n;
  const pool = (fee * UDAWG_V1.poolFeePercent) / 100n;
  return {
    trxInSun,
    grossBase: base(gross),
    feeBase: base(fee),
    buyerBase: base(net + bonus),
    bonusBase: base(bonus),
    ownerBase: base(owner),
    poolBase: base(pool),
    unmintedBase: base(fee - owner - pool),
  };
}

/**
 * Quotes `sell(amount)` for an amount of UDAWG.
 *
 * @param state - `reserve()`, `totalSupply()`, the live `sellFees()`, and whether the owner is renounced.
 * @param udawgInBase - UDAWG passed to `sell()`.
 * @returns The TRX paid out, and where the fee goes.
 */
export function quoteSell(state: UdawgV1State, udawgInBase: UdawgBase): SellQuote {
  assertState(state, state.sellFeeBps);
  if (udawgInBase < 0n) {
    throw new RangeError("UDAWG in cannot be negative");
  }
  const fee = (udawgInBase * state.sellFeeBps) / UDAWG_V1.feeDenominator;
  const net = udawgInBase - fee;
  const trxOut = ((state.reserveSun * net) / state.totalSupplyBase) as Sun;
  if (state.ownerRenounced === true) {
    return {
      udawgInBase,
      feeBase: base(fee),
      netBase: base(net),
      trxOutSun: trxOut,
      ownerBase: base(0n),
      poolBase: base(0n),
      burnedBase: udawgInBase,
    };
  }
  const owner = (fee * UDAWG_V1.ownerFeePercent) / 100n;
  const pool = (fee * UDAWG_V1.poolFeePercent) / 100n;
  return {
    udawgInBase,
    feeBase: base(fee),
    netBase: base(net),
    trxOutSun: trxOut,
    ownerBase: base(owner),
    poolBase: base(pool),
    burnedBase: base(udawgInBase - owner - pool),
  };
}

/**
 * Prices UDAWG in sun per 10^12 UDAWG ("per trillion", TOKEN-AND-CONTRACTS.md §2 rule 4).
 *
 * @param reserveSun - `reserve()`.
 * @param totalSupplyBase - `totalSupply()`.
 * @returns Sun for one trillion whole UDAWG, rounded down.
 */
export function priceSunPerTrillion(reserveSun: Sun, totalSupplyBase: UdawgBase): Sun {
  if (totalSupplyBase <= 0n) {
    throw new RangeError("total supply must be positive");
  }
  return ((reserveSun * 10n ** 12n * 10n ** BigInt(UDAWG_V1.decimals)) / totalSupplyBase) as Sun;
}

/**
 * The TRX value of an amount of UDAWG at the current price, before any fee.
 *
 * @param reserveSun - `reserve()`.
 * @param totalSupplyBase - `totalSupply()`.
 * @param udawg - The amount in base units.
 * @returns `amount × reserve ÷ totalSupply` in sun, rounded down.
 */
export function udawgValueInSun(
  reserveSun: Sun,
  totalSupplyBase: UdawgBase,
  udawg: UdawgBase,
): Sun {
  if (totalSupplyBase <= 0n) {
    throw new RangeError("total supply must be positive");
  }
  return ((udawg * reserveSun) / totalSupplyBase) as Sun;
}
