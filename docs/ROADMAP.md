# Roadmap (proposed)

## Tonight: foundation
- Next.js/React/TypeScript shell with visual identity.
- FastAPI liveness endpoint, tests and OpenAPI.
- Locked web/API dependencies, setup commands and CI definition.
- Optional isolated PostgreSQL configuration.
- Soroban build-only scaffold with an in-memory smoke test; no financial logic.
- Document scope and safety; do not fake contract or agent features.

## First development session (in progress)
1. Inspect the hackathon Ideas and Resources and competing projects. Identify a
   concrete user and paid task that can be verified deterministically.
2. Confirm the current Stellar Testnet protocol, supported Soroban SDK and CLI,
   wallet signing workflow, asset transfer semantics and relevant standards.
3. Design the escrow state machine with explicit actors, deadlines, verifier trust
   assumptions, events, errors and accounting invariants ([implemented design](CONTRACT_PROTOCOL.md)).
4. Implement a minimal Rust escrow and native tests (implemented), and deploy on Testnet (confirmed).
5. Demonstrate real create/fund/prove/settle and expiry refund paths (confirmed).
   [Public contract and transaction evidence](testnet/first-demo.json).

## Scope after that vertical slice
- Client and worker agents with bounded authority.
- Deterministic evidence verifier and explicit rejection/refund behavior (bounded invoice attested SDK demonstrated on Testnet; [evidence and runbook](ATTESTED_TASK_DEMO.md)).
- Agent integration SDK and dashboard backed by actual transaction reads.
- Optional x402/delegated smart-account integration only after feasibility review.
- Add PostgreSQL recovery indexing (implemented for observed public agreements; full event ingestion remains optional); Redis/queue infra only if justified.

## Completion criteria for final judging
- Open-source full implementation with current README and one-command demo.
- Real independently verifiable Stellar contract ID and transaction hashes.
- Contract state transition, authorization, replay and amount conservation tests.
- Real end-to-end positive and negative cases; no fabricated metrics.
- Clear audience, competing-solution comparison, measured reliability and stated
  limitations. No claim about a judging score or prize is guaranteed.
