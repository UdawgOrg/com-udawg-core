/** ==============================================================
 * 💎 UDAWG v1 holder reward snapshot
 * ---------------------------------------------------------------
 * Balance and last claim timestamp needed to quote `_claimReward()`
 * in the UDAWG v1 token contract.
 *
 * HOW TO RUN:
 *   import type { UdawgV1Account } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { UdawgBase } from "./udawg-base.js";

/** Holder inputs for `udawgV1PendingReward()`. */
export interface UdawgV1Account {
  /** Holder's token balance, in base units (`10^-6` UDAWG). */
  readonly balanceBase: UdawgBase;
  /** Unix timestamp (seconds) of the holder's previous claim, or `0n` if unclaimed. */
  readonly prevClaimSeconds: bigint;
}
