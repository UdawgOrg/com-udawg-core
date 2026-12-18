/** ==============================================================
 * 🎯 Platform activity kind
 * ---------------------------------------------------------------
 * Discriminator stored on `com-udawg-api-db.activities.kind`
 * (ARCHITECTURE.md §3.2).
 *
 * HOW TO RUN:
 *   import type { ActivityKind } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** Product action category tracked in `com-udawg-api-db.activities`. */
export type ActivityKind = "event" | "lottery" | "transfer";
