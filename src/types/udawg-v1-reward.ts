/** ==============================================================
 * 💎 UDAWG v1 holder reward breakdown
 * ---------------------------------------------------------------
 * Pool transfer, inflation mint, and combined holder credit from
 * UDAWG v1 `_claimReward()`.
 *
 * HOW TO RUN:
 *   import type { UdawgV1Reward } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { UdawgBase } from "./udawg-base.js";

/** Result returned by `udawgV1PendingReward()`. */
export interface UdawgV1Reward {
  /** Tokens moved from the contract HODL pool to the holder. */
  readonly fromPoolBase: UdawgBase;
  /** Newly minted inflation (`reward / 10_000n`) added to `totalSupply`. */
  readonly inflationBase: UdawgBase;
  /** Total tokens credited to the holder (`fromPoolBase + inflationBase`). */
  readonly mintedBase: UdawgBase;
}
