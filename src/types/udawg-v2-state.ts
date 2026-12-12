/** ==============================================================
 * ⚡ UDAWG v2 state snapshot
 * ---------------------------------------------------------------
 * Same-block contract reads needed to quote UDAWG v2 swaps, backing
 * price, and freeze target.
 *
 * HOW TO RUN:
 *   import type { UdawgV2State } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Sun } from "./sun.js";
import type { UdawgBase } from "./udawg-base.js";

/** Same-block contract reads from `TronStakeV2`, `UdawgV2`, and `TRC20Stakeable`. */
export interface UdawgV2State {
  /** Liquid TRX held by `TronStakeV2`, in sun. */
  readonly liquidSun: Sun;
  /** TRX currently staked into TRON Stake 2.0, in sun. */
  readonly frozenSun: Sun;
  /** Pending Stake 2.0 unfreeze amount, in sun. */
  readonly unfreezingSun: Sun;
  /** Live `UdawgV2.totalSupply()`, in base units. */
  readonly totalSupplyBase: UdawgBase;
  /** Live `TRC20Stakeable.stakedSupply()`, in base units. */
  readonly stakedSupplyBase: UdawgBase;
  /** Active transfer/trade tax in basis points (`0n` to `100n`). */
  readonly taxBps: bigint;
}
