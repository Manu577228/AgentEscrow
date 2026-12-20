# Infrastructure

Root `compose.yml` provides optional local PostgreSQL. Apply the migration in
`apps/api/migrations/001_escrow_index.sql` using `python -m app.migrate` with the
API's direct database connection. Use the pooled connection for normal API traffic.

The existing deployment uses two Vercel projects rooted in `apps/api` and `apps/web`.
Only the FastAPI project needs a private `DATABASE_URL`; the web project uses its
existing `API_BASE_URL`. Preview and production should use separate database branches.
All settlement remains on Stellar Testnet. Cached PostgreSQL observations are public
recovery metadata and cannot authorize transfers.
