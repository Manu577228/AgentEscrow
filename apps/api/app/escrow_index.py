#  ╔══════════════════════════════════════════════════════════════════╗
#  ║                                                                  ║
#  ║   ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗                         ║
#  ║   ████╗ ████║██╔══██╗████╗  ██║██║   ██║                         ║
#  ║   ██╔████╔██║███████║██╔██╗ ██║██║   ██║                         ║
#  ║   ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║                         ║
#  ║   ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝                         ║
#  ║   ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝                          ║
#  ║                                                                  ║
#  ║                    PERSONAL PORTFOLIO                            ║
#  ║                    Designed & Developed                          ║
#  ║                                                                  ║
#  ╠══════════════════════════════════════════════════════════════════╣
#  ║                                                                  ║
#  ║  AUTHOR    : Manu Bharadwaj                                      ║
#  ║  GITHUB    : https://github.com/Manu577228                       ║
#  ║  YOUTUBE   : https://www.youtube.com/@code-with-Bharadwaj        ║
#  ║  PORTFOLIO : https://manu-bharadwaj-portfolio.vercel.app/        ║
#  ║                                                                  ║
#  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
#  ║                                                                  ║
#  ╚══════════════════════════════════════════════════════════════════╝

"""Durable, independently verified public escrow observations (never authorization)."""

import json
import logging
import os
import re
import urllib.request
from typing import Annotated

import psycopg
from fastapi import APIRouter, HTTPException, Query
from psycopg.rows import dict_row
from pydantic import BaseModel, ConfigDict, Field
from stellar_sdk import (
    Address,
    InvokeHostFunction,
    Network,
    StrKey,
    TransactionEnvelope,
    scval,
    xdr,
)

from app.stellar_config import CONTRACT_ID, RPC_URLS

router = APIRouter(prefix="/stellar/escrows", tags=["public escrow index"])
logger = logging.getLogger(__name__)
DIGEST = re.compile(r"^[a-f0-9]{64}$")
STATES = {"Funded", "Submitted", "Settled", "Rejected", "Expired"}
ACTIONS = {"create", "prove", "submit", "resolve", "refund_expired"}
MAX_INT = 2**63 - 1


class ObservationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    client: str = Field(min_length=56, max_length=56)
    id: str = Field(pattern=r"^[a-f0-9]{64}$")
    txHash: str | None = Field(default=None, pattern=r"^[a-f0-9]{64}$")


class MissingAgreement(Exception):
    pass


def checked_address(address: str) -> str:
    if not StrKey.is_valid_ed25519_public_key(address):
        raise ValueError("Invalid public G-address")
    return address


def ledger_key(client: str, escrow_id: str) -> xdr.LedgerKey:
    checked_address(client)
    if not DIGEST.fullmatch(escrow_id):
        raise ValueError("Invalid escrow ID")
    return xdr.LedgerKey(
        xdr.LedgerEntryType.CONTRACT_DATA,
        contract_data=xdr.LedgerKeyContractData(
            Address(CONTRACT_ID).to_xdr_sc_address(),
            scval.to_vec(
                [
                    scval.to_symbol("Escrow"),
                    scval.to_address(client),
                    scval.to_bytes(bytes.fromhex(escrow_id)),
                ]
            ),
            xdr.ContractDataDurability.PERSISTENT,
        ),
    )


def integer(value: object, minimum: int = 1) -> int:
    if type(value) is not int or not minimum <= value <= MAX_INT:
        raise ValueError("Invalid integer in Testnet response")
    return value


def digest(value: object, optional: bool = False) -> str | None:
    if value is None and optional:
        return None
    if not isinstance(value, bytes) or len(value) != 32:
        raise ValueError("Invalid hash in Testnet response")
    return value.hex()


def decode_snapshot(result: dict, client: str, escrow_id: str) -> dict:
    key = ledger_key(client, escrow_id)
    entries = result["entries"]
    if entries == []:
        raise MissingAgreement()
    if not isinstance(entries, list) or len(entries) != 1:
        raise ValueError("Unexpected ledger entries")
    entry = entries[0]
    if xdr.LedgerKey.from_xdr(entry["key"]) != key:
        raise ValueError("Unexpected ledger key")
    data = xdr.LedgerEntryData.from_xdr(entry["xdr"]).contract_data
    if (
        data is None
        or data.contract != key.contract_data.contract
        or data.key != key.contract_data.key
        or data.durability != xdr.ContractDataDurability.PERSISTENT
    ):
        raise ValueError("Unexpected contract data")
    record = scval.to_native(data.val)
    terms = record["terms"]
    status = record["status"]
    if not isinstance(status, list) or len(status) != 1 or status[0] not in STATES:
        raise ValueError("Unexpected status")
    worker = checked_address(terms["worker"].address)
    if worker == client:
        raise ValueError("Invalid roles")
    created = integer(record["created_at"])
    submit = integer(terms["submit_deadline"], created + 1)
    review = integer(terms["review_deadline"], submit)
    rule = terms["verification"]
    if not isinstance(rule, list) or len(rule) != 2:
        raise ValueError("Unexpected verification rule")
    if rule[0] == "HashMatch":
        commitment = digest(rule[1])
        if review != submit:
            raise ValueError("Invalid HashMatch deadlines")
    elif rule[0] == "Attested" and isinstance(rule[1], Address):
        commitment = None
    else:
        raise ValueError("Unsupported verification rule")
    return {
        "contract_id": CONTRACT_ID,
        "client": client,
        "escrow_id": escrow_id,
        "worker": worker,
        "amount_stroops": integer(terms["amount"]),
        "status": status[0],
        "task_hash": digest(terms["task_hash"]),
        "commitment": commitment,
        "evidence_hash": digest(record["evidence_hash"], optional=True),
        "verdict_hash": digest(record["verdict_hash"], optional=True),
        "created_at": created,
        "submit_deadline": submit,
        "review_deadline": review,
        "observed_ledger": integer(result["latestLedger"]),
    }


