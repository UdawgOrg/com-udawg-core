/** ==============================================================
 * 🧪 Unit tests: Shared DTO enums, type guards, and shapes
 * ---------------------------------------------------------------
 * Verifies ARCHITECTURE.md §3.1/§3.2/§3.4 enum tuples, predicates,
 * alignment with legacy migration statement types, and DTO typing.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it } from "vitest";
import {
  ACTIVITY_CHANNELS,
  ACTIVITY_ENTRY_ROLES,
  ACTIVITY_KINDS,
  IDENTITY_PROVIDERS,
  LEGACY_STATEMENT_TYPES,
  normalizeTronAddress,
  POINT_CURRENCIES,
  USER_ROLES,
  USER_STATUSES,
  isActivityChannel,
  isActivityEntryRole,
  isActivityKind,
  isIdentityProvider,
  isLegacyStatementType,
  isPointCurrency,
  isUserRole,
  isUserStatus,
  type ActivityDto,
  type ActivityEntryDto,
  type AdminAuditLogDto,
  type IdentityLinkDto,
  type LegacyStatementDto,
  type LegacyUserDto,
  type PointLedgerDto,
  type ReserveSnapshotDto,
  type UserDto,
  type UserInfoDto,
} from "../../src/index.js";
import { STATEMENT_TYPES } from "../../src/migrate/sanitize.js";

describe("shared DTO enums and guards", () => {
  it("matches every ARCHITECTURE.md enum literal set", () => {
    expect(USER_ROLES).toEqual(["user", "moderator", "superadmin"]);
    expect(USER_STATUSES).toEqual(["active", "banned"]);
    expect(IDENTITY_PROVIDERS).toEqual([
      "tron",
      "telegram",
      "discord",
      "x",
      "tronforum",
      "oauth",
      "email",
      "passkey",
    ]);
    expect(ACTIVITY_KINDS).toEqual(["event", "lottery", "transfer"]);
    expect(ACTIVITY_CHANNELS).toEqual(["web", "telegram", "discord"]);
    expect(ACTIVITY_ENTRY_ROLES).toEqual(["join", "sponsor", "leg"]);
    expect(POINT_CURRENCIES).toEqual(["rp", "xp"]);
    expect(LEGACY_STATEMENT_TYPES).toEqual(STATEMENT_TYPES);
  });

  it("validates valid enum strings and rejects invalid or non-string inputs", () => {
    for (const role of USER_ROLES) expect(isUserRole(role)).toBe(true);
    for (const status of USER_STATUSES) expect(isUserStatus(status)).toBe(true);
    for (const provider of IDENTITY_PROVIDERS) expect(isIdentityProvider(provider)).toBe(true);
    for (const kind of ACTIVITY_KINDS) expect(isActivityKind(kind)).toBe(true);
    for (const channel of ACTIVITY_CHANNELS) expect(isActivityChannel(channel)).toBe(true);
    for (const entryRole of ACTIVITY_ENTRY_ROLES) expect(isActivityEntryRole(entryRole)).toBe(true);
    for (const currency of POINT_CURRENCIES) expect(isPointCurrency(currency)).toBe(true);
    for (const statementType of LEGACY_STATEMENT_TYPES) {
      expect(isLegacyStatementType(statementType)).toBe(true);
    }

    expect(isUserRole("admin")).toBe(false);
    expect(isUserRole(null)).toBe(false);
    expect(isUserStatus("deleted")).toBe(false);
    expect(isIdentityProvider("github")).toBe(false);
    expect(isActivityKind("swap")).toBe(false);
    expect(isActivityChannel("sms")).toBe(false);
    expect(isActivityEntryRole("winner")).toBe(false);
    expect(isPointCurrency("usd")).toBe(false);
    expect(isLegacyStatementType("AIRDROP")).toBe(false);
  });

  it("supports constructing serializable Auth, Platform, and Legacy DTOs with string amounts", () => {
    const primaryAddress = normalizeTronAddress("TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3k");
    const user: UserDto = {
      id: "65f0a1b2c3d4e5f60718293a",
      handle: "udawg_founder",
      primaryAddress,
      telegramUserId: "123456789",
      name: "UpDawg Holder",
      role: "user",
      status: "active",
      joinedAt: "2026-01-01T00:00:00.000Z",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-02T00:00:00.000Z",
    };
    const link: IdentityLinkDto = {
      id: "65f0a1b2c3d4e5f60718293b",
      userId: user.id,
      provider: "tron",
      providerId: primaryAddress,
      linkedAt: "2026-01-01T00:00:00.000Z",
    };
    const info: UserInfoDto = {
      sub: user.id,
      primaryAddress: user.primaryAddress,
      name: user.name,
      role: user.role,
      providers: ["tron", "telegram"],
    };
    const activity: ActivityDto = {
      id: "65f0a1b2c3d4e5f60718293c",
      kind: "lottery",
      channel: "web",
      creatorUserId: user.id,
      status: "open",
      title: "Weekly Draw",
      asset: "TRX",
      amount: "100.000000",
      entryFee: "10.000000",
      prizeSharePercent: 90,
      botSharePercent: 10,
    };
    const entry: ActivityEntryDto = {
      id: "65f0a1b2c3d4e5f60718293d",
      activityId: activity.id,
      userId: user.id,
      role: "join",
      amount: "10.000000",
      createdAt: "2026-01-03T00:00:00.000Z",
    };
    const ledger: PointLedgerDto = {
      id: "65f0a1b2c3d4e5f60718293e",
      userId: user.id,
      currency: "xp",
      amount: "25",
      reason: "lottery.join",
      activityId: activity.id,
      createdAt: "2026-01-03T00:00:00.000Z",
    };
    const snapshot: ReserveSnapshotDto = {
      id: "65f0a1b2c3d4e5f60718293f",
      trxReserveSun: "1000000000",
      totalSupplyBase: "5000000000000",
      hodlSupplyBase: "1000000000000",
      priceSunPerTrillion: "200000000",
      capturedAt: "2026-01-03T00:00:00.000Z",
    };
    const audit: AdminAuditLogDto = {
      id: "65f0a1b2c3d4e5f607182940",
      actorId: user.id,
      targetUserId: null,
      action: "snapshot.sync",
      diff: "{}",
      createdAt: "2026-01-03T00:00:00.000Z",
    };
    const legacyUser: LegacyUserDto = {
      telegramUserId: "123456789",
      name: "legacy_holder",
      rp: "420",
      xp: "1337",
      level: 7,
      tronWallet: primaryAddress,
      botWalletBalanceTRX: "12.500000",
      depositsTrx: "50.000000",
      withdrawTrx: "37.500000",
    };
    const legacyStatement: LegacyStatementDto = {
      id: "stmt-1",
      telegramUserId: legacyUser.telegramUserId,
      type: "DEPOSIT",
      token: "TRX",
      amount: "50.000000",
      fee: "0",
    };

    expect(info.sub).toBe(user.id);
    expect(link.provider).toBe("tron");
    expect(entry.amount).toBe("10.000000");
    expect(ledger.currency).toBe("xp");
    expect(snapshot.trxReserveSun).toBe("1000000000");
    expect(audit.action).toBe("snapshot.sync");
    expect(legacyStatement.type).toBe("DEPOSIT");
  });
});
