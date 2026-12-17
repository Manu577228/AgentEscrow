from fastapi import FastAPI

app = FastAPI(
    title="AgentEscrow API",
    version="0.1.0",
    description="Development foundation; escrow operations are not implemented.",
)


@app.get("/health", tags=["system"])
def health() -> dict[str, str]:
    """Process liveness only; does not indicate Stellar or database readiness."""
    return {"status": "ok", "service": "agentescrow-api", "stage": "foundation"}
