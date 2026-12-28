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

import base64
import io
import json
import struct
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

from app.main import CONTRACT_ID, app, contract_hash, parse_instance, u32


def response(locked: int = 1000000, ledger: int = 100) -> dict:
    data = (
        u32(6)
        + u32(0)
        + u32(1)
        + contract_hash(CONTRACT_ID)
        + u32(20)
        + u32(1)
        + u32(19)
        + u32(0)
        + bytes(32)
        + u32(1)
        + u32(1)
        + u32(16)
        + u32(1)
        + u32(1)
        + u32(15)
        + u32(6)
        + b"Locked\0\0"
        + u32(10)
        + struct.pack(">qQ", locked >> 64, locked & ((1 << 64) - 1))
    )
    return {
        "result": {"entries": [{"xdr": base64.b64encode(data).decode()}], "latestLedger": ledger}
    }


@pytest.mark.parametrize("locked", [0, 1000000, 2**80])
def test_parse_exact_integer_balance(locked):
    assert parse_instance(response(locked)) == (locked, 100)


@pytest.mark.parametrize("body", [None, [], {"error": {}}, {"result": {"entries": []}}])
def test_invalid_rpc_response(body):
    with pytest.raises(ValueError):
        parse_instance(body)


def test_negative_locked_total_and_trailing_xdr_rejected():
    with pytest.raises(ValueError):
        parse_instance(response(-1))
    body = response()
    entry = body["result"]["entries"][0]
    entry["xdr"] = base64.b64encode(base64.b64decode(entry["xdr"]) + b"x").decode()
    with pytest.raises(ValueError):
        parse_instance(body)


def test_contract_endpoint_falls_back_after_invalid_response(monkeypatch):
    monkeypatch.delenv("STELLAR_RPC_URL", raising=False)
    with patch(
        "app.main.urllib.request.urlopen",
        side_effect=[
            io.BytesIO(b'{"result":{"entries":[]}}'),
            io.BytesIO(json.dumps(response()).encode()),
        ],
    ) as fetch:
        result = TestClient(app).get("/stellar/contract")
    assert result.status_code == 200
    assert result.json()["lockedTotalStroops"] == "1000000"
    assert result.json()["ledger"] == 100
    assert fetch.call_count == 2


def test_failure_returns_503_without_leaking_rpc_credentials(monkeypatch, caplog):
    monkeypatch.setenv("STELLAR_RPC_URL", "https://example.com/private?token=secret")
    with patch("app.main.urllib.request.urlopen", side_effect=TimeoutError("secret")):
        result = TestClient(app).get("/stellar/contract")
    assert result.status_code == 503
    assert "secret" not in result.text
    assert "secret" not in caplog.text
