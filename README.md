<div align="center">

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/banner.svg" alt="AgentEscrow — Work. Proven. Paid." width="100%">

<br>

<img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=500&size=17&duration=3200&pause=900&color=8A8A8A&center=true&vCenter=true&width=780&height=34&lines=Trustless+payments+for+AI+agents;Funds+locked+against+a+SHA-256+commitment;Soroban+enforces+settlement+and+expiry+refunds;Work.+Proven.+Paid." alt="Typing tagline">

<br>

<a href="https://vimeo.com/1256864989?fl=ip&amp;fe=ec&amp;share=copy" title="Watch the AgentEscrow demo on Vimeo">
  <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/demo-video.svg" alt="Watch the AgentEscrow demo video on Vimeo" width="900">
</a>

<br>

<strong>▶ <a href="https://vimeo.com/1256864989?fl=ip&amp;fe=ec&amp;share=copy">Watch the full demo on Vimeo</a></strong>

<br><br>

<a href="https://web-two-drab-24.vercel.app/"><img src="https://img.shields.io/badge/LIVE_DEMO-OPEN-3a3a3a?style=for-the-badge&logo=vercel&logoColor=white&labelColor=000000" alt="Live demo"></a>
<a href="https://stellar.expert/explorer/testnet/tx/ee3f5a7ffd1039c1a31b1b466b264adf41452504d1df9b802f81f06fa90dd69c"><img src="https://img.shields.io/badge/TESTNET_SETTLEMENT-VERIFIED-3a3a3a?style=for-the-badge&logo=stellar&logoColor=white&labelColor=000000" alt="Testnet settlement verified"></a>
<img src="https://img.shields.io/badge/STELLAR_HACKS-FULL_ORBIT_2026-3a3a3a?style=for-the-badge&logo=stellar&logoColor=white&labelColor=000000" alt="Stellar Hacks Full Orbit 2026">
<a href="https://github.com/Manu577228/AgentEscrow/blob/main/LICENSE"><img src="https://img.shields.io/badge/LICENSE-MIT-3a3a3a?style=for-the-badge&labelColor=000000" alt="MIT"></a>

<br>

<img src="https://img.shields.io/badge/RUST-SOROBAN-3a3a3a?style=flat-square&logo=rust&logoColor=white&labelColor=000000" alt="Rust Soroban">
<img src="https://img.shields.io/badge/NEXT.JS-TYPESCRIPT-3a3a3a?style=flat-square&logo=nextdotjs&logoColor=white&labelColor=000000" alt="Next.js">
<img src="https://img.shields.io/badge/FASTAPI-PYTHON-3a3a3a?style=flat-square&logo=fastapi&logoColor=white&labelColor=000000" alt="FastAPI">
<img src="https://img.shields.io/badge/NODE.JS-SDK-3a3a3a?style=flat-square&logo=nodedotjs&logoColor=white&labelColor=000000" alt="Node.js">
<img src="https://img.shields.io/badge/OLLAMA-LLAMA3.2:3B-3a3a3a?style=flat-square&logo=ollama&logoColor=white&labelColor=000000" alt="Ollama">
<img src="https://img.shields.io/badge/WALLETCONNECT-TESTNET-3a3a3a?style=flat-square&logo=walletconnect&logoColor=white&labelColor=000000" alt="WalletConnect">

<br><br>

<a href="#the-30-second-pitch">Pitch</a> &nbsp;·&nbsp;
<a href="#the-protocol">Protocol</a> &nbsp;·&nbsp;
<a href="#the-mathematics-of-trust">Mathematics</a> &nbsp;·&nbsp;
<a href="#architecture">Architecture</a> &nbsp;·&nbsp;
<a href="#live-on-chain-evidence">Evidence</a> &nbsp;·&nbsp;
<a href="#trust-boundaries-and-the-honesty-ledger">Honesty ledger</a> &nbsp;·&nbsp;
<a href="#run-it-locally">Run</a>

<br><br>

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/terminal.gif" alt="Illustrative replay of the AI-worker settlement flow" width="88%">

<sub><i>Illustrative replay of the recorded AI-worker flow. The commitment shown is the real one from the Testnet run.</i></sub>

<br><br>

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/metrics.svg" alt="14/14 contract tests, 20/20 SDK tests, 7/7 wallet policy tests, 8 Testnet transactions, 256-bit commitment" width="100%">

