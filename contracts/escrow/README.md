# AgentEscrow Soroban contract

Early Testnet-only implementation of outcome-bound escrow. It funds an
agreement atomically, settles hash-verifiable public artifacts, accepts
authorized attestations for subjective tasks, and refunds expired or rejected
agreements. See [protocol and limitations](../../docs/CONTRACT_PROTOCOL.md)
before invoking any function. There is no production security audit.

## Toolchain and checks

The Testnet RPC returned protocol version 30 on December 17, 2026.
The workspace uses Soroban SDK 30.0.0, Stellar CLI 30.1.0, and Rust 1.100.1.
Install [Rust](https://rustup.rs/) and the
[Stellar CLI](https://github.com/stellar/stellar-cli/releases/tag/v30.1.0).
The root rust-toolchain.toml pins Rust, components, and Wasm target.

From the repository root:
```bash
make stellar-check
make contract-check
```

The check runs native tests and compiles Wasm using `stellar contract build`.
Native tests use the Soroban host and a registered Stellar Asset Contract;
they do not submit real Testnet transactions.

## Interface

- `asset()`, `version()`, `locked_total()`, `get(client, id)`: queries.
- `create(client, id, terms)`: atomic funding using client authorization.
- `prove(client, id, artifact)`: authorized hash-match delivery and settlement.
- `submit(client, id, evidence_hash)`: authorized attested delivery.
- `resolve(client, id, evidence_hash, verdict_hash, approve)`: authorized decision.
- `refund_expired(client, id)`: permissionless refund to the fixed client.

Use only the official Testnet native asset contract for initial deployments.
A publicly shared hash is not proof of AI computation, and an attestor's
decision is trusted. Do not use Mainnet or real funds.
