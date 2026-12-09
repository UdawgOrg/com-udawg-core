/** ==============================================================
 * 💸 SellQuote
 * ---------------------------------------------------------------
 * The result of `quoteSell`: the TRX paid out and where the fee
 * goes.
 *
 * HOW TO RUN:
 *   import { quoteSell, type SellQuote } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Sun } from "./sun.js";
import type { UdawgBase } from "./udawg-base.js";

/**
 * A UDAWG v1 `sell(amount)` quote (TOKEN-AND-CONTRACTS.md §1.3 and §1.4).
 */
export interface SellQuote {
  /** UDAWG passed to `sell()`. */
  readonly udawgInBase: UdawgBase;
  /** `amount × sellFees ÷ 10,000`. */
  readonly feeBase: UdawgBase;
  /** `amount − fee`. */
  readonly netBase: UdawgBase;
  /** TRX paid to the seller: `reserve × net ÷ totalSupply`. */
  readonly trxOutSun: Sun;
  /** 60% of the fee, transferred to the owner. Zero when the owner is renounced. */
  readonly ownerBase: UdawgBase;
  /** 20% of the fee, added to the HODL pool. Zero when the owner is renounced. */
  readonly poolBase: UdawgBase;
  /** Burned: `net` plus the rest of the fee, or the whole amount when the owner is renounced. */
  readonly burnedBase: UdawgBase;
}
