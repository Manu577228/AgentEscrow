"""AgentEscrow API and read-only Stellar Testnet contract observations."""

import logging
import re
import shutil
import subprocess
from datetime import datetime, timezone
from pathlib import Path

from fastapi import FastAPI, HTTPException

CONTRACT_ID = "CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO"
SOURCE_ACCOUNT = "GB6EURXXI6JHUA4RCN5AEIYPPRNKNP4MBIAGZF3PKGFIIFRC45HYV44B"
RPC_URL = "https://soroban-testnet.stellar.org"
PASSPHRASE = "Test SDF Network ; September 2015"
REPO_ROOT = Path(__file__).resolve().parents[3]
logger = logging.getLogger(__name__)

app = FastAPI(
    title="AgentEscrow API",
    version="0.2.0",
    description="Testnet-only API. Contract reads use Stellar CLI read-only simulation.",
)


@app.get("/health", tags=["system"])
def health() -> dict[str, str]:
    """Process liveness only; not Stellar RPC readiness."""
    return {"status": "ok", "service": "agentescrow-api", "stage": "foundation"}


def read_contract(function: str) -> int:
    """Simulate an allowlisted, read-only Soroban contract function; never send."""
    if function not in ("version", "locked_total"):
        raise ValueError("Unsupported contract function")
    if not shutil.which("stellar"):
        raise RuntimeError("Stellar CLI not installed on the API host")

    command = [
        "stellar", "contract", "invoke",
        "--id", CONTRACT_ID,
        "--source-account", SOURCE_ACCOUNT,
        "--network", "testnet",
        "--rpc-url", RPC_URL,
        "--network-passphrase", PASSPHRASE,
        "--no-cache",
        "--", function,
    ]
    try:
        result = subprocess.run(
            command, capture_output=True, text=True, timeout=25, check=False,
            cwd=REPO_ROOT,
        )
    except subprocess.TimeoutExpired as exc:
        raise RuntimeError("Stellar RPC simulation timed out") from exc

    if result.returncode != 0:
        logger.error("Stellar CLI %s failed (exit %s): %s", function, result.returncode, result.stderr[-2000:])
        raise RuntimeError("Stellar RPC simulation failed; inspect FastAPI logs for the CLI error")
    output = result.stdout.strip()
    # Stellar CLI returns integer values as 2 or JSON string "0".
    if not re.fullmatch(r'"?-?\d+"?', output):
        raise RuntimeError("Unexpected Stellar CLI response")
    return int(output.strip('"'))


@app.get("/stellar/contract", tags=["stellar"])
def stellar_contract() -> dict[str, str | int]:
    """Fresh Testnet contract state, observed via two read-only simulations."""
    try:
        version = read_contract("version")
        locked_total = read_contract("locked_total")
    except (RuntimeError, OSError) as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    return {
        "network": "testnet",
        "contractId": CONTRACT_ID,
        "version": version,
        "lockedTotalStroops": str(locked_total),
        "observedAt": datetime.now(timezone.utc).isoformat(),
        "source": "stellar-cli-read-only-rpc-simulation",
    }
