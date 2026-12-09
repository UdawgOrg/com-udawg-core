/** ==============================================================
 * 🧪 verifyMessageV2
 * ---------------------------------------------------------------
 * Signatures made by TronWeb's signMessageV2 recover to the
 * signer here, and anything else fails without throwing.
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
import { recoverMessageV2Address, tronAddressToHex, verifyMessageV2 } from "../../src/index.js";

const tronWeb = new TronWeb({ fullHost: "http://127.0.0.1:1" });
const messages = [
  "hello udawg",
  "auth.udawg.com wants you to sign in\nnonce: 4f1c",
  "🐶 ünïcödé",
  "",
];
const keys = ["11", "22", "7f"].map((byte) => byte.repeat(32));

/**
 * Derives the base58 address of a test key with TronWeb.
 *
 * @param key - A hex private key used only in this test.
 * @returns The base58 address.
 */
function addressOf(key: string): string {
  const address = TronWeb.address.fromPrivateKey(key);
  if (address === false) {
    throw new Error("TronWeb could not derive an address");
  }
  return address;
}

describe("verifyMessageV2", () => {
  it("recovers every TronWeb signMessageV2 signer", async () => {
    for (const key of keys) {
      const address = addressOf(key);
      for (const message of messages) {
        const signature = tronWeb.trx.signMessageV2(message, key);
        expect(recoverMessageV2Address(message, signature)).toBe(address);
        expect(await tronWeb.trx.verifyMessageV2(message, signature)).toBe(address);
        expect(verifyMessageV2(message, signature, address)).toBe(true);
        expect(verifyMessageV2(message, signature, tronAddressToHex(address))).toBe(true);
      }
    }
  });

  it("accepts v as 27/28 or 0/1 and with or without 0x", () => {
    const key = keys[0] ?? "";
    const signature = tronWeb.trx.signMessageV2("nonce", key).replace(/^0x/, "");
    const v = Number.parseInt(signature.slice(128), 16);
    const zeroBased = `${signature.slice(0, 128)}${(v - 27).toString(16).padStart(2, "0")}`;
    expect(verifyMessageV2("nonce", signature, addressOf(key))).toBe(true);
    expect(verifyMessageV2("nonce", zeroBased, addressOf(key))).toBe(true);
  });

  it("returns false for another message, another signer, or junk", () => {
    const [first = "", second = ""] = keys;
    const signature = tronWeb.trx.signMessageV2("nonce-1", first);
    expect(verifyMessageV2("nonce-2", signature, addressOf(first))).toBe(false);
    expect(verifyMessageV2("nonce-1", signature, addressOf(second))).toBe(false);
    expect(verifyMessageV2("nonce-1", "0x1234", addressOf(first))).toBe(false);
    expect(verifyMessageV2("nonce-1", signature, "not-an-address")).toBe(false);
    expect(verifyMessageV2("nonce-1", `${signature.slice(0, -2)}1d`, addressOf(first))).toBe(false);
  });
});
