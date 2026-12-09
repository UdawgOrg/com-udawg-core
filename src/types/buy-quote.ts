/** ==============================================================
 * 🛒 BuyQuote
 * ---------------------------------------------------------------
 * The result of `quoteBuy`: what `buy()` mints, to whom, and what
 * stays unminted.
 *
 * HOW TO RUN:
 *   import { quoteBuy, type BuyQuote } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Sun } from "./sun.js";
import type { UdawgBase } from "./udawg-base.js";

/**
 * A UDAWG v1 `buy()` quote (TOKEN-AND-CONTRACTS.md §1.3 and §1.4).
 */
export interface BuyQuote {
  /** TRX sent with `buy()`. */
  readonly trxInSun: Sun;
  /** `amount × totalSupply ÷ reserve` before the fee. */
  readonly grossBase: UdawgBase;
  /** `gross × buyFees ÷ 10,000`. */
  readonly feeBase: UdawgBase;
  /** What the buyer receives: `gross − fee`, plus `bonusBase`. */
  readonly buyerBase: UdawgBase;
  /** The 1% extra on a buy that is an exact multiple of 108 TRX (quirk Q3), else zero. */
  readonly bonusBase: UdawgBase;
  /** 60% of the fee, minted to the owner. */
  readonly ownerBase: UdawgBase;
  /** 20% of the fee, added to the HODL pool. */
  readonly poolBase: UdawgBase;
  /** The rest of the fee, never minted, which lifts the price. */
  readonly unmintedBase: UdawgBase;
}
