/** ==============================================================
 * 🎁 UDAWG v2 reward pool snapshot
 * ---------------------------------------------------------------
 * Global accumulator state from `UdawgRewards` used to compute earned
 * TRX and reward-per-token updates.
 *
 * HOW TO RUN:
 *   import type { UdawgV2RewardPool } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { UdawgBase } from "./udawg-base.js";

/** Global state from `UdawgRewards` and `UdawgV2`. */
export interface UdawgV2RewardPool {
  /** Live `UdawgV2.totalSupply()`, in base units. */
  readonly totalSupplyBase: UdawgBase;
  /** Tokens held inside the contract reward/pool addresses (`totalSupply - rewardSupply`). */
  readonly contractPoolBase: UdawgBase;
  /** Global `rewardPerToken` accumulator scaled by `10^36`. */
  readonly rewardPerToken: bigint;
}
