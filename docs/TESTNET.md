# First live Testnet proof

On December 17, 2026 the Testnet demo ran using disposable faucet-funded
accounts. Six transactions were independently confirmed by Stellar RPC.
The deployed escrow uses the official native XLM Stellar Asset Contract.

**Contract:** `CCR3V5A5ATXU5SDURRDNTDV5STZDSE6B7NLC3NHYUYJ4TH6WCCOPTYSZ`

**Evidence:** [first-demo.json](testnet/first-demo.json) includes the request
IDs, Wasm SHA-256, public account addresses, transaction hashes, ledger
numbers and observed terminal states.

| Operation | Confirmed ledger | Result |
|---|---:|---|
| Upload Wasm | 6301147 | SUCCESS |
| Deploy contract | 6301148 | SUCCESS |
| Fund expiry request | 6301149 | SUCCESS |
| Fund proof request | 6301150 | SUCCESS |
| Prove and settle | 6301151 | SUCCESS |
| Refund expiry request | 6301162 | SUCCESS |

Each request locked 1,000,000 stroops (0.1 Testnet XLM). The proof request
settled to the worker, the expired request refunded to the payer, and the
contract's outstanding obligated amount was zero at the end of the run.
These are test assets, not real money. The attested path is tested in the
native test harness, not in this real network demo.

## Read-only verification

From the repository root:

```bash
cd packages/sdk
npm ci
npm run testnet:verify
```

This verifies the transaction statuses and ledger numbers via RPC, queries
the deployed contract, and checks each recorded escrow's final state, amount,
worker, and evidence hash. No signatures, funding, or private keys needed.

RPC history has a finite retention window, and Testnet can reset. If an old
transaction or contract is no longer accessible, run the fresh demo from the
repository root:

```bash
make testnet-demo
```

It generates new disposable identities and requests free Testnet faucet funds
only. Keep fresh transaction evidence prior to judging. Never run the
prototype on Mainnet or use accounts that hold real funds.
