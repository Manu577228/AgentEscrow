# Soroban escrow contract development scaffold

This crate is a **build-only smoke contract** with a version function and an
in-memory registration/invocation test. It does not move tokens, open escrow
agreements, enforce payment authorization or deploy to a network.

## Toolchain

The Testnet RPC returned protocol version 30 when checked on December 17, 2026.
For the foundation, the Cargo workspace selects Soroban SDK 30.0.0, Stellar CLI
30.1.0, and Rust 1.100.1. Recheck the actual target network before deployment.

Install Rust from [rustup](https://rustup.rs/) and Stellar CLI 30.1.0 from its
[official release](https://github.com/stellar/stellar-cli/releases/tag/v30.1.0).
The root rust-toolchain.toml pins the Rust version, components and Wasm target.

From the repository root:

```bash
make stellar-check
make contract-check
```

This runs the actual Rust smoke test and builds Wasm using Stellar CLI, not a
standalone Cargo Wasm build. The [Soroban SDK](https://github.com/stellar/rs-soroban-sdk)
requires a compatible CLI/SDK pairing. Do not deploy the smoke contract; replace
it with the reviewed escrow state machine during implementation.

The implementation must include explicit state transitions, fund accounting,
authorization, deadline checks, emitted events and a transparent verification
model. Only publish real Testnet contract addresses and transaction hashes.
