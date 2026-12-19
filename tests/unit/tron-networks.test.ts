/** ==============================================================
 * 🧪 TRON network and database name tests
 * ---------------------------------------------------------------
 * Pins the D25 network table (mainnet, Shasta, local; no Nile),
 * the `TRON_NETWORK` parser that never falls back to mainnet, and
 * the D24 database and user names.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it } from "vitest";
import {
  DATABASES,
  isTronAddress,
  MONGO_USERS,
  parseTronNetwork,
  resolveTronNetwork,
  TRON_NETWORK_NAMES,
  TRON_NETWORKS,
  UDAWG_V1,
} from "../../src/index.js";

describe("TRON networks (D25)", () => {
  it("knows mainnet, shasta and local, and not nile", () => {
    expect(TRON_NETWORK_NAMES).toEqual(["mainnet", "shasta", "local"]);
    expect(TRON_NETWORKS.mainnet.udawgV1Address).toBe(UDAWG_V1.address);
    expect(TRON_NETWORKS.shasta.udawgV1Address).toBe("TBLUAJ22D6TagPUXjqi5UmqEYx9RdfkiAX");
    expect(isTronAddress(TRON_NETWORKS.shasta.udawgV1Address ?? "")).toBe(true);
    expect(TRON_NETWORKS.mainnet.chainId).toBe("0x2b6653dc");
    expect(TRON_NETWORKS.shasta.chainId).toBe("0x94a9059e");
    expect(TRON_NETWORKS.local.fullHost).toBe("http://localhost:8090");
  });

  it("parses case and spaces, and refuses blank or unknown values", () => {
    expect(parseTronNetwork(" Shasta ")).toBe("shasta");
    expect(() => parseTronNetwork(undefined)).toThrow(/TRON_NETWORK/);
    expect(() => parseTronNetwork("")).toThrow(/TRON_NETWORK/);
    expect(() => parseTronNetwork("nile")).toThrow(/nile/);
  });

  it("applies the node override and the local UDAWG address only", () => {
    const local = resolveTronNetwork({
      TRON_NETWORK: "local",
      UDAWG_V1_ADDRESS: "TBLUAJ22D6TagPUXjqi5UmqEYx9RdfkiAX",
    });
    expect(local.udawgV1Address).toBe("TBLUAJ22D6TagPUXjqi5UmqEYx9RdfkiAX");
    const main = resolveTronNetwork({
      TRON_NETWORK: "mainnet",
      TRON_FULL_NODE_URL: "https://example.invalid",
      UDAWG_V1_ADDRESS: "TBLUAJ22D6TagPUXjqi5UmqEYx9RdfkiAX",
    });
    expect(main.fullHost).toBe("https://example.invalid");
    expect(main.udawgV1Address).toBe(UDAWG_V1.address);
    expect(resolveTronNetwork({ TRON_NETWORK: "local" }).udawgV1Address).toBeUndefined();
    expect(() => resolveTronNetwork({ TRON_NETWORK: "local", UDAWG_V1_ADDRESS: "nope" })).toThrow(
      /UDAWG_V1_ADDRESS/,
    );
  });
});

describe("database names (D24)", () => {
  it("names every database com-udawg-<owner>-db and every user after its service", () => {
    expect(Object.values(DATABASES)).toEqual([
      "com-udawg-auth-db",
      "com-udawg-api-db",
      "com-udawg-analytics-db",
      "com-udawg-legacy-bot-db",
    ]);
    for (const user of Object.values(MONGO_USERS)) expect(user).toMatch(/^com-udawg-[a-z]+$/);
    expect(MONGO_USERS.metrics).toBe("com-udawg-metrics");
  });
});
