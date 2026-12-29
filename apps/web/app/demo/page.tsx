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

import Link from "next/link";
import { useState } from "react";
import AttestedShowcase from "../AttestedShowcase";
import aiEvidence from "../ai-settlement-evidence.json";
import lifecycleEvidence from "../lifecycle-evidence.json";
import SiteIcon from "../SiteIcon";
import "./demo.css";

const sample = "AgentEscrow: public content-addressed artifact v1";
const altered = "AgentEscrow: public content-addressed artifact v2";
const expected =
  "412398b88bd61a9955f801708077431ed42636fa8444cfa19d55b95b9ac7481e";
const explorer = "https://stellar.expert/explorer/testnet/tx/";
const receipts = [
  ...aiEvidence.transactions,
  lifecycleEvidence.transactions[3],
];

type Check = {
  label: string;
  status: "verified" | "mismatch" | "unavailable";
  detail: string;
};
type LiveReport = {
  network: string;
  contractId: string;
  observedAt: string;
  checks: Check[];
};

async function digest(value: string) {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export default function JudgeDemo() {
  const [busy, setBusy] = useState(false);
  const [hashes, setHashes] = useState<string[]>([]);
  const [hashError, setHashError] = useState(false);
  const [report, setReport] = useState<LiveReport | null>(null);
  const [liveError, setLiveError] = useState(false);

  async function verify() {
    setBusy(true);
    setHashes([]);
    setHashError(false);
    setReport(null);
    setLiveError(false);
    await Promise.all([
      Promise.all([digest(sample), digest(altered)])
        .then(setHashes)
        .catch(() => setHashError(true)),
      fetch("/api/judge/verify", {
        cache: "no-store",
        signal: AbortSignal.timeout(25000),
      })
        .then(async (response) => {
          if (!response.ok) throw Error("Verification unavailable");
          const result: LiveReport = await response.json();
          if (
            result.network !== "testnet" ||
            result.contractId !== aiEvidence.contractId
          )
            throw Error("Unexpected contract or network");
          setReport(result);
        })
        .catch(() => setLiveError(true)),
    ]);
    setBusy(false);
  }

  return (
    <main className="dashboard-shell judge-shell ae-site ae-judge">
      <header className="judge-topbar">
        <Link href="/#overview" className="brand">
          <span className="brand-mark">
            <SiteIcon name="mark" size={25} />
          </span>
          <span className="brand-name">
            Agent<span>Escrow</span>
          </span>
        </Link>
        <Link className="text-link" href="/#overview">
          Full application <SiteIcon name="arrow" size={17} />
        </Link>
      </header>
      <section className="ae-judge-intro">
        <p className="ae-overline">
          <span className="ae-online-dot" /> Judge demo · Stellar Testnet ·
          read-only
        </p>
        <h1>
          Work. Proven. <span>Paid.</span>
        </h1>
        <p>
          Explore two real escrow outcomes. See exactly why an accepted result
          paid the worker, and why a one-stroop error returned funds to the
          client.
        </p>
        <div className="ae-actions">
          <a className="ae-button ae-button-primary" href="#attested">
            Explore the proof <SiteIcon name="arrow" size={20} />
          </a>
          <Link className="ae-button ae-button-secondary" href="/#proof-lab">
            Open wallet workspace <SiteIcon name="external" size={18} />
          </Link>
        </div>
      </section>
      <AttestedShowcase judge />
      <section className="ae-hash-heading">
        <div>
          <p className="ae-overline">Original HashMatch execution</p>
          <h2>Verify exact bytes.</h2>
          <p>
            Compare a known public deliverable against a modified copy, then
            verify the original on-chain settlement and expiry refund.
          </p>
        </div>
        <button
          className="ae-button ae-button-primary"
          type="button"
          disabled={busy}
          onClick={verify}
        >
          {busy ? "Checking Testnet…" : "Run HashMatch verification"}{" "}
          <SiteIcon name="proof" size={19} />
        </button>
      </section>

      <div className="judge-grid">
        <section className="glass-panel panel-pad judge-card">
          <div className="panel-head">
            <h2>1. Test the commitment</h2>
            <SiteIcon name="hash" size={24} />
          </div>
          <p className="panel-copy">
            The public fixture is from the original December 17 Testnet
            experiment. These comparisons run locally, not on-chain.
          </p>
          <p className="field-caption">Pre-agreed SHA-256</p>
          <code className="code-field">{expected}</code>
          <div className="judge-comparison" aria-live="polite">
            <p className="field-caption">Expected delivery</p>
            <code className="code-field">{sample}</code>
            {hashes[0] && (
              <>
                <code className="code-field">{hashes[0]}</code>
                <strong
                  className="judge-status"
                  data-status={hashes[0] === expected ? "verified" : "mismatch"}
                >
                  {hashes[0] === expected ? "MATCH" : "MISMATCH"}
                </strong>
              </>
            )}
            <p className="field-caption">One-byte modification</p>
            <code className="code-field">{altered}</code>
            {hashes[1] && (
              <>
                <code className="code-field">{hashes[1]}</code>
                <strong
                  className="judge-status"
                  data-status={hashes[1] !== expected ? "verified" : "mismatch"}
                >
                  {hashes[1] !== expected
                    ? "MISMATCH — rejected locally"
                    : "Unexpected match"}
                </strong>
              </>
            )}
            {hashError && <p role="alert">Browser cryptography unavailable.</p>}
          </div>
          <Link className="text-link" href="/#proof-lab">
            Try your own artifact <SiteIcon name="arrow" size={17} />
          </Link>
        </section>
        <section className="glass-panel panel-pad judge-card">
          <div className="panel-head">
            <h2>2. Inspect a real escrow</h2>
            <SiteIcon name="activity" size={24} />
          </div>
          <p className="panel-copy">
            Separately, a local Ollama worker produced a 2,072-byte public
            artifact, committed before funding. A matching proof settled 0.1
            Testnet XLM on the current deployed contract.
          </p>
          <p className="field-caption">Recorded agreement ID</p>
          <code className="code-field">{aiEvidence.requestId}</code>
          <p className="field-caption">Recorded commitment</p>
          <code className="code-field">{aiEvidence.artifactSha256}</code>
          <div className="judge-results" aria-live="polite">
            {report ? (
              <>
                {report.checks.map((check) => (
                  <div className="judge-check" key={check.label}>
                    <strong>{check.label}</strong>
                    <span className="judge-status" data-status={check.status}>
                      {check.status}
                    </span>
                    <p className="panel-note">{check.detail}</p>
                  </div>
                ))}
                <p className="panel-note">
                  Checked {new Date(report.observedAt).toLocaleString()}.
                  Unavailable history is not a verified result.
                </p>
              </>
            ) : (
              <p className="panel-copy">
                {busy
                  ? "Reading Soroban RPC and Horizon…"
                  : liveError
                    ? "Live verification unavailable. Recorded explorer links remain available."
                    : "Run verification to compare the recorded state and receipts with live public Testnet data."}
              </p>
            )}
          </div>
          <a
            href={`https://stellar.expert/explorer/testnet/contract/${aiEvidence.contractId}`}
            target="_blank"
            rel="noreferrer"
            className="text-link"
          >
            Inspect contract <SiteIcon name="external" size={17} />
          </a>
        </section>
      </div>

      <section className="glass-panel panel-pad judge-receipts">
        <div className="panel-head">
          <h2>3. Verify the receipts yourself</h2>
          <SiteIcon name="bytes" size={25} />
        </div>
        <p className="panel-copy">
          Recorded transactions include the AI escrow funding, proof payment,
          and a separate expiry refund. These are historical receipts, not new
          payments.
        </p>
        <div className="judge-receipt-grid">
          {receipts.map((tx) => (
            <a
              className="judge-receipt"
              key={tx.hash}
              href={explorer + tx.hash}
              target="_blank"
              rel="noreferrer"
            >
              <strong>{tx.label}</strong>
              <span>Ledger {tx.ledger.toLocaleString()}</span>
              <code>
                {tx.hash.slice(0, 12)}…{tx.hash.slice(-8)}
              </code>
              <SiteIcon name="external" size={17} />
            </a>
          ))}
        </div>
        <div className="button-row">
          <Link href="/#evidence" className="text-link">
            All 18 recorded transactions <SiteIcon name="arrow" size={17} />
          </Link>
          <Link href="/#escrow-lifecycle" className="text-link">
            Open wallet-enabled workspace <SiteIcon name="arrow" size={17} />
          </Link>
        </div>
      </section>
      <section className="glass-panel panel-pad judge-receipts">
        <div className="panel-head">
          <h2>Integrate with an agent</h2>
          <SiteIcon name="code" size={25} />
        </div>
        <p className="panel-copy">
          Developers can use the SDK to prepare an immutable offer, retrieve the
          public bytes and reject a modified delivery before approval. The
          runnable example uses a local fixture, without funding.
        </p>
        <code className="code-field">
          cd packages/sdk &amp;&amp; npm ci &amp;&amp; node demo-handoff.mjs
        </code>
        <a
          className="text-link"
          href="https://github.com/Manu577228/AgentEscrow/blob/main/packages/sdk/demo-handoff.mjs"
          target="_blank"
          rel="noreferrer"
        >
          Integration source <SiteIcon name="external" size={16} />
        </a>
      </section>
      <p className="judge-disclaimer">
        Hash equality does not prove correctness, originality or independent AI
        generation after funding. Testnet prototype, not audited or intended for
        real funds.
      </p>
    </main>
  );
}