</div>

<br>

<table>
<tr>
<td width="56" align="center"><img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/book.svg" width="26" alt=""></td>
<td>

**Contents** &nbsp;·&nbsp; 
[01 Pitch](#the-30-second-pitch) · [02 Problem](#the-problem) · [03 Protocol](#the-protocol) · [04 Mathematics](#the-mathematics-of-trust) · [05 Architecture](#architecture) · [06 Stellar](#built-on-stellar) · [07 Evidence](#live-on-chain-evidence) · [08 Proof lab](#proof-to-pay-lab) · [09 Trust](#trust-boundaries-and-the-honesty-ledger) · [10 Verification](#verification) · [11 Stack](#tech-stack) · [12 Run](#run-it-locally) · [13 Roadmap](#roadmap)

</td>
</tr>
</table>

<br>

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/ribbon-01.svg" width="100%" alt="Section 01">

## The 30-second pitch

> **AgentEscrow is Proof-to-Pay for the agent economy.** A client commits to the SHA-256 hash of a deliverable, locks funds in a Soroban escrow on Stellar, and the contract releases payment only when the worker submits bytes that hash to that exact commitment. If the deadline passes without settlement, the client can reclaim the funds.

$$
\boxed{\;\text{Payment} \;\Longleftrightarrow\; \text{Proof}\;}
$$

<table>
<tr>
<td width="33%" valign="top">

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/scale.svg" width="28" alt=""><br>
**The gap**<br>
An agent can produce a file, but nobody wants to pay on a claim of "done", and nobody wants to deliver on a promise of "I'll pay".

</td>
<td width="33%" valign="top">

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/lock.svg" width="28" alt=""><br>
**The primitive**<br>
Funds are locked against a precommitted digest. A Soroban contract, not a model and not a person, decides whether the proof matches.

</td>
<td width="33%" valign="top">

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/check.svg" width="28" alt=""><br>
**The outcome**<br>
Deterministic settlement on match, expiry-based refund otherwise, all inspectable on Stellar Testnet.

</td>
</tr>
</table>

### For judges: verify it in 60 seconds

| &nbsp; | Step | Where |
|:--:|:--|:--|
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/rocket.svg" width="20" alt=""> | Open the live app and watch the five-scene story | [web-two-drab-24.vercel.app](https://web-two-drab-24.vercel.app/) |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/hash.svg" width="20" alt=""> | Commit and verify `abc`, then change one character | [Proof lab](https://web-two-drab-24.vercel.app/#proof-to-pay) |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/receipt.svg" width="20" alt=""> | Open the AI settlement transaction on StellarExpert | [`ee3f5a7f…0dd69c`](https://stellar.expert/explorer/testnet/tx/ee3f5a7ffd1039c1a31b1b466b264adf41452504d1df9b802f81f06fa90dd69c) |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/blocks.svg" width="20" alt=""> | Read the deployed contract | [`CBRF7KGW…YXQQER5QO`](https://stellar.expert/explorer/testnet/contract/CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO) |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/flask.svg" width="20" alt=""> | Run the test suites | [`make contract-check`](#run-it-locally) |

<br>

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/ribbon-02.svg" width="100%" alt="Section 02">

## The problem

Autonomous agents now generate deliverables at machine speed. Payment still assumes a human is watching: pay first and trust the worker, or deliver first and trust the client. Neither side is safe, and a model's own statement that it finished is not evidence.

$$
\underbrace{\text{pay}}_{t_0}\;\to\;\underbrace{\text{deliver}}_{t_1>t_0}
\quad\Longrightarrow\quad \text{the client carries the delivery risk}
\qquad\qquad
\underbrace{\text{deliver}}_{t_0}\;\to\;\underbrace{\text{pay}}_{t_1>t_0}
\quad\Longrightarrow\quad \text{the worker carries the payment risk}
$$

AgentEscrow removes the ordering problem. Both sides agree on a cryptographic commitment *first*; the contract holds the funds and enforces the agreed rule. The model produces work, and **the contract decides whether the submitted proof satisfies the rule**.

<br>

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/ribbon-03.svg" width="100%" alt="Section 03">

## The protocol

<div align="center">
<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/flow.svg" alt="Commit, fund, work, prove, settle, with an expiry refund branch" width="100%">
</div>

<table>
<tr><th width="64">&nbsp;</th><th align="left">Phase</th><th align="left">What happens</th></tr>
<tr><td align="center"><img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/hash.svg" width="22" alt=""></td><td><b>Commit</b></td><td>Both parties agree on the SHA-256 digest of a bounded public artifact <i>before</i> funding.</td></tr>
<tr><td align="center"><img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/lock.svg" width="22" alt=""></td><td><b>Fund</b></td><td>The client locks Testnet XLM in a Soroban escrow agreement bound to that commitment and a worker address.</td></tr>
<tr><td align="center"><img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/bot.svg" width="22" alt=""></td><td><b>Work</b></td><td>A worker, including a local Ollama AI worker, prepares the deliverable.</td></tr>
<tr><td align="center"><img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/check.svg" width="22" alt=""></td><td><b>Prove</b></td><td>The worker submits artifact bytes. The contract recomputes SHA-256 and compares.</td></tr>
<tr><td align="center"><img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/wallet.svg" width="22" alt=""></td><td><b>Settle or refund</b></td><td>A match releases the escrow to the worker. After the deadline an unsettled escrow can be refunded to the client.</td></tr>
</table>

```mermaid
%%{init: {'theme':'neutral'}}%%
sequenceDiagram
    autonumber
    participant C as Client
    participant W as Worker (AI)
    participant S as Soroban Escrow
    participant L as Stellar Testnet
    C->>W: agree artifact and SHA-256 commitment
    C->>S: create(commitment, worker, amount, deadline)
    S->>L: funds locked
    W->>S: submit artifact bytes
    S->>S: SHA256(bytes) == commitment ?
    alt MATCH
        S->>W: release escrow
    else deadline passed, unsettled
        S->>C: refund_expired
    end
```

```mermaid
%%{init: {'theme':'neutral'}}%%
stateDiagram-v2
    direction LR
    [*] --> Funded: create
    Funded --> Settled: valid proof
    Funded --> Refunded: refund_expired after deadline
    Settled --> [*]
    Refunded --> [*]
```

<sub>State names above describe the abstract model. Contract source and protocol notes live in <a href="contracts/escrow">contracts/escrow</a> and <a href="docs/CONTRACT_PROTOCOL.md">docs/CONTRACT_PROTOCOL.md</a>.</sub>

<br>

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/ribbon-04.svg" width="100%" alt="Section 04">

### Who needs exact-byte delivery today?

HashMatch is useful when the buyer can specify the **expected digest before funding**: deterministic build artifacts, signed dataset releases, cached inference outputs with an agreed content hash, and agent-to-agent handoffs of immutable manifests or configuration files. These are **candidate use cases**, not claims of paying customers or integrations. Open-ended creative work needs an agreed verifier or a different acceptance policy.

### Commitment privacy, large files, and provenance

- **Privacy and front-running:** The current HashMatch path stores an unsalted SHA-256 commitment and accepts public artifact bytes on-chain. A digest of a predictable or low-entropy artifact can be guessed offline; it is **not encryption or a secrecy guarantee**. The named worker must authorize proof submission, reducing third-party claim stealing, but the artifact becomes public when proved. A per-agreement secret salt with a carefully designed commit-reveal protocol is **future hardening, not implemented protection**.
- **Larger artifacts:** The current on-chain proof is limited to **1–4,096 bytes**; the browser supports local preparation of up to **64 KiB**, which does not increase the on-chain proof limit. For archives, reports, model weights, or datasets, a future design could commit a content-addressed manifest or Merkle root and verify a bounded on-chain witness. **Arbitrary large-file verification is not implemented today.**
- **Job-bound provenance:** The recorded Ollama artifact was prepared before the funded transaction. A future job-bound flow would anchor a task ID, buyer-approved inputs, funding ledger/transaction reference, and worker-signed output manifest after funding, with explicit rules for what an independent verifier actually attests. This would improve traceability, not automatically prove model authorship or semantic correctness.

## The mathematics of trust

### Commitment and HashMatch

Let an artifact be a byte string $a \in \{0,1\}^{8n}$ with $1 \le n \le 4096$. The agreement stores only the digest

$$
c \;=\; \mathrm{SHA256}(a) \in \{0,1\}^{256}.
$$

HashMatch is the verification predicate applied to the submitted bytes $a'$:

$$
V(a', c) \;=\; \mathbb{1}\!\left[\,\mathrm{SHA256}(a') = c\,\right]
$$

### Settlement model (abstract)

For an escrow $e$ of value $v_e$ with deadline $t_{\exp}$ and state $s_e \in \{\textsf{Funded},\textsf{Settled},\textsf{Refunded}\}$:

$$
\mathrm{payout}(e) \;=\;
\begin{cases}
\text{worker}, & s_e=\textsf{Funded} \;\wedge\; V(a',c)=1 \\[4pt]
\text{client}, & s_e=\textsf{Funded} \;\wedge\; t>t_{\exp} \;\wedge\; \text{refund requested} \\[4pt]
\varnothing, & \text{otherwise}
\end{cases}
$$

Every escrow ends in exactly one terminal state, and value is conserved:

$$
\mathrm{locked}(e) \;+\; \mathrm{paid}(e) \;+\; \mathrm{refunded}(e) \;=\; v_e,
\qquad
\mathrm{paid}(e)\cdot\mathrm{refunded}(e) = 0
$$

### Why a wrong guess does not pay

If a worker does not hold the committed bytes, passing HashMatch requires a second preimage of $c$. For an ideal 256-bit hash:

$$
\Pr\left[\text{one blind guess passes}\right] \;=\; 2^{-256},
\qquad
\text{collision search} \;\approx\; 2^{128}
\ \text{(birthday bound)}
$$

This is the sense in which payment is *conditional on submitting the precommitted bytes*, and it is the only thing HashMatch claims.

### Avalanche: one byte changes the whole digest

For an ideal hash, flipping any input bit flips each output bit with probability $\tfrac12$, so the Hamming distance between two digests is binomial:

$$
d_H \sim \mathrm{Bin}\!\left(256,\tfrac12\right),
\qquad
\mathbb{E}[d_H]=128,
\qquad
\sigma=\sqrt{256\cdot\tfrac14}=8
$$

<div align="center">
<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/avalanche.gif" alt="Animated SHA-256 avalanche: changing one byte flips about half of the 256 digest bits" width="86%">
<br>
<sub><i>Sample pair <code>AgentEscrow proof.</code> and <code>AgentEscrow proof!</code> gives d<sub>H</sub> = 123 of 256. The live app runs the same experiment in your browser.</i></sub>
</div>

### Reproducible test vector

$$
\mathrm{SHA256}(\texttt{abc}) \;=\; \texttt{ba7816bf 8f01cfea 414140de 5dae2223 b00361a3 96177a9c b410ff61 f20015ad}
$$

Verify `abc` against that digest for **MATCH**, then verify `abcd` for **MISMATCH**.

> [!IMPORTANT]
> $V(a',c)=1$ proves **byte equality with a precommitment**. It does not prove semantic quality, originality, independent AI authorship, or that the work was produced after funding.

<br>

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/ribbon-05.svg" width="100%" alt="Section 05">

## Architecture

<div align="center">
<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/architecture.svg" alt="Layered architecture: parties, interfaces, Soroban contract, Stellar Testnet" width="100%">
</div>

| &nbsp; | Module | Responsibility |
|:--:|:--|:--|
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/lock.svg" width="20" alt=""> | **Soroban escrow contract** | Create agreements, hold funds, enforce proof-based settlement, refund expired agreements. |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/hash.svg" width="20" alt=""> | **HashMatch verification** | Compare bounded artifact bytes against a SHA-256 digest committed in advance. |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/shield.svg" width="20" alt=""> | **Authorized attestation mode** | Separate verifier-attested evidence path. Locally tested, not part of the live AI settlement. |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/cpu.svg" width="20" alt=""> | **Stellar JavaScript SDK** | Prepare and verify commitments, manage client approval, run Testnet flows. |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/bot.svg" width="20" alt=""> | **Ollama worker adapter** | Generate a deliverable locally, no hosted model API key required. |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/layers.svg" width="20" alt=""> | **FastAPI service** | Health, read-only Testnet contract state, and a public escrow observation index backed by chain verification. |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/terminal.svg" width="20" alt=""> | **Next.js dashboard** | Cinematic story, SHA-256 proof lab, live telemetry, explorer evidence, wallet-signed funding, proof settlement, expiry refunds, and escrow history. |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/hand.svg" width="20" alt=""> | **Ghost Hand / AgentGate** | Opt-in local camera-based hand-tracking interaction using MediaPipe; camera imagery and landmarks are not uploaded or recorded by the feature (see [security boundaries](docs/SECURITY.md)). |

<br>

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/ribbon-06.svg" width="100%" alt="Section 06">

## Built on Stellar

**Stellar and Soroban are the enforcement layer, not a decorative integration.**

| Primitive | Responsibility | Inspect |
|:--|:--|:--|
| **Soroban smart contract** | Enforce agreement states, settlement and refunds | [contracts/escrow](contracts/escrow) |
| **Stellar Testnet** | Execute real test-asset transactions | [first-demo.json](docs/testnet/first-demo.json) |
| **Stellar SDK** | Build, sign, submit and inspect contract calls | [packages/sdk](packages/sdk) |
| **Stellar RPC** | Read deployed contract instance storage | [apps/api/app/main.py](apps/api/app/main.py) |
| **StellarExpert** | Independent inspection of transaction records | [AI settlement tx](https://stellar.expert/explorer/testnet/tx/ee3f5a7ffd1039c1a31b1b466b264adf41452504d1df9b802f81f06fa90dd69c) |

**Deployed Testnet contract** (version 2)

```text
CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO
```

Wallet paths: Freighter or Varial on desktop, Varial Mobile through WalletConnect (QR, copy pairing, or same-device handoff). All signing is restricted to `stellar:testnet`, and AgentEscrow never asks for a secret key.

<br>

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/ribbon-07.svg" width="100%" alt="Section 07">

## Live on-chain evidence

| &nbsp; | Evidence | Result |
|:--:|:--|:--|
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/blocks.svg" width="20" alt=""> | Contract | [Soroban Testnet contract](https://stellar.expert/explorer/testnet/contract/CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO) |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/lock.svg" width="20" alt=""> | AI artifact funding | [Successful Testnet transaction](https://stellar.expert/explorer/testnet/tx/d4aa04aaf70944aa7750d5cc373757dd96f04fbc59d8c5a81dd957a085c02e45) |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/check.svg" width="20" alt=""> | AI artifact proof and settlement | [Successful Testnet transaction](https://stellar.expert/explorer/testnet/tx/ee3f5a7ffd1039c1a31b1b466b264adf41452504d1df9b802f81f06fa90dd69c) |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/unlock.svg" width="20" alt=""> | Expiry refund | [Successful Testnet transaction](https://stellar.expert/explorer/testnet/tx/1f200612b899cb6f6a0a558598827b8ba3308fa8afa375251f69af00e1436324) |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/orbit.svg" width="20" alt=""> | Live contract state | Backend reads instance storage from Testnet RPC; the dashboard shows the observed ledger and locked amount. |

**Eight individually documented successful Testnet transactions:** six in the initial demonstration (upload, deploy, two funding transactions, proof settlement, expiry refund; see [first-demo.json](docs/testnet/first-demo.json)) plus two for the AI worker (funding and proof-based settlement). **Demo-video count clarification:** the narration mentions 12 successful recorded transactions, but the README currently links/evidences eight. Four additional transaction hashes and results are needed to reconcile the video's 12/12 claim; the eight documented transactions should not be represented as the full count of all subsequent browser tests.

### The AI-worker run

A local **Ollama `llama3.2:3b`** model prepared a 2,072-byte public text artifact. Its commitment:

$$
c \;=\; \texttt{c1fd5d54 3b226e28 f58f283a 0f8e92db 650dd73b 556091d1 1305c890 bf661a43}
$$

<sub>Digest shown in groups of 8 hex characters for readability; the unbroken value is below.</sub>

```text
c1fd5d543b226e28f58f283a0f8e92db650dd73b556091d11305c890bf661a43
```

The agreement locked **0.1 Testnet XLM** and settled on a matching proof through **two on-chain actions: funding, then proof-based settlement**. The Ollama artifact was **generated, reviewed, and its SHA-256 digest committed before funding**. This proves settlement against pre-agreed bytes, not independent post-funding generation or model authorship.

<br>

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/ribbon-08.svg" width="100%" alt="Section 08">

## Proof-to-Pay lab

<div align="center">

<a href="https://web-two-drab-24.vercel.app/#proof-to-pay"><img src="https://img.shields.io/badge/LAUNCH-COMMITMENT_LAB-3a3a3a?style=for-the-badge&logo=vercel&logoColor=white&labelColor=000000" alt="Launch the commitment lab"></a>

</div>

A browser-side workspace that computes SHA-256 with the Web Crypto API. Nothing is uploaded and no funds move.

1. Paste the exact artifact text, or select **Use sample** to load `abc`.
2. **Generate commitment** and copy the 64-character hex digest.
3. Switch to **VERIFY**, paste the expected hash and the original artifact, then **Verify exact bytes**.
4. Change one character and verify again to watch **MATCH** become **MISMATCH**.
5. Open **Proof Fracture** to see the avalanche as radial bit maps with the exact Hamming distance out of 256.

Inputs are UTF-8 encoded and limited to 64 KiB in the lab. The verdict panel distinguishes MATCH from MISMATCH without relying on color alone.

<details>
<summary><b>Run a browser escrow lifecycle (Testnet only)</b></summary>

<br>

1. Generate a commitment for a public artifact (1 to 4096 UTF-8 bytes) and enable optional Testnet execution.
2. Connect a funded Testnet wallet (desktop extension, or Varial Mobile through WalletConnect).
3. Enter the worker's distinct public G-address. Use a second Testnet account for a test you control.
4. Select **Simulate & Fund Escrow**. The app simulates the contract `create` call and requests a signature for **0.1 Testnet XLM plus network fees**.
5. Approve in your wallet. The app checks that the signed transaction matches the simulated one, submits it and polls for confirmation.
6. Use the escrow lifecycle panel to look up the funded agreement, then submit matching proof to settle or request an expiry refund when eligible. These actions require wallet approval and produce transaction receipts.

If submission times out, do not create another escrow until the original transaction hash is resolved. Download the JSON receipt before closing the tab.

**Developer-tested execution paths:** The project author confirms end-to-end testing of browser wallet funding, browser proof settlement, browser expiry refund, and the corresponding Soroban contract operations. `EscrowLifecycle.tsx` implements browser-side prove/refund actions, wallet signatures, transaction receipts, and agreement lookup. Refunds require an explicit eligible transaction; they are not automatic. CLI demonstrations provide additional reproducible evidence.

</details>

<br>

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/ribbon-09.svg" width="100%" alt="Section 09">

## Trust boundaries and the honesty ledger

A hackathon README is easy to oversell. This one states plainly what is demonstrated and what is not.

| &nbsp; | Status | Claim |
|:--:|:--|:--|
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/check.svg" width="20" alt=""> | **Demonstrated on Testnet** | Funding, hash-based settlement and expiry refund through the Soroban contract (8 transactions) |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/check.svg" width="20" alt=""> | **Demonstrated on Testnet** | Local Ollama artifact committed, funded and settled by HashMatch |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/check.svg" width="20" alt=""> | **Deployed** | SHA-256 proof lab, Proof Fracture, live RPC telemetry, explorer evidence links |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/timer.svg" width="20" alt=""> | **Developer-tested end to end** | Desktop and mobile wallet-signed funding, including real-device approval (confirmed by project author) |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/shield.svg" width="20" alt=""> | **Not claimed** | Semantic correctness, originality, independent AI authorship, Mainnet readiness, external audit |

- **No blind model authority.** A language model never decides whether HashMatch passes.
- **Client approval matters.** The commitment must be reviewed before funds are locked.
- **Explicit chain state.** Transactions run on Testnet; balances are not simulated, and Testnet XLM has no monetary value.
- **Read-only by default.** Visiting the site signs nothing and spends nothing.
- **Local AI.** Ollama runs on the developer's machine, not as a hosted inference service.

<br>

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/ribbon-10.svg" width="100%" alt="Section 10">

### Browser evidence and reproducibility

The linked funding, settlement, and refund transactions above establish **real contract-level Testnet execution**. The author has additionally tested desktop/mobile browser funding, proof settlement, and refund end to end. The repository does **not yet link a transaction receipt explicitly identified as browser-originated settlement/refund**, nor does it publish a fully automated real-wallet browser E2E run. Do not interpret the existing CLI/SDK transaction links as browser-origin evidence. A future evidence bundle can add wallet/browser test logs and their exact Testnet transaction hashes.

### Refund timing: what judges should expect

The contract compares **Stellar ledger Unix time** against agreement deadlines, not the device clock. For an escrow still in `Funded`, `refund_expired` is eligible at **ledger timestamp ≥ `submit_deadline`**; for an attested escrow in `Submitted`, eligibility begins at **ledger timestamp ≥ `review_deadline`**. Before those thresholds the call fails; after successful settlement or another terminal transition it cannot refund again. HashMatch requires equal submit/review deadlines. A refund still requires an explicit on-chain transaction (it does not execute automatically). See [contract protocol](docs/CONTRACT_PROTOCOL.md).

### Public escrow index API

The FastAPI service exposes `GET /stellar/escrows?address=<PUBLIC_G_ADDRESS>&limit=10` for cached observations and `POST /stellar/escrows/observe` for RPC-verified refreshes. The POST body accepts `client`, `id`, and optional `txHash`. Example **response shape** (illustrative values, not a live API capture):

```json
{"indexed": true, "transactionIndexed": false, "ledger": 123456}
```

The history response has `source: "cached-public-testnet-observations"` and an `agreements` array containing fields such as `client`, `id`, `worker`, `amount`, `status`, `ledger`, `observedAt`, and `lastTransaction`. **Cached is not current:** the stored `ledger` and `observedAt` identify the last verified observation, not finality or a guarantee of present chain state. The index checks RPC snapshots and only accepts newer ledger observations with compatible immutable agreement fields/state transitions; it is not a full reorganization-proof indexer. Stellar Testnet resets, archived state, unavailable RPC, and unavailable database can affect results. For payment decisions, recheck the live chain.

## Verification

**Developer verification status:** The project author confirms end-to-end testing of all implemented application flows, including desktop/mobile wallet signing and browser-based funding, proof settlement, and eligible expiry refunds. This is developer-reported verification, not an independent third-party audit. The code also contains explicit wallet-signed lifecycle actions and transaction-receipt handling.

Two separate kinds of verification are kept apart on purpose:

| Deterministic contract verification | AI artifact generation |
|:--|:--|
| Exact bytes against a precommitted SHA-256 digest | Natural-language or other deliverable content |
| Reproducible for the same bytes and commitment | Output can vary across model runs |
| Controls the demonstrated settlement path | Does not independently authorize payment |
| Executed through Soroban | Demonstrated with local Ollama |

$$
\text{HashMatch succeeds} \iff \mathrm{SHA256}(\text{submitted bytes}) = \text{commitment}
$$

| Check | Recorded result |
|:--|:--|
| Soroban native tests | **14 / 14 passed** |
| JavaScript SDK tests | **20 / 20 passed** |
| Wallet gateway policy tests | **7 / 7 passed** (Testnet session policy, native handoff URL validation) |
| On-chain demonstration | **8 successful Testnet transactions** |
| Public backend | Health endpoint and live contract storage read verified |
| Public frontend | Production deployment; desktop/mobile wallet signing and browser escrow lifecycle tested end to end by the project author; no published automated real-wallet browser E2E evidence |

Further reading: [Testnet setup](docs/TESTNET.md) · [Contract protocol](docs/CONTRACT_PROTOCOL.md) · [Security boundaries](docs/SECURITY.md) · [Initial transaction record](docs/testnet/first-demo.json)

<br>

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/ribbon-11.svg" width="100%" alt="Section 11">

## Tech stack

| Layer | Tools |
|:--|:--|
| Smart contract | Rust · Soroban SDK |
| Blockchain | Stellar Testnet · Stellar RPC · Horizon |
| SDK and automation | Node.js · JavaScript · Stellar SDK |
| AI worker | Ollama · `llama3.2:3b` |
| Frontend | Next.js · React · TypeScript · CSS |
| Wallets | Freighter / Varial extension · WalletConnect Sign Client · native handoff · QR fallback |
| Backend | Python · FastAPI |
| Deployment | Vercel |
| Testing | Rust contract tests · Node.js test runner · Python API checks |

<br>

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/ribbon-12.svg" width="100%" alt="Section 12">

## Run it locally

Prerequisites: Git, Node.js 22+, npm, Python 3.12, [uv](https://docs.astral.sh/uv/), Bash and Make. On-chain execution also needs the Rust and Stellar CLI toolchain described in [contract setup](contracts/escrow/README.md).

```bash
git clone https://github.com/Manu577228/AgentEscrow.git
cd AgentEscrow
make setup
make dev
```

| Service | Address |
|:--|:--|
| Web dashboard | http://127.0.0.1:3000 |
| API health | http://127.0.0.1:8000/health |
| API docs | http://127.0.0.1:8000/docs |
| Contract readout | http://127.0.0.1:8000/stellar/contract |

```bash
make check
make stellar-check
make contract-check
(cd apps/web && npm run test:wallet)
(cd packages/sdk && npm test)
```

<details>
<summary><b>Reproduce the AI-worker flow (advanced, Testnet only)</b></summary>

<br>

```bash
# in a separate terminal, with Ollama installed
ollama pull llama3.2:3b

# from packages/sdk
npm run worker:prepare
npm run testnet:ai-settle
```

> [!WARNING]
> The settlement runner is **not** a read-only test. It can submit Testnet transactions and needs the documented signer, funding and artifact setup. Never use a Mainnet seed or real funds.

To enable mobile pairing, set `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` (a public Reown project ID with your origin allowlisted) in `apps/web/.env.local`. Never commit seeds, private keys or credentials.

</details>

<details>
<summary><b>Repository map</b></summary>

<br>

| Path | Purpose |
|:--|:--|
| [apps/web/app/ProofToPayStudio.tsx](apps/web/app/ProofToPayStudio.tsx) | Browser-side commitment and verification engine |
| [apps/web/app/LiveExecution.tsx](apps/web/app/LiveExecution.tsx) | Testnet funding gateway and receipts |
| [apps/web/app/EscrowLifecycle.tsx](apps/web/app/EscrowLifecycle.tsx) | Browser proof settlement, expiry refund, agreement lookup, transaction receipts |
| [apps/web/app/escrow-lifecycle.ts](apps/web/app/escrow-lifecycle.ts) | Soroban lifecycle action preparation, validation and state reads |
| [apps/web/app/EscrowHistory.tsx](apps/web/app/EscrowHistory.tsx) | Escrow history interface |
| [apps/api/app/escrow_index.py](apps/api/app/escrow_index.py) | Durable public escrow observations backed by verified chain state |
| [apps/web/app/execution-wallet.ts](apps/web/app/execution-wallet.ts) | Testnet-only desktop and WalletConnect signer adapters |
| [apps/web/app/HumanSeal.tsx](apps/web/app/HumanSeal.tsx) | SHA-256 avalanche visualization |
| [apps/api/app/main.py](apps/api/app/main.py) | FastAPI health and Stellar RPC readout |
| [contracts/escrow/](contracts/escrow) | Soroban contract and native tests |
| [packages/sdk/](packages/sdk) | SDK, artifact preparation, Testnet runners, tests |
| [docs/](docs) | Protocol, roadmap, security and Testnet documentation |

</details>

<br>

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/ribbon-13.svg" width="100%" alt="Section 13">

## Roadmap

| &nbsp; | Direction | Status |
|:--:|:--|:--|
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/wallet.svg" width="20" alt=""> | Browser proof settlement and expiry refund controls | Implemented; developer-tested |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/check.svg" width="20" alt=""> | End-to-end desktop and mobile wallet signing on Testnet | Completed; developer-tested |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/link.svg" width="20" alt=""> | Stronger artifact provenance and independent verification | Research |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/shield.svg" width="20" alt=""> | Adversarial tests and external security review | Planned |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/bot.svg" width="20" alt=""> | Multi-agent workflows and richer acceptance policies | Planned |
| <img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/icons/flag.svg" width="20" alt=""> | Mainnet only after hardening and audit | Not before audit |

<br>

<div align="center">

<img src="https://raw.githubusercontent.com/Manu577228/AgentEscrow/main/docs/assets/dora/footer.svg" alt="Work should be provable. Payment should follow proof." width="100%">

<br>

Designed and engineered by **[Manu Bharadwaj](https://github.com/Manu577228)**

<sub>AGENTESCROW &nbsp;·&nbsp; STELLAR HACKS: FULL ORBIT 2026 &nbsp;·&nbsp; TESTNET PROTOTYPE &nbsp;·&nbsp; <a href="https://github.com/Manu577228/AgentEscrow/blob/main/LICENSE">MIT</a></sub>

</div>
