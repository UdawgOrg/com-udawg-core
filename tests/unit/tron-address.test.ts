/** ==============================================================
 * 🧪 TRON addresses
 * ---------------------------------------------------------------
 * isTronAddress, normalizeTronAddress and tronAddressToHex agree
 * with TronWeb's address helpers and reject broken input.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { TronWeb } from "tronweb";
import { describe, expect, it } from "vitest";
import {
  isTronAddress,
  normalizeTronAddress,
  tronAddressFromBytes,
  tronAddressToHex,
  UDAWG_V1,
} from "../../src/index.js";

const keys = ["11", "22", "7f", "a5"].map((byte) => byte.repeat(32));

describe("TRON addresses", () => {
  it("accepts the live UDAWG v1 and creator addresses", () => {
    expect(isTronAddress(UDAWG_V1.address)).toBe(true);
    expect(isTronAddress(UDAWG_V1.creator)).toBe(true);
  });

  it("matches TronWeb for base58, 41-hex and 0x forms", () => {
    for (const key of keys) {
      const base58 = TronWeb.address.fromPrivateKey(key);
      if (base58 === false) {
        throw new Error("TronWeb could not derive an address");
      }
      const hex = TronWeb.address.toHex(base58).toLowerCase();
      expect(tronAddressToHex(base58)).toBe(hex);
      expect(normalizeTronAddress(hex)).toBe(base58);
      expect(normalizeTronAddress(hex.toUpperCase())).toBe(base58);
      expect(normalizeTronAddress(`0x${hex.slice(2)}`)).toBe(base58);
      expect(normalizeTronAddress(`  ${base58}\n`)).toBe(base58);
    }
  });

  it("rejects a broken checksum, a wrong prefix, and junk", () => {
    const flipped = `${UDAWG_V1.address.slice(0, -1)}${UDAWG_V1.address.endsWith("k") ? "m" : "k"}`;
    for (const bad of [
      flipped,
      "",
      "T",
      "0x1234",
      `42${"00".repeat(20)}`,
      "TFLBD1LgA9aqeJqiiUnHAd9q3CUpqvop3",
    ]) {
      expect(isTronAddress(bad)).toBe(false);
      expect(() => normalizeTronAddress(bad)).toThrow(RangeError);
      expect(() => tronAddressToHex(bad)).toThrow(RangeError);
    }
  });

  it("encodes only 21 bytes that start with 0x41", () => {
    expect(() => tronAddressFromBytes(new Uint8Array(20))).toThrow(RangeError);
    expect(() => tronAddressFromBytes(new Uint8Array(21))).toThrow(RangeError);
  });
});
