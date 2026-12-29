# Security boundaries (Testnet prototype)

AgentEscrow is not yet a financial product. Use Stellar Testnet and test assets only.

## Trust model

- Client and worker authenticate their own actions. The contract will enforce the
  agreed roles and permitted transitions, regardless of frontend or API behavior.
- Verification and settlement must be separate: an off-chain verifier is trusted
  only within stated, bounded acceptance policies. A cryptographic commitment
  binds bytes; it does not by itself establish correctness or useful work.
- The API may submit authorized requests or index events, but it must not
  fabricate on-chain finality. Transaction status comes from Stellar.
- Decide up front how timeouts, disputes and recovery work before holding funds.

## Invariants to maintain and test

- Positive bounded amount; no overflows and no floating-point money.
- Each escrow has an authorized creator, worker, asset and unique ID.
- At most one terminal settlement or refund; preserve total locked funds.
- Verify appropriate authorization and deadline for each path.
- No stale/replayed authorization, double funding, double release or unauthorized
  withdrawal.
- No signing secrets in repositories, browser code, telemetry or fixtures.

## Current limitations

The initial Soroban escrow implements both hash-match and attested settlement.
Only byte equality is verified in hash mode; attested settlement trusts the
selected verifier. See [protocol](CONTRACT_PROTOCOL.md) for deadlines, asset
assumptions, public artifact size, archival handling and unsupported scenarios.
Desktop and mobile Testnet wallet execution have been tested end to end on real devices by the project author. This is developer-reported verification, not an independent security assessment. No production audit is claimed. Independent security
review is required before use with real funds.

## Attested task SDK

- The task manifest commits to public input, requested policy, amount, roles and deadlines;
  it does not commit to a precomputed expected output hash. No private signing material
  is supplied to the worker callback or stored in public evidence.
- The selected verifier recomputes integer invoice totals and binds its policy report
  to the exact worker digest. Malformed, substituted or incorrect output cannot cause
  approval through this policy. A transport failure does not authorize payment.
- The contract verifies the designated verifier's authorization, not invoice arithmetic
  or AI authorship. A dishonest verifier can still make an incorrect decision. Demo
  identities are distinct but controlled by one operator. Worker failure leaves the
  agreement eligible for permissionless deadline refund; disposable keys are not persisted.
- Only synthetic public inputs and assets are supported in the demo. Do not submit
  real invoices, confidential data, personal information or Mainnet credentials.

## AgentGate local session

- Camera access is explicitly opt-in, silent and local. MediaPipe WASM is served
  from the installed, pinned package; the downloaded model is integrity-checked.
  Asset preparation adapts only the exact CPU delegate initialization INFO log
  in the JavaScript loaders; other stderr and application errors are preserved.
  WASM binaries and model verification are unchanged.
  Camera video and landmarks are not uploaded or recorded. Ghost Hand draws
  only landmark-derived particles by default; the camera can still capture the full frame
  locally. Showing raw video requires a separate optional preview control. Stop,
  close, mode switch or hide releases the media tracks.
- Voice and microphone functionality have been removed. Manual entry does not
  request camera or microphone access.
- The particle field is visual feedback only, contains no raw video pixels, and
  clears on missing landmarks, a stalled camera, or stop. Particle animation
  does not influence gesture decisions.
- Hand gestures navigate the entry interface only. They
  never authenticate a person or approve a transaction. A guest path is
  always available.
- A standard desktop Ed25519 wallet signs a fresh SEP-53 message bound to the
  origin, public address, random nonce, Testnet and a two-minute expiry. The
  result is verified in memory; no signature or secret is persisted. The local
  wallet-proof presentation session expires after 15 minutes and is cleared when
  the user reopens the gate or changes the connected wallet/network.
- This is **not server-based authentication or access control**. All current
  escrow reads are public, and the gate deliberately allows guests. Backend
  account/session management, passkeys and cross-device identities require a
  separately reviewed design. The wallet and Soroban contract—not the gate—are
  the authorities for all money movement.

## Public PostgreSQL recovery index

- Index writes accept only public client/escrow identifiers and an optional public transaction hash.
  The API verifies the ledger key, contract and record independently from the browser; a cached
  state or a successful unrelated transaction hash is not evidence of authorization.
- Exact integer stroops are stored as PostgreSQL bigint and serialized to strings; updates cannot
  regress a newer ledger observation or reverse a terminal state. Transaction hashes are unique.
- Public address searches are limited to 25 cached agreements, not authenticated private accounts.
  No artifacts, private keys, signed envelopes or wallet/gesture sessions are stored. The index
  only sees explicitly observed agreements, not every event on the network.
- Index errors leave the contract and local receipt paths independent. A live ledger re-read and
  original wallet/contract authorization remain required for each action. Public RPC/database
  availability, API rate limiting, indexing completeness and production hardening remain limitations.
