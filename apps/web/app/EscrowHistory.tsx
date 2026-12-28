/*
 *  ╔══════════════════════════════════════════════════════════════════╗
 *  ║                                                                  ║
 *  ║   ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗                         ║
 *  ║   ████╗ ████║██╔══██╗████╗  ██║██║   ██║                         ║
 *  ║   ██╔████╔██║███████║██╔██╗ ██║██║   ██║                         ║
 *  ║   ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║                         ║
 *  ║   ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝                         ║
 *  ║   ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝                          ║
 *  ║                                                                  ║
 *  ║                    PERSONAL PORTFOLIO                            ║
 *  ║                    Designed & Developed                          ║
 *  ║                                                                  ║
 *  ╠══════════════════════════════════════════════════════════════════╣
 *  ║                                                                  ║
 *  ║  AUTHOR    : Manu Bharadwaj                                      ║
 *  ║  GITHUB    : https://github.com/Manu577228                       ║
 *  ║  YOUTUBE   : https://www.youtube.com/@code-with-Bharadwaj        ║
 *  ║  PORTFOLIO : https://manu-bharadwaj-portfolio.vercel.app/        ║
 *  ║                                                                  ║
 *  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
 *  ║                                                                  ║
 *  ╚══════════════════════════════════════════════════════════════════╝
 */

"use client";

import { useState } from "react";
import { type SavedAgreement, searchHistory } from "./escrow-history";
import { formatXlm, type Reference } from "./escrow-lifecycle";
import SiteIcon from "./SiteIcon";

export default function EscrowHistory({
  signer,
  busy,
  onOpen,
}: {
  signer: string;
  busy: boolean;
  onOpen: (ref: Reference) => void;
}) {
  const [address, setAddress] = useState<string | null>(null);
  const [records, setRecords] = useState<SavedAgreement[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const target = address ?? signer;

  async function search() {
    setLoading(true);
    setRecords([]);
    setMessage("Searching public Testnet index…");
    try {
      const found = await searchHistory(target.trim());
      setRecords(found);
      setMessage(
        found.length
          ? `${found.length} saved agreement${found.length === 1 ? "" : "s"} · cached observations`
          : "No saved agreements for this address yet. Load a live agreement to index it.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Public index unavailable.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="lifecycle-history">
      <div>
        <p className="dark-eyebrow">
          <SiteIcon name="proof" size={17} /> Public agreement index
        </p>
        <h5>Recover your agreements.</h5>
        <p>
          Find previously observed Testnet agreements by client or worker
          address. Saved status is historical, not a live balance or payment
          decision.
        </p>
      </div>
      <form
        className="lifecycle-search"
        onSubmit={(event) => {
          event.preventDefault();
          void search();
        }}
      >
        <label htmlFor="history-address">Public wallet G-address</label>
        <div>
          <input
            id="history-address"
            value={target}
            disabled={loading}
            placeholder="G…"
            spellCheck={false}
            autoCapitalize="characters"
            onChange={(event) => {
              setAddress(event.target.value);
              setRecords([]);
              setMessage("");
            }}
          />
          <button
            type="submit"
            className="live-secondary"
            disabled={loading || !target.trim()}
          >
            <SiteIcon name="refresh" size={17} />{" "}
            {loading ? "Searching…" : "Search history"}
          </button>
        </div>
      </form>
      {message && (
        <p role="status" className="live-status">
          {message}
        </p>
      )}
      {records.length > 0 && (
        <ul className="lifecycle-history-list">
          {records.map((record) => (
            <li key={`${record.client}:${record.id}`}>
              <div>
                <strong>
                  {record.status === "Expired" ? "Refunded" : record.status} ·{" "}
                  {formatXlm(record.amount)} XLM
                </strong>
                <small>
                  Observed on ledger {record.ledger} ·{" "}
                  {new Date(record.observedAt).toLocaleString()}
                </small>
                <code>{record.id}</code>
                <small>Client: {record.client}</small>
                {record.lastTransaction && (
                  <a
                    href={`https://stellar.expert/explorer/testnet/tx/${record.lastTransaction}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Last indexed transaction{" "}
                    <SiteIcon name="external" size={14} />
                  </a>
                )}
              </div>
              <button
                type="button"
                className="live-secondary"
                disabled={busy}
                onClick={() => onOpen(record)}
              >
                Read live state <SiteIcon name="arrow" size={17} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
