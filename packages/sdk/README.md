# AgentEscrow Testnet integration

This package contains a live, Testnet-only JavaScript SDK demo. It does not use
Mainnet, paid RPCs, AI models, or production credentials. It uses the official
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

The attested verification path is covered by local tests, not this script.
AI orchestration, wallet UI, x402, and a reusable typed SDK remain future work.
