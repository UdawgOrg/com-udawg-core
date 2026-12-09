/** ==============================================================
 * 💰 TRX and UDAWG units
 * ---------------------------------------------------------------
 * Converts decimal strings to base units and back, with separate
 * helpers for TRX (sun) and UDAWG base units. Both have 6 places,
 * and the branded types keep them from mixing.
 *
 * HOW TO RUN:
 *   import { toSun, fromSun, toUdawgBase, fromUdawgBase } from "@udawgorg/core";
 *   toSun("1.5"); // 1500000n as Sun
 *   fromUdawgBase(toUdawgBase("21000000")); // "21000000"
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Sun } from "../types/sun.js";
import type { UdawgBase } from "../types/udawg-base.js";
import { formatDecimal, parseDecimal } from "./decimal.js";

/** Decimal places of TRX: 1 TRX = 1,000,000 sun. */
export const TRX_DECIMALS = 6;

/** Decimal places of UDAWG v1: 1 UDAWG = 1,000,000 base units. */
export const UDAWG_DECIMALS = 6;

/** Sun in one TRX. */
export const SUN_PER_TRX = 1_000_000n as Sun;

/** Base units in one UDAWG. */
export const UDAWG_BASE_PER_UDAWG = 1_000_000n as UdawgBase;

/**
 * Brands a raw bigint read from TRON (a balance or `reserve()`) as sun.
 *
 * @param value - Sun as returned by the chain.
 * @returns The same value typed as `Sun`.
 */
export const sun = (value: bigint): Sun => value as Sun;

/**
 * Brands a raw bigint read from the UDAWG contract (a balance or `totalSupply()`) as base units.
 *
 * @param value - Base units as returned by the contract.
 * @returns The same value typed as `UdawgBase`.
 */
export const udawgBase = (value: bigint): UdawgBase => value as UdawgBase;

/**
 * Parses a TRX decimal string into sun.
 *
 * @param trx - Such as `"12.5"`.
 * @param rounding - `"exact"` (default) throws past 6 places; `"floor"` drops them.
 * @returns The amount in sun.
 */
export const toSun = (trx: string, rounding: "exact" | "floor" = "exact"): Sun =>
  parseDecimal(trx, TRX_DECIMALS, rounding) as Sun;

/**
 * Formats sun as a TRX decimal string.
 *
 * @param value - The amount in sun.
 * @returns Such as `"12.5"`.
 */
export const fromSun = (value: Sun): string => formatDecimal(value, TRX_DECIMALS);

/**
 * Parses a UDAWG decimal string into base units.
 *
 * @param udawg - Such as `"21000000"`.
 * @param rounding - `"exact"` (default) throws past 6 places; `"floor"` drops them.
 * @returns The amount in UDAWG base units.
 */
export const toUdawgBase = (udawg: string, rounding: "exact" | "floor" = "exact"): UdawgBase =>
  parseDecimal(udawg, UDAWG_DECIMALS, rounding) as UdawgBase;

/**
 * Formats UDAWG base units as a UDAWG decimal string.
 *
 * @param value - The amount in base units.
 * @returns Such as `"21000000"`.
 */
export const fromUdawgBase = (value: UdawgBase): string => formatDecimal(value, UDAWG_DECIMALS);
