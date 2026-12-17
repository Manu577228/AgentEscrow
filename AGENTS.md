# AgentEscrow — repository instructions

## Scope and workflow
- Build an original, verifiable agent task-to-payment protocol on Stellar Testnet
  for Stellar Hacks: Full Orbit. Preserve the existing MIT license.
- The project is a Testnet prototype, not a finished product.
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
- `make contract-check`: format, native contract tests and Stellar CLI Wasm build.
- Maintain the authorization, token conservation, deadline, evidence, and replay
  tests; add independently verifiable Testnet evidence. Never weaken tests to
  hide failures.

## Architecture
- Next.js App Router, React, TypeScript, Tailwind CSS and Biome. Consult the
  installed Next.js documentation and official docs before relying on APIs.
- FastAPI and Python 3.12. PostgreSQL only once it is required for durable indexing.
- Soroban/Rust contract is the settlement authority; the API is an orchestration
  and read-model layer, not a source of financial truth.
- Do not add Redis, queues, AI providers, x402, or external deployment services
  until the corresponding feature is demonstrated to need them.
- Verify Testnet protocol, CLI and SDK compatibility using official sources.

## UX and visual direction
- Aim for principal-level product design throughout the landing page, dashboard
  and demo. Give AgentEscrow a distinctive, ultra-modern visual identity.
- Use a white #FFFFFF canvas with black #000000 type. Limit accents to green
  #00B84A, blue #0066FF, red #EF233C and blood red #8A0303. Opacity tints
  are fine. Avoid unrelated hues and decorative gradients.
- Pair an expressive display typeface with a highly legible UI face. Use
  monospace for hashes and tabular figures for balances. Tune spacing, scale
  and line breaks separately for mobile and desktop.
- Make the escrow story visible. Show who funds a task, what evidence unlocks
  payment and where funds go on settlement or refund. Prefer an original
  interactive composition over a generic grid of dashboard cards.
- Consider 3D, depth and motion when they clarify a transition or create a
  memorable focal point. Keep controls responsive and provide a reduced-motion
  alternative that communicates the same information.
- Use blue for actions, green for verified success, red for failures and
  blood red for critical disputes or restrained editorial emphasis. Pair states
  with labels. Check contrast, keyboard focus, loading, empty and error states.
- Represent real data accurately and clearly label any illustrative content.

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
