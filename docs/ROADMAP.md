# Roadmap (proposed)

## Tonight: foundation
- Next.js/React/TypeScript shell with visual identity.
- FastAPI liveness endpoint, tests and OpenAPI.
- Locked web/API dependencies, setup commands and CI definition.
- Optional isolated PostgreSQL configuration.
- Soroban build-only scaffold with an in-memory smoke test; no financial logic.
- Document scope and safety; do not fake contract or agent features.

## First development session
1. Inspect the hackathon Ideas and Resources and competing projects. Identify a
   concrete user and paid task that can be verified deterministically.
2. Confirm the current Stellar Testnet protocol, supported Soroban SDK and CLI,
   wallet signing workflow, asset transfer semantics and relevant standards.
3. Design the escrow state machine with explicit actors, deadlines, verifier trust
   assumptions, events, errors and accounting invariants.
4. Implement a minimal secure Rust contract, run unit tests, and deploy on Testnet.
5. Demonstrate one real create/fund/complete/settle path and a refund path.
   Record actual contract IDs and successful transaction hashes.

## Scope after that vertical slice
- Client and worker agents with bounded authority.
- Deterministic evidence verifier and explicit dispute/refund behavior.
- Agent integration SDK and dashboard backed by actual transaction reads.
- Optional x402/delegated smart-account integration only after feasibility review.
- Add PostgreSQL/event indexing if necessary; Redis/queue infra only if justified.

## Completion criteria for final judging
- Open-source full implementation with current README and one-command demo.
- Real independently verifiable Stellar contract ID and transaction hashes.
- Contract state transition, authorization, replay and amount conservation tests.
- Real end-to-end positive and negative cases; no fabricated metrics.
- Clear audience, competing-solution comparison, measured reliability and stated
  limitations. No claim about a judging score or prize is guaranteed.
