# AgentEscrow contract protocol v0.1

## Positioning and initial use case

Existing Stellar projects already implement general-purpose escrow:
[Trustless Work](https://docs.trustlesswork.com/trustless-work/api-rest/introduction)
supports funding, roles, milestones, release, and disputes. Its
[December 2026 roadmap](https://www.trustlesswork.com/escrow-times/news-scf-third-tranche)
also considers agentic commerce. Stellar already supports agent payments with
[x402](https://developers.stellar.org/). We do not claim that agent escrow,
milestone approval, or agent payments are novel in themselves.

Our narrow initial use case is a buyer agent requesting delivery of a small,
public, content-addressed artifact from a worker agent. The buyer has an expected
digest (for example, from a signed manifest) but not necessarily the artifact.
The worker can retrieve and return the artifact, and the chain itself compares
the actual bytes to the precommitted digest before releasing funds. A second
mode is available for tasks whose correctness needs a chosen attestor.

The protocol is a candidate differentiator, not a proven market moat. Next work:
test an actual developer integration; provide machine-readable task and report
schemas, reliable authorization boundaries, and measured transaction results.

## State machine

Each agreement is keyed by `(client address, 32-byte request ID)`. Creation
funds the contract atomically. Terms cannot be edited after creation.

| Current | Operation | Authority | Deadline | Next | Token movement |
|---|---|---|---|---|---|
| Missing | create | Client, including nested token transfer auth | Both configured deadlines in future | Funded | Client → contract |
| Funded / HashMatch | prove | Named worker | Before submit deadline | Settled | Contract → worker |
| Funded / Attested | submit | Named worker | Before submit deadline | Submitted | None |
| Submitted | resolve(approve=true) | Named verifier | Before review deadline | Settled | Contract → worker |
| Submitted | resolve(approve=false) | Named verifier | Before review deadline | Rejected | Contract → client |
| Funded | refund_expired | Permissionless; recipient fixed | At or after submit deadline | Expired | Contract → client |
| Submitted | refund_expired | Permissionless; recipient fixed | At or after review deadline | Expired | Contract → client |

Terminal records are retained in persistent storage to prevent reuse of the same
client-scoped request ID. A testnet reset is not persistence. No public function
can change the asset, arbitrarily drain balances, or change a recipient.

## Terms and verification

- `worker`: named authorized delivery account.
- `amount`: positive integer base units, at most i64::MAX. For the native asset,
  1 XLM = 10,000,000 stroops. Use integer/BigInt values at integration boundaries.
- `task_hash`: commitment to the agreed off-chain task manifest. The contract
  stores it; it does not parse or verify the manifest in this version.
- `verification`: either `HashMatch(expected SHA-256)` or
  `Attested(verifier address)`. The selected verifier must be distinct from the
  payer and worker, but distinct addresses are not proof of independence.
- `submit_deadline`, `review_deadline`: ledger Unix seconds. At most seven days
  from creation. Hash mode requires the two deadlines to be equal. Attested mode
  requires a later review deadline.

Hash mode accepts **1–4096 public bytes**, computes SHA-256 on-chain and compares
the digest. The worker's signature is required. The preimage is visible in
transaction data; never submit secrets, personal data, or private artifacts.
A digest match proves byte equality only, not useful work, provenance, an AI
model's identity, or hidden computation.

Attested mode records the worker's evidence hash, then requires the selected
verifier's authorization on the exact evidence hash, report hash, and verdict.
The contract does not interpret evidence or verify the report's content. Clients
and workers must trust that verifier. Silence grants a deadline refund, so a
worker risks nonpayment when a verifier refuses to respond. There is no appeal,
partial payout, or arbitration in this version. Treat this as a Testnet prototype.

## Financial accounting and storage

- Deployment selects a single immutable asset address. Use the **official native
  XLM Stellar Asset Contract on Testnet**, not arbitrary token contracts. Asset
  behavior (including freezes and issuer controls for other assets) is a trust
  assumption. Verify the deployed asset address before sending any tokens.
- Funding and settlement require exact escrow-account balance deltas. Checked
  arithmetic and one terminal state preserve aggregate unsettled obligations.
- Unsolicited contract token transfers are intentionally not credited to any
  agreement. There is no sweep or recovery method for unsolicited transfers.
- Persistent records and instance storage are bumped toward a bounded storage TTL
  on writes. TTL is ledger-count based, not exact wall-clock time. Archived
  ledger entries may require restoration; storage restoration and live-network
  resource cost need additional integration testing. Do not delete terminal IDs.
- The code has no production audit. Use Testnet and faucet assets only.

Reference:
[Stellar custom types](https://developers.stellar.org/docs/learn/fundamentals/contract-development/types/custom-types),
[Stellar SDK source](https://github.com/stellar/rs-soroban-sdk),
[SEP-41 token interface](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0041.md).
