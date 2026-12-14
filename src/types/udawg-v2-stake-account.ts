/** ==============================================================
 * 🥩 UDAWG v2 stake account snapshot
 * ---------------------------------------------------------------
 * Per-staker balance and reward checkpoint from `TRC20Stakeable`.
 *
 * HOW TO RUN:
 *   import type { UdawgV2StakeAccount } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { UdawgBase } from "./udawg-base.js";

/** Per-staker state from `TRC20Stakeable`. */
export interface UdawgV2StakeAccount {
  /** Account's staked UDAWG v2 balance, in base units. */
  readonly stakedBase: UdawgBase;
  /** Unclaimed staked rewards already checkpointed, in base units. */
  readonly owedBase: UdawgBase;
  /** Account's checkpointed `paidRewardPerShare` scaled by `10^36`. */
  readonly paidRewardPerShare: bigint;
}
