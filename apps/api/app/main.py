"""Read-only Stellar Testnet contract state over HTTPS; no local Stellar CLI."""

import base64
import json
import logging
import struct
import urllib.error
import socket
import urllib.request
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException

CONTRACT_ID = "CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO"
RPC_URL = "https://soroban-testnet.stellar.org"
# Stellar XDR discriminants: LedgerEntryType.CONTRACT_DATA, SCAddressType.CONTRACT,
# SCValType.LEDGER_KEY_CONTRACT_INSTANCE, ContractDataDurability.PERSISTENT.
CONTRACT_DATA = 6
SC_ADDRESS_CONTRACT = 1
SCV_INSTANCE_KEY = 20
PERSISTENT = 1
SCV_I128 = 10
SCV_SYMBOL = 15
SCV_VEC = 16
SCV_MAP = 17
SCV_CONTRACT_INSTANCE = 19

logger = logging.getLogger(__name__)

app = FastAPI(
    title="AgentEscrow API",
    version="0.3.0",
    description="Testnet-only API. Read-only contract instance storage via Stellar RPC HTTPS.",
)


@app.get("/health", tags=["system"])
def health() -> dict[str, str]:
    """Process liveness only; not Stellar RPC readiness."""
    return {"status": "ok", "service": "agentescrow-api", "stage": "foundation"}


def u32(value: int) -> bytes:
    return struct.pack(">I", value)


def contract_hash(contract_id: str) -> bytes:
    """Decode the 32-byte payload of a checksummed StrKey contract address."""
    raw = base64.b32decode(contract_id + "=" * ((-len(contract_id)) % 8))
    if len(raw) != 35 or raw[0] != 2 << 3:
        raise ValueError("Invalid Stellar contract address")
    # Stellar StrKey checksum is CRC16-XModem, little-endian.
    crc = 0
    for byte in raw[:-2]:
        crc ^= byte << 8
        for _ in range(8):
            crc = ((crc << 1) ^ (0x1021 if crc & 0x8000 else 0)) & 0xFFFF
    if raw[-2:] != struct.pack("<H", crc):
        raise ValueError("Invalid contract address checksum")
    return raw[1:33]


class XDR:
    def __init__(self, data: bytes):
        self.data = data
        self.pos = 0

    def take(self, n: int) -> bytes:
        if n < 0 or self.pos + n > len(self.data):
            raise ValueError("Truncated Stellar XDR")
        result = self.data[self.pos:self.pos + n]
        self.pos += n
        return result

    def uint(self) -> int:
        return struct.unpack(">I", self.take(4))[0]

    def int(self) -> int:
        return struct.unpack(">i", self.take(4))[0]

    def variable(self) -> bytes:
        length = self.uint()
        if length > 1_000_000:
            raise ValueError("Oversized Stellar XDR value")
        data = self.take(length)
        self.take((-length) % 4)
        return data

    def scval(self):
        kind = self.int()
        if kind == SCV_SYMBOL:
            return self.variable().decode("ascii")
        if kind == SCV_I128:
            hi = struct.unpack(">q", self.take(8))[0]
            lo = struct.unpack(">Q", self.take(8))[0]
            return (hi << 64) | lo
        if kind == SCV_VEC or kind == SCV_MAP:
            present = self.uint()
            if present != 1:
                return None
            count = self.uint()
            if count > 10000:
                raise ValueError("Oversized contract storage map")
            if kind == SCV_VEC:
                return [self.scval() for _ in range(count)]
            return [(self.scval(), self.scval()) for _ in range(count)]
        if kind == SCV_CONTRACT_INSTANCE:
            executable = self.int()
            if executable == 0:  # Wasm contract hash
                self.take(32)
            elif executable != 1:  # Stellar asset executable
                raise ValueError("Unknown contract executable")
            return self.scval_map()
        raise ValueError(f"Unsupported contract storage SCVal type: {kind}")

    def scval_map(self):
        present = self.uint()
        if present == 0:
            return []
        if present != 1:
            raise ValueError("Invalid contract storage map")
        count = self.uint()
        if count > 10000:
            raise ValueError("Oversized contract storage map")
        return [(self.scval(), self.scval()) for _ in range(count)]


