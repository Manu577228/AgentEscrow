.PHONY: setup dev check web-check api-check data-up data-down stellar-check contract-check

setup:
	test -f .env || cp .env.example .env
	test -f apps/web/.env.local || cp apps/web/.env.example apps/web/.env.local
	cd apps/api && uv sync --locked
	cd apps/web && npm ci

dev:
	bash scripts/dev.sh

check: api-check web-check

api-check:
	cd apps/api && uv run --locked ruff check .
	cd apps/api && uv run --locked ruff format --check .
	cd apps/api && uv run --locked pytest

web-check:
	cd apps/web && npm run lint
	cd apps/web && npm run typecheck
	cd apps/web && npm run build

data-up:
	docker compose up -d postgres

data-down:
	docker compose down

stellar-check:
	bash scripts/check-stellar.sh

contract-check: stellar-check
	cargo fmt --check
	cargo test --workspace --locked
	stellar contract build --locked
