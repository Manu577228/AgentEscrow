<p align="center">
  <img src="apps/web/public/wallpapers/01-agent-economy.jpg" width="100%" alt="AgentEscrow — graphite and copper agents converge at a luminous agreement nexus.">
</p>

<h1 align="center">AgentEscrow</h1>

<p align="center"><strong>WORK. PROVEN. PAID.</strong><br><em>Proof-to-Pay on Stellar — programmable settlement for precommitted digital deliverables.</em></p>

<p align="center">
  <a href="https://web-two-drab-24.vercel.app/"><img alt="Launch AgentEscrow" src="https://img.shields.io/badge/LAUNCH_AGENTESCROW-B45309?style=for-the-badge"></a>
  <a href="https://stellar.expert/explorer/testnet/tx/ee3f5a7ffd1039c1a31b1b466b264adf41452504d1df9b802f81f06fa90dd69c"><img alt="Testnet settlement verified" src="https://img.shields.io/badge/TESTNET_SETTLEMENT-VERIFIED-B45309?style=for-the-badge"></a>
  <img alt="Stellar Hacks Full Orbit 2026" src="https://img.shields.io/badge/STELLAR_HACKS-FULL_ORBIT_2026-D6B48C?style=for-the-badge">
</p>

<p align="center">
  <a href="#release-status">Release status</a> ·
  <a href="#proof-to-pay--try-it-now">Proof-to-Pay</a> ·
  <a href="#live-testnet-execution">Live Execution</a> ·
  <a href="#why-agentescrow">Why</a> ·
  <a href="#live-evidence">Evidence</a> ·
  <a href="#product--protocol">Protocol</a> ·
  <a href="#built-on-stellar">Stellar</a> ·
  <a href="#engineering--verification">Engineering</a> ·
  <a href="#run-locally">Run locally</a>
</p>

---

## Release status

