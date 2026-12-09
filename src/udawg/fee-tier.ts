/** ==============================================================
 * 🪜 UDAWG v1 fee tiers
 * ---------------------------------------------------------------
 * The reserve-tier table from TOKEN-AND-CONTRACTS.md §1.4. The
 * contract stores `buyFees` and `sellFees` and moves them to the
 * tier of its reserve after every buy and sell. A quote uses the
 * live `buyFees()` / `sellFees()`; this table estimates the tier
 * a reserve will land in.
 *
 * HOW TO RUN:
 *   import { udawgV1FeeTier, toSun } from "@udawgorg/core";
 *   udawgV1FeeTier(toSun("35345")); // { buyFeeBps: 50n, sellFeeBps: 500n }
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Sun } from "../types/sun.js";

const TRX = 1_000_000n;

/** Lower reserve bound of each tier in sun, with its buy and sell fee in basis points. */
const TIERS: readonly (readonly [bigint, bigint, bigint])[] = [
  [1_000_000_000n * TRX, 9n, 90n],
  [100_000_000n * TRX, 10n, 100n],
  [10_000_000n * TRX, 20n, 200n],
  [1_000_000n * TRX, 30n, 300n],
  [100_000n * TRX, 40n, 400n],
  [10_000n * TRX, 50n, 500n],
  [1_000n * TRX, 60n, 600n],
  [100n * TRX, 70n, 700n],
  [10n * TRX, 80n, 800n],
  [1n * TRX, 90n, 900n],
  [0n, 100n, 1_000n],
];

/**
 * Returns the buy and sell fee of the tier a reserve falls in. Each tier includes its lower bound.
 *
 * @param reserveSun - The contract's TRX balance in sun.
 * @returns The fees in basis points of 10,000.
 * @throws When the reserve is negative.
 */
export function udawgV1FeeTier(reserveSun: Sun): { buyFeeBps: bigint; sellFeeBps: bigint } {
  if (reserveSun < 0n) {
    throw new RangeError("reserve cannot be negative");
  }
  const [, buyFeeBps, sellFeeBps] = TIERS.find(([floor]) => reserveSun >= floor) ?? [
    0n,
    100n,
    1_000n,
  ];
  return { buyFeeBps, sellFeeBps };
}
