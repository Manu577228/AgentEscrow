# Stellar Testnet verification

## Current deployed contract (v2)

**Current contract:** [CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO](https://stellar.expert/explorer/testnet/contract/CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO)

The current deployment has **12 recorded successful Testnet transactions**, catalogued in the [initial v2 evidence](../apps/web/app/testnet-evidence.json), [AI-worker funding and settlement evidence](../apps/web/app/ai-settlement-evidence.json), and [lifecycle evidence](../apps/web/app/lifecycle-evidence.json). These are recorded outcomes; availability of historical RPC/Horizon data can change.

- [AI-worker funding receipt](https://stellar.expert/explorer/testnet/tx/d4aa04aaf70944aa7750d5cc373757dd96f04fbc59d8c5a81dd957a085c02e45)
- [AI-worker proof settlement receipt](https://stellar.expert/explorer/testnet/tx/ee3f5a7ffd1039c1a31b1b466b264adf41452504d1df9b802f81f06fa90dd69c)
- [Expiry refund receipt](https://stellar.expert/explorer/testnet/tx/1f200612b899cb6f6a0a558598827b8ba3308fa8afa375251f69af00e1436324)
- [One-click read-only judge verification](https://web-two-drab-24.vercel.app/demo)

Desktop and mobile wallet signing, escrow funding, proof settlement, and refund workflows have been tested end-to-end by the developer on Stellar Testnet. This is functional validation, not an independent security audit.

## Historical first Testnet deployment (December 17, 2026)

The section below preserves the initial deployment's evidence for reproducibility. Its contract ID is **historical, not the current v2 deployment**.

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
