<p align="center">
  <img src="apps/web/public/agentgate/agent-core.webp" width="100%" alt="AgentEscrow — a graphite and copper robotic agent holding a luminous cryptographic commitment.">
</p>

<h1 align="center">AgentEscrow</h1>
<p align="center">
  <a href="https://vimeo.com/1256864989" title="Watch the AgentEscrow demo on Vimeo">
    <img src="docs/assets/demo-video.svg" width="900" alt="Watch the AgentEscrow demo video on Vimeo — click to play.">
  </a>
</p>

<p align="center"><strong>▶ <a href="https://vimeo.com/1256864989">Watch the full demo on Vimeo</a></strong></p>


<p align="center"><strong>WORK. PROVEN. PAID.</strong><br><em>Proof-to-Pay on Stellar — programmable settlement for precommitted digital deliverables.</em></p>

<p align="center">
  <a href="https://web-two-drab-24.vercel.app/"><img alt="Launch AgentEscrow" src="https://img.shields.io/badge/LAUNCH_AGENTESCROW-B45309?style=for-the-badge"></a>
  <a href="https://stellar.expert/explorer/testnet/tx/ee3f5a7ffd1039c1a31b1b466b264adf41452504d1df9b802f81f06fa90dd69c"><img alt="Testnet settlement verified" src="https://img.shields.io/badge/TESTNET_SETTLEMENT-VERIFIED-B45309?style=for-the-badge"></a>
  <img alt="Stellar Hacks Full Orbit 2026" src="https://img.shields.io/badge/STELLAR_HACKS-FULL_ORBIT_2026-D6B48C?style=for-the-badge">
</p>

