/** ==============================================================
 * 🍃 Database and user names (D20, D24)
 * ---------------------------------------------------------------
 * The four MongoDB databases and their users, named
 * `com-udawg-<owner>-db` and `com-udawg-<service>`. Each name is
 * the same in production, dev and local. Every service and the
 * migration import them from here instead of writing the strings.
 *
 * HOW TO RUN:
 *   import { DATABASES } from "@udawgorg/core";
 *   client.db(DATABASES.api);
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** The four databases on the one MongoDB process. */
export const DATABASES = Object.freeze({
  /** Written by `com-udawg-auth`: users, identity links, sessions, OAuth. */
  auth: "com-udawg-auth-db",
  /** Written by `com-udawg-api`: activities, ledger, reserve snapshots, audit log. */
  api: "com-udawg-api-db",
  /** Written by `com-udawg-analytics`: cookieless sessions, page views, events. */
  analytics: "com-udawg-analytics-db",
  /** Written once by `com-udawg-migrate`: the old Telegram bot's data, read by the API. */
  legacyBot: "com-udawg-legacy-bot-db",
} as const);

/** The MongoDB users, each named after the service that logs in with it. */
export const MONGO_USERS = Object.freeze({
  auth: "com-udawg-auth",
  api: "com-udawg-api",
  analytics: "com-udawg-analytics",
  migrate: "com-udawg-migrate",
  backup: "com-udawg-backup",
  metrics: "com-udawg-metrics",
  root: "com-udawg-root",
} as const);
