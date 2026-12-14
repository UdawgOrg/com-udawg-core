/** ==============================================================
 * 🟢 UDAWG v2 buy quote
 * ---------------------------------------------------------------
 * Result of quoting `TronStakeV2.buy()` with the active `UdawgV2`
 * transfer tax applied to the minted amount.
 *
 * HOW TO RUN:
 *   import type { UdawgV2BuyQuote } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Sun } from "./sun.js";
import type { UdawgBase } from "./udawg-base.js";

/** Result returned by `quoteV2Buy()`. */
export interface UdawgV2BuyQuote {
  /** TRX sent into `buy()`, in sun. */
  readonly trxInSun: Sun;
  /** Gross tokens minted before tax, in base units. */
  readonly grossBase: UdawgBase;
  /** Tax portion credited to the holder pool, in base units. */
  readonly taxBase: UdawgBase;
  /** Net UDAWG v2 received by the buyer, in base units. */
  readonly tokensOutBase: UdawgBase;
}
