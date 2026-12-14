/** ==============================================================
 * 📌 UDAWG v2 constants
 * ---------------------------------------------------------------
 * Immutable parameters and caps from `UdawgV2`, `UdawgRewards`,
 * `TronStakeV2`, and `TRC20Stakeable` (TOKEN-AND-CONTRACTS.md §6).
 *
 * HOW TO RUN:
 *   import { UDAWG_V2 } from "@udawgorg/core";
 *   UDAWG_V2.defaultTaxBps; // 10n (0.1%)
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Sun } from "../types/sun.js";

/** Constants pinned in the deployed UDAWG v2 contract suite. */
export const UDAWG_V2 = {
  /** Decimals matched across v1, v2, and TRX (`10^6`). */
  decimals: 6,
  /** Basis-point denominator (`10_000n === 100%`). */
  bpsDenominator: 10_000n,
  /** Hard transfer/trade tax ceiling (`100n === 1%`). */
  taxCapBps: 100n,
  /** Default transfer/trade tax set at deployment (`10n === 0.1%`). */
  defaultTaxBps: 10n,
  /** Precision multiplier for `rewardPerToken` and `rewardPerShare` (`10^36`). */
  accPrecision: 10n ** 36n,
  /** Scaling factor returned by `TronStakeV2.price()` (`10^18`). */
  priceUnit: 10n ** 18n,
  /** Minimum delay between rental/freeze keeper batches (12 hours). */
  batchIntervalSeconds: 43_200n,
  /** Maximum active unfreeze slots per contract (`MAX_SLOTS = 30`). */
  maxSlots: 30n,
  /** TRON Stake 2.0 unfreeze cooldown duration (14 days in seconds). */
  unfreezeWaitSeconds: 1_209_600n,
  /** Maximum energy rental duration accepted by `TronStakeV2.rent()` (14 days). */
  maxRentDays: 14n,
  /** Minimum share of rental revenue left unminted to raise backing (`1_000n === 10%`). */
  minNeverMintBps: 1_000n,
  /** Maximum keeper bounty share on minted rental rewards (`200n === 2%`). */
  maxBountyBps: 200n,
  /** Cooldown period for `TRC20Stakeable` unstakes (15 days in seconds). */
  unstakeDelaySeconds: 1_296_000n,
  /** Default minimum liquid TRX floor (`2_000n === 20%`). */
  defaultLiquidFloorBps: 2_000n,
  /** Default share of rental income never minted (`2_000n === 20%`). */
  defaultNeverMintBps: 2_000n,
  /** Default keeper batch bounty (`100n === 1%`). */
  defaultBountyBps: 100n,
  /** Default per-batch keeper bounty cap (`10 TRX` in sun). */
  defaultBountyCapSun: 10_000_000n as Sun,
} as const;
