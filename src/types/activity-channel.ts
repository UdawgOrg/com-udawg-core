/** ==============================================================
 * 📡 Platform activity channel
 * ---------------------------------------------------------------
 * Originating surface stored on `com-udawg-api-db.activities.channel`
 * (ARCHITECTURE.md §3.2).
 *
 * HOW TO RUN:
 *   import type { ActivityChannel } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** Client adapter channel that initiated a platform activity. */
export type ActivityChannel = "web" | "telegram" | "discord";
