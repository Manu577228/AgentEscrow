"""Read-only Stellar Testnet contract state over HTTPS; no local Stellar CLI."""

import base64
import json
import logging
import os
import struct
import urllib.error
import urllib.request
from datetime import UTC, datetime
from urllib.parse import urlsplit

from fastapi import FastAPI, HTTPException

CONTRACT_ID = "CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO"
RPC_URLS = (
    "https://soroban-testnet.stellar.org",
    "https://soroban-rpc.testnet.stellar.gateway.fm",
    "https://rpc.ankr.com/stellar_testnet_soroban",
)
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
SCV_ADDRESS = 18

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
        result = self.data[self.pos : self.pos + n]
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
        if kind == SCV_ADDRESS:
            address_type = self.int()
            if address_type == 0:  # AccountId / PublicKeyType ED25519
                if self.int() != 0:
                    raise ValueError("Unsupported account public key type")
                return ("account", self.take(32).hex())
            if address_type == 1:  # Contract address
                return ("contract", self.take(32).hex())
            if address_type == 2:  # Muxed account (ed25519 + uint64 id)
                self.take(32)
                self.take(8)
                return ("muxed-account",)
            if address_type == 3:  # Claimable balance address
                self.take(32)
                return ("claimable-balance",)
            raise ValueError(f"Unsupported Soroban address type: {address_type}")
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


def read_instance() -> tuple[int, int, str]:
    # LedgerKey.contractData = contract address + instance-key SCVal + durability.
    key = (
        u32(CONTRACT_DATA)
        + u32(SC_ADDRESS_CONTRACT)
        + contract_hash(CONTRACT_ID)
        + u32(SCV_INSTANCE_KEY)
        + u32(PERSISTENT)
    )
    payload = json.dumps(
        {
            "jsonrpc": "2.0",
            "id": 1,
            "method": "getLedgerEntries",
            "params": {"keys": [base64.b64encode(key).decode("ascii")]},
        }
    ).encode()
    endpoints = (
        [os.environ["STELLAR_RPC_URL"]] if os.environ.get("STELLAR_RPC_URL") else list(RPC_URLS)
    )
    for endpoint in endpoints:
        # Do not expose configured RPC credentials or query parameters.
        provider = "configured RPC"
        try:
            provider = urlsplit(endpoint).hostname or provider
            request = urllib.request.Request(
                endpoint,
                data=payload,
                headers={
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "User-Agent": "AgentEscrow-Testnet-ReadOnly/1.0",
                },
                method="POST",
            )
            with urllib.request.urlopen(request, timeout=8) as response:
                candidate = json.load(response)
            locked, ledger = parse_instance(candidate)
            return locked, ledger, provider
        except (OSError, ValueError, KeyError, TypeError, struct.error, RecursionError) as exc:
            logger.warning("Stellar RPC provider failed: %s (%s)", provider, type(exc).__name__)
    raise RuntimeError("All Stellar Testnet RPC providers failed or returned invalid data")


def parse_instance(body: object) -> tuple[int, int]:
    """Validate a complete RPC response before accepting it as a live observation."""
    if not isinstance(body, dict) or "error" in body or not isinstance(body.get("result"), dict):
        raise ValueError("RPC returned an error or missing result")
    result = body["result"]
    entries = result.get("entries", [])
    if not isinstance(entries, list) or len(entries) != 1:
        raise ValueError("Contract instance ledger entry unavailable")
    if not isinstance(entries[0], dict) or not isinstance(entries[0].get("xdr"), str):
        raise ValueError("RPC omitted contract instance XDR")
    # LedgerEntryData XDR: discriminant, ContractDataEntry.ext, address,
    # key, durability, value. The instance storage lives inside the value.
    data = XDR(base64.b64decode(entries[0]["xdr"], validate=True))
    if data.int() != CONTRACT_DATA or data.int() != 0:
        raise ValueError("Unexpected ledger entry type or extension")
    if data.int() != SC_ADDRESS_CONTRACT or data.take(32) != contract_hash(CONTRACT_ID):
        raise ValueError("Unexpected contract ledger entry")
    if data.int() != SCV_INSTANCE_KEY or data.int() != PERSISTENT:
        raise ValueError("Unexpected contract storage key")
    if data.int() != SCV_CONTRACT_INSTANCE:
        raise ValueError("Unexpected contract instance value")
    executable = data.int()
    if executable == 0:
        data.take(32)
    elif executable != 1:
        raise ValueError("Unknown contract executable")
    storage = data.scval_map()
    if data.pos != len(data.data):
        raise ValueError("Unexpected trailing contract XDR data")
    if not isinstance(storage, list):
        raise ValueError("Contract instance storage missing")
    locked = None
    for item_key, item_value in storage:
        if item_key == ["Locked"] and isinstance(item_value, int):
            locked = item_value
    if locked is None or locked < 0:
        raise ValueError("Contract Locked storage entry unavailable")
    ledger = result.get("latestLedger")
    if type(ledger) is not int or ledger <= 0:
        raise ValueError("Stellar RPC omitted latest ledger")
    return locked, ledger


@app.get("/stellar/contract", tags=["stellar"])
def stellar_contract() -> dict[str, str | int]:
    """Read the current contract instance ledger entry over Testnet RPC."""
    try:
        locked, ledger, provider = read_instance()
    except (RuntimeError, ValueError, KeyError, TypeError, struct.error) as exc:
        raise HTTPException(
            status_code=503, detail="Stellar Testnet contract state unavailable"
        ) from exc
    return {
        "network": "testnet",
        "contractId": CONTRACT_ID,
        "version": 2,  # Known deployed contract version, not simulated by this endpoint.
        "lockedTotalStroops": str(locked),
        "observedAt": datetime.now(UTC).isoformat(),
        "source": "stellar-rpc-getLedgerEntries-instance-storage",
        "ledger": ledger,
        "rpcProvider": provider,
    }
