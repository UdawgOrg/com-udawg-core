/** ==============================================================
 * 📊 UdawgV1State
 * ---------------------------------------------------------------
 * The UDAWG v1 contract reads a quote needs: `reserve()`,
 * `totalSupply()`, and the live `buyFees()` / `sellFees()`.
 *
 * HOW TO RUN:
 *   import { quoteBuy, type UdawgV1State } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Sun } from "./sun.js";
import type { UdawgBase } from "./udawg-base.js";

/**
 * Contract state read in the same block as the quote (TOKEN-AND-CONTRACTS.md §2 rule 3).
 */
export interface UdawgV1State {
  /** `reserve()`: the TRX the contract holds, in sun. */
  readonly reserveSun: Sun;
  /** `totalSupply()`: circulating supply plus the HODL pool, in base units. */
  readonly totalSupplyBase: UdawgBase;
  /** `buyFees()`: the live buy fee in basis points of 10,000. */
  readonly buyFeeBps: bigint;
  /** `sellFees()`: the live sell fee in basis points of 10,000. */
  readonly sellFeeBps: bigint;
  /** `owner()` is the zero address, so a sell burns the whole amount. Defaults to false. */
  readonly ownerRenounced?: boolean;
}
