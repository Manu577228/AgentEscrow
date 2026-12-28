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

"""Observe only verified Stellar records; never trust client-supplied status or hashes."""

from unittest.mock import patch

import psycopg
import pytest
from fastapi.testclient import TestClient
from stellar_sdk import Account, Keypair, Network, StrKey, TransactionBuilder, scval, xdr

from app.escrow_index import (
    MissingAgreement,
    decode_snapshot,
    decode_transaction,
    ledger_key,
)
from app.main import app
from app.stellar_config import CONTRACT_ID

CLIENT = Keypair.random().public_key
WORKER = Keypair.random().public_key
ID = "ab" * 32
HASH = "cd" * 32


def smap(**values):
    return scval.to_map({scval.to_symbol(k): v for k, v in values.items()})


def snapshot(status="Funded", amount=1_000_000, worker=WORKER, deadline=1500):
    key = ledger_key(CLIENT, ID)
    terms = smap(
        worker=scval.to_address(worker),
        amount=scval.to_int128(amount),
        task_hash=scval.to_bytes(bytes.fromhex(HASH)),
        verification=scval.to_vec([scval.to_symbol("HashMatch"), scval.to_bytes(bytes(32))]),
        submit_deadline=scval.to_uint64(deadline),
        review_deadline=scval.to_uint64(deadline),
    )
    data = xdr.LedgerEntryData(
        xdr.LedgerEntryType.CONTRACT_DATA,
        contract_data=xdr.ContractDataEntry(
            xdr.ExtensionPoint(0),
            key.contract_data.contract,
            key.contract_data.key,
            xdr.ContractDataDurability.PERSISTENT,
            smap(
                terms=terms,
                status=scval.to_vec([scval.to_symbol(status)]),
                created_at=scval.to_uint64(1000),
                evidence_hash=scval.to_void(),
                verdict_hash=scval.to_void(),
            ),
        ),
    )
    return {"entries": [{"key": key.to_xdr(), "xdr": data.to_xdr()}], "latestLedger": 200}


@pytest.mark.parametrize("state", ["Funded", "Settled", "Expired"])
def test_verified_snapshot(state):
    result = decode_snapshot(snapshot(state, 2**63 - 1), CLIENT, ID)
    assert result["status"] == state
    assert result["amount_stroops"] == 2**63 - 1
    assert result["observed_ledger"] == 200
    assert result["worker"] == WORKER


@pytest.mark.parametrize(
    "body",
    [
        snapshot(status="Forged"),
        snapshot(amount=0),
        snapshot(worker=CLIENT),
        snapshot(deadline=1000),
        snapshot(amount=2**63),
    ],
)
def test_invalid_contract_records_rejected(body):
    with pytest.raises(ValueError):
        decode_snapshot(body, CLIENT, ID)


def test_wrong_key_and_missing_entry_rejected():
    body = snapshot()
    with pytest.raises(ValueError):
        decode_snapshot(body, CLIENT, "00" * 32)
    with pytest.raises(MissingAgreement):
        decode_snapshot({"entries": []}, CLIENT, ID)


def transaction(action="prove", contract=CONTRACT_ID, client=CLIENT, escrow_id=ID):
    envelope = (
        TransactionBuilder(Account(CLIENT, 1), Network.TESTNET_NETWORK_PASSPHRASE)
        .append_invoke_contract_function_op(
            contract,
            action,
            [scval.to_address(client), scval.to_bytes(bytes.fromhex(escrow_id))],
        )
        .set_timeout(30)
        .build()
    )
    hash_ = envelope.hash_hex()
    return hash_, {
        "txHash": hash_,
        "status": "SUCCESS",
        "envelopeXdr": envelope.to_xdr(),
        "ledger": 199,
        "createdAt": "1200",
    }


def test_transaction_is_bound_to_testnet_contract_reference_and_hash():
    hash_, result = transaction()
    assert decode_transaction(result, hash_, CLIENT, ID)["action"] == "prove"
    for invalid in (
        {**result, "status": "FAILED"},
        {**result, "txHash": "00" * 32},
        {**result, "envelopeXdr": transaction(action="submit")[1]["envelopeXdr"]},
    ):
        with pytest.raises(ValueError):
            decode_transaction(invalid, hash_, CLIENT, ID)
    with pytest.raises(ValueError):
        decode_transaction(result, hash_, CLIENT, "00" * 32)
    for invalid_args in ({"contract": StrKey.encode_contract(bytes(32))}, {"action": "get"}):
        hash_, wrong = transaction(**invalid_args)
        with pytest.raises(ValueError):
            decode_transaction(wrong, hash_, CLIENT, ID)


def test_endpoint_only_accepts_reference_and_never_trusts_claimed_status(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "postgresql://unused")
    client = TestClient(app)
    with (
        patch(
            "app.escrow_index.read_snapshot", return_value=decode_snapshot(snapshot(), CLIENT, ID)
        ),
        patch("app.escrow_index.save_snapshot") as save,
    ):
        assert (
            client.post(
                "/stellar/escrows/observe", json={"client": CLIENT, "id": ID, "status": "Settled"}
            ).status_code
            == 422
        )
        assert not save.called
        res = client.post("/stellar/escrows/observe", json={"client": CLIENT, "id": ID})
        assert res.json() == {"indexed": True, "transactionIndexed": False, "ledger": 200}
        assert save.call_args.args[1]["status"] == "Funded"


def test_unverified_or_unavailable_chain_never_writes(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", "postgresql://unused")
    for exc, status in [(MissingAgreement(), 404), (RuntimeError("private"), 503)]:
        with (
            patch("app.escrow_index.read_snapshot", side_effect=exc),
            patch("app.escrow_index.save_snapshot") as save,
        ):
            res = TestClient(app).post(
                "/stellar/escrows/observe", json={"client": CLIENT, "id": ID}
            )
            assert res.status_code == status
            assert not save.called
            assert "private" not in res.text


def test_history_is_bounded_and_db_failure_is_nonfatal(monkeypatch):
    client = TestClient(app)
    monkeypatch.delenv("DATABASE_URL", raising=False)
    assert client.get("/stellar/escrows", params={"address": CLIENT}).status_code == 503
    assert (
        client.get("/stellar/escrows", params={"address": CLIENT, "limit": 26}).status_code == 422
    )
    monkeypatch.setenv("DATABASE_URL", "postgresql://unused")
    with patch("app.escrow_index.list_snapshots", return_value=[]) as read:
        assert client.get("/stellar/escrows", params={"address": CLIENT}).json()["agreements"] == []
        read.assert_called_once_with("postgresql://unused", CLIENT, 10)
    with patch("app.escrow_index.list_snapshots", side_effect=psycopg.OperationalError("secret")):
        res = client.get("/stellar/escrows", params={"address": CLIENT})
        assert res.status_code == 503 and "secret" not in res.text
