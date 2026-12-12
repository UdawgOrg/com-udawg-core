/** ==============================================================
 * 💎 UDAWG v1 HODL pool state
 * ---------------------------------------------------------------
 * Pool and supply values read from the UDAWG v1 contract to quote
 * holder reward claims and inflation.
 *
 * HOW TO RUN:
 *   import type { UdawgV1RewardState } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { UdawgBase } from "./udawg-base.js";

/** Global UDAWG v1 state inputs for `udawgV1PendingReward()`. */
export interface UdawgV1RewardState {
  /** Balance held by the UDAWG v1 contract reward pool, in base units. */
  readonly hodlSupplyBase: UdawgBase;
  /** Live `totalSupply()`, in base units. */
  readonly totalSupplyBase: UdawgBase;
  /** Live `claimPeriod()` duration, in seconds. */
  readonly claimPeriodSeconds: bigint;
}
