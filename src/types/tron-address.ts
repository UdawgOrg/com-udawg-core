/** ==============================================================
 * 🏷️ TronAddress
 * ---------------------------------------------------------------
 * A checked TRON base58 address (`T…`) as a branded string. Only
 * `normalizeTronAddress` produces one.
 *
 * HOW TO RUN:
 *   import { normalizeTronAddress, type TronAddress } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * A base58check TRON mainnet address whose checksum and `0x41` prefix were verified.
 */
export type TronAddress = string & { readonly __brand: "tron-address" };
