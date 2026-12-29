# AgentEscrow Testnet integration

This package contains live, Testnet-only JavaScript SDK demos. They do not use
Mainnet, paid RPCs or production credentials. The original deterministic demo
does not use AI models; the optional attested runner can use a local Ollama model. It uses the official
Stellar JavaScript SDK 17.5.0, a fixed Testnet RPC and the official native XLM
Stellar Asset Contract.

From the repository root, after installing the pinned Rust/Stellar tools:

```bash
make testnet-demo
```

This command compiles the contract, installs the locked SDK, generates two
disposable in-memory Testnet identities, asks the public Friendbot for free
test tokens, uploads Wasm, deploys a fresh contract, creates two real funded
agreements, submits public artifact bytes to settle one, and refunds the other
after its deadline. It verifies both terminal states and zero remaining
obligations. The demo may take a few minutes and requires the public network
and faucet to be available. If the faucet rate-limits the run, wait and retry;
never purchase tokens or use real funds. The script never logs or stores
private keys. Ephemeral funded accounts are not intended for reuse.

To write a public evidence JSON file (after building Wasm):

```bash
cd packages/sdk
npm ci
AGENTESCROW_DEMO_OUTPUT=/tmp/agentescrow-testnet.json npm run testnet:demo
```

The requested evidence file contains public addresses and confirmed transaction
hashes only. Partial results are recorded after each confirmed transaction.
If an invocation times out, inspect its actual status before attempting another
operation. A contract ID and exact transaction hashes are proof of network
execution, not proof of production safety.

The original script does not exercise attested verification. Use the new
[attested runner and read-only verifier](../../docs/ATTESTED_TASK_DEMO.md)
for the complementary fund-before-work flow. A reusable typed public SDK and
x402 integration remain future work.


## Bounded client/worker integration (in progress)

`agent-flow.mjs` exports `prepareTask` and `executePublicArtifactTask`.
The client commits to exact public task bytes and a known expected public artifact
before funding. The worker adapter obtains bytes from a caller-supplied source,
checks both commitments, and requires explicit approval before returning a
proof-ready artifact. It never handles a private key or broadcasts a transaction.
The caller must separately authorize and submit `create` and `prove` using the
existing Testnet contract integration; do not infer payment from a callback.

Run both offline SDK suites from `packages/sdk` with `npm test`. These tests
exercise the client/worker validation boundary, not a live autonomous agent or
a newly verified Testnet settlement. Open-ended AI outputs cannot use HashMatch
without a precommitted expected digest; they require a separate attested flow.

## Contract-connected client/worker Testnet demo

The `testnet:demo` script now creates a bounded v1 task manifest from exact public task and expected artifact bytes, uses the client signer to fund the matching Soroban HashMatch agreement, calls the worker adapter with explicit proof approval, and uses the worker signer to submit the actual artifact bytes for on-chain settlement. It then checks the confirmed `Settled` state, and separately checks an expired agreement's refund. It writes the manifest and public transaction hashes to the optional evidence JSON file. This is a deterministic public fixture, **not** an AI-generated artifact or a general-purpose autonomous task runner. The two identities are disposable Testnet accounts; never use production keys.

Run `npm test` for offline validation. To run the full network demo from the repository root use `make testnet-demo` after installing the pinned Rust/Stellar tools; public Testnet and Friendbot availability are required. Do not claim a new confirmed settlement until the script finishes and the transaction hashes are checked.

## Fund before work: attested SDK

Use `runAttestedInvoiceTask` from `attested-task.mjs` with a caller-provided
worker adapter. The runner verifies all agreement terms and funded state before
requesting the result. A deterministic off-chain verifier binds its checks to the
task and evidence hashes. The chosen verifier signs approval or rejection on
Soroban; the model does not control any signer. The contract trusts that verifier.

Run the fixed Testnet deployment with disposable faucet-funded accounts (no user
keys or real funds), e.g. after starting a local Ollama model:

```bash
AGENTESCROW_CONFIRM_TESTNET=YES AGENTESCROW_DEMO_OUTPUT=/tmp/attested-live.json npm run testnet:attested -- ollama
```

Use `external-stdin` to paste one JSON result after funding, `fixture` for a
deterministic positive case, or `invalid-fixture` for an intentional one-stroop
error. Use a new output path each time. See [the demo guide](../../docs/ATTESTED_TASK_DEMO.md)
for verified receipts, limits, recovery and read-only verification.
