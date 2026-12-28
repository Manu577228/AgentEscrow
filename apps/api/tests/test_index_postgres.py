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

"""Run against an explicitly configured throwaway PostgreSQL test database."""

import os
import secrets
from pathlib import Path

import psycopg
import pytest
from test_escrow_index import CLIENT, ID, WORKER, decode_snapshot, snapshot

from app.escrow_index import list_snapshots, save_snapshot
from app.stellar_config import CONTRACT_ID

TEST_URL = os.getenv("TEST_DATABASE_URL")


@pytest.mark.skipif(not TEST_URL, reason="Set TEST_DATABASE_URL for PostgreSQL integration")
def test_index_persists_and_deduplicates_terminal_state():
    assert TEST_URL
    schema = Path(__file__).resolve().parents[1] / "migrations" / "001_escrow_index.sql"
    with psycopg.connect(TEST_URL) as conn:
        conn.execute(schema.read_text())
    initial = decode_snapshot(snapshot(), CLIENT, ID)
    save_snapshot(TEST_URL, initial, None)
    settled = {**initial, "status": "Settled", "observed_ledger": 201}
    tx = {
        "contract_id": CONTRACT_ID,
        "client": CLIENT,
        "escrow_id": ID,
        "tx_hash": secrets.token_hex(32),
        "action": "prove",
        "ledger": 201,
        "confirmed_at": 1200,
    }
    save_snapshot(TEST_URL, settled, tx)
    save_snapshot(TEST_URL, settled, tx)
    save_snapshot(TEST_URL, initial, None)
    save_snapshot(TEST_URL, {**settled, "status": "Expired", "observed_ledger": 203}, None)
    for address in (CLIENT, WORKER):
        rows = list_snapshots(TEST_URL, address, 25)
        assert len(rows) == 1
        assert rows[0]["status"] == "Settled"
        assert rows[0]["amount"] == "1000000"
        assert rows[0]["ledger"] == 201
        assert rows[0]["lastTransaction"] == tx["tx_hash"]
    with psycopg.connect(TEST_URL) as conn:
        assert (
            conn.execute(
                "SELECT COUNT(*) FROM escrow_transactions WHERE client=%s AND escrow_id=%s",
                (CLIENT, ID),
            ).fetchone()[0]
            == 1
        )
        assert (
            conn.execute(
                "SELECT COUNT(*) FROM escrow_observations WHERE client=%s AND escrow_id=%s",
                (CLIENT, ID),
            ).fetchone()[0]
            == 2
        )
