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
export type { UdawgV1Account } from "./types/udawg-v1-account.js";
export type { UdawgV1RewardState } from "./types/udawg-v1-reward-state.js";
export type { UdawgV1Reward } from "./types/udawg-v1-reward.js";
export type { UdawgV2BuyQuote } from "./types/udawg-v2-buy-quote.js";
export type { UdawgV2RentQuote } from "./types/udawg-v2-rent-quote.js";
export type { UdawgV2RentalSplitInput } from "./types/udawg-v2-rental-split-input.js";
export type { UdawgV2RentalSplit } from "./types/udawg-v2-rental-split.js";
export type { UdawgV2RewardAccount } from "./types/udawg-v2-reward-account.js";
export type { UdawgV2RewardPool } from "./types/udawg-v2-reward-pool.js";
export type { UdawgV2SellQuote } from "./types/udawg-v2-sell-quote.js";
export type { UdawgV2StakeAccount } from "./types/udawg-v2-stake-account.js";
export type { UdawgV2StakePool } from "./types/udawg-v2-stake-pool.js";
export type { UdawgV2State } from "./types/udawg-v2-state.js";
export type { UdawgV2TransferQuote } from "./types/udawg-v2-transfer-quote.js";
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
export {
  UDAWG_V1_AIRDROP_BASE,
  UDAWG_V1_INFLATION_DIVISOR,
  udawgV1ExchangeValue,
  udawgV1PendingReward,
  udawgV1SupplyAfterClaim,
} from "./udawg/rewards.js";
export { UDAWG_V2 } from "./udawg-v2/constants.js";
export {
  quoteV2Buy,
  quoteV2Sell,
  quoteV2Transfer,
  udawgV2PricePerToken,
  udawgV2TotalReserveSun,
} from "./udawg-v2/quote.js";
export { udawgV2CreditRewardPerToken, udawgV2EarnedSun } from "./udawg-v2/rewards.js";
export {
  udawgV2BatchBountyCapBase,
  udawgV2FreezeTargetSun,
  udawgV2RentCost,
  udawgV2RentalSplit,
  udawgV2StakeEarned,
} from "./udawg-v2/staking.js";
