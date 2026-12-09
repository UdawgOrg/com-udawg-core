/** ==============================================================
 * 📦 @udawgorg/core
 * ---------------------------------------------------------------
 * Public entry: TRON address checks, verifyMessageV2, BigInt TRX
 * and UDAWG units, and the UDAWG v1 quote helpers.
 *
 * HOW TO RUN:
 *   import { toSun, quoteBuy, verifyMessageV2 } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * Public entry of the UpDawg shared library. Every amount is a `bigint`.
 *
 * @example
 * ```ts
 * import { toSun, quoteBuy } from "@udawgorg/core";
 * ```
 *
 * @packageDocumentation
 */
export type {
  BuyQuote,
  SellQuote,
  Sun,
  TronAddress,
  UdawgBase,
  UdawgV1State,
} from "./types/index.js";
export {
  isTronAddress,
  normalizeTronAddress,
  TRON_ADDRESS_PREFIX,
  tronAddressFromBytes,
  tronAddressToHex,
} from "./address/tron-address.js";
export {
  hashMessageV2,
  recoverMessageV2Address,
  TRON_MESSAGE_PREFIX,
  verifyMessageV2,
} from "./address/verify-message-v2.js";
export {
  fromSun,
  fromUdawgBase,
  sun,
  SUN_PER_TRX,
  toSun,
  toUdawgBase,
  TRX_DECIMALS,
  UDAWG_BASE_PER_UDAWG,
  UDAWG_DECIMALS,
  udawgBase,
} from "./money/units.js";
export { UDAWG_V1 } from "./udawg/constants.js";
export { udawgV1FeeTier } from "./udawg/fee-tier.js";
export { priceSunPerTrillion, quoteBuy, quoteSell, udawgValueInSun } from "./udawg/quote.js";
