/** ==============================================================
 * ⛓️ TRON networks (D25)
 * ---------------------------------------------------------------
 * One table of the TRON networks the platform runs on, so every
 * service and app reads the same node, chain id, UDAWG v1 address
 * and explorer for its environment. `TRON_NETWORK` picks the row:
 * `mainnet` in production, `shasta` in the dev environment and
 * `local` (the private TRE node `com-udawg-tre`) on a laptop. Nile
 * is not used, because UDAWG v1 has no copy there.
 *
 * HOW TO RUN:
 *   import { resolveTronNetwork } from "@udawgorg/core";
 *   const net = resolveTronNetwork(process.env);
 *   net.fullHost; net.udawgV1Address;
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { isTronAddress } from "../address/tron-address.js";
import type { TronNetwork } from "../types/tron-network.js";
import type { TronNetworkName } from "../types/tron-network-name.js";

/** The networks `TRON_NETWORK` accepts. */
export const TRON_NETWORK_NAMES: readonly TronNetworkName[] = Object.freeze([
  "mainnet",
  "shasta",
  "local",
]);

/** The fixed rows. `local` gets its UDAWG v1 address from `UDAWG_V1_ADDRESS`. */
export const TRON_NETWORKS: Readonly<Record<TronNetworkName, TronNetwork>> = Object.freeze({
  mainnet: Object.freeze({
    name: "mainnet",
    fullHost: "https://api.trongrid.io",
    chainId: "0x2b6653dc",
    udawgV1Address: "TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3k",
    explorer: "https://tronscan.org",
  }),
  shasta: Object.freeze({
    name: "shasta",
    fullHost: "https://api.shasta.trongrid.io",
    chainId: "0x94a9059e",
    udawgV1Address: "TBLUAJ22D6TagPUXjqi5UmqEYx9RdfkiAX",
    explorer: "https://shasta.tronscan.org",
  }),
  local: Object.freeze({
    name: "local",
    fullHost: "http://localhost:8090",
    chainId: undefined,
    udawgV1Address: undefined,
    explorer: undefined,
  }),
});

/**
 * Tells whether a string names a supported network.
 * @param value - Any string.
 * @returns Whether it is `mainnet`, `shasta` or `local`.
 * @example
 * ```ts
 * isTronNetworkName("nile"); // false
 * ```
 */
export function isTronNetworkName(value: string): value is TronNetworkName {
  return (TRON_NETWORK_NAMES as readonly string[]).includes(value);
}

/**
 * Parses a `TRON_NETWORK` value. Blank is an error, never mainnet.
 * @param value - The raw value.
 * @returns The network name.
 * @throws When the value is missing or not supported.
 * @example
 * ```ts
 * parseTronNetwork(" Shasta "); // "shasta"
 * ```
 */
export function parseTronNetwork(value: string | undefined): TronNetworkName {
  const name = (value ?? "").trim().toLowerCase();
  if (!isTronNetworkName(name)) {
    throw new Error(
      `TRON_NETWORK must be one of ${TRON_NETWORK_NAMES.join(", ")}; got "${value ?? ""}"`,
    );
  }
  return name;
}

/**
 * Resolves the network for an environment. `TRON_NETWORK` is required.
 * `TRON_FULL_NODE_URL` overrides the node (for example a private TronGrid
 * endpoint), and `UDAWG_V1_ADDRESS` sets the local copy's address; it is
 * ignored on mainnet and Shasta, where the address is fixed.
 * @param env - Variables, such as `process.env`.
 * @returns The network.
 * @throws When `TRON_NETWORK` is missing or unknown, or an address is invalid.
 * @example
 * ```ts
 * resolveTronNetwork({ TRON_NETWORK: "shasta" }).udawgV1Address;
 * ```
 */
export function resolveTronNetwork(env: Readonly<Record<string, string | undefined>>): TronNetwork {
  const base = TRON_NETWORKS[parseTronNetwork(env.TRON_NETWORK)];
  const fullHost = env.TRON_FULL_NODE_URL?.trim() || base.fullHost;
  let udawgV1Address = base.udawgV1Address;
  const localAddress = env.UDAWG_V1_ADDRESS?.trim();
  if (base.name === "local" && localAddress) {
    if (!isTronAddress(localAddress)) {
      throw new Error(`UDAWG_V1_ADDRESS is not a TRON address: "${localAddress}"`);
    }
    udawgV1Address = localAddress;
  }
  return Object.freeze({ ...base, fullHost, udawgV1Address });
}