<p align="center">
  <a href="#release-status">Release status</a> ·
  <a href="#agentgate--gesture-controlled-session-entry">AgentGate</a> ·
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
| Cinematic interface · five project-specific wallpapers, animated agents, actual digest visualization, responsive proof lab | Deployed; five refreshed wallpapers, typography, motion, and responsive navigation refinements, with a discreet GitHub link in the footer |
| SHA-256 commit / verify · Proof Fracture avalanche visualization | Deployed; local browser computation |
| Soroban escrow · funding, hash-based settlement and deadline refund | Eight previously recorded transactions plus four confirmed lifecycle smoke-test transactions; [independent evidence](#live-evidence) |
| Live RPC contract telemetry · explorer links · recorded Ollama AI artifact settlement | Deployed; RPC availability can vary |
| Desktop wallet gateway · network-switch recovery, activation links, fee preview, funding and transaction receipt | Real desktop wallet funding confirmed on Stellar Testnet December 20, 2026; latest safety improvements deployed |
| AgentGate · cinematic entry, optional Ghost Hand particles and keyboard navigation, local wallet ownership verification | Deployed; wallet verification uses a fresh SEP-53 signed message and has no transaction or fee. Real-device camera and wallet approval require manual verification. |
| Command center · artifact file import, direct task navigation, evidence search | Deployed; 12 recorded Testnet transactions searchable by hash, ledger and event |
| Escrow workspace · receipt import, live agreement state, worker proof and expiry refund | Deployed; real Testnet proof and refund verified via temporary programmatically signed wallets; real browser wallet approval pending |
| Mobile WalletConnect QR / copy pairing | Deployed; pairing request generation verified on production |
| Same-device **Open Varial Wallet** / native app handoff | Deployed in production; real-device pairing approval and wallet-signed funding test pending |
| Public PostgreSQL recovery index | **Deployed and verified**: client/worker search, independent live re-read, idempotent upsert and matching transaction hashes; no signing secrets or artifact bytes stored |
| Developer verification | **109 tests passed in CI** (49 web, 26 API including PostgreSQL integration, 20 SDK, 14 Soroban); [GitHub quality checks](https://github.com/Manu577228/AgentEscrow/actions/runs/50646256698) also passed lint, formatting, TypeScript and production build |
| Release deployment | **Production web and API READY** at verified [application commit `123e26c`](https://github.com/Manu577228/AgentEscrow/commit/123e26c20c5c2d7ef7b3c8f1deb9dfd6e69027ce), including [durable index PR #18](https://github.com/Manu577228/AgentEscrow/pull/18) and the navigation refinement. Public UI, API write/read and fresh Stellar lookup have been verified. |

> [!NOTE]
> **Release snapshot · December 20, 2026 (IST).** Both Vercel production projects were verified READY at [application commit `123e26c`](https://github.com/Manu577228/AgentEscrow/commit/123e26c20c5c2d7ef7b3c8f1deb9dfd6e69027ce) before this documentation refresh. The live homepage returned HTTP 200, the API health endpoint returned OK, and the public index returned the recorded settled agreement. During the index release, a real recorded Ollama escrow was independently re-read and its funding and proof hashes matched to the Testnet contract. Production API returned HTTP 200 for a verified write and recovery by both parties. The live public workspace successfully searched the index, loaded the settled agreement on Stellar, and saved the refreshed record without wallet signing. The production WalletConnect project ID is configured. Physical camera, browser proof/refund approval and mobile wallet signing still require real-device confirmation; the demo recording is pending. See the [demo runbook](docs/DEMO_RUNBOOK.md).

Browser execution remains experimental and Testnet-only. Desktop funding has been verified using a real wallet; CLI settlement tests or pairing request generation do not verify an actual mobile or browser settlement signature.

---

## AgentGate — gesture-controlled session entry

<p align="center"><img src="docs/assets/agentgate-preview.webp" width="100%" alt="Historical AgentGate layout, before the particle update and removal of rotating rings."></p>

*Historical entry artwork preview; the current entry UI uses a ring-free particle field.*

An optional entry experience appears on the first visit to the homepage in a browser tab. Direct links to the proof lab, execution and evidence remain accessible. Select **AgentGate** in the header to reopen the portal. The cinematic robot is original project artwork, not a biometric scanner or a remote agent service.

### How to enter

- **Desktop wallet:** Unlock Freighter or another compatible desktop extension, select **Stellar Testnet**, choose **Verify with Testnet wallet**, then approve the message signature in the wallet. This is not a transaction and costs no XLM.
- **Guest:** Select **Continue as guest** immediately. No camera or wallet is required. On mobile, use guest entry and connect your wallet in Live Execution.
- **Optional hand control:** The two entry buttons are always available. Follow the Ghost Hand guide below if you prefer hands-free navigation.

1. Choose **Ghost Hand** and select **Enable Ghost Hand**, then grant camera permission. The default visualization draws a 720-point particle hand from tracked landmarks, not video pixels. A live preview is a separate optional toggle, and is reset when stopping or changing mode. Camera frames may still contain your face/background internally; position the camera so only your hand is in frame if you do not want your face captured. This is not camera-free sensing. The app loads the pinned MediaPipe Gesture Recognizer (its WASM runtime is served from the application origin and the model's SHA-256 is checked before use). Only model assets are downloaded; webcam frames are processed locally, with no recording, upload or audio capture.
2. Follow the visible on-screen guide. The camera expands into a large, mirrored cinematic particle panel, with no face or camera footage shown by default. With local tracking ready, face an open palm toward the camera and keep the whole hand visible, fingers extended, until the hold meter reaches 100%. This activates gesture navigation of the always-visible wallet and guest choices. Lower the hand briefly between gestures. A separate camera toggle, keyboard/mouse alternative, Escape/guest route, and reduced-motion styling are provided.
3. For verified access, connect a supported **desktop Testnet wallet** and approve a fresh SEP-53 message containing the site origin, wallet public address, random nonce and short expiry. The browser verifies the Ed25519 signature against the connected account and checks the wallet network again. No transaction is constructed or submitted, no fee is charged, and no private key is requested.
4. The verified local session lasts at most 15 minutes in memory. Reopening the gate, expiry, a detected wallet account/network switch, or a page reload clears the identity. Guests can explore the proof lab, and mobile visitors can use guest access and connect Varial through Live Execution.

| Gesture | Intent |
| :--- | :--- |
| Open palm held | Wake the agent and show access options |
| Move open palm left/right | Left selects wallet, right selects guest after activation |
| Pinch | Request the selected option (wallet approval still required) |
| Thumbs up held | Request wallet message verification |
| Closed fist held | Stop camera and reset the entry screen |

Recognition uses real hand landmarks and confidence/hold-time checks, not fabricated scan results. Palm wake tolerates slower inference and one brief missed frame, requires multiple consistent observations, and uses a four-extended-finger geometric fallback when the classifier is unsure. The interface distinguishes no hand, a detected hand without a recognized pose, hold progress, and accepted gestures. If tracking cannot initialize, it reports the timeout and offers retry. After activation, swipe the open palm to choose and hold the thumb/index pinch to select, or hold a thumbs up to request wallet verification. A stable gesture is recognized once until released; keyboard controls are always available. Closing the portal, switching tabs, or stopping the camera releases the media tracks. The signed message is never stored or transmitted by AgentEscrow. Model availability and physical gesture accuracy vary by camera/browser. The updated recognition logic has deterministic regression coverage; physical-camera confirmation remains pending. A phone accelerometer/gyroscope measures movement of the device rather than free-air hand motion; camera-free mid-air gestures require compatible tracking hardware.

### Camera startup in local development

The MediaPipe CPU delegate can emit `INFO: Created TensorFlow Lite XNNPACK delegate for CPU.` on native stderr during the first frame. It signals successful delegate initialization, not a gesture failure. The local asset preparation step routes **only that exact informational message** to `console.info` in both pinned MediaPipe WASM JavaScript loaders, avoiding Next.js's development error overlay. Other stderr diagnostics and application errors are unchanged. The WASM binaries, model integrity check and gesture logic are unchanged. If you have an older local session, restart `npm run dev` and hard-refresh the page. Camera recognition still requires physical-device testing.

### Ghost Hand particle experience

The particle hand follows the actual 21 tracked landmarks in real time. Microdots fill the fingers and palm, smooth movement produces short light trails, and the gesture palette communicates the current pose without requiring the live video preview. The warm pinch plume concentrates at the actual thumb/index contact point, thumbs-up highlights the tracked thumb, and a fist produces a tighter, calmer field. The canvas clears when landmarks disappear or the camera stalls: there is no simulated hand. Pausing visual motion or enabling reduced motion removes the trails and animated shimmer while preserving actual tracking and normal gesture controls. No particle position influences the recognized gesture or any wallet action.

The entry portal, main wallpaper and interactive SVG protocol illustration no longer have decorative rotating rings. The proof digest now uses a 16×16 exact-bit matrix instead of a radial ring; the underlying SHA-256 proof and changed-bit count are unchanged. Voice mode, speech recognition and microphone controls have been removed. Manual entry is available without either camera or microphone permission.

> [!IMPORTANT]
> AgentGate verifies wallet ownership for a **local, per-tab presentation session**, not an authenticated server account or private-data access control. Gestures are interface inputs, not authentication or payment authorization. Passkeys, persistent multi-device user accounts and mobile wallet challenge signing are not implemented. Real escrow transfers still require the dedicated wallet transaction approval, contract authorization and Testnet simulation described below. Guest access is intentional; do not use the gate to protect sensitive information.

---

## Proof-to-Pay / Try it now

<img src="docs/assets/readme-icons/rocket.svg" width="19" height="19" align="absmiddle" alt=""> **[Launch the interactive commitment lab](https://web-two-drab-24.vercel.app/#proof-to-pay)**

The interface uses AgentEscrow's copper, charcoal and warm ivory identity, self-hosted Space Grotesk and Manrope typography, a photorealistic robot hero, consistent geometric line icons, and a dedicated cryptographic command center rather than a conventional crypto dashboard. The stable hero title and task shortcuts route users directly to preparation, funding and lifecycle recovery. Five original cinematic scenes visualize the agent economy, immutable commitment, escrow custody, exact-byte proof and settlement. A synchronized animated SVG agent network illustrates the selected phase, while a 256-cell bit map reflects the actual locally computed SHA-256 digest. Animation respects reduced-motion preferences and can be paused. The hero uses optimized WebP artwork; the remaining JPEG wallpapers are upscaled to 3840×2160 for desktop, with optimized 1440×810 versions for mobile.

1. Paste the exact public artifact text into the input, select **Import file** for valid UTF-8 text up to 64 KiB, or select **Use sample** to load `abc`. Imported BOM and CRLF bytes are preserved until the user edits the text.
2. Select **Generate commitment** to compute SHA-256 using the browser's Web Crypto API.
3. Copy the 64-character hexadecimal hash.
4. Switch to **VERIFY**, paste the expected hash and the original artifact, or select **Verify this hash** to use the generated digest, then select **Verify exact bytes**. The result is MATCH or MISMATCH. A mismatched comparison cannot be reused as an execution commitment unless you create or verify the correct digest.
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
| <img src="docs/assets/readme-icons/arrow-left-right.svg" width="19" height="19" align="absmiddle" alt=""> Browser proof settlement / expiry refund | Deployed; real wallet settlement/refund signing still needs confirmation |
| Persistent public recovery index | Deployed and verified against the recorded Testnet agreement; read-only search and fresh on-chain lookup |

---

## Live Testnet execution

<img src="docs/assets/readme-icons/wallet.svg" width="19" height="19" align="absmiddle" alt=""> **[Open Live Execution](https://web-two-drab-24.vercel.app/#live-execution)** · optional · Testnet only

The wallet gateway keeps the original public commitment lab and recorded evidence available without an account. Desktop and mobile signing share the same Soroban funding implementation, with the user reviewing and approving the transaction in their own wallet. The table below describes the deployed interface; see [Release status](#release-status) for verified versus pending real-device behavior.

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

The browser verifies both client and worker account activation, the worker's address checksum, the contract's native Testnet XLM asset, and the artifact commitment before signing. It derives the ten-minute deadline from the latest ledger close time (not a device clock). The fee displayed after simulation is the maximum transaction fee, not a guaranteed final charge. Only a signature from the connected standard Ed25519 wallet over the reviewed Testnet transaction is accepted; unsigned, changed, Mainnet or fee-bumped envelopes are rejected. Wallet identity and network are rechecked before submission.

| Output | Meaning |
| :--- | :--- |
| Transaction hash + StellarExpert link | Inspect the submission independently. A hash alone does not establish success. |
| Escrow ID + commitment + parties | Identify the funded agreement and exact expected artifact. |
| Ledger confirmation + JSON receipt | Save confirmed funding evidence; pending receipts can be rechecked against the original transaction hash in the UI or independently in the explorer. |

If submission times out or the RPC cannot find the hash, do not create another escrow until the original transaction is resolved. The original public receipt is saved in the browser tab before submission and restored as pending after a reload. Download the receipt before closing the tab; storage is not shared with other devices. A ledger-confirmed failure or success allows an explicit new agreement.

### Wallet troubleshooting

| Message or issue | What to do |
| :--- | :--- |
| `Desktop wallet network mismatch` / `PUBLIC` | Switch the wallet itself to Stellar Testnet and click **Recheck & connect**. Keep Mainnet disconnected. |
| `Enter a distinct valid worker G-address` | Enter the full public G-address of a different, checksum-valid Testnet account. Do not enter a secret key, a contract address, or the connected client's address. |
| `Account not found` / account not activated | Use **Fund connected Testnet wallet via Friendbot** for the client or **Activate worker on Testnet with Friendbot** for the worker. Wait for Testnet activation and retry. |
| Insufficient XLM or transaction fee | Check the client's Testnet balance, including its reserve, the 0.1 XLM escrow amount, and the simulated maximum fee. Use the Testnet faucet if needed; do not buy or transfer Mainnet XLM. |
| No mobile session / approval | Select Testnet in Varial, use the desktop QR or native handoff, approve in the wallet, then return to the original tab. A pairing request is not a confirmed wallet connection. |
| `Pending` / unavailable ledger result | Save the receipt and recheck the original transaction hash. Never assume `NOT_FOUND` means a failed submission or sign another payment while the result is unresolved. |
| Agreement not found during lookup | Check the original client address and escrow ID. An archived entry or unavailable Testnet RPC may also prevent lookup. No payment is submitted by a lookup. |

### Complete or recover an agreement

After confirming funding, download the JSON receipt. Open **Escrow workspace → Load funding receipt**, or import a downloaded receipt (including legacy receipts), or supply the original client public address and escrow ID. Lookup is read-only and uses the deployed contract's persistent ledger entry directly. Cached receipt status is not trusted.

- **Prove & settle:** before expiry, switch your extension to the named worker account (or pair the worker's Testnet wallet), reconnect in the wallet gateway, and generate the same exact public artifact commitment in the proof lab. The workspace only enables proof for the named worker when the digest matches. It re-reads the ledger, hashes 1–4096 original public UTF-8 bytes, simulates `prove`, shows the maximum fee, and requests the worker's signature. The original bytes are public on-chain; never submit secrets. A successful invocation immediately releases the locked amount to the worker.
- **Refund expired escrow:** at or after expiry, refresh the live ledger record and reconnect the original client. Select **Refund expired escrow** and review the fee in your wallet. Although the contract itself permits permissionless refund, the browser requires the original client wallet to avoid accidental fee spending. The recipient is fixed by the contract. Refund is not automatic.
- **Recover an interrupted action:** a public settlement/refund hash is saved to the browser tab before submission. Recheck the original hash rather than signing again. Finality is based on ledger confirmation; missing or unavailable results remain pending. Download the final action receipt before clearing it.

The agreement workspace displays the observed ledger, actual contract state, integer-stroop amount rendered as XLM, parties, commitment and on-chain deadlines. It validates returned ledger keys, re-simulates the selected transition against current state, verifies the expected amount and terminal outcome, and rejects duplicate terminal actions. Before the deadline, only the named worker with matching bytes can prove; at the deadline or later, proof is disabled and expiry recovery becomes eligible. Opening or importing a receipt never authorizes a transaction. Lookup works without a connected wallet; recoverable receipt storage is required for signing.

> **Scope:** the browser creates and settles HashMatch agreements. Attested agreement lookup and expiry recovery are supported, but creation, evidence submission, and verifier-authorized resolution remain SDK/CLI operations. Desktop funding was manually confirmed on-chain; mobile and browser proof/refund signing remain experimental until real-device tests complete. No Mainnet or real-money support.


### Persistent public recovery index

The API maintains a PostgreSQL **read model** of independently observed Testnet agreements.
After confirmed funding, live lookup, or a completed action, the browser sends only the public client address,
escrow ID and optional transaction hash. The API re-reads the exact persistent ledger entry and, when supplied,
checks the successful transaction envelope against the deployed Testnet contract and agreement reference.
The index stores exact integer stroops, commitments, parties, status observations and independently matched
transaction hashes. It never stores artifact bytes, wallet signatures, seed phrases or AgentGate sessions.

In the escrow workspace, search **Public agreement index** by client or worker G-address.
Select **Search history**, then **Read live state** to load the current contract record. Results may be stale and do not authorize
transactions. A failed index write does not block direct ledger lookup, funding, proving or refunding.
Only observed agreements appear; this is not a full historical network event index. If an agreement has not
been indexed, use its original client address and escrow ID to read the live ledger and save the observation. Pending receipts remain in session storage and must be
downloaded for recovery.

**Database setup (optional):**

1. Run `make setup`. For local PostgreSQL, set a local password in the root `.env` and run `make data-up`.
2. Set `DATABASE_URL` in the root `.env` to the local database URL or the hosted pooled connection URL.
   Set `DATABASE_URL_UNPOOLED` to the direct migration URL for hosted Postgres. Never commit either secret.
3. Run `cd apps/api && uv run --locked --env-file ../../.env python -m app.migrate`.
   The checked-in [additive schema](apps/api/migrations/001_escrow_index.sql) creates the agreement,
   status-observation and verified-transaction tables and indexes.
4. From the root, run `make dev`. In Vercel, configure **only the API project** with its server-side
   `DATABASE_URL`; keep the existing web `API_BASE_URL` pointing to the deployed API.
   Test preview against an isolated database branch before production.

Without a database, the index reports unavailable and the rest of AgentEscrow remains usable.
The development and production branches contain the already-recorded Ollama agreement and its two
independently checked Testnet transaction hashes. The production API read/write and browser recovery
flow were confirmed on December 20, 2026. For a no-wallet demonstration, use the public client or worker
address from the [recorded evidence fallback](docs/DEMO_RUNBOOK.md#recorded-evidence-fallback-not-a-new-wallet-execution)
in the [escrow workspace](https://web-two-drab-24.vercel.app/#escrow-lifecycle). The index returns the saved
Settled agreement, and Read live state independently checks the contract.


## Proof Fracture — SHA-256 avalanche experiment

One click changes the final ASCII byte of a fixed public sample from `.` to `!`. The browser computes both SHA-256 digests, renders both digests as 16×16 exact-bit matrices with changed bits outlined, and reports the exact Hamming distance out of 256 bits. No device permissions, account, wallet or backend required. This demonstrates integrity sensitivity, not on-chain authorization.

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
- The website combines an interactive browser-side Proof-to-Pay commitment lab with live read-only contract telemetry and recorded on-chain evidence. Optional wallet-connected funding, exact-byte worker settlement, expiry recovery, and a persistent public agreement index are deployed; mobile pairing requires the configured WalletConnect project ID.
- The latest evidence panel contains all 12 recorded successful transactions (initial contract deployment and lifecycle, Ollama settlement, and final test lifecycle) and supports searching by transaction hash, ledger or event name, with funding/settlement/refund filters. These are recorded receipts, not a live event feed.

### <img src="docs/assets/readme-icons/receipt-text.svg" width="19" height="19" align="absmiddle" alt=""> On-chain verification record

| Evidence | Result |
| :--- | :--- |
| Contract | [Soroban Testnet contract `CBRF7KGW…YXQQER5QO`](https://stellar.expert/explorer/testnet/contract/CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO) |
| AI artifact funding | [Successful Testnet transaction](https://stellar.expert/explorer/testnet/tx/d4aa04aaf70944aa7750d5cc373757dd96f04fbc59d8c5a81dd957a085c02e45) |
| AI artifact proof + settlement | [Successful Testnet transaction](https://stellar.expert/explorer/testnet/tx/ee3f5a7ffd1039c1a31b1b466b264adf41452504d1df9b802f81f06fa90dd69c) |
| Expiry refund | [Successful Testnet transaction](https://stellar.expert/explorer/testnet/tx/1f200612b899cb6f6a0a558598827b8ba3308fa8afa375251f69af00e1436324) |
| Live contract state | The backend reads contract instance storage from Stellar Testnet RPC; the dashboard displays the observed ledger and locked amount. |

#### Final lifecycle smoke test · December 20, 2026

The latest browser lifecycle preparation and signature-validation logic was exercised against the deployed Testnet contract using separate temporary wallets with programmatic signatures. Each agreement locked **0.1 Testnet XLM (1,000,000 stroops)**. Wrong-wallet and mismatched-byte preflight attempts were blocked. These are public test transactions, not a claim of real extension/mobile approval.

| Test transaction | Confirmed ledger | Result |
| :--- | ---: | :--- |
| [Fund proof agreement](https://stellar.expert/explorer/testnet/tx/f69f1fddbd8a4cf9471307f63517359e4e552b9f464dd9196e0a8091354738d1) | 6343889 | Funded |
| [Worker proof and settlement](https://stellar.expert/explorer/testnet/tx/42d3445fef33089c716daf5913bf10eaced29418695180fa01720766e4e34d75) | 6343895 | Settled · paid to worker |
| [Fund separate refund agreement](https://stellar.expert/explorer/testnet/tx/d10e8e3643b2d92b9a0806c240724b396c7a3b7a2666f4279255a842d43dc1e3) | 6343899 | Funded |
| [Expiry refund](https://stellar.expert/explorer/testnet/tx/bf3801a4112ed816c639ee40a2a85cfb47593830151b906047f0784403b6669e) | 6343908 | Expired · refunded to client |

One initial temporary smoke-test attempt encountered a harness transaction-hash polling error and was not counted as verified; the corrected rerun confirmed both terminal paths above. Testnet history can be reset by the network. Personal demo wallet addresses and receipts are intentionally not published here.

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
| **FastAPI service** | Expose health, live Stellar contract state, independently verified public agreement observations, and address-based recovery search. |
| **PostgreSQL (Neon)** | Persist public observed agreements and independently matched transaction hashes; a cached read model, never the settlement authority. |
| **Next.js dashboard** | Present the five-scene product story, animated agent network and actual digest visualization, interactive SHA-256 commitment lab, contract telemetry, independent transaction evidence, optional desktop/mobile funding, and the live escrow lifecycle workspace with public recovery search. |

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
| **Stellar RPC** | Read deployed contract storage and verify agreement/transaction observations | [API source](apps/api/app/main.py) · [recovery index](apps/api/app/escrow_index.py) |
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
- **Explicit wallet signing:** check Testnet, signer identity, reviewed XDR and signature; re-read live agreement state and simulate each payment or refund. Browser recovery stores only public transaction references, not signing secrets.
- **Terminal-state protection:** receipt reconciliation and the contract's authorization/state rules prevent a pending or terminal transaction from becoming an unchecked repeat payment.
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
| JavaScript SDK tests | **20 / 20 passed** |
| Web wallet, funding, lifecycle, AgentGate and recovery index tests | **49 / 49 passed** |
| FastAPI and PostgreSQL tests | **26 / 26 passed** (including the real PostgreSQL integration test) |
| AgentGate and command center browser checks | **Passed** at 1440, 390 and 320 CSS pixels: no horizontal overflow, camera permission-denial fallback, mock wallet message verification with zero transaction-sign requests, guest session reset, exact-byte file import, hash mismatch protection, and receipt filtering. These checks predate the particle update; the new visualization is covered by deterministic tests. Real-device gesture accuracy and extension approval remain to be confirmed. |
| Browser responsive lifecycle checks | Automated mock-wallet/read-only checks at 1440, 390 and 320 CSS pixels: lookup, role switch, proof eligibility, deadline refund eligibility, no unsigned submission and no horizontal overflow |
| GitHub Actions | [GitHub quality checks](https://github.com/Manu577228/AgentEscrow/actions/runs/50646256698) passed on the verified application commit `123e26c`: all 109 tests, lint, typecheck, contract formatting and web production build |
| Initial on-chain demonstration | **6 successful Testnet transactions**: upload, deploy, two funding transactions, proof settlement, expiry refund |
| AI-worker settlement | **2 additional successful Testnet transactions**: funding and proof-based settlement |
| Final lifecycle smoke test | **4 additional confirmed Testnet transactions**: fund, prove/settle, fund, refund; [public transaction evidence](#final-lifecycle-smoke-test--december-20-2026) |
| AI settlement result | **Settled**, with 0.1 Testnet XLM in the demonstrated agreement |
| Contract locked total | **0 stroops** at the previously observed Testnet ledger |
| Public backend | FastAPI health, live contract read, independently verified observation write and address-based recovery read verified |
| Public frontend | Next.js production deployment with cinematic wallpapers, transaction evidence, WalletConnect pairing-request generation and public agreement search verified |
| Native app handoff | Merged code and handoff URL validation; deployed handoff UI, with real-device approval pending |

**Primary verification resources**

- [Testnet setup and verification](docs/TESTNET.md)
- [Contract protocol](docs/CONTRACT_PROTOCOL.md)
- [Security boundaries](docs/SECURITY.md)
- [Initial transaction record](docs/testnet/first-demo.json)
- [Frontend evidence data](apps/web/app/ai-settlement-evidence.json)
- [Web lifecycle tests](apps/web/tests/escrow-lifecycle.test.mjs) · [wallet tests](apps/web/tests/execution-wallet.test.mjs) · [funding recovery tests](apps/web/tests/funding-status.test.mjs)

### <img src="docs/assets/readme-icons/cpu.svg" width="19" height="19" align="absmiddle" alt=""> Technology

- **Smart contract:** Rust · Soroban SDK
- **Blockchain:** Stellar Testnet · Stellar RPC · Horizon
- **SDK and automation:** Node.js · JavaScript · Stellar SDK
- **AI worker:** Ollama · `llama3.2:3b`
- **Frontend:** Next.js · React · TypeScript · CSS
- **Wallets:** Freighter / Varial extension · WalletConnect Sign Client · native app handoff · QR fallback
- **AgentGate:** [MediaPipe Tasks Vision](https://developers.google.com/edge/mediapipe/solutions/vision/gesture_recognizer) (Apache-2.0, pinned WebAssembly runtime, integrity-checked gesture model) · browser camera APIs · Stellar SEP-53 signed messages · in-memory wallet session
- **Backend:** Python · FastAPI · PostgreSQL (Neon production; optional local Docker Compose)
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
(cd apps/web && npm run lint && npm run typecheck && npm run build)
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
| [apps/web/app/AgentGate.tsx](apps/web/app/AgentGate.tsx) | Optional cinematic entry portal, wallet verification and gesture controls |
| [apps/web/app/useGestureCamera.ts](apps/web/app/useGestureCamera.ts) | Local camera lifecycle, model integrity and particle canvas integration |
| [apps/web/app/gesture-intent.ts](apps/web/app/gesture-intent.ts) | Confidence, stable-pose, swipe, pinch and intentional action detection |
| [apps/web/app/hand-particles.ts](apps/web/app/hand-particles.ts) | Landmark-driven particle geometry, motion interpolation, pose-specific palettes and privacy-safe canvas painting |
| [apps/web/scripts/mediapipe-runtime-logging.mjs](apps/web/scripts/mediapipe-runtime-logging.mjs) | Exact-match informational stderr routing in locally generated MediaPipe loaders; all other errors preserved |
| [apps/web/app/agentgate-session.ts](apps/web/app/agentgate-session.ts) | Fresh, expiring origin-bound SEP-53 message challenge and local signature verification |
| [apps/web/app/artifact-import.ts](apps/web/app/artifact-import.ts) | Exact UTF-8 file import with byte-preservation checks |
| [apps/web/app/ProofToPayStudio.tsx](apps/web/app/ProofToPayStudio.tsx) | Interactive browser-side commitment and verification engine |
| [apps/web/app/LiveExecution.tsx](apps/web/app/LiveExecution.tsx) | Testnet funding gateway, account activation, fee preview and recoverable transaction receipts |
| [apps/web/app/execution-wallet.ts](apps/web/app/execution-wallet.ts) | Testnet-only desktop and WalletConnect signer adapters |
| [apps/web/app/EscrowLifecycle.tsx](apps/web/app/EscrowLifecycle.tsx) | Live agreement lookup, receipt import, worker proof, expiry refund and action receipts |
| [apps/web/app/EscrowHistory.tsx](apps/web/app/EscrowHistory.tsx) · [escrow-history.ts](apps/web/app/escrow-history.ts) | Public agreement search and verified observation API client |
| [apps/web/app/escrow-lifecycle.ts](apps/web/app/escrow-lifecycle.ts) | Exact ledger-key lookup, deadline and role rules, transaction simulation and Ed25519 signature verification |
| [apps/web/tests/](apps/web/tests/) | Wallet policy, funding recovery and full lifecycle unit tests |
| [apps/web/app/HumanSeal.tsx](apps/web/app/HumanSeal.tsx) | Interactive SHA-256 avalanche visualization |
| [apps/web/app/proof-studio.css](apps/web/app/proof-studio.css) | Radical editorial protocol interface |
| [apps/web/app/globals.css](apps/web/app/globals.css) | Cinematic presentation and scene styling |
| [apps/web/public/wallpapers/](apps/web/public/wallpapers/) | Five original cinematic wallpapers · 4K upscaled JPEGs and lightweight mobile variants |
| [apps/web/public/fonts/](apps/web/public/fonts/) | Self-hosted Space Grotesk and Manrope · SIL Open Font License |
| [apps/web/app/SiteIcon.tsx](apps/web/app/SiteIcon.tsx) | Consistent interface icon system |
| [apps/web/public/agentgate/](apps/web/public/agentgate/) | Original optimized robot hero; runtime WASM is copied from the installed pinned npm package before development/build |
| [apps/api/app/main.py](apps/api/app/main.py) | FastAPI health and Stellar RPC readout |
| [apps/api/app/escrow_index.py](apps/api/app/escrow_index.py) | Independent Stellar verification and public PostgreSQL recovery index |
| [apps/api/migrations/001_escrow_index.sql](apps/api/migrations/001_escrow_index.sql) | Additive schema for public agreements, status observations and transaction hashes |
| [contracts/escrow/](contracts/escrow/) | Soroban contract and native tests |
| [packages/sdk/](packages/sdk/) | SDK, artifact preparation, Testnet runners and tests |
| [docs/](docs/) | Protocol, roadmap, security, and Testnet documentation |

| Method and endpoint | Action |
| :--- | :--- |
| `GET /health` | API process health |
| `GET /stellar/contract` | Read deployed Testnet contract state |
| `POST /stellar/escrows/observe` | Verify a public reference and optionally a transaction hash; persist the observation |
| `GET /stellar/escrows?address=G…&limit=25` | Find up to 25 cached observations as client or worker |
| `GET /docs` | FastAPI OpenAPI documentation |

</details>

---

## Release deployment checklist

**Production release verified December 20, 2026.** The previous quota-related deployment blocker is resolved for the verified release. The remaining checklist covers real-device validation and the demo recording.

- [x] Confirm the release commit and successful GitHub quality checks, including the AgentGate, command center and database index release.
- [x] Deploy the verified release to the existing Vercel web and API projects; retain WalletConnect configuration and scope database credentials server-side.
- [x] Confirm Vercel reports both production deployments READY for verified application commit `123e26c` and the public homepage and recovery API respond successfully.
- [x] Verify public production index search, live agreement lookup and independent database write/read against the actual Testnet record.
- [ ] Verify the full physical desktop/mobile demo flow, scene motion and responsive menus on the recording devices.
- [ ] Test AgentGate on a real camera/device: Ghost Hand (only landmark-derived particles), explicit preview reveal/hide, permission denial, wake, swipe/pinch, thumbs-up, stop, guest fallback and actual desktop signed-message ownership verification. Confirm no camera data or transaction signature is sent by AgentGate.
- [ ] With fresh Testnet-only accounts, confirm desktop funding, worker proof settlement and a separate expired client refund using actual wallet approval. Check the receipt and explorer for each transaction.
- [ ] Verify mobile QR and same-device handoff, session approval and signature flow with Varial on a real device.
- [x] Record deployment and database verification and outstanding limitations; do not claim Mainnet readiness or a security audit.
- [ ] Record the final demo following the [demo runbook](docs/DEMO_RUNBOOK.md).

---

## <img src="docs/assets/readme-icons/flag.svg" width="19" height="19" align="absmiddle" alt=""> Limits & what's next

### <img src="docs/assets/readme-icons/shield-alert.svg" width="19" height="19" align="absmiddle" alt=""> Limitations

- **HashMatch is not a general-purpose oracle.** It cannot independently assess whether a response is useful, accurate, original, or produced after funding.
- The attested verification path has local test coverage but is **not** the demonstrated live AI settlement.
- Browser wallet execution remains experimental. Desktop funding was verified on-chain; WalletConnect pairing generation is verified, and the latest lifecycle logic has real programmatically signed Testnet settlement/refund evidence. Actual browser proof/refund approval and real mobile signing remain to be manually verified. The browser supports standard connected Ed25519 wallets; multisig, fee-bumped envelopes and browser attested settlement are outside the current scope.
- The AI worker runs locally and is not available as a hosted public agent service.
- AgentGate is an optional local interaction and wallet-proof layer, not a substitute for backend authentication, passkeys, private accounts or transaction authorization. Real camera accuracy, browser compatibility, and desktop extension message approval still require manual device testing.
- Testnet assets have no real monetary value. Mainnet readiness, production security, and independent audit are **not claimed**.
- Public RPC endpoints and Vercel deployments can change availability.

### <img src="docs/assets/readme-icons/telescope.svg" width="19" height="19" align="absmiddle" alt=""> Future directions (not shipped)

- Complete the [release deployment checklist](#release-deployment-checklist) and real-device wallet verification before the demo.
- Consider an independently reviewed browser attested workflow.
- Stronger artifact provenance and independent verification
- Expanded adversarial tests and external security review
- Multi-agent workflows and richer acceptance policies
- Mainnet deployment only after appropriate hardening and audit

---

<p align="center"><strong>Work should be provable. Payment should follow proof.</strong><br>Designed and engineered by <a href="https://github.com/Manu577228">Manu Bharadwaj</a><br><sub>AGENTESCROW · STELLAR HACKS: FULL ORBIT 2026 · TESTNET PROTOTYPE</sub></p>

<p align="center"><a href="https://web-two-drab-24.vercel.app/">Enter AgentEscrow</a> · <a href="LICENSE">MIT License</a></p>
