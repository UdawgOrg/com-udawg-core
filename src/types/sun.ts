/** ==============================================================
 * 💧 Sun
 * ---------------------------------------------------------------
 * The TRX base unit (10^-6 TRX) as a branded bigint, so a TRX
 * amount never fits where a UDAWG amount is expected.
 *
 * HOW TO RUN:
 *   import { toSun, type Sun } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * A TRX amount in sun. Build one with `toSun` or `sun`, never by casting.
 */
export type Sun = bigint & { readonly __unit: "sun" };
