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
No production audit or wallet integration is claimed. Independent security review
is required before use with real funds.
