# AgentEscrow — repository instructions

## Scope and workflow
- Build an original, verifiable agent task-to-payment protocol on Stellar Testnet
  for Stellar Hacks: Full Orbit. Preserve the existing MIT license.
- The initial commit is a development foundation, not a finished product.
- First read README.md, docs/ROADMAP.md, docs/SECURITY.md and the relevant module
  code. Review official Stellar documentation and real competitors before
  committing to the final contract interface.
- Make small, reviewable commits. Keep README instructions and tests synchronized
  with code. Never claim a feature or a deployment until it is demonstrable.
- Prefer a working narrow vertical slice to a broad set of unimplemented features.
- Use the locked dependency managers: npm for web and uv for API. Commit changes
  to the appropriate lockfiles, including Cargo.lock.

## Commands
- `make setup`: reproducible web/API dependency installation.
- `make dev`: start both local services.
- `make check`: web and API foundation checks.
- `make stellar-check`: Rust/Stellar tooling check.
- `make contract-check`: format, native smoke test and Stellar CLI Wasm build.
- The current contract smoke test verifies registration only. Add real contract
  unit/invariant tests and a Testnet verification command
  when the contract is implemented. Never weaken tests to hide failures.

## Architecture
- Next.js App Router, React, TypeScript, Tailwind CSS and Biome. Consult the
  installed Next.js documentation and official docs before relying on APIs.
- FastAPI and Python 3.12. PostgreSQL only once it is required for durable indexing.
- Soroban/Rust contract is the settlement authority; the API is an orchestration
  and read-model layer, not a source of financial truth.
- Do not add Redis, queues, AI providers, x402, or external deployment services
  until the corresponding feature is demonstrated to need them.
- Verify Testnet protocol, CLI and SDK compatibility using official sources.

## UX
- Light mode only: white #FFFFFF, black #000000, green #00B84A, blue #0066FF,
  red #EF233C. Tints can be achieved using opacity; no unrelated colors or gradients.
- Typography, spacing, clear states and keyboard-accessible controls come first.
- Green = successful verified state; blue = actions/neutral information;
  red = failures/disputes. Always pair color with descriptive text.
- Represent real data only; clearly label any illustrative content as such.

## Financial security
- Testnet only until independent review; no production funds or custody.
- No private keys, seed phrases, real API keys or signing payload secrets in git,
  browser bundles, logs, fixtures or environment examples.
- Amounts use integer base units on-chain; never floating-point money.
- Explicit authorization for every state change, one terminal settlement,
  deadline boundaries, and no replay/double-release path.
- Clearly identify verifier trust assumptions; a hash alone does not prove quality.
- Do not trust user-controlled evidence, unsigned callbacks, frontend status or
  AI model prose as authorization to release funds.
- Test success, rejection, expiry, unauthorized calls, duplicate attempts,
  and conservation of funds. Use actual transaction hashes for submission.
