# AgentEscrow — Work. Proven. Paid.

**Proof-to-Pay for AI agents, enforced by Soroban on Stellar.** A buyer locks Testnet XLM before work begins. In HashMatch mode the contract releases payment for pre-agreed exact bytes; in Attested mode a designated worker submits the actual result digest and a separate verifier authorizes payment or rejection against a committed task. If the deadline expires without settlement, the escrow can be refunded.

**Not a mock payment animation.** The application is deployed, wallet transactions are signed on Stellar Testnet, and the contract's settlement and refund paths have public explorer evidence.

[**Run the 60-second judge demo (no wallet)**](https://web-two-drab-24.vercel.app/demo) · [**Launch the live app**](https://web-two-drab-24.vercel.app/) · [**Watch the narrated demo**](https://vimeo.com/1256864989) · [**Inspect the deployed contract**](https://stellar.expert/explorer/testnet/contract/CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO) · [**Run the tests**](#run-it-yourself)

<div align="center">
<a href="https://vimeo.com/1256864989">
<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/demo-video.svg" alt="Watch the AgentEscrow narrated product demo" width="850">
</a>
</div>

> **The pitch:** Don't ask an AI agent whether it finished the job. Lock payment against the agreed verification terms, then let Soroban enforce the result.

## Judges: verify it in 60 seconds

1. Open the [read-only judge demo](https://web-two-drab-24.vercel.app/demo). Choose **Valid result** and select **Verify on Testnet**. No wallet or camera is needed.
2. Switch to **Invalid result**, compare the one-stroop discrepancy and run the verifier again. Each case checks the exact artifact/report hashes, the Testnet network, the live escrow state and the three signed transaction receipts. Recorded replay never submits a transaction.
3. Scroll to **Verify exact bytes** and select **Run HashMatch verification** to compare a known artifact with a modified copy and check the earlier settlement and expiry refund.
4. Inspect the independent explorer receipts below or open the full wallet-enabled workspace to execute your own HashMatch escrow.

| Check | Open | What it establishes |
| --- | --- | --- |
| Judge demo | [One-click live verification](https://web-two-drab-24.vercel.app/demo) | Browser-side positive/negative comparison and on-demand Testnet reads. |
| Live product | [Vercel deployment](https://web-two-drab-24.vercel.app/) | The browser app is deployed, not just screenshots. |
| Real contract | [Soroban contract on Testnet](https://stellar.expert/explorer/testnet/contract/CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO) | An inspectable deployed contract. |
| AI artifact funding | [Funding transaction](https://stellar.expert/explorer/testnet/tx/d4aa04aaf70944aa7750d5cc373757dd96f04fbc59d8c5a81dd957a085c02e45) | Testnet assets were actually locked. |
| Proof-based payment | [Settlement transaction](https://stellar.expert/explorer/testnet/tx/ee3f5a7ffd1039c1a31b1b466b264adf41452504d1df9b802f81f06fa90dd69c) | Matching bytes triggered contract settlement. |
| Timeout recovery | [Refund transaction](https://stellar.expert/explorer/testnet/tx/1f200612b899cb6f6a0a558598827b8ba3308fa8afa375251f69af00e1436324) | The expiry-refund path executed on Testnet. |
| Demo | [Narrated walkthrough](https://vimeo.com/1256864989) | See the product and recorded workflow. |

**Original evidence accounting: 12/12 recorded successful transactions for the current deployed contract.** The six [initial v2 receipts](apps/web/app/testnet-evidence.json), two [AI-worker receipts](apps/web/app/ai-settlement-evidence.json), and four [December 20 lifecycle receipts](apps/web/app/lifecycle-evidence.json) are individually catalogued with transaction hash, ledger and recorded status. This matches the narrated demo. The [December 17 original deployment](docs/testnet/first-demo.json) is separate historical evidence and is not counted in the 12. Recorded outcomes are not a guarantee that live RPC/Horizon history remains available.

## New: fund first, verify the result, then pay

The [attested task SDK](packages/sdk/attested-task.mjs) and the read-only browser judge console demonstrate a different buyer/worker workflow: **no precommitted expected artifact digest**. A buyer funds a public invoice reconciliation task; only after observing the confirmed Funded state does the runner request a worker result. A designated verifier independently recomputes the invoice totals in integer stroops and checks the exact submitted digest. The existing Soroban v2 contract binds each role, task, deliverable and verdict to settlement.

| Recorded Testnet path | Result | Settlement receipt |
| --- | --- | --- |
| Correct result, supplied via external-worker stdin after funding | **Settled** — 0.1 Testnet XLM to worker | [View transaction](https://stellar.expert/explorer/testnet/tx/48c6e7fad85cf139299cbb3c3d8c1a90f1bd2259ffbb187bd717ae850f50d1c3) |
| Deliberately incorrect result (one stroop off) | **Rejected** — 0.1 Testnet XLM returned to client | [View transaction](https://stellar.expert/explorer/testnet/tx/e7cc713d83b79829f71d05547dc34e089b1d732682fda8b5a6bd6b9f17852608) |

Both paths record three confirmed contract transactions and a wrong-evidence simulation rejected by the contract (not a broadcast transaction). These six new receipts are **separate from the original 12**. See the [reproducible demo and read-only verifier](docs/ATTESTED_TASK_DEMO.md) for all six receipts, exact public artifacts and commands. The redesigned browser console at `/demo` switches between the recorded valid and invalid task, replays the recorded lifecycle, recalculates integer invoice totals, and checks six items per run directly against Testnet. Replay does not submit transactions; the original wallet workspace still executes HashMatch and expiry recovery. The approved run used an operator-supplied, ChatGPT-produced sample JSON result after funding; the incorrect run used a deterministic fixture. An optional local Ollama worker is provided, but was not executed in these new recordings. All three Testnet identities were controlled by the same demo operator; no independent verifier or external customer is claimed.

## What works in the app

- **Judge demo:** Interactive Attested valid/rejected cases with six live checks per case, plus original HashMatch local comparison and live receipt checks. No wallet or camera prompt at entry.
- **Commitment lab:** Generate and verify SHA-256 hashes locally in the browser. Edit one byte and see why exact-byte verification matters.
- **Wallet-signed escrow funding:** Connect a Testnet wallet, simulate a contract call, approve it, submit it, and inspect the resulting receipt.
- **Proof settlement and expiry refunds:** Look up an agreement, submit matching proof or request an eligible refund, approve the transaction in the wallet, and review receipts/history.
- **Desktop and mobile signing:** Freighter/Varial desktop paths and Varial Mobile via WalletConnect, including QR and same-device handoff. These flows have been **tested end-to-end by the developer on real devices using Stellar Testnet**. This is functional testing, not an independent security audit.
- **Live state and history:** Stellar RPC contract reads and a public, cached observation index.
- **Ghost Hand / AgentGate:** An opt-in, camera-based hand-tracking interaction in the product. It is a UI differentiator, **not** a blockchain authorization mechanism.

### The five-step HashMatch protocol

1. **Agree:** Buyer and worker agree on an artifact and its SHA-256 commitment before funds move.
2. **Fund:** The buyer locks Testnet XLM in a Soroban escrow with a designated worker and deadline.
3. **Deliver:** The worker prepares and submits the agreed public bytes.
4. **Prove:** Soroban recomputes the hash and compares it with the stored commitment.
5. **Pay or recover:** A match pays the worker; an eligible expired escrow can be refunded to the buyer via a separate transaction.

<div align="center">
<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/flow.svg" alt="Escrow lifecycle architecture: commit, fund, prove, settle or refund" width="100%">
</div>

## The demo is real; the trust claim is deliberately narrow

The recorded local Ollama `llama3.2:3b` worker produced a **2,072-byte** artifact, reviewed and committed **before funding**. The buyer then funded **0.1 Testnet XLM**, and the contract settled when the submitted bytes matched that commitment. Those are **two on-chain actions** for the AI run: funding and settlement.

```text
AI artifact SHA-256:
c1fd5d543b226e28f58f283a0f8e92db650dd73b556091d11305c890bf661a43
```

This proves payment against agreed bytes. It does **not** prove the model generated the artifact after funding, that the content is high quality, or that the model authored it independently.

### One-byte chaos, zero drama for the verifier

<div align="center">
<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/avalanche.gif" alt="Animated SHA-256 avalanche demonstration" width="720">

*The hash after a one-byte change: “I don't know her.”* 😄
</div>

Try it yourself in the [Proof-to-Pay lab](https://web-two-drab-24.vercel.app/#proof-to-pay): hash `abc`, then `abcd`. Same cryptographic rules, very different digest. The lab accepts up to **64 KiB** locally; the contract's current public HashMatch proof accepts **1–4,096 bytes**.

## Architecture

<div align="center">
<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/architecture.svg" alt="AgentEscrow system architecture" width="100%">
</div>

| Layer | Implementation |
| --- | --- |
| Enforcement | Rust / Soroban escrow contract on Stellar Testnet |
| Frontend | Next.js, React, TypeScript, Web Crypto API |
| Wallet signing | Stellar JS SDK, Freighter/Varial, WalletConnect |
| AI demonstration | Local Ollama worker adapter |
| Backend | FastAPI, Stellar RPC reader, PostgreSQL-backed public observation index |
| Deployment | Vercel frontend |

**Contract:** `CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO`

The contract also supports the **authorized attestation** path demonstrated by the new SDK. The browser judge demo exposes the recorded Attested cases and the earlier HashMatch verification separately; wallet-funded HashMatch retains the exact-byte acceptance policy.

## Try the full Testnet flow

1. Open the [live app](https://web-two-drab-24.vercel.app/) and explore the proof lab without connecting a wallet.
2. Prepare a **public** artifact of 1–4,096 UTF-8 bytes and generate its commitment.
3. Enable Testnet execution, connect a funded **Testnet-only** wallet, and enter a distinct worker public address.
4. Simulate and approve funding. The UI requests **0.1 Testnet XLM plus network fees**.
5. Look up the agreement and submit the matching bytes using the designated worker wallet; approve and inspect the settlement receipt.
6. To test the alternative path, use a separate funded agreement and request refund **only when eligible**.

**Refund rule:** The contract checks the **Stellar ledger Unix timestamp**, not your phone clock. For a `Funded` escrow, refund is permitted when `ledger.timestamp >= submit_deadline`. For an attested `Submitted` escrow, it is `ledger.timestamp >= review_deadline`. A refund is **not automatic**. Once an escrow has settled or otherwise reached a terminal state, it cannot be refunded again.

If submission times out, resolve the original transaction hash before retrying to create another escrow. Save the JSON receipt.

## Who would use AgentEscrow?

**First target: agent marketplaces and developer automation that purchase immutable, known digital deliverables.** A buyer agent already has the expected SHA-256 of an approved release manifest. It needs a worker agent to retrieve or reproduce that exact version. Paying before checking the returned artifact creates delivery risk. AgentEscrow makes the payment conditional on the committed bytes, with an eligible timeout refund.

- **Buyer:** precommit the public release manifest and fund only after approving its digest.
- **Worker:** retrieve the manifest, check the exact bytes against the offer and explicitly approve a proof.
- **Contract:** release Testnet XLM only when the designated worker submits the agreed bytes before the deadline.

This is a narrow, complementary use case for agent payments: immediate-pay patterns such as an x402 paywall authorize access to a service; AgentEscrow instead enforces a **pre-agreed, exact-byte delivery condition**. It can complement payment or marketplace tooling; it is not an x402 implementation or a claim to solve subjective work quality. The complementary attested pilot targets **bounded invoice reconciliation or other structured back-office jobs** where the buyer knows a validation policy but not the returned bytes. It is a concrete synthetic workload, not an adoption claim. No customer adoption or production revenue is claimed.

### Developer integration (no keys, no network)

Run the [buyer/worker handoff example](packages/sdk/demo-handoff.mjs) against a deterministic public release manifest:

```bash
cd packages/sdk
npm ci
node demo-handoff.mjs
```

It constructs an immutable Testnet task manifest using `prepareTask`, runs the worker through `executePublicArtifactTask`, rejects the changed version **before approval**, and accepts the identical bytes for a single explicit local approval. It asserts that no transaction was submitted. The actual wallet/contract flow is a separate execution path. The example is also exercised by the SDK test suite.

## Why exact bytes? And what comes next?

HashMatch mode is a fit when a buyer already knows the **expected digest**: deterministic build outputs, signed dataset drops, cached inference results, or immutable agent-to-agent handoffs. These are plausible applications, **not claimed customer deployments**.

| Boundary today | Practical implication / next step |
| --- | --- |
| SHA-256 equality is not semantic quality | Attested SDK applies a bounded, deterministic invoice policy; subjective tasks still require a trusted verifier. |
| Unsalted public hash commitment | Predictable/low-entropy artifacts can be guessed; public proof reveals bytes. Salted commit-reveal is **not implemented**. |
| On-chain 4,096-byte proof ceiling | Larger files could use content-addressed manifests or Merkle proofs, but arbitrary large-file verification is **not implemented**. |
| Original AI artifact prepared before funding | New attested runner commits the task, funds first, then invokes a worker; the contract does not prove model authorship or generation time. |
| Completed developer-run Testnet wallet flows | Independent security audit, additional adversarial testing, and Mainnet hardening remain future work. |

## Verification and evidence

| Check | Recorded result |
| --- | --- |
| Soroban native contract tests | **14/14 previously passed**; two new authorization regression tests await Rust CI |
| JavaScript SDK tests | **29/29 passed locally**, including eight new attested workflow tests |
| Wallet policy tests | **7/7 passed** |
| Independently inspectable on-chain evidence | Contract, funding, settlement and refund explorer links above |
| Browser/mobile escrow lifecycle | **Completed developer-run end-to-end testing on Stellar Testnet**, including wallet approvals; not published as automated real-wallet E2E |
| External security audit | **Not performed** |

The public frontend endpoint `GET /api/judge/verify` checks the hardcoded recorded AI agreement and three selected historical transaction receipts using Soroban RPC and Horizon. It reports individual verification, mismatch or unavailable states and supplies an observation timestamp. It does not sign or submit transactions.

The API's `GET /stellar/escrows?address=<PUBLIC_G_ADDRESS>&limit=10` returns cached public observations. `POST /stellar/escrows/observe` refreshes an agreement against Stellar RPC. The cached `ledger` and `observedAt` are **observation metadata**, not a guarantee of current chain state. Recheck live RPC for payment decisions. Testnet resets, archived entries and service outages can affect history.

## Run it yourself

Requires Git, Node.js 22+, npm, Python 3.12, uv, Bash, Make, and the Rust/Stellar CLI toolchain for contract checks.

```bash
git clone https://github.com/Manu577228/AgentEscrow.git
cd AgentEscrow
make setup
make dev

# Verification
make check
make stellar-check
make contract-check
(cd apps/web && npm run test:wallet)
(cd packages/sdk && npm test)
```

Local web: `http://127.0.0.1:3000` · API: `http://127.0.0.1:8000/docs`

The AI-worker runner requires Ollama and explicitly configured Testnet signers; **it can submit transactions**, so it is not a read-only demo.

## Source and security notes

- [Soroban contract](contracts/escrow/) · [Protocol and deadlines](docs/CONTRACT_PROTOCOL.md)
- [Browser funding](apps/web/app/LiveExecution.tsx) · [Proof / refund lifecycle](apps/web/app/EscrowLifecycle.tsx) · [Wallet adapter](apps/web/app/execution-wallet.ts)
- [Observation index](apps/api/app/escrow_index.py) · [SDK](packages/sdk/)
- [Testnet documentation](docs/TESTNET.md) · [Security boundaries](docs/SECURITY.md) · [MIT license](LICENSE)

---

<div align="center">

**Work. Proven. Paid.**

*Because “trust me, bro” is not a settlement primitive.* 🤝

Built by [Manu Bharadwaj](https://github.com/Manu577228) for **Stellar Hacks: Full Orbit 2026** · **Stellar Testnet prototype**

</div>
