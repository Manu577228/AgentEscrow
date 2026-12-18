# Agent task manifest v1 (proposal)

This is a **machine-readable integration boundary**, not an implemented agent runner or a contract-enforced schema. It targets the existing Testnet HashMatch path for public artifacts of 1–4096 bytes. No Mainnet funds or secret data.

## Workflow

1. A client creates a canonical public task description and computes its SHA-256 digest over the **exact bytes**. The `task_sha256` field in this JSON is the digest committed on-chain; it **must not** be calculated from this manifest itself (which would be circular). Store the separately hashed task description alongside the manifest.
2. Client chooses a 32-byte request ID, a worker, an expected artifact digest and integer stroop amount. The client signs the on-chain `create` transaction and funds atomically; no API or agent may sign on the client's behalf without explicit bounded authorization.
3. Worker obtains the public artifact bytes and checks their SHA-256 locally, then signs `prove` before the submit deadline. Contract hashes the submitted bytes and transfers escrowed funds to the named worker on a match.
4. After the deadline, anyone may request `refund_expired`; the contract sends funds only to the original client.

## Validation rules

- JSON Schema checks structure only. Integrators **must** additionally verify client/worker addresses, network passphrase, token contract, SHA-256 digests, integer amount <= i64::MAX, deadlines <= seven days from creation, and equality of deadlines in HashMatch mode.
- Use an independently specified public task description for `task_sha256`. Do not accept a digest that the worker can redefine after funding.
- Artifact bytes must be public, bounded to 1–4096 bytes, and must match `artifact_sha256`. Hash equality is **not** a quality, provenance, or safety guarantee.
- The API may coordinate tasks and display confirmed chain state; it cannot determine settlement by trusting a worker callback.
- The fields in this manifest are **off-chain conventions**; the contract only commits its existing task hash and verification parameters. The manifest does not grant authority or override on-chain terms.

## Next implementation

Add a schema validator, byte-for-byte fixture tests, typed SDK helpers for task hashing, and an end-to-end worker adapter using a user-approved Testnet signer. Do not represent this document as a completed agent integration.
