/** ==============================================================
 * 🐶 UdawgBase
 * ---------------------------------------------------------------
 * The UDAWG base unit (10^-6 UDAWG) as a branded bigint, so a
 * UDAWG amount never fits where a TRX amount is expected.
 *
 * HOW TO RUN:
 *   import { toUdawgBase, type UdawgBase } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * A UDAWG amount in base units. Build one with `toUdawgBase` or `udawgBase`.
 */
export type UdawgBase = bigint & { readonly __unit: "udawg-base" };
