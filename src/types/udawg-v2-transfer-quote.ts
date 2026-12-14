/** ==============================================================
 * ↔️ UDAWG v2 transfer quote
 * ---------------------------------------------------------------
 * Wallet-to-wallet transfer tax breakdown for `UdawgV2.transfer()`.
 * Transfers involving zero address, token pool, or stake contract are
 * tax-exempt; caller determines applicability.
 *
 * HOW TO RUN:
 *   import type { UdawgV2TransferQuote } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { UdawgBase } from "./udawg-base.js";

/** Result returned by `quoteV2Transfer()`. */
export interface UdawgV2TransferQuote {
  /** Gross transfer amount submitted, in base units. */
  readonly udawgInBase: UdawgBase;
  /** Tax portion credited to the holder pool, in base units. */
  readonly taxBase: UdawgBase;
  /** Net amount delivered to the recipient, in base units. */
  readonly receivedBase: UdawgBase;
}
