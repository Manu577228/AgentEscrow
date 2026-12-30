import test from "node:test";
import assert from "node:assert/strict";
import { buildMerkle, generateSalt, saltedCommitment, verifySaltedCommitment, verifyMerkleChunk } from "./verification-crypto.mjs";

const artifact = Buffer.from("a".repeat(10001));
const requestId = "ab".repeat(32);
const base = { artifact, salt: generateSalt(), network: "TESTNET", client: "GCLIENT", requestId };

test("salted commitment matches and rejects altered contexts", () => {
  const commitment = saltedCommitment(base);
  assert.equal(verifySaltedCommitment(base, commitment), true);
  for (const altered of [
    { artifact: Buffer.from("different") },
    { salt: generateSalt() },
    { network: "PUBLIC" },
    { client: "GOTHER" },
    { requestId: "cd".repeat(32) },
  ]) assert.equal(verifySaltedCommitment({ ...base, ...altered }, commitment), false);
  assert.notEqual(saltedCommitment({ ...base, salt: generateSalt() }), commitment);
});

test("rejects malformed salt and digest", () => {
  assert.throws(() => saltedCommitment({ ...base, salt: Buffer.alloc(4) }));
  assert.throws(() => verifySaltedCommitment(base, "xyz"));
});

test("Merkle proof verifies every chunk and rejects tampering", () => {
  const tree = buildMerkle(artifact, 4096);
  assert.equal(tree.leafCount, 3);
  for (let index = 0; index < tree.leafCount; index++) {
    const chunk = artifact.subarray(index * tree.chunkSize, Math.min(artifact.length, (index + 1) * tree.chunkSize));
    const input = { chunk, index, siblings: tree.proof(index), root: tree.root, totalBytes: tree.totalBytes, chunkSize: tree.chunkSize };
    assert.equal(verifyMerkleChunk(input), true);
    assert.equal(verifyMerkleChunk({ ...input, chunk: Buffer.from(chunk).fill(0) }), false);
    assert.equal(verifyMerkleChunk({ ...input, root: "00".repeat(32) }), false);
    assert.equal(verifyMerkleChunk({ ...input, totalBytes: tree.totalBytes + 1 }), false);
  }
});

test("Merkle tree rejects empty input and invalid index", () => {
  assert.throws(() => buildMerkle(Buffer.alloc(0)));
  assert.throws(() => buildMerkle(artifact, 0));
  assert.throws(() => buildMerkle(artifact).proof(99));
});

test("single-chunk tree works without siblings", () => {
  const data = Buffer.from("hello");
  const tree = buildMerkle(data);
  assert.deepEqual(tree.proof(0), []);
  assert.equal(verifyMerkleChunk({ chunk: data, index: 0, siblings: [], root: tree.root, totalBytes: data.length, chunkSize: 4096 }), true);
});
