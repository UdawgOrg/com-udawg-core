/** ==============================================================
 * ⛓️ TRON network
 * ---------------------------------------------------------------
 * What a service needs to talk to one TRON network (ARCHITECTURE.md D25).
 *
 * HOW TO RUN:
 *   import type { TronNetwork } from "@udawgorg/core";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { TronNetworkName } from "./tron-network-name.js";

/** What a service needs to talk to one TRON network. */
export interface TronNetwork {
  /** The `TRON_NETWORK` value. */
  readonly name: TronNetworkName;
  /** Full node HTTP API, such as TronGrid. */
  readonly fullHost: string;
  /** Chain id as TronLink reports it, or `undefined` when the node sets it (`local`). */
  readonly chainId: string | undefined;
  /** UDAWG v1 on this network, or `undefined` until a local copy is deployed. */
  readonly udawgV1Address: string | undefined;
  /** Block explorer base URL, or `undefined` for `local`. */
  readonly explorer: string | undefined;
}