def rpc_result(method: str, params: dict) -> dict:
    endpoints = [os.environ["STELLAR_RPC_URL"]] if os.environ.get("STELLAR_RPC_URL") else RPC_URLS
    payload = json.dumps({"jsonrpc": "2.0", "id": 1, "method": method, "params": params}).encode()
    for endpoint in endpoints:
        try:
            request = urllib.request.Request(
                endpoint, data=payload, headers={"Content-Type": "application/json"}, method="POST"
            )
            with urllib.request.urlopen(request, timeout=6) as response:
                raw = response.read(1_000_001)
            if len(raw) > 1_000_000:
                raise ValueError("Oversized response")
            body = json.loads(raw)
            if "error" in body or not isinstance(body.get("result"), dict):
                raise ValueError("Invalid RPC response")
            return body["result"]
        except (OSError, ValueError, TypeError, AttributeError):
            continue
    raise RuntimeError("Testnet RPC unavailable")


def read_snapshot(client: str, escrow_id: str) -> dict:
    return decode_snapshot(
        rpc_result("getLedgerEntries", {"keys": [ledger_key(client, escrow_id).to_xdr()]}),
        client,
        escrow_id,
    )


def decode_transaction(result: dict, tx_hash: str, client: str, escrow_id: str) -> dict:
    if result.get("status") != "SUCCESS" or result.get("txHash") != tx_hash:
        raise ValueError("Transaction is not confirmed")
    envelope = TransactionEnvelope.from_xdr(
        result["envelopeXdr"], Network.TESTNET_NETWORK_PASSPHRASE
    )
    if envelope.hash_hex() != tx_hash:
        raise ValueError("Transaction hash does not match Testnet envelope")
    operations = envelope.transaction.operations
    if len(operations) != 1 or not isinstance(operations[0], InvokeHostFunction):
        raise ValueError("Expected a single direct contract invocation")
    invocation = operations[0].host_function.invoke_contract
    if (
        invocation is None
        or invocation.contract_address != Address(CONTRACT_ID).to_xdr_sc_address()
    ):
        raise ValueError("Transaction is for another contract")
    action = invocation.function_name.sc_symbol.decode("ascii")
    args = invocation.args
    if (
        action not in ACTIONS
        or len(args) < 2
        or args[0] != scval.to_address(client)
        or args[1] != scval.to_bytes(bytes.fromhex(escrow_id))
    ):
        raise ValueError("Transaction does not identify this agreement")
    return {
        "contract_id": CONTRACT_ID,
        "client": client,
        "escrow_id": escrow_id,
        "tx_hash": tx_hash,
        "action": action,
        "ledger": integer(result["ledger"]),
        "confirmed_at": integer(int(result["createdAt"])),
    }


def database_url() -> str:
    url = os.environ.get("DATABASE_URL")
    if not url:
        raise HTTPException(503, "Public escrow index is not configured")
    return url


UPSERT = """
INSERT INTO escrow_index (
  contract_id,client,escrow_id,worker,amount_stroops,status,task_hash,commitment,
  evidence_hash,verdict_hash,created_at,submit_deadline,review_deadline,observed_ledger
) VALUES (
  %(contract_id)s,%(client)s,%(escrow_id)s,%(worker)s,%(amount_stroops)s,%(status)s,
  %(task_hash)s,%(commitment)s,%(evidence_hash)s,%(verdict_hash)s,%(created_at)s,
  %(submit_deadline)s,%(review_deadline)s,%(observed_ledger)s
)
ON CONFLICT (contract_id,client,escrow_id) DO UPDATE SET
  status=EXCLUDED.status, evidence_hash=EXCLUDED.evidence_hash,
  verdict_hash=EXCLUDED.verdict_hash, observed_ledger=EXCLUDED.observed_ledger, observed_at=now()
WHERE EXCLUDED.observed_ledger > escrow_index.observed_ledger
  AND (
    escrow_index.status=EXCLUDED.status OR
    escrow_index.status='Funded' OR
    (escrow_index.status='Submitted' AND EXCLUDED.status IN ('Settled','Rejected','Expired'))
  )
  AND escrow_index.worker=EXCLUDED.worker
  AND escrow_index.amount_stroops=EXCLUDED.amount_stroops
  AND escrow_index.task_hash=EXCLUDED.task_hash
  AND escrow_index.commitment IS NOT DISTINCT FROM EXCLUDED.commitment
  AND escrow_index.created_at=EXCLUDED.created_at
  AND escrow_index.submit_deadline=EXCLUDED.submit_deadline
  AND escrow_index.review_deadline=EXCLUDED.review_deadline
RETURNING status
"""

