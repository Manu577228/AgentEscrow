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

import { createHash } from "node:crypto";
import { StrKey } from "@stellar/stellar-sdk";

const HEX32 = /^[0-9a-f]{64}$/;
const DECIMAL = /^[1-9][0-9]*$/;
const MAX_I64 = 9223372036854775807n;
const MAX_WINDOW = 7 * 24 * 60 * 60;
const REQUIRED = ["version", "request_id", "client", "worker", "network", "artifact_sha256", "task_sha256", "amount_stroops", "submit_deadline_unix", "review_deadline_unix"];
const OPTIONAL = ["artifact_media_type", "description"];
const FIELDS = new Set([...REQUIRED, ...OPTIONAL]);

export function sha256Hex(bytes) {
  if (!(bytes instanceof Uint8Array)) throw new TypeError("Expected artifact bytes (Uint8Array)");
  return createHash("sha256").update(bytes).digest("hex");
}

/**
 * Validates the v1 off-chain HashMatch task manifest before signing or funding.
 * This is NOT a Soroban authorization check or a guarantee of task quality.
 * @param {unknown} value
 * @param {{ nowUnix?: number }} options
 */
export function validateTaskManifest(value, { nowUnix = Math.floor(Date.now() / 1000) } = {}) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new TypeError("Manifest must be an object");
  for (const field of REQUIRED) if (!Object.hasOwn(value, field)) throw new Error(`Missing field: ${field}`);
  for (const field of Object.keys(value)) if (!FIELDS.has(field)) throw new Error(`Unknown field: ${field}`);
  if (value.version !== "1" || value.network !== "testnet") throw new Error("Only v1 Testnet manifests are supported");
  for (const field of ["request_id", "artifact_sha256", "task_sha256"]) {
    if (typeof value[field] !== "string" || !HEX32.test(value[field])) throw new Error(`Invalid ${field}: expected lowercase 32-byte hex`);
  }
  for (const field of ["client", "worker"]) {
    if (typeof value[field] !== "string" || !StrKey.isValidEd25519PublicKey(value[field])) throw new Error(`Invalid ${field}: expected Stellar G-address`);
  }
  if (value.client === value.worker) throw new Error("Client and worker must differ");
  if (typeof value.amount_stroops !== "string" || !DECIMAL.test(value.amount_stroops) || BigInt(value.amount_stroops) > MAX_I64) {
    throw new Error("Amount must be positive integer stroops within i64");
  }
  const submit = value.submit_deadline_unix;
  const review = value.review_deadline_unix;
  if (!Number.isSafeInteger(nowUnix) || nowUnix < 0) throw new Error("Invalid current ledger time");
  if (!Number.isSafeInteger(submit) || !Number.isSafeInteger(review) || submit <= nowUnix || submit !== review || submit - nowUnix > MAX_WINDOW) {
    throw new Error("HashMatch requires equal future deadlines within seven days");
  }
  if (value.artifact_media_type !== undefined && (typeof value.artifact_media_type !== "string" || value.artifact_media_type.length > 128)) throw new Error("Invalid artifact_media_type");
  if (value.description !== undefined && (typeof value.description !== "string" || value.description.length > 1024)) throw new Error("Invalid description");
  return Object.freeze({ ...value });
}

export function verifyArtifact(manifest, artifact) {
  if (!(artifact instanceof Uint8Array) || artifact.byteLength < 1 || artifact.byteLength > 4096) {
    throw new Error("Public artifact must contain 1–4096 bytes");
  }
  return sha256Hex(artifact) === manifest.artifact_sha256;
}
