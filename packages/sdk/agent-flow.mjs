import { randomBytes } from "node:crypto";
import { sha256Hex, validateTaskManifest, verifyArtifact } from "./task-manifest.mjs";

/**
 * Prepare an immutable, public HashMatch task offer. The expected artifact is
 * committed BEFORE escrow funding; this flow is suitable for retrieval or
 * reproducible outputs, not open-ended generation.
 */
export function prepareTask({ client, worker, taskBytes, expectedArtifact, amountStroops, deadlineUnix, nowUnix, requestId = randomBytes(32) }) {
  if (!(taskBytes instanceof Uint8Array) || taskBytes.length === 0) throw new Error("Nonempty public task bytes required");
  if (!(expectedArtifact instanceof Uint8Array) || expectedArtifact.length < 1 || expectedArtifact.length > 4096) {
    throw new Error("Expected public artifact must be 1–4096 bytes");
  }
  if (!(requestId instanceof Uint8Array) || requestId.length !== 32) throw new Error("Request ID must be 32 bytes");
  const manifest = validateTaskManifest({
    version: "1",
    request_id: Buffer.from(requestId).toString("hex"),
    client,
    worker,
    network: "testnet",
    artifact_sha256: sha256Hex(expectedArtifact),
    task_sha256: sha256Hex(taskBytes),
    amount_stroops: String(amountStroops),
    submit_deadline_unix: deadlineUnix,
    review_deadline_unix: deadlineUnix,
  }, { nowUnix });
  return manifest;
}

/**
 * An intentionally bounded worker: it retrieves public bytes from an injected
 * source and validates the commitment before any signed chain operation.
 * The caller owns the signer and must explicitly approve the prove operation.
 */
export async function executePublicArtifactTask({ manifest, taskBytes, fetchArtifact, approveProof }) {
  if (!(taskBytes instanceof Uint8Array) || sha256Hex(taskBytes) !== manifest.task_sha256) {
    throw new Error("Task description does not match client commitment");
  }
  if (typeof fetchArtifact !== "function") throw new TypeError("fetchArtifact callback required");
  const artifact = await fetchArtifact(taskBytes);
  if (!verifyArtifact(manifest, artifact)) throw new Error("Worker artifact does not match precommitted digest");
  if (typeof approveProof !== "function") throw new TypeError("Explicit proof approval callback required");
  const approved = await approveProof({ manifest, artifact });
  if (approved !== true) throw new Error("Proof not approved; no chain transaction submitted");
  return { manifest, artifact };
}
