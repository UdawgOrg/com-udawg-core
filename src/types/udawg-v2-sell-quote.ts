/** ==============================================================
 * 🔴 UDAWG v2 sell quote
 * ---------------------------------------------------------------
 * Result of quoting `TronStakeV2.sell()` against total reserve and
 * supply after applying `UdawgV2` transfer tax.
 *
 * HOW TO RUN:
 *   import type { UdawgV2SellQuote } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Sun } from "./sun.js";
import type { UdawgBase } from "./udawg-base.js";

/** Result returned by `quoteV2Sell()`. */
export interface UdawgV2SellQuote {
  /** Gross UDAWG v2 submitted to `sell()`, in base units. */
  readonly udawgInBase: UdawgBase;
  /** Tax withheld on the sell, in base units. */
  readonly taxBase: UdawgBase;
  /** Net UDAWG v2 burned (`udawgInBase - taxBase`), in base units. */
  readonly netBurnedBase: UdawgBase;
  /** TRX paid out from `TronStakeV2` liquid reserve, in sun. */
  readonly trxOutSun: Sun;
}