<img src="docs/assets/readme-icons/rocket.svg" width="19" height="19" align="absmiddle" alt=""> **[Production](https://web-two-drab-24.vercel.app/)** · **[Live Execution](https://web-two-drab-24.vercel.app/#live-execution)** · Stellar Testnet

| Area | Verified status |
| :--- | :--- |
| Cinematic interface · five project-specific wallpapers, manual playback, responsive proof lab | Five refreshed wallpapers verified in production; latest repository adds a complete typography and interface refinement |
| SHA-256 commit / verify · Proof Fracture avalanche visualization | Deployed; local browser computation |
| Soroban escrow · funding, hash-based settlement and deadline refund | Recorded successful Testnet transactions (8 total) |
| Live RPC contract telemetry · explorer links · recorded Ollama AI artifact settlement | Deployed; RPC availability can vary |
| Desktop wallet gateway · optional funding and transaction receipt | Deployed; real desktop wallet funding confirmed on Stellar Testnet December 20, 2026 |
| Escrow workspace · receipt import, live agreement state, worker proof and expiry refund | Implemented in latest repository; browser signing requires a compatible Testnet wallet and the latest deployment |
| Mobile WalletConnect QR / copy pairing | Deployed; pairing request generation verified on production |
| Same-device **Open Varial Wallet** / native app handoff | Deployed in production; real-device pairing approval and wallet-signed funding test pending |
| Developer verification | 14 contract tests and 20 SDK tests passed in recorded runs; 7 wallet-policy and handoff-URL tests passed locally; latest frontend build and TypeScript check passed |

> [!NOTE]
> **Release snapshot · December 20, 2026 (IST).** The five project-specific JPEG wallpapers and the native wallet handoff from [PR #4](https://github.com/Manu577228/AgentEscrow/pull/4) were deployed in [`5fcda09`](https://github.com/Manu577228/AgentEscrow/commit/5fcda09030677287a968037c1eba0a23eaa3e834). The latest repository also includes a cohesive final visual pass: self-hosted fonts, responsive navigation, a clearer proof engine and wallet switch, accessible controls, and explorer-ready evidence panels. The production WalletConnect project ID is configured; no project ID is required for visitors. Desktop wallet funding has now been confirmed on-chain; mobile wallet funding and browser proof/refund signing still require real-device confirmation.

Browser execution remains experimental and Testnet-only. Desktop funding has been verified using a real wallet; CLI settlement tests or pairing request generation do not verify an actual mobile or browser settlement signature.

---

## Proof-to-Pay / Try it now

<img src="docs/assets/readme-icons/rocket.svg" width="19" height="19" align="absmiddle" alt=""> **[Launch the interactive commitment lab](https://web-two-drab-24.vercel.app/#proof-to-pay)**

The interface uses AgentEscrow's copper, charcoal and warm ivory identity, self-hosted Space Grotesk and Manrope typography, consistent geometric line icons, and a dedicated cryptographic workspace rather than a conventional crypto dashboard. Sticky navigation and the mobile-friendly execution switch keep the proof, ledger and wallet tools accessible. Five original cinematic scenes visualize the agent economy, immutable commitment, escrow custody, exact-byte proof and settlement. A synchronized animated SVG agent network illustrates the selected phase, while a 256-cell bit map reflects the actual locally computed SHA-256 digest. Animation respects reduced-motion preferences and can be paused. The JPEG wallpapers are upscaled to 3840×2160 for desktop, with optimized 1440×810 versions for mobile.

1. Paste the exact public artifact text into the input, or select **Use sample** to load `abc`.
2. Select **Generate commitment** to compute SHA-256 using the browser's Web Crypto API.
3. Copy the 64-character hexadecimal hash.
4. Switch to **VERIFY**, paste the expected hash and the original artifact, then select **Verify exact bytes**. The result is MATCH or MISMATCH.
5. Change one character and verify again to observe a mismatch.
6. Inspect the recorded funding, settlement and refund transactions in StellarExpert.

### <img src="docs/assets/readme-icons/file-check-2.svg" width="19" height="19" align="absmiddle" alt=""> Example artifact

Copy exactly, without a trailing newline:

```text
AgentEscrow Proof-to-Pay Test Artifact
Task: Build a responsive landing page
Worker: AI Agent
Deliverable: index.html
Status: Completed
Acceptance: SHA-256 exact-byte verification
Network: Stellar Testnet
```

**COMMIT** generates a digest; **VERIFY** compares a freshly computed digest against an explicitly supplied 64-character hexadecimal commitment. A match proves byte equality relative to that commitment, not provenance or on-chain acceptance. The orange geometric verdict panel distinguishes MATCH from MISMATCH without relying on color alone.

The input is UTF-8 encoded and limited to 64 KiB. Editing it invalidates the displayed commitment. No artifact bytes are uploaded by this lab, and no funds move when generating a hash.

For a quick reproducible check, enter `abc` (exactly three bytes, no newline). SHA-256 must return `ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad`. Verify `abc` with that digest for MATCH, then verify `abcd` for MISMATCH.

### <img src="docs/assets/readme-icons/scan-check.svg" width="19" height="19" align="absmiddle" alt=""> Implementation status

| Capability | Current state |
| :--- | :--- |
| Dual-mode SHA-256 generation, copyable commitment and exact-byte verification | Implemented |
| <img src="docs/assets/readme-icons/play-circle.svg" width="19" height="19" align="absmiddle" alt=""> Cinematic homepage with manual scene selection and SVG playback controls | Implemented |
| <img src="docs/assets/readme-icons/workflow.svg" width="19" height="19" align="absmiddle" alt=""> Editorial Proof-to-Pay interface | Implemented |
| <img src="docs/assets/readme-icons/blocks.svg" width="19" height="19" align="absmiddle" alt=""> Live on-demand Stellar RPC read | Implemented |
| <img src="docs/assets/readme-icons/receipt-text.svg" width="19" height="19" align="absmiddle" alt=""> Recorded Testnet funding, proof settlement and expiry refund | Previously demonstrated |
| <img src="docs/assets/readme-icons/scan-check.svg" width="19" height="19" align="absmiddle" alt=""> Human-readable transaction explorer links | Implemented |
| <img src="docs/assets/readme-icons/wallet.svg" width="19" height="19" align="absmiddle" alt=""> Desktop wallet signing | Real wallet funding confirmed on Testnet |
| <img src="docs/assets/readme-icons/wallet.svg" width="19" height="19" align="absmiddle" alt=""> Mobile WalletConnect gateway | Production pairing-request generation verified; phone session approval pending |
| <img src="docs/assets/readme-icons/arrow-left-right.svg" width="19" height="19" align="absmiddle" alt=""> Same-device native wallet handoff | Deployed; actual phone approval pending; QR/copy fallback retained |
| <img src="docs/assets/readme-icons/lock-keyhole.svg" width="19" height="19" align="absmiddle" alt=""> Wallet-connected escrow funding | Real desktop funding confirmed; mobile confirmation pending |
| <img src="docs/assets/readme-icons/arrow-left-right.svg" width="19" height="19" align="absmiddle" alt=""> Browser proof settlement / expiry refund | Implemented in latest repository; real wallet settlement/refund signing still needs confirmation |

---

## Live Testnet execution

<img src="docs/assets/readme-icons/wallet.svg" width="19" height="19" align="absmiddle" alt=""> **[Open Live Execution](https://web-two-drab-24.vercel.app/#live-execution)** · optional · Testnet only

The wallet gateway keeps the original public commitment lab and recorded evidence available without an account. Desktop and mobile signing share the same Soroban funding implementation, with the user reviewing and approving the transaction in their own wallet. The table below describes the repository's latest interface; see [Release status](#release-status) for the distinction between merged and deployed features.

| Platform | Wallet | How to connect |
| :--- | :--- | :--- |
| Desktop | Freighter / Varial extension | Open the site in a supported browser; select **Desktop wallet**, switch the wallet to Testnet, and approve access. |
| Desktop browser → iOS / Android wallet | Varial Mobile via WalletConnect | On the desktop site, select **Mobile wallet**. Once the pairing request is ready, **scan the visible QR code with Varial on your phone**, switch Varial to Testnet, and approve. Keep the desktop tab open. |
| Same-device iOS / Android browser | Varial Mobile via WalletConnect | Select **Mobile wallet → Open Varial Wallet on this phone** to attempt a native app handoff. If the handoff is unsupported, use the pairing URI with a compatible wallet or open the site on desktop and scan the QR. |
| No wallet | Read-only mode | Keep execution disabled and use Proof-to-Pay, Proof Fracture, contract telemetry, and recorded receipts. |

**Desktop network mismatch?** If your extension reports `PUBLIC` / Mainnet, open Freighter or Varial and select Testnet in the wallet's network selector or settings. Return to the site and choose **Recheck & connect**; refreshing is unnecessary and the proof lab is preserved. Only the exact Testnet network passphrase is accepted, including immediately before signing and again before submission. The site never changes the wallet's network on your behalf. If the Testnet account is unfunded, use the wallet's Testnet Friendbot feature or the [Stellar Lab faucet](https://lab.stellar.org/).

**Self-hosting requirement:** configure a [Reown WalletConnect project](https://dashboard.reown.com/) with the site's origin in its allowlist, then set `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` for the frontend build. Without a valid ID, mobile pairing is disabled with an explanatory status, while the desktop and read-only paths remain available. Install [Varial Mobile](https://varialwallet.com/) separately. WalletConnect pairing and signing are restricted to `stellar:testnet`; secret keys are never requested by AgentEscrow.

### <img src="docs/assets/readme-icons/file-check-2.svg" width="19" height="19" align="absmiddle" alt=""> Fund a Testnet agreement

1. Generate a commitment for a public artifact (1–4096 UTF-8 bytes) in the proof lab and enable optional Testnet execution.
2. Connect a funded Testnet wallet using the appropriate desktop or mobile method above.
3. Enter the worker's distinct public G-address. For a test you control, use a second Testnet account.
4. Select **Simulate & Fund Escrow**. The app validates the commitment and native asset, simulates the contract `create` invocation, and presents a wallet signing request for **0.1 Testnet XLM plus network fees**.
5. Approve the exact transaction in your wallet. On mobile, tap **Open Varial to Approve**, approve the signing request in Varial, and switch back to the site.
6. The app checks that the signed transaction matches the simulated transaction, submits it to the Testnet RPC, and polls for confirmation.

| Output | Meaning |
| :--- | :--- |
| Transaction hash + StellarExpert link | Inspect the submission independently. A hash alone does not establish success. |
| Escrow ID + commitment + parties | Identify the funded agreement and exact expected artifact. |
| Ledger confirmation + JSON receipt | Save confirmed funding evidence; pending receipts can be rechecked against the original transaction hash in the UI or independently in the explorer. |

If submission times out or the RPC cannot find the hash, do not create another escrow until the original transaction is resolved. The original public receipt is saved in the browser tab before submission and restored as pending after a reload. Download the receipt before closing the tab; storage is not shared with other devices. A ledger-confirmed failure or success allows an explicit new agreement.

### Complete or recover an agreement

After confirming funding, download the JSON receipt. Open **Escrow workspace → Load funding receipt**, or import a downloaded receipt (including legacy receipts), or supply the original client public address and escrow ID. Lookup is read-only and uses the deployed contract's persistent ledger entry directly. Cached receipt status is not trusted.

- **Prove & settle:** before expiry, switch your extension to the named worker account (or pair the worker's Testnet wallet), reconnect in the wallet gateway, and generate the same exact public artifact commitment in the proof lab. The workspace only enables proof for the named worker when the digest matches. It re-reads the ledger, hashes 1–4096 original public UTF-8 bytes, simulates `prove`, shows the maximum fee, and requests the worker's signature. The original bytes are public on-chain; never submit secrets. A successful invocation immediately releases the locked amount to the worker.
- **Refund expired escrow:** at or after expiry, refresh the live ledger record and reconnect the original client. Select **Refund expired escrow** and review the fee in your wallet. Although the contract itself permits permissionless refund, the browser requires the original client wallet to avoid accidental fee spending. The recipient is fixed by the contract. Refund is not automatic.
- **Recover an interrupted action:** a public settlement/refund hash is saved to the browser tab before submission. Recheck the original hash rather than signing again. Finality is based on ledger confirmation; missing or unavailable results remain pending. Download the final action receipt before clearing it.

> **Scope:** the browser creates and settles HashMatch agreements. Attested agreement lookup and expiry recovery are supported, but creation, evidence submission, and verifier-authorized resolution remain SDK/CLI operations. Desktop funding was manually confirmed on-chain; mobile and browser proof/refund signing remain experimental until real-device tests complete. No Mainnet or real-money support.


## Proof Fracture — SHA-256 avalanche experiment

One click changes the final ASCII byte of a fixed public sample from `.` to `!`. The browser computes both SHA-256 digests, renders their actual bits as radial hash visualizations, and reports the exact Hamming distance out of 256 bits. No device permissions, account, wallet or backend required. This demonstrates integrity sensitivity, not on-chain authorization.

---

## <img src="docs/assets/readme-icons/shield-check.svg" width="19" height="19" align="absmiddle" alt=""> Why AgentEscrow

<p align="center"><img src="apps/web/public/wallpapers/02-commitment.jpg" width="100%" alt="Commitment — a sealed graphite artifact with copper cryptographic circuitry."></p>

- **The problem:** an autonomous agent can generate a deliverable, but a client still needs a predictable way to condition payment on what was agreed—not simply trust a claim that the work is finished.
- **The difference:** ordinary transfers move funds immediately. **AgentEscrow locks funds against an explicit commitment and lets a Soroban contract enforce settlement or expiry.**
- **The principle:** the model produces work; **the contract decides whether the submitted proof satisfies the agreed verification rule**.

| Step | What happens |
| :--- | :--- |
| **Commit** | Agree on the exact SHA-256 hash of a bounded public artifact *before funding*. |
| <img src="docs/assets/readme-icons/wallet.svg" width="19" height="19" align="absmiddle" alt=""> **Fund** | Lock Testnet XLM in a Soroban escrow agreement. |
| <img src="docs/assets/readme-icons/bot.svg" width="19" height="19" align="absmiddle" alt=""> **Work** | A worker, including a local Ollama-powered AI worker, prepares the deliverable. |
| <img src="docs/assets/readme-icons/file-check-2.svg" width="19" height="19" align="absmiddle" alt=""> **Prove** | Submit artifact bytes whose SHA-256 digest matches the commitment. |
| <img src="docs/assets/readme-icons/arrow-left-right.svg" width="19" height="19" align="absmiddle" alt=""> **Settle or refund** | The contract enforces payment on valid proof or expiry-based refund when applicable. |

> **Why escrow if the buyer already knows the hash?** Knowing the expected digest is not the same as possessing the deliverable. HashMatch makes **payment conditional on submitting the precommitted artifact bytes**—a useful primitive for gated delivery of paid artifacts, not a guarantee of semantic correctness or quality.

> [!IMPORTANT]
> **HashMatch verifies exact artifact bytes against a precommitted digest. It does not establish semantic quality, originality, independent AI authorship, or whether the work was generated after funding.**

**Built for:** Stellar Hacks: **Full Orbit 2026**.  
**Intended for:** AI-agent commerce · verifiable deliverables · programmable Testnet payments · machine-to-machine coordination.

---

## Live evidence

<p align="center"><img src="apps/web/public/wallpapers/04-proof.jpg" width="100%" alt="Proof — two matching artifact structures align across a single amber beam."></p>

### <img src="docs/assets/readme-icons/rocket.svg" width="19" height="19" align="absmiddle" alt=""> Start here

- **[Open the AgentEscrow website](https://web-two-drab-24.vercel.app/)**
- Explore the five automatically changing cinematic scenes, then scroll to the protocol metrics, live contract state, and transaction evidence.
- No wallet connection or Ollama installation is needed to **inspect** the public evidence.
- The website combines an interactive browser-side Proof-to-Pay commitment lab with live read-only contract telemetry and recorded on-chain evidence. Optional wallet-connected funding, exact-byte worker settlement, and expiry recovery are implemented in the latest repository; mobile pairing requires the configured WalletConnect project ID.

### <img src="docs/assets/readme-icons/receipt-text.svg" width="19" height="19" align="absmiddle" alt=""> On-chain verification record

| Evidence | Result |
| :--- | :--- |
| Contract | [Soroban Testnet contract `CBRF7KGW…YXQQER5QO`](https://stellar.expert/explorer/testnet/contract/CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO) |
| AI artifact funding | [Successful Testnet transaction](https://stellar.expert/explorer/testnet/tx/d4aa04aaf70944aa7750d5cc373757dd96f04fbc59d8c5a81dd957a085c02e45) |
| AI artifact proof + settlement | [Successful Testnet transaction](https://stellar.expert/explorer/testnet/tx/ee3f5a7ffd1039c1a31b1b466b264adf41452504d1df9b802f81f06fa90dd69c) |
| Expiry refund | [Successful Testnet transaction](https://stellar.expert/explorer/testnet/tx/1f200612b899cb6f6a0a558598827b8ba3308fa8afa375251f69af00e1436324) |
| Live contract state | The backend reads contract instance storage from Stellar Testnet RPC; the dashboard displays the observed ledger and locked amount. |

The AI-worker demonstration used a **local Ollama `llama3.2:3b` model** to prepare a 2,072-byte public text artifact. Its SHA-256 commitment was:

```text
c1fd5d543b226e28f58f283a0f8e92db650dd73b556091d11305c890bf661a43
```

The artifact was **generated and reviewed before escrow funding**. This demonstration proves that the agreed bytes could be funded and settled on Testnet; it does **not** demonstrate independent post-funding generation.

### <img src="docs/assets/readme-icons/timer.svg" width="19" height="19" align="absmiddle" alt=""> Try the public evidence in 60 seconds

1. Open the [website](https://web-two-drab-24.vercel.app/).
2. Watch the five-scene story or use the manual scene selectors.
3. Scroll to the live Stellar RPC contract readout.
4. Open the funding and settlement transactions in StellarExpert Testnet Explorer.
5. Compare the recorded artifact commitment with the on-chain settlement evidence.

> [!NOTE]
> **Verified development milestone · December 18, 2026.** The developer ran successful Testnet funding, proof settlement, and refund flows. The public frontend and backend were deployed; the production frontend containing the five artwork files was reported working. External RPC availability and deployment health can change.

---

## <img src="docs/assets/readme-icons/workflow.svg" width="19" height="19" align="absmiddle" alt=""> Product & protocol

<p align="center"><img src="apps/web/public/wallpapers/03-escrow.jpg" width="100%" alt="Escrow custody — value held in a dark glass and metal containment chamber."></p>

| Module | Responsibility |
| :--- | :--- |
| **Soroban escrow contract** | Create agreements, hold funds, enforce proof-based settlement, and refund expired agreements. |
| **HashMatch verification** | Compare bounded artifact bytes against a SHA-256 digest committed in advance. |
| **Authorized attestation mode** | Support a separate verifier-attested evidence commitment path; locally tested, not part of the demonstrated live AI settlement. |
| **Stellar JavaScript SDK** | Prepare and verify commitments, manage client approval, and execute Testnet demonstration flows. |
| **Ollama worker adapter** | Generate a local AI deliverable without requiring a hosted model API key. |
| **FastAPI service** | Expose health and read-only Stellar contract state using Testnet RPC. |
| **Next.js dashboard** | Present the five-scene product story, interactive SHA-256 commitment lab, contract telemetry, and human-readable StellarExpert transaction evidence, and optional desktop/mobile Testnet funding. |

### <img src="docs/assets/readme-icons/git-branch.svg" width="19" height="19" align="absmiddle" alt=""> How the agreement flows

```mermaid
flowchart TD
    A["Client and worker agree on artifact bytes / SHA-256"] --> B["Client approves commitment"]
    B --> C["Fund Soroban escrow on Stellar Testnet"]
    C --> D["Worker submits matching artifact bytes"]
    D --> E{"Contract verification"}
    E -->|Valid proof| F["Settle to worker"]
    E -->|Deadline expires, eligible refund| G["Refund client"]
    E -->|Invalid proof| H["No proof-based settlement"]

    classDef dark fill:#111827,stroke:#6B7280,color:#fff
    classDef blue fill:#B45309,stroke:#F2D0AB,color:#fff
    classDef amber fill:#D6B48C,stroke:#8B5E3C,color:#292524
    class A,B,C,D dark
    class E,H amber
    class F,G blue
```

The **client precommitment** is an important trust boundary. If the exact deliverable is already known before funding, matching its hash proves the agreed bytes were submitted—not that new or satisfactory work was subsequently performed.

---

## <img src="docs/assets/readme-icons/blocks.svg" width="19" height="19" align="absmiddle" alt=""> Built on Stellar

<p align="center"><img src="apps/web/public/wallpapers/05-settlement.jpg" width="100%" alt="Settlement — a luminous pulse transfers between graphite terminals."></p>

**Stellar and Soroban are the enforcement layer, not decorative blockchain integrations.**

| Primitive | Responsibility | Inspect |
| :--- | :--- | :--- |
| **Soroban smart contract** | Enforce agreement states, settlement, and refunds | [Contract source](contracts/escrow/) |
| **Stellar Testnet** | Execute real test-asset transactions | [First live demonstration](docs/testnet/first-demo.json) |
| **Stellar SDK** | Build, sign, submit, and inspect contract interactions | [SDK](packages/sdk/) |
| **Stellar RPC** | Read deployed contract instance storage | [API source](apps/api/app/main.py) |
| **StellarExpert** | Independently inspect successful transaction records | [AI settlement](https://stellar.expert/explorer/testnet/tx/ee3f5a7ffd1039c1a31b1b466b264adf41452504d1df9b802f81f06fa90dd69c) |

**Deployed Testnet contract**

```text
CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO
```

The dashboard reports **contract version 2** as known deployment metadata; its **locked total and ledger number** come from live RPC reads. Testnet XLM is not real-money settlement.

### <img src="docs/assets/readme-icons/lock-keyhole.svg" width="19" height="19" align="absmiddle" alt=""> Trust boundaries

- **No blind model authority:** a language model does not decide whether HashMatch passes.
- **No claim of semantic correctness:** cryptographic equality is not a quality assessment.
- **Client approval matters:** the commitment must be reviewed before funds are locked.
- **Explicit chain state:** transactions and escrow transitions are executed on Testnet, not simulated as real balances.
- **Local commitment lab and read-only chain telemetry:** visiting the site does not sign transactions or spend funds.
- **Local AI execution:** Ollama runs on the developer's machine; it is not a public hosted inference service.

---

## <img src="docs/assets/readme-icons/flask-conical.svg" width="19" height="19" align="absmiddle" alt=""> Engineering & verification

### <img src="docs/assets/readme-icons/scan-check.svg" width="19" height="19" align="absmiddle" alt=""> Two separate forms of verification

| Deterministic contract verification | AI artifact generation |
| :--- | :--- |
| Verifies exact bytes against the precommitted SHA-256 digest | Produces natural-language or other deliverable content |
| Reproducible for the same bytes and commitment | Output can vary across model runs |
| Controls the demonstrated settlement path | Does not independently authorize payment |
| Executed through Soroban | Demonstrated with local Ollama |

```text
commitment = SHA256(exact artifact bytes)
HashMatch succeeds iff SHA256(submitted bytes) == commitment
```

### <img src="docs/assets/readme-icons/badge-check.svg" width="19" height="19" align="absmiddle" alt=""> Verification record

| Evidence | Recorded result |
| :--- | :--- |
| Soroban native tests | **14 / 14 passed** |
| JavaScript SDK tests | **20 / 20 passed** (recorded) |
| Wallet gateway policy tests | **7 / 7 passed** (local Testnet session policies and native handoff URL validation) |
| Initial on-chain demonstration | **6 successful Testnet transactions**: upload, deploy, two funding transactions, proof settlement, expiry refund |
| AI-worker settlement | **2 additional successful Testnet transactions**: funding and proof-based settlement |
| AI settlement result | **Settled**, with 0.1 Testnet XLM in the demonstrated agreement |
| Contract locked total | **0 stroops** at the previously observed Testnet ledger |
| Public backend | FastAPI health endpoint and live contract instance storage read verified |
| Public frontend | Next.js production deployment with cinematic wallpapers, transaction evidence and WalletConnect pairing-request generation verified |
| Native app handoff | Merged code, successful local Next.js build and 7 wallet tests; production and real-device approval pending |

**Primary verification resources**

- [Testnet setup and verification](docs/TESTNET.md)
- [Contract protocol](docs/CONTRACT_PROTOCOL.md)
- [Security boundaries](docs/SECURITY.md)
- [Initial transaction record](docs/testnet/first-demo.json)
- [Frontend evidence data](apps/web/app/ai-settlement-evidence.json)

### <img src="docs/assets/readme-icons/cpu.svg" width="19" height="19" align="absmiddle" alt=""> Technology

- **Smart contract:** Rust · Soroban SDK
- **Blockchain:** Stellar Testnet · Stellar RPC · Horizon
- **SDK and automation:** Node.js · JavaScript · Stellar SDK
- **AI worker:** Ollama · `llama3.2:3b`
- **Frontend:** Next.js · React · TypeScript · CSS
- **Wallets:** Freighter / Varial extension · WalletConnect Sign Client · native app handoff · QR fallback
- **Backend:** Python · FastAPI
- **Deployment:** Vercel
- **Testing:** Rust contract tests · Node.js test runner · Python API checks

---

## <img src="docs/assets/readme-icons/terminal.svg" width="19" height="19" align="absmiddle" alt=""> Run locally

### 1. Clone and prepare

Prerequisites: Git, Node.js 22+, npm, Python 3.12, [uv](https://docs.astral.sh/uv/), Bash, and Make. For on-chain execution, install the Rust and Stellar CLI toolchain described in [contract setup](contracts/escrow/README.md).

```bash
git clone https://github.com/Manu577228/AgentEscrow.git
cd AgentEscrow
make setup
```

### 2. Start the web dashboard and API

```bash
make dev
```

| Local service | Address |
| :--- | :--- |
| Web dashboard | http://127.0.0.1:3000 |
| API health | http://127.0.0.1:8000/health |
| API docs | http://127.0.0.1:8000/docs |
| Contract readout | http://127.0.0.1:8000/stellar/contract |

Configure the web server's `API_BASE_URL` to point at the API, as described in the existing project setup. To enable mobile pairing, add `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=<your Reown project ID>` to `apps/web/.env.local` and the matching Vercel environment, then rebuild. The project ID is a public client identifier; set its origin allowlist in Reown. Never commit wallet seeds, private keys, or credentials.

### 3. Run checks

```bash
make check
make stellar-check
make contract-check
(cd apps/web && npm run test:wallet)
(cd packages/sdk && npm test)
```

The contract check requires the Rust/Stellar toolchain; local AI generation requires Ollama and the model to be installed separately.

### 4. Reproduce the AI-worker flow (advanced, Testnet only)

```bash
# In a separate terminal, with Ollama installed:
ollama pull llama3.2:3b

# From the repository's packages/sdk directory:
npm run worker:prepare
npm run testnet:ai-settle
```

> [!WARNING]
> The settlement runner is **not a read-only test**: it can submit Testnet transactions and requires the documented signer, funding, and artifact setup. Inspect the script and its environment requirements before running. Never use a mainnet seed or real funds.

<details>
<summary><strong>Repository map and key interfaces</strong></summary>

| Path | Purpose |
| :--- | :--- |
| [apps/web/app/page.tsx](apps/web/app/page.tsx) | Homepage and live evidence dashboard |
| [apps/web/app/ProofToPayStudio.tsx](apps/web/app/ProofToPayStudio.tsx) | Interactive browser-side commitment and verification engine |
| [apps/web/app/LiveExecution.tsx](apps/web/app/LiveExecution.tsx) | Optional Testnet funding gateway and transaction receipts |
| [apps/web/app/execution-wallet.ts](apps/web/app/execution-wallet.ts) | Testnet-only desktop and WalletConnect signer adapters |
| [apps/web/app/HumanSeal.tsx](apps/web/app/HumanSeal.tsx) | Interactive SHA-256 avalanche visualization |
| [apps/web/app/proof-studio.css](apps/web/app/proof-studio.css) | Radical editorial protocol interface |
| [apps/web/app/globals.css](apps/web/app/globals.css) | Cinematic presentation and scene styling |
| [apps/web/public/wallpapers/](apps/web/public/wallpapers/) | Five original cinematic wallpapers · 4K upscaled JPEGs and lightweight mobile variants |
| [apps/web/public/fonts/](apps/web/public/fonts/) | Self-hosted Space Grotesk and Manrope · SIL Open Font License |
| [apps/web/app/SiteIcon.tsx](apps/web/app/SiteIcon.tsx) | Consistent interface icon system |
| [apps/api/app/main.py](apps/api/app/main.py) | FastAPI health and Stellar RPC readout |
| [contracts/escrow/](contracts/escrow/) | Soroban contract and native tests |
| [packages/sdk/](packages/sdk/) | SDK, artifact preparation, Testnet runners and tests |
| [docs/](docs/) | Protocol, roadmap, security, and Testnet documentation |

| Method and endpoint | Action |
| :--- | :--- |
| `GET /health` | API process health |
| `GET /stellar/contract` | Read deployed Testnet contract state |
| `GET /docs` | FastAPI OpenAPI documentation |

</details>

---

## <img src="docs/assets/readme-icons/flag.svg" width="19" height="19" align="absmiddle" alt=""> Limits & what's next

### <img src="docs/assets/readme-icons/shield-alert.svg" width="19" height="19" align="absmiddle" alt=""> Limitations

- **HashMatch is not a general-purpose oracle.** It cannot independently assess whether a response is useful, accurate, original, or produced after funding.
- The attested verification path has local test coverage but is **not** the demonstrated live AI settlement.
- Browser wallet execution remains experimental. Desktop funding was verified on-chain; WalletConnect pairing generation is verified, but real mobile signing and actual browser proof/refund approval still need confirmation. The latest repository includes live lookup, HashMatch settlement, and expiry recovery.
- The AI worker runs locally and is not available as a hosted public agent service.
- Testnet assets have no real monetary value. Mainnet readiness, production security, and independent audit are **not claimed**.
- Public RPC endpoints and Vercel deployments can change availability.

### <img src="docs/assets/readme-icons/telescope.svg" width="19" height="19" align="absmiddle" alt=""> Future directions (not shipped)

- Verify real-device desktop/mobile proof settlement and expiry recovery, and consider an independently reviewed browser attested workflow
- Verify desktop and mobile wallet signing end to end against Stellar Testnet
- Stronger artifact provenance and independent verification
- Expanded adversarial tests and external security review
- Multi-agent workflows and richer acceptance policies
- Mainnet deployment only after appropriate hardening and audit

---

<p align="center"><strong>Work should be provable. Payment should follow proof.</strong><br>Designed and engineered by <a href="https://github.com/Manu577228">Manu Bharadwaj</a><br><sub>AGENTESCROW · STELLAR HACKS: FULL ORBIT 2026 · TESTNET PROTOTYPE</sub></p>

<p align="center"><a href="https://web-two-drab-24.vercel.app/">Enter AgentEscrow</a> · <a href="LICENSE">MIT License</a></p>