OBSERVE = """
INSERT INTO escrow_observations (contract_id,client,escrow_id,status,observed_ledger)
VALUES (%(contract_id)s,%(client)s,%(escrow_id)s,%(status)s,%(observed_ledger)s)
ON CONFLICT (contract_id,client,escrow_id,status) DO NOTHING
"""

TRANSACTION = """
INSERT INTO escrow_transactions (contract_id,client,escrow_id,tx_hash,action,ledger,confirmed_at)
VALUES (%(contract_id)s,%(client)s,%(escrow_id)s,%(tx_hash)s,%(action)s,%(ledger)s,%(confirmed_at)s)
ON CONFLICT (contract_id,tx_hash) DO NOTHING
"""

LIST = """
SELECT e.client, e.escrow_id AS id, e.worker, e.amount_stroops::text AS amount,
       e.status, e.observed_ledger AS ledger, e.observed_at AS "observedAt",
       (SELECT t.tx_hash FROM escrow_transactions t
        WHERE (t.contract_id,t.client,t.escrow_id)=(e.contract_id,e.client,e.escrow_id)
        ORDER BY t.ledger DESC, t.tx_hash LIMIT 1) AS "lastTransaction"
FROM escrow_index e
WHERE e.contract_id=%s AND (e.client=%s OR e.worker=%s)
ORDER BY e.observed_ledger DESC,e.client,e.escrow_id LIMIT %s
"""


def save_snapshot(url: str, snapshot: dict, tx: dict | None) -> None:
    with psycopg.connect(url, connect_timeout=5, prepare_threshold=None) as conn:
        with conn.cursor() as cur:
            cur.execute("SET LOCAL statement_timeout = '5s'")
            cur.execute(UPSERT, snapshot)
            if cur.fetchone() is not None:
                cur.execute(OBSERVE, snapshot)
            if tx is not None:
                cur.execute(TRANSACTION, tx)


def list_snapshots(url: str, address: str, limit: int) -> list[dict]:
    with psycopg.connect(
        url, connect_timeout=5, prepare_threshold=None, row_factory=dict_row
    ) as conn:
        with conn.cursor() as cur:
            cur.execute("SET LOCAL statement_timeout = '5s'")
            cur.execute(LIST, (CONTRACT_ID, address, address, limit))
            return cur.fetchall()


@router.post("/observe")
def observe(request: ObservationRequest) -> dict:
    url = database_url()
    try:
        checked_address(request.client)
    except ValueError as exc:
        raise HTTPException(422, "Invalid client public G-address") from exc
    try:
        snapshot = read_snapshot(request.client, request.id)
    except MissingAgreement as exc:
        raise HTTPException(404, "Agreement unavailable or archived on Testnet") from exc
    except Exception as exc:
        logger.warning("Escrow lookup failed (%s)", type(exc).__name__)
        raise HTTPException(503, "Unable to verify agreement on Stellar Testnet") from exc
    tx = None
    if request.txHash:
        try:
            tx = decode_transaction(
                rpc_result("getTransaction", {"hash": request.txHash}),
                request.txHash,
                request.client,
                request.id,
            )
        except Exception as exc:
            logger.info("Optional transaction not indexed (%s)", type(exc).__name__)
    try:
        save_snapshot(url, snapshot, tx)
    except psycopg.Error as exc:
        logger.warning("Escrow index write failed (%s)", type(exc).__name__)
        raise HTTPException(503, "Public escrow index unavailable") from exc
    return {
        "indexed": True,
        "transactionIndexed": tx is not None,
        "ledger": snapshot["observed_ledger"],
    }


@router.get("")
def history(
    address: Annotated[str, Query(min_length=56, max_length=56)],
    limit: Annotated[int, Query(ge=1, le=25)] = 10,
) -> dict:
    try:
        checked_address(address)
    except ValueError as exc:
        raise HTTPException(422, "Invalid public G-address") from exc
    url = database_url()
    try:
        rows = list_snapshots(url, address, limit)
    except psycopg.Error as exc:
        logger.warning("Escrow index read failed (%s)", type(exc).__name__)
        raise HTTPException(503, "Public escrow index unavailable") from exc
    return {"source": "cached-public-testnet-observations", "agreements": rows}