def read_instance() -> tuple[int, int]:
    # LedgerKey.contractData = contract address + instance-key SCVal + durability.
    key = (
        u32(CONTRACT_DATA)
        + u32(SC_ADDRESS_CONTRACT)
        + contract_hash(CONTRACT_ID)
        + u32(SCV_INSTANCE_KEY)
        + u32(PERSISTENT)
    )
    payload = json.dumps({
        "jsonrpc": "2.0", "id": 1, "method": "getLedgerEntries",
        "params": {"keys": [base64.b64encode(key).decode("ascii")]},
    }).encode()
    request = urllib.request.Request(
        RPC_URL, data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=12) as response:
            body = json.load(response)
    except urllib.error.HTTPError as exc:
        logger.warning("Stellar RPC HTTP error: status=%s reason=%s", exc.code, exc.reason)
        raise RuntimeError(f"Stellar Testnet RPC HTTP {exc.code}") from exc
    except (urllib.error.URLError, TimeoutError, socket.timeout) as exc:
        reason = getattr(exc, "reason", exc)
        logger.warning("Stellar RPC connection error: %s: %s", type(reason).__name__, reason)
        raise RuntimeError(f"Stellar Testnet RPC connection failed ({type(reason).__name__})") from exc
    except (ValueError, UnicodeDecodeError) as exc:
        logger.warning("Stellar RPC invalid JSON: %s", type(exc).__name__)
        raise RuntimeError("Stellar Testnet RPC returned invalid JSON") from exc
    if "error" in body:
        raise RuntimeError("Stellar Testnet RPC returned an error")
    result = body.get("result", {})
    entries = result.get("entries", [])
    if len(entries) != 1:
        raise RuntimeError("Contract instance ledger entry unavailable")
    # LedgerEntryData XDR: discriminant, ContractDataEntry.ext, address,
    # key, durability, value. The instance storage lives inside the value.
    data = XDR(base64.b64decode(entries[0]["xdr"], validate=True))
    if data.int() != CONTRACT_DATA or data.int() != 0:
        raise ValueError("Unexpected ledger entry type or extension")
    if data.int() != SC_ADDRESS_CONTRACT or data.take(32) != contract_hash(CONTRACT_ID):
        raise ValueError("Unexpected contract ledger entry")
    if data.int() != SCV_INSTANCE_KEY or data.int() != PERSISTENT:
        raise ValueError("Unexpected contract storage key")
    storage = data.scval()
    if not isinstance(storage, list):
        raise ValueError("Contract instance storage missing")
    locked = None
    for item_key, item_value in storage:
        if item_key == ["Locked"] and isinstance(item_value, int):
            locked = item_value
    if locked is None or locked < 0:
        raise ValueError("Contract Locked storage entry unavailable")
    ledger = result.get("latestLedger")
    if not isinstance(ledger, int):
        raise ValueError("Stellar RPC omitted latest ledger")
    return locked, ledger


@app.get("/stellar/contract", tags=["stellar"])
def stellar_contract() -> dict[str, str | int]:
    """Read the current contract instance ledger entry over Testnet RPC."""
    try:
        locked, ledger = read_instance()
    except (RuntimeError, ValueError, KeyError, TypeError, struct.error) as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return {
        "network": "testnet",
        "contractId": CONTRACT_ID,
        "version": 2,  # Known deployed contract version, not simulated by this endpoint.
        "lockedTotalStroops": str(locked),
        "observedAt": datetime.now(timezone.utc).isoformat(),
        "source": "stellar-rpc-getLedgerEntries-instance-storage",
        "ledger": ledger,
    }
