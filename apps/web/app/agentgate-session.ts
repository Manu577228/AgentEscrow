/*
 *  ╔══════════════════════════════════════════════════════════════════╗
 *  ║                                                                  ║
 *  ║   ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗                         ║
 *  ║   ████╗ ████║██╔══██╗████╗  ██║██║   ██║                         ║
 *  ║   ██╔████╔██║███████║██╔██╗ ██║██║   ██║                         ║
 *  ║   ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║                         ║
 *  ║   ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝                         ║
 *  ║   ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝                          ║
 *  ║                                                                  ║
 *  ║                    PERSONAL PORTFOLIO                            ║
 *  ║                    Designed & Developed                          ║
 *  ║                                                                  ║
 *  ╠══════════════════════════════════════════════════════════════════╣
 *  ║                                                                  ║
 *  ║  AUTHOR    : Manu Bharadwaj                                      ║
 *  ║  GITHUB    : https://github.com/Manu577228                       ║
 *  ║  YOUTUBE   : https://www.youtube.com/@code-with-Bharadwaj        ║
 *  ║  PORTFOLIO : https://manu-bharadwaj-portfolio.vercel.app/        ║
 *  ║                                                                  ║
 *  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
 *  ║                                                                  ║
 *  ╚══════════════════════════════════════════════════════════════════╝
 */

import { Keypair, StrKey } from "@stellar/stellar-sdk";

export const SESSION_TTL_MS = 15 * 60 * 1000;
export const CHALLENGE_TTL_MS = 120 * 1000;
export type SessionChallenge = Readonly<{
  address: string;
  origin: string;
  nonce: string;
  issuedAt: number;
  expiresAt: number;
}>;
export type GateSession = Readonly<{ address: string; expiresAt: number }>;

export function makeChallenge(
  address: string,
  origin: string,
  now = Date.now(),
): SessionChallenge {
  if (
    !StrKey.isValidEd25519PublicKey(address) ||
    new URL(origin).origin !== origin
  )
    throw Error("Invalid wallet or application origin.");
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  return Object.freeze({
    address,
    origin,
    nonce,
    issuedAt: now,
    expiresAt: now + CHALLENGE_TTL_MS,
  });
}

export function challengeMessage(c: SessionChallenge): string {
  return [
    "AgentEscrow — AgentGate local session verification",
    `Origin: ${c.origin}`,
    "Network: Stellar Testnet",
    `Wallet: ${c.address}`,
    `Nonce: ${c.nonce}`,
    `Issued: ${new Date(c.issuedAt).toISOString()}`,
    `Expires: ${new Date(c.expiresAt).toISOString()}`,
    "Purpose: prove wallet ownership for this browser session only. No transaction, fee or payment authorization.",
  ].join("\n");
}

export class ChallengeVerifier {
  private used = false;
  readonly challenge: SessionChallenge;
  constructor(challenge: SessionChallenge) {
    this.challenge = challenge;
  }

  verify(
    signature: unknown,
    signer: string,
    origin: string,
    now = Date.now(),
  ): GateSession {
    if (this.used) throw Error("This challenge has already been consumed.");
    this.used = true;
    const c = this.challenge;
    if (
      origin !== c.origin ||
      signer !== c.address ||
      now < c.issuedAt ||
      now >= c.expiresAt
    )
      throw Error(
        "Wallet, origin or challenge time changed. Please try again.",
      );
    let bytes: Uint8Array;
    try {
      if (typeof signature === "string") {
        if (!/^[A-Za-z0-9+/]{86}==$/.test(signature))
          throw Error("Invalid signature encoding.");
        bytes = Uint8Array.from(atob(signature), (char) => char.charCodeAt(0));
      } else if (signature instanceof Uint8Array) bytes = signature;
      else throw Error("Unsupported signature.");
      if (
        bytes.length !== 64 ||
        !Keypair.fromPublicKey(c.address).verifyMessage(
          challengeMessage(c),
          bytes,
        )
      )
        throw Error("Signature mismatch.");
    } catch {
      throw Error("Wallet message signature could not be verified.");
    }
    return Object.freeze({
      address: c.address,
      expiresAt: now + SESSION_TTL_MS,
    });
  }
}
