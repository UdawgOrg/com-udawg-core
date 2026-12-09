/** ==============================================================
 * 🐶 UDAWG v1 constants
 * ---------------------------------------------------------------
 * The fixed facts of the live, immutable UDAWG v1 contract from
 * TOKEN-AND-CONTRACTS.md §1.1 and §1.2.
 *
 * HOW TO RUN:
 *   import { UDAWG_V1 } from "@udawgorg/core";
 *   UDAWG_V1.address; // "TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3k"
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * UDAWG v1 on TRON mainnet. The contract is not a proxy and never changes.
 */
export const UDAWG_V1 = Object.freeze({
  /** Contract address. */
  address: "TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3k",
  /** Creator, which also signs the energy sponsorship settings (D15). */
  creator: "TWKUfeAWJTsXjhoQx4p3spP3ySSsR2oZhd",
  /** Token decimals. */
  decimals: 6,
  /** `basisPoint` is 4, so fees are parts of 10,000. */
  feeDenominator: 10_000n,
  /** `claimPeriod` in seconds (one day). */
  claimPeriodSeconds: 86_400n,
  /** `launchTime` (2022-10-31) in Unix seconds. */
  launchTime: 1_667_241_000n,
  /** Share of every fee that goes to the owner, in percent. */
  ownerFeePercent: 60n,
  /** Share of every fee that goes to the HODL pool, in percent. */
  poolFeePercent: 20n,
  /** A buy of an exact multiple of this many sun gets the 1% bonus (quirk Q3). */
  bonusBuyStepSun: 108_000_000n,
});
