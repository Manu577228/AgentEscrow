# AgentEscrow

**The trust layer for the autonomous agent economy.**

Stellar Hacks: Full Orbit 2026 · Manu Bharadwaj · MIT

AgentEscrow aims to let autonomous agents commission work, fund a programmable
agreement, verify delivery against defined acceptance rules, and settle payment
on Stellar instead of paying blindly.

## Current status

Development foundation only. The repository contains a Next.js shell, FastAPI
liveness endpoint, reproducible dependency lockfiles, optional local PostgreSQL
configuration, a non-financial Rust/Soroban build-only scaffold, and automated
checks. **No functional escrow contract, agent execution,
wallet signing, payment, or Stellar deployment is implemented yet.**

The health endpoint checks process liveness, not database readiness or an
on-chain transaction. No fake financial balances or transactions are shown.

## How to run

Prerequisites: Git, Node.js 22 LTS (use the latest supported patch), npm, Python
3.12, [uv](https://docs.astral.sh/uv/), Bash and Make. Docker with Compose is
optional until database integration. Rust and Stellar CLI are not needed for the
foundation.

```bash
git clone https://github.com/Manu577228/AgentEscrow.git
cd AgentEscrow
make setup
make dev
```

- Web: http://127.0.0.1:3000 (the Check API button makes a real HTTP request).
- API liveness: http://127.0.0.1:8000/health
- OpenAPI documentation: http://127.0.0.1:8000/docs
- Stop with Ctrl+C.

The web server rewrites its liveness request to the API via the server-side
`API_BASE_URL` setting in `apps/web/.env.local`. The root `.env` file is used by
Docker Compose; planned Stellar and AI integration entries are currently
inactive. Never commit actual API keys, wallet seeds or signing material.

```bash
make check        # API lint, format and tests; web lint, types and build
make data-up      # optional local PostgreSQL, bound to loopback only
make data-down    # stops the database; preserves its volume
make stellar-check  # checks installed Rust / Stellar CLI prerequisites
make contract-check # tests and builds the smoke contract, once tools are installed
```

## Layout

| Path | Purpose |
|---|---|
| `apps/web` | Next.js / React / TypeScript UI and palette |
| `apps/api` | FastAPI service and smoke tests |
| `contracts/escrow` | Soroban/Rust smoke scaffold; no escrow logic |
| `agents` | Planned client, worker and verifier adapters |
| `packages/sdk` | Planned developer integration |
| `infrastructure` | Planned deployment and service configuration |
| `docs` | Scope, design, verification plan |
| `scripts` | Local developer automation |

See [development roadmap](docs/ROADMAP.md), [security boundaries](docs/SECURITY.md)
and [the contract setup notes](contracts/escrow/README.md).

## Stellar development prerequisites

See [contract setup](contracts/escrow/README.md) for the pinned Rust and SDK/CLI
versions. The scaffold has not been deployed and does not move tokens.

## License

MIT; see [LICENSE](LICENSE).
