# Verification cryptography v1 — experimental SDK utilities

This document describes **off-chain SDK primitives only**. The deployed Soroban contract and its current Testnet transaction flows are unchanged. No contract entry point currently validates these new salted commitments or Merkle roots. Do not describe them as live on-chain features.

## Salted commitment

`packages/sdk/verification-crypto.mjs` exports `generateSalt`, `saltedCommitment` and `verifySaltedCommitment`.

A commitment hashes length-prefixed network, client, 32-byte request ID, 32-byte CSPRNG salt, and artifact bytes, under a versioned domain separator. Different network/client/request IDs cannot reuse the same commitment. Keep salt private until the intended reveal. **Revealing the salt and predictable plaintext publicly exposes the plaintext to guessing.** Commit-reveal does not provide permanent confidentiality; it mitigates pre-reveal dictionary attacks when the salt remains secret.

This format is *not* equivalent to the existing contract's `HashMatch(SHA-256(artifact))`. Integrating it on-chain requires a new contract version and compatibility tests. A commitment is not an authorship or quality proof.

## Merkle commitments

`buildMerkle` computes SHA-256 leaves from chunk index and chunk bytes, domain-separated internal nodes, and a final root that commits to total byte length, chunk size and leaf count. Odd nodes duplicate the final node. `verifyMerkleChunk` checks an inclusion proof for one chunk. This verifies membership, **not full-file availability or quality**.

For settlement of large artifacts, use the existing `Attested` mode with a verifier that downloads the entire artifact, independently reconstructs the Merkle root, validates agreed acceptance rules, and signs the existing evidence/report verdict through the wallet. A Merkle root alone must not release funds.

## Threat model and remaining work

- Existing `HashMatch` remains capped at 4,096 public bytes; it is unchanged.
- Existing `Attested` relies on a selected verifier; a verifier can approve poor work.
- No off-chain attestation service or frontend flow is wired to these SDK primitives yet.
- Add end-to-end Testnet verifier transactions, acceptance-policy schemas, denial/timeout tests, fuzz/property tests, and an independent security audit before considering Mainnet.
- No external audit has been performed or implied by this change.

Run: `cd packages/sdk && npm test`.
