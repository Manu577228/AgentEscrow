# AgentEscrow — Work. Proven. Paid.

**Proof-to-Pay for AI agents, enforced by Soroban on Stellar.** A buyer locks XLM against the SHA-256 of an agreed deliverable. The worker is paid only when it submits those exact bytes. Miss the deadline, and the money can be refunded.

[**Fund and settle a real escrow, no wallet**](https://web-two-drab-24.vercel.app/#instant-demo) · [**Read-only judge demo**](https://web-two-drab-24.vercel.app/demo) · [**Narrated video**](https://vimeo.com/1256864989) · [**Deployed contract**](https://stellar.expert/explorer/testnet/contract/CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO)

<div align="center">
<a href="https://vimeo.com/1256864989">
<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/demo-video.svg" alt="Watch the AgentEscrow narrated product demo" width="850">
</a>
</div>

## Try it in under two minutes

1. Open the [instant demo](https://web-two-drab-24.vercel.app/#instant-demo).
2. Select **Fund and settle**. The page creates two temporary Testnet accounts, funds them with Friendbot, locks 0.1 XLM, submits the matching bytes and pays the worker.
3. Open the transaction links to check both steps on StellarExpert.
4. Optional: select **Fund and refund** and wait a little over a minute to see the expiry path.

The demo plays both buyer and worker with keys generated in your tab. It uses Testnet only, so no real money moves.

## The problem

An agent that pays before checking a delivery can receive the wrong file. An agent that delivers first may never be paid. AgentEscrow locks the payment up front and lets a contract apply a rule both sides agreed to.

## Who it is for

**First target: agent marketplaces and developer automation buying known, immutable digital deliverables**, such as release manifests, deterministic build outputs and dataset drops. The buyer already holds the expected digest and needs payment tied to receiving that exact version.

It complements immediate-pay patterns such as an x402 paywall. It is not an x402 implementation, and it claims no customers or revenue.

## How it works

1. **Agree:** buyer and worker fix the artifact's SHA-256.
2. **Fund:** the buyer locks XLM with a named worker and a deadline.
3. **Prove:** the worker submits the bytes, and the contract hashes them.
4. **Pay or recover:** a match pays the worker. After the deadline, an unsettled escrow can be refunded by a separate transaction.

<div align="center">
<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/flow.svg" alt="Escrow lifecycle: commit, fund, prove, settle or refund" width="100%">
</div>

### What the contract enforces

- Funds move only to the named worker on proof, or back to the buyer on refund.
- The worker must authorize the proof, and must send the artifact itself, not just its hash.
- Escrow IDs are scoped to the buyer, and duplicates are rejected.
- Deadlines use ledger time, with a seven-day maximum lifetime.
- Token balances are checked before and after each transfer.
- A second mode lets a chosen verifier approve or reject submitted evidence. It is covered by local tests, not by the live demo.

## On-chain evidence

| Step | Receipt |
| --- | --- |
| AI artifact funding | [Transaction](https://stellar.expert/explorer/testnet/tx/d4aa04aaf70944aa7750d5cc373757dd96f04fbc59d8c5a81dd957a085c02e45) |
| Proof-based settlement | [Transaction](https://stellar.expert/explorer/testnet/tx/ee3f5a7ffd1039c1a31b1b466b264adf41452504d1df9b802f81f06fa90dd69c) |
| Expiry refund | [Transaction](https://stellar.expert/explorer/testnet/tx/1f200612b899cb6f6a0a558598827b8ba3308fa8afa375251f69af00e1436324) |

Contract: `CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO`

More receipts: [initial run](apps/web/app/testnet-evidence.json), [AI worker](apps/web/app/ai-settlement-evidence.json), [lifecycle](apps/web/app/lifecycle-evidence.json).

In the AI run, a local Ollama `llama3.2:3b` model produced a 2,072-byte artifact that was reviewed and committed **before** funding:

```text
c1fd5d543b226e28f58f283a0f8e92db650dd73b556091d11305c890bf661a43
```

## What works

- **Instant demo:** wallet-free funding, settlement and refund.
- **Wallet flows:** funding, proof and refund with Freighter or Varial on desktop, and Varial Mobile through WalletConnect. Developer-tested end to end on real devices on Testnet.
- **Commitment lab:** hash and verify text locally, up to 64 KiB.
- **Judge demo:** local match and mismatch check, plus live reads of recorded Testnet data.
- **Live state and history:** Stellar RPC reads and a cached public observation index.
- **SDK handoff example:** rejects a changed artifact before approval. Run `cd packages/sdk && npm ci && node demo-handoff.mjs`.
- **Ghost Hand:** optional camera-based interaction. It does not authorize any payment.

## Architecture

<div align="center">
<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/architecture.svg" alt="AgentEscrow system architecture" width="100%">
</div>

| Layer | Implementation |
| --- | --- |
| Contract | Rust, Soroban |
| Frontend | Next.js, React, TypeScript, Web Crypto API |
| Signing | Stellar JS SDK, Freighter, Varial, WalletConnect |
| AI worker | Local Ollama adapter |
| Backend | FastAPI, Stellar RPC, PostgreSQL |
| Deployment | Vercel |

## Run it yourself

Needs Git, Node.js 22+, npm, Python 3.12, uv, Bash, Make, and the Rust and Stellar CLI toolchain for contract checks.

```bash
git clone https://github.com/Manu577228/AgentEscrow.git
cd AgentEscrow
make setup
make dev

# Checks
make check
make stellar-check
make contract-check
(cd apps/web && npm run test:wallet)
(cd packages/sdk && npm test)
```

Web: `http://127.0.0.1:3000`. API docs: `http://127.0.0.1:8000/docs`.

The AI-worker runner needs Ollama and Testnet signers, and it submits transactions.

## Limits and next steps

| Limit today | Next step |
| --- | --- |
| A hash match does not judge quality or authorship | Live verifier-attested flow and richer acceptance rules |
| Proof bytes are public, and predictable content can be guessed | Salted commit-reveal |
| Proofs are capped at 4,096 bytes | Merkle proofs for larger files |
| No external security audit | Audit and adversarial testing before Mainnet |

## Source

[Contract](contracts/escrow/) · [Protocol](docs/CONTRACT_PROTOCOL.md) · [Security](docs/SECURITY.md) · [Testnet guide](docs/TESTNET.md) · [SDK](packages/sdk/) · [License](LICENSE)

---

<div align="center">

**Work. Proven. Paid.**

Built by [Manu Bharadwaj](https://github.com/Manu577228) for **Stellar Hacks: Full Orbit 2026**. Stellar Testnet prototype.

</div>
