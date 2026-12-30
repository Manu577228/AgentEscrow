import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const DOMAIN = "AgentEscrow/verification/v1";
const sha256 = (bytes) => createHash("sha256").update(bytes).digest();
const bytes = (value) => {
  if (!(value instanceof Uint8Array)) throw new TypeError("Expected Uint8Array");
  return Buffer.from(value);
};
const hex32 = (value) => {
  if (typeof value !== "string" || !/^[a-f0-9]{64}$/i.test(value)) throw new TypeError("Expected 32-byte hex digest");
  return Buffer.from(value, "hex");
};
const u64 = (n) => {
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError("Invalid nonnegative integer");
  const out = Buffer.alloc(8);
  out.writeBigUInt64BE(BigInt(n));
  return out;
};
const hashParts = (tag, parts) => {
  const hash = createHash("sha256");
  hash.update(Buffer.from(DOMAIN + "/" + tag + "\0", "utf8"));
  for (const part of parts) {
    hash.update(u64(part.length));
    hash.update(part);
  }
  return hash.digest();
};

/** Random 32-byte secret salt; never place this salt in a public transaction before reveal. */
export function generateSalt() {
  return randomBytes(32);
}

/** Binds the payload to a unique escrow request, client and network context. */
export function saltedCommitment({ artifact, salt, network, client, requestId }) {
  const secret = bytes(salt);
  if (secret.length !== 32) throw new RangeError("Salt must contain exactly 32 bytes");
  if (typeof network !== "string" || !network || typeof client !== "string" || !client) {
    throw new TypeError("Network and client must be nonempty strings");
  }
  return hashParts("commit", [
    Buffer.from(network), Buffer.from(client), hex32(requestId), secret, bytes(artifact),
  ]).toString("hex");
}

export function verifySaltedCommitment(input, expectedHex) {
  const actual = Buffer.from(saltedCommitment(input), "hex");
  return timingSafeEqual(actual, hex32(expectedHex));
}

/** Deterministic Merkle tree with domain-separated leaves and nodes. */
export function merkleRoot(artifact, chunkSize = 4096) {
  return buildMerkle(artifact, chunkSize).root;
}

export function buildMerkle(artifact, chunkSize = 4096) {
  if (!Number.isSafeInteger(chunkSize) || chunkSize < 1 || chunkSize > 1024 * 1024) {
    throw new RangeError("Invalid chunk size");
  }
  const data = bytes(artifact);
  if (!data.length) throw new RangeError("Artifact cannot be empty");
  const leaves = [];
  for (let offset = 0; offset < data.length; offset += chunkSize) {
    const chunk = data.subarray(offset, offset + chunkSize);
    leaves.push(hashParts("leaf", [u64(offset / chunkSize), chunk]));
  }
  const levels = [leaves];
  while (levels.at(-1).length > 1) {
    const level = levels.at(-1);
    const next = [];
    for (let i = 0; i < level.length; i += 2) {
      const right = level[i + 1] ?? level[i];
      next.push(hashParts("node", [level[i], right]));
    }
    levels.push(next);
  }
  const root = hashParts("root", [u64(data.length), u64(chunkSize), u64(leaves.length), levels.at(-1)[0]]).toString("hex");
  return {
    root,
    totalBytes: data.length,
    chunkSize,
    leafCount: leaves.length,
    proof(index) {
      if (!Number.isSafeInteger(index) || index < 0 || index >= leaves.length) throw new RangeError("Invalid leaf index");
      let cursor = index;
      const siblings = [];
      for (let levelIndex = 0; levelIndex < levels.length - 1; levelIndex++) {
        const level = levels[levelIndex];
        siblings.push((level[cursor ^ 1] ?? level[cursor]).toString("hex"));
        cursor = Math.floor(cursor / 2);
      }
      return siblings;
    },
  };
}

export function verifyMerkleChunk({ chunk, index, siblings, root, totalBytes, chunkSize }) {
  try {
    if (!Number.isSafeInteger(totalBytes) || totalBytes < 1 ||
        !Number.isSafeInteger(chunkSize) || chunkSize < 1 || chunkSize > 1024 * 1024 ||
        !Number.isSafeInteger(index) || index < 0 || !Array.isArray(siblings)) return false;
    const count = Math.ceil(totalBytes / chunkSize);
    if (index >= count) return false;
    const expectedLength = index === count - 1 ? totalBytes - index * chunkSize : chunkSize;
    if (bytes(chunk).length !== expectedLength) return false;
    let width = count;
    let expectedDepth = 0;
    while (width > 1) { expectedDepth++; width = Math.ceil(width / 2); }
    if (siblings.length !== expectedDepth) return false;
    let current = hashParts("leaf", [u64(index), bytes(chunk)]);
    let cursor = index;
    for (const siblingHex of siblings) {
      const sibling = hex32(siblingHex);
      current = cursor % 2 === 0
        ? hashParts("node", [current, sibling])
        : hashParts("node", [sibling, current]);
      cursor = Math.floor(cursor / 2);
    }
    const calculated = hashParts("root", [u64(totalBytes), u64(chunkSize), u64(count), current]);
    return timingSafeEqual(calculated, hex32(root));
  } catch {
    return false;
  }
}
