/** ==============================================================
 * 🧩 Shared DTO enums and runtime guards
 * ---------------------------------------------------------------
 * Canonical literal arrays and type-guard helpers matching
 * ARCHITECTURE.md §3.1, §3.2, and §3.4 across auth, API, and
 * frontend packages without duplicating literals.
 *
 * HOW TO RUN:
 *   import { IDENTITY_PROVIDERS, isUserRole } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { ActivityChannel } from "../types/activity-channel.js";
import type { ActivityEntryRole } from "../types/activity-entry-role.js";
import type { ActivityKind } from "../types/activity-kind.js";
import type { IdentityProvider } from "../types/identity-provider.js";
import type { LegacyStatementType } from "../types/legacy-statement-type.js";
import type { PointCurrency } from "../types/point-currency.js";
import type { UserRole } from "../types/user-role.js";
import type { UserStatus } from "../types/user-status.js";

/** Valid `com-udawg-auth-db.users.role` values. */
export const USER_ROLES = ["user", "moderator", "superadmin"] as const;

/** Valid `com-udawg-auth-db.users.status` values. */
export const USER_STATUSES = ["active", "banned"] as const;

/** Valid `com-udawg-auth-db.identityLinks.provider` values. */
export const IDENTITY_PROVIDERS = [
  "tron",
  "telegram",
  "discord",
  "x",
  "tronforum",
  "oauth",
  "email",
  "passkey",
] as const;

/** Valid `com-udawg-api-db.activities.kind` values. */
export const ACTIVITY_KINDS = ["event", "lottery", "transfer"] as const;

/** Valid `com-udawg-api-db.activities.channel` values. */
export const ACTIVITY_CHANNELS = ["web", "telegram", "discord"] as const;

/** Valid `com-udawg-api-db.activityEntries.role` values. */
export const ACTIVITY_ENTRY_ROLES = ["join", "sponsor", "leg"] as const;

/** Valid `com-udawg-api-db.pointLedger.currency` values. */
export const POINT_CURRENCIES = ["rp", "xp"] as const;

/** Valid `com-udawg-legacy-bot-db.statement.type` values. */
export const LEGACY_STATEMENT_TYPES = [
  "DEPOSIT",
  "WITHDRAWAL",
  "TRANSFER",
  "LOTTERY_ENTRY",
  "LOTTERY_WINNING",
  "CREATOR_LOTTERY_REWARD",
  "BOOST_PURCHASE",
  "SPONSOR_LOTTERY",
  "SPONSOR_LEADERBOARD",
] as const;

function hasLiteral<const T extends readonly string[]>(
  allowed: T,
  value: unknown,
): value is T[number] {
  return typeof value === "string" && (allowed as readonly string[]).includes(value);
}

/**
 * Type guard for `UserRole`.
 *
 * @param value - Unknown input value.
 * @returns `true` when `value` is a supported auth user role.
 */
export function isUserRole(value: unknown): value is UserRole {
  return hasLiteral(USER_ROLES, value);
}

/**
 * Type guard for `UserStatus`.
 *
 * @param value - Unknown input value.
 * @returns `true` when `value` is a supported auth user status.
 */
export function isUserStatus(value: unknown): value is UserStatus {
  return hasLiteral(USER_STATUSES, value);
}

/**
 * Type guard for `IdentityProvider`.
 *
 * @param value - Unknown input value.
 * @returns `true` when `value` is a supported identity provider.
 */
export function isIdentityProvider(value: unknown): value is IdentityProvider {
  return hasLiteral(IDENTITY_PROVIDERS, value);
}

/**
 * Type guard for `ActivityKind`.
 *
 * @param value - Unknown input value.
 * @returns `true` when `value` is a supported platform activity kind.
 */
export function isActivityKind(value: unknown): value is ActivityKind {
  return hasLiteral(ACTIVITY_KINDS, value);
}

/**
 * Type guard for `ActivityChannel`.
 *
 * @param value - Unknown input value.
 * @returns `true` when `value` is a supported platform activity channel.
 */
export function isActivityChannel(value: unknown): value is ActivityChannel {
  return hasLiteral(ACTIVITY_CHANNELS, value);
}

/**
 * Type guard for `ActivityEntryRole`.
 *
 * @param value - Unknown input value.
 * @returns `true` when `value` is a supported activity entry role.
 */
export function isActivityEntryRole(value: unknown): value is ActivityEntryRole {
  return hasLiteral(ACTIVITY_ENTRY_ROLES, value);
}

/**
 * Type guard for `PointCurrency`.
 *
 * @param value - Unknown input value.
 * @returns `true` when `value` is a supported platform point currency.
 */
export function isPointCurrency(value: unknown): value is PointCurrency {
  return hasLiteral(POINT_CURRENCIES, value);
}

/**
 * Type guard for `LegacyStatementType`.
 *
 * @param value - Unknown input value.
 * @returns `true` when `value` is a supported archived bot statement type.
 */
export function isLegacyStatementType(value: unknown): value is LegacyStatementType {
  return hasLiteral(LEGACY_STATEMENT_TYPES, value);
}
