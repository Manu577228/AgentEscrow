# Local AI artifact → Stellar Testnet escrow

This workflow uses a **previously generated, client-reviewed public artifact**. It does **not** pay for arbitrary unreviewed AI output. SHA-256 proves byte equality, not quality or correctness.

Prerequisites: Node >=22, dependencies installed, existing deployed Testnet escrow contract, and the generated `packages/sdk/worker-artifact.txt`. Do not commit this public artifact without intending to publish it. The worker's artifact bytes are submitted on-chain and become public.

From `packages/sdk`:

```bash
npm test
shasum -a 256 worker-artifact.txt
```

Compare the hash against the value printed by `worker:prepare` and review the file contents before approving payment.

To fund and settle **0.1 Testnet XLM** with newly generated, Friendbot-funded Testnet identities:

```bash
export AGENTESCROW_EXPECTED_SHA256="c1fd5d543b226e28f58f283a0f8e92db650dd73b556091d11305c890bf661a43"
export AGENTESCROW_TASK="Explain SHA-256 commitments in AI-agent escrow."
export AGENTESCROW_CONFIRM_TESTNET=YES
npm run testnet:ai-settle
```

The example hash and task are for the recorded local Ollama artifact only. **Do not run this command if the file has changed or the task differs.** The CLI checks the exact SHA-256 before making any network calls.

The script validates the deployed contract version and asset, funds fresh accounts through Testnet Friendbot, signs a `create` transaction from the client, validates the artifact commitment in the worker flow, signs `prove` from the worker, and checks the final status via read-only RPC simulation. Transaction hashes are printed. Secrets are never printed or persisted.

**Important:** A transaction may succeed on-chain even if the process later crashes. If a transaction is submitted but its confirmation times out, inspect its hash before retrying; rerunning creates a new request and can fund another escrow. The code does not automatically retry submissions. Testnet only; no Mainnet configuration.
