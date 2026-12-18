/** ==============================================================
 * 🧪 Public API test
 * ---------------------------------------------------------------
 * Consumer test for the package entry: one root export and no
 * deep imports.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2025-2026 © Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import * as api from "../../src/index.js";

const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")) as {
  name: string;
  exports: Record<string, unknown>;
  dependencies?: Record<string, string>;
};

describe("public API", () => {
  it("loads the package entry and keeps a single root export", () => {
    expect(Object.keys(api).sort()).toEqual(
      [
        "ACTIVITY_CHANNELS",
        "ACTIVITY_ENTRY_ROLES",
        "ACTIVITY_KINDS",
        "DATABASES",
        "IDENTITY_PROVIDERS",
        "LEGACY_STATEMENT_TYPES",
        "MONGO_USERS",
        "POINT_CURRENCIES",
        "SUN_PER_TRX",
        "TRON_ADDRESS_PREFIX",
        "TRON_MESSAGE_PREFIX",
        "TRON_NETWORKS",
        "TRON_NETWORK_NAMES",
        "TRX_DECIMALS",
        "UDAWG_BASE_PER_UDAWG",
        "UDAWG_DECIMALS",
        "UDAWG_V1",
        "UDAWG_V1_AIRDROP_BASE",
        "UDAWG_V1_INFLATION_DIVISOR",
        "UDAWG_V2",
        "USER_ROLES",
        "USER_STATUSES",
        "fromSun",
        "fromUdawgBase",
        "hashMessageV2",
        "isActivityChannel",
        "isActivityEntryRole",
        "isActivityKind",
        "isIdentityProvider",
        "isLegacyStatementType",
        "isPointCurrency",
        "isTronAddress",
        "isTronNetworkName",
        "isUserRole",
        "isUserStatus",
        "normalizeTronAddress",
        "parseTronNetwork",
        "priceSunPerTrillion",
        "quoteBuy",
        "quoteSell",
        "quoteV2Buy",
        "quoteV2Sell",
        "quoteV2Transfer",
        "recoverMessageV2Address",
        "resolveTronNetwork",
        "sun",
        "toSun",
        "toUdawgBase",
        "tronAddressFromBytes",
        "tronAddressToHex",
        "udawgBase",
        "udawgV1ExchangeValue",
        "udawgV1FeeTier",
        "udawgV1PendingReward",
        "udawgV1SupplyAfterClaim",
        "udawgV2BatchBountyCapBase",
        "udawgV2CreditRewardPerToken",
        "udawgV2EarnedSun",
        "udawgV2FreezeTargetSun",
        "udawgV2PricePerToken",
        "udawgV2RentCost",
        "udawgV2RentalSplit",
        "udawgV2StakeEarned",
        "udawgV2TotalReserveSun",
        "udawgValueInSun",
        "verifyMessageV2",
      ].sort(),
    );
    expect(typeof pkg.name).toBe("string");
    expect(pkg.name.length).toBeGreaterThan(0);
    expect(Object.keys(pkg.exports)).toEqual(["."]);
    expect(Object.keys(pkg.dependencies ?? {}).sort()).toEqual([
      "@noble/curves",
      "@noble/hashes",
      "@scure/base",
    ]);
  });

  it("rejects a deep import", () => {
    const deep = `${pkg.name}/src/base/index.js`;
    expect(() =>
      execFileSync(
        process.execPath,
        ["--input-type=module", "-e", `await import(${JSON.stringify(deep)})`],
        {
          stdio: "pipe",
        },
      ),
    ).toThrow();
  });
});
