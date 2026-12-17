# AgentEscrow

**The trust layer for the autonomous agent economy.**

Stellar Hacks: Full Orbit 2026 · Manu Bharadwaj · MIT

AgentEscrow aims to let autonomous agents commission work, fund a programmable
agreement, verify delivery against defined acceptance rules, and settle payment
on Stellar instead of paying blindly.

## Current status

The Next.js/FastAPI development shell and the first **Testnet-only Soroban
escrow implementation** are available. The contract has two verification modes:
deterministic SHA-256 matching of bounded public artifact bytes, and authorized
attestation of an evidence commitment. It implements atomic funding, expiry
refunds, rejection, settlement, and protection against duplicate terminal actions.

The native-asset prototype was deployed on Testnet and a live demo confirmed its
fund, proof settlement, and expiry refund paths. See [the public verification
record](docs/testnet/first-demo.json) and [verification instructions](docs/TESTNET.md).
The attested path is currently tested locally only.

AI agent orchestration, wallet signing UI, x402, and a production deployment are
not implemented. The shell still only checks API process liveness. No real
balances or transactions are fabricated. Native contract tests are not a security
audit or proof of deployed behavior. See [protocol](docs/CONTRACT_PROTOCOL.md).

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
make check        # API, web and SDK syntax checks
make data-up      # optional local PostgreSQL, bound to loopback only
make data-down    # stops the database; preserves its volume
make stellar-check  # checks installed Rust / Stellar CLI prerequisites
make contract-check # tests and builds the escrow contract, once tools are installed
make testnet-demo   # explicitly requests faucet test assets and runs a live demo
```

## Layout

| Path | Purpose |
|---|---|
| `apps/web` | Next.js / React / TypeScript UI and palette |
| `apps/api` | FastAPI service and smoke tests |
| `contracts/escrow` | Soroban/Rust outcome-bound escrow implementation |
| `agents` | Planned client, worker and verifier adapters |
| `packages/sdk` | Stellar JS SDK and live Testnet demo runner |
| `infrastructure` | Planned deployment and service configuration |
| `docs` | Scope, design, verification plan |
| `scripts` | Local developer automation |

See [development roadmap](docs/ROADMAP.md), [security boundaries](docs/SECURITY.md)
and [the contract setup notes](contracts/escrow/README.md).

## Stellar development prerequisites

See [contract setup](contracts/escrow/README.md) for the pinned Rust and SDK/CLI
versions. The contract is for Testnet use only; read the documented trust model.

## License

MIT; see [LICENSE](LICENSE).
