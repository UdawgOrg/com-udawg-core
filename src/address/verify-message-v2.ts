/** ==============================================================
 * ✍️ verifyMessageV2
 * ---------------------------------------------------------------
 * Recovers and checks the signer of a TronLink `signMessageV2`
 * signature, the same way TronWeb's `trx.verifyMessageV2` does,
 * without a node, a network call, or a private key.
 *
 * HOW TO RUN:
 *   import { verifyMessageV2, recoverMessageV2Address } from "@udawgorg/core";
 *   verifyMessageV2(message, signatureHex, "T…"); // true or false
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { secp256k1 } from "@noble/curves/secp256k1.js";
import { keccak_256 } from "@noble/hashes/sha3.js";
import { concatBytes, hexToBytes, utf8ToBytes } from "@noble/hashes/utils.js";
import type { TronAddress } from "../types/tron-address.js";
import {
  isTronAddress,
  normalizeTronAddress,
  TRON_ADDRESS_PREFIX,
  tronAddressFromBytes,
} from "./tron-address.js";

/** The prefix TronWeb and TronLink put in front of a V2 message before hashing. */
export const TRON_MESSAGE_PREFIX = "\x19TRON Signed Message:\n";

const SIGNATURE = /^(?:0x)?[0-9a-fA-F]{130}$/;

/**
 * Hashes a message the way `signMessageV2` does: keccak256(prefix + byte length + message).
 *
 * @param message - A UTF-8 string or raw bytes.
 * @returns The 32-byte digest that was signed.
 */
export function hashMessageV2(message: string | Uint8Array): Uint8Array {
  const bytes = typeof message === "string" ? utf8ToBytes(message) : message;
  return keccak_256(
    concatBytes(utf8ToBytes(TRON_MESSAGE_PREFIX), utf8ToBytes(String(bytes.length)), bytes),
  );
}

/**
 * Recovers the base58 address that produced a `signMessageV2` signature.
 *
 * @param message - The exact message that was signed.
 * @param signature - 65 bytes as hex (`r ‖ s ‖ v`, optional `0x`), with `v` of 27, 28, 0 or 1.
 * @returns The signer's base58 address.
 * @throws When the signature is malformed or no public key can be recovered.
 */
export function recoverMessageV2Address(
  message: string | Uint8Array,
  signature: string,
): TronAddress {
  if (!SIGNATURE.test(signature)) {
    throw new RangeError("a V2 signature is 65 bytes of hex");
  }
  const bytes = hexToBytes(signature.replace(/^0x/, ""));
  const v = bytes[64] ?? 0;
  const recovery = v >= 27 ? v - 27 : v;
  if (recovery !== 0 && recovery !== 1) {
    throw new RangeError(`unsupported signature v: ${String(v)}`);
  }
  const recovered = concatBytes(Uint8Array.of(recovery), bytes.subarray(0, 64));
  const publicKey = secp256k1.Signature.fromBytes(recovered, "recovered")
    .recoverPublicKey(hashMessageV2(message))
    .toBytes(false);
  const digest = keccak_256(publicKey.subarray(1));
  return tronAddressFromBytes(concatBytes(Uint8Array.of(TRON_ADDRESS_PREFIX), digest.subarray(12)));
}

/**
 * Tells whether `address` signed `message`. Never throws on bad input.
 *
 * @param message - The exact message that was signed, such as a login nonce.
 * @param signature - The hex signature from TronLink's `signMessageV2`.
 * @param address - The expected signer in any supported address form.
 * @returns `true` only when the signature recovers to that address.
 */
export function verifyMessageV2(
  message: string | Uint8Array,
  signature: string,
  address: string,
): boolean {
  if (!isTronAddress(address)) {
    return false;
  }
  try {
    return recoverMessageV2Address(message, signature) === normalizeTronAddress(address);
  } catch {
    return false;
  }
}
