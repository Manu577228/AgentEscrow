# Infrastructure

Root compose.yml defines optional local PostgreSQL. No cloud resources have been
provisioned. Introduce Vercel/Render or other deployment configuration only when
actual code is ready to deploy; keep secrets in the provider's environment store.
