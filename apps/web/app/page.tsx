"use client";

import { Activity01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import AgentCircuit from "./AgentCircuit";
import aiEvidence from "./ai-settlement-evidence.json";
import ProofToPayStudio from "./ProofToPayStudio";
import SiteIcon, { type IconName } from "./SiteIcon";
import evidence from "./testnet-evidence.json";

type Health = "idle" | "checking" | "online" | "offline";
type ContractState = {
  network: string;
  contractId: string;
  version: number;
  lockedTotalStroops: string;
  observedAt: string;
  source: string;
  ledger?: number;
  rpcProvider?: string;
};
type Transaction = {
  label: string;
  hash: string;
  ledger: number;
  status: string;
};
const explorer = "https://stellar.expert/explorer/testnet/tx/";
const contractExplorer = "https://stellar.expert/explorer/testnet/contract/";
const short = (value: string) => `${value.slice(0, 10)}…${value.slice(-8)}`;
const scenes = [
  {
    label: "Economy",
    kicker: "The agent economy",
    first: "The future",
    accent: "has terms.",
    description:
      "Autonomous agents need more than promises. AgentEscrow makes their deliverables verifiable and their payments conditional.",
  },
  {
    label: "Commitment",
    kicker: "Cryptographic commitment",
    first: "Trust is",
    accent: "designed.",
    description:
      "The client precommits the exact SHA-256 hash of a public deliverable before funding.",
  },
  {
    label: "Escrow",
    kicker: "Conditional transfer",
    first: "Money moves.",
    accent: "On proof.",
    description:
      "Soroban holds client-funded Testnet XLM until the agreed proof is presented or the deadline expires.",
  },
  {
    label: "Proof",
    kicker: "Exact-byte verification",
    first: "Not promises.",
    accent: "Evidence.",
    description:
      "The worker submits matching artifact bytes. Cryptographic equality, not subjective AI quality, authorizes settlement.",
  },
  {
    label: "Settlement",
    kicker: "Verifiable settlement",
    first: "Work done.",
    accent: "Value sent.",
    description:
      "Recorded Stellar Testnet transactions demonstrate funding, successful settlement and expiry refunds.",
  },
];
const nav = [
  ["Proof-to-Pay", "#proof-to-pay", "Proof"],
  ["Execute", "#live-execution", "Execute"],
  ["Network", "#network", "Network"],
  ["Transactions", "#evidence", "Receipts"],
  ["AI Settlement", "#ai-settlement-heading", "AI"],
];

export default function Home() {
  const [scene, setScene] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setMotionAllowed(!preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    const updateVisibility = () => setPageVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      preference.removeEventListener("change", updatePreference);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);
  useEffect(() => {
    if (!autoplay || !motionAllowed || !pageVisible) return;
    const timer = window.setTimeout(
      () => setScene((scene + 1) % scenes.length),
      7000,
    );
    return () => window.clearTimeout(timer);
  }, [scene, autoplay, motionAllowed, pageVisible]);
  const [activeTab, setActiveTab] = useState<"all" | "settlement" | "refund">(
    "all",
  );
  const [health, setHealth] = useState<Health>("idle");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle",
  );
  const [contract, setContract] = useState<ContractState | null>(null);
  const [rpcStatus, setRpcStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  useEffect(() => {
    if (copyState === "idle") return;
    const timer = window.setTimeout(() => setCopyState("idle"), 2400);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  async function refreshContract() {
    setRpcStatus("loading");
    try {
      const response = await fetch("/api/stellar/contract", {
        cache: "no-store",
        signal: AbortSignal.timeout(60000),
      });
      if (!response.ok) throw new Error("RPC read failed");
      const result: ContractState = await response.json();
      if (result.contractId !== evidence.contractId)
        throw new Error("Contract ID mismatch");
      setContract(result);
      setRpcStatus("ready");
    } catch {
      setContract(null);
      setRpcStatus("error");
    }
  }
  async function checkHealth() {
    setHealth("checking");
    try {
      const response = await fetch("/api/health", {
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) throw new Error("Health request failed");
      const body = await response.json();
      setHealth(
        body.status === "ok" && body.service === "agentescrow-api"
          ? "online"
          : "offline",
      );
    } catch {
      setHealth("offline");
    }
  }
  async function copyContract() {
    try {
      await navigator.clipboard.writeText(evidence.contractId);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  }
  const selected = scenes[scene];
  const playing = autoplay && motionAllowed;
  const transactions = evidence.transactions.filter(
    (tx) =>
      activeTab === "all" ||
      (activeTab === "refund"
        ? /expiry|refund/i.test(tx.label)
        : /funds committed|settles/i.test(tx.label)),
  );
  const date = new Date(evidence.final.completedAt).toLocaleDateString(
    "en-US",
    { timeZone: "UTC", year: "numeric", month: "short", day: "numeric" },
  );
  return (
    <main className="dashboard-shell">
      <a className="skip-link" href="#proof-lab">
        Skip to proof lab
      </a>
      <header className="topbar">
        <a className="brand" href="#overview" aria-label="AgentEscrow overview">
          <span className="brand-mark">
            <SiteIcon name="mark" size={25} />
          </span>
          <span className="brand-name">
            Agent<span>Escrow</span>
          </span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          {nav.map(([label, href, compact]) => (
            <a
              key={href}
              href={href}
              aria-label={
                label === "Transactions" ? "Transactions and receipts" : label
              }
            >
              <span className="nav-full">{label}</span>
              <span className="nav-compact">{compact}</span>
            </a>
          ))}
        </nav>
        <div className="topbar-actions">
          <span className="testnet-pill">
            <span />
            Testnet
          </span>
          <a
            className="source-link"
            href="https://github.com/Manu577228/AgentEscrow"
            target="_blank"
            rel="noreferrer"
          >
            <SiteIcon name="github" size={18} />
            <span>Source</span>
            <SiteIcon name="external" size={15} />
          </a>
        </div>
      </header>
      <section
        id="overview"
        className={`wallpaper-hero wallpaper-${scene}`}
        aria-label="AgentEscrow story"
      >
        <div className="wallpaper-backdrop" aria-hidden="true" />
        <div className="wallpaper-topline">
          <span>
            <SiteIcon name="network" size={16} /> Stellar Testnet
          </span>
          <span>Stellar Hacks · Full Orbit 2026</span>
        </div>
        <div className="hero-content">
          <div className="wallpaper-body" key={scene}>
            <p className="wallpaper-kicker">
              <span />
              {selected.kicker}
            </p>
            <h1>
              {selected.first}
              <br />
              <i>{selected.accent}</i>
            </h1>
            <p className="wallpaper-description">{selected.description}</p>
            <div className="wallpaper-actions">
              <a href="#proof-to-pay" className="wallpaper-primary">
                Try Proof-to-Pay <SiteIcon name="arrow" size={20} />
              </a>
              <a href="#evidence" className="wallpaper-secondary">
                On-chain evidence <SiteIcon name="external" size={18} />
              </a>
            </div>
          </div>
          <AgentCircuit scene={scene} playing={playing && pageVisible} />
        </div>
        <div className="wallpaper-footer">
          <fieldset
            className="wallpaper-selector"
            aria-label="Choose homepage scene"
          >
            {scenes.map((item, i) => (
              <button
                type="button"
                key={item.label}
                aria-label={item.label}
                className={`wallpaper-choice ${scene === i ? "active" : ""} ${playing && pageVisible ? "autoplay-active" : ""}`}
                onClick={() => {
                  setScene(i);
                  setAutoplay(false);
                }}
                aria-pressed={scene === i}
              >
                <span>0{i + 1}</span>
                <strong>{item.label}</strong>
              </button>
            ))}
          </fieldset>
          <div className="wallpaper-navigation">
            <button
              type="button"
              aria-label={
                playing
                  ? "Pause automatic wallpaper changes"
                  : "Resume automatic wallpaper changes"
              }
              aria-pressed={playing}
              onClick={() => {
                if (playing) setAutoplay(false);
                else {
                  setMotionAllowed(true);
                  setAutoplay(true);
                }
              }}
            >
              <SiteIcon name={playing ? "pause" : "play"} size={18} />
            </button>
            <button
              type="button"
              aria-label="Previous scene"
              onClick={() => {
                setScene((s) => (s + scenes.length - 1) % scenes.length);
                setAutoplay(false);
              }}
            >
              <SiteIcon name="left" size={20} />
            </button>
            <button
              type="button"
              aria-label="Next scene"
              onClick={() => {
                setScene((s) => (s + 1) % scenes.length);
                setAutoplay(false);
              }}
            >
              <SiteIcon name="right" size={20} />
            </button>
          </div>
        </div>
      </section>

      <ProofToPayStudio />

      <section className="statement-section" aria-labelledby="statement-title">
        <div className="statement-lead">
          <p className="eyebrow">
            <SiteIcon name="activity" size={17} /> The verification record
          </p>
          <h2 id="statement-title">
            Trust less.
            <br /> <span>Verify more.</span>
          </h2>
          <p className="statement-sub">
            A recorded Testnet contract, exact-byte commitments, and
            independently inspectable settlement.
          </p>
          <a href="#network" className="text-link">
            Inspect the contract <SiteIcon name="arrow" size={18} />
          </a>
        </div>
        <div className="statement-metrics">
          <Metric
            icon="layers"
            label="Soroban contract"
            value={contract ? `v${contract.version}` : "v2"}
            detail={contract ? "Live RPC observation" : "Previously verified"}
          />
          <Metric
            icon="code"
            label="Rust contract tests"
            value="14 / 14"
            detail="Recorded passing tests"
          />
          <Metric
            icon="proof"
            label="Recorded transactions"
            value="8 / 8"
            detail="Testnet success"
          />
          <Metric
            icon="lock"
            label="Locked obligations"
            value={
              contract
                ? `${Number(contract.lockedTotalStroops) / 1e7} XLM`
                : "0 XLM"
            }
            detail={contract ? "Live ledger read" : "Previously observed"}
          />
        </div>
      </section>

      <section
        id="network"
        className="network-section"
        aria-labelledby="network-title"
      >
        <div className="section-intro split-intro">
          <div>
            <p className="eyebrow">
              <SiteIcon name="network" size={17} /> Stellar Testnet
            </p>
            <h2 id="network-title">
              Inspect the <span>ledger.</span>
            </h2>
          </div>
          <p>
            Contract telemetry and recorded transaction receipts. Read the
            current chain state when you need it.
          </p>
        </div>
        <div className="network-grid">
          <div className="network-side">
            <div className="glass-panel panel-pad" aria-live="polite">
              <div className="panel-head">
                <h3>
                  <HugeiconsIcon icon={Activity01Icon} /> Live Stellar RPC
                </h3>
                <span
                  className={`status-chip ${rpcStatus === "ready" ? "is-verified" : ""}`}
                >
                  <span className="status-dot" />
                  {rpcStatus === "ready"
                    ? "Live read"
                    : rpcStatus === "loading"
                      ? "Reading"
                      : rpcStatus === "error"
                        ? "Unavailable"
                        : "Not queried"}
                </span>
              </div>
              <p className="panel-copy">
                {rpcStatus === "idle"
                  ? "Fetch the current Testnet contract state. Historical evidence is available regardless."
                  : rpcStatus === "loading"
                    ? "Reading Testnet ledger entries…"
                    : rpcStatus === "error"
                      ? "Live RPC unavailable. Historical evidence remains unchanged."
                      : `Verified contract v${contract?.version}; locked ${contract?.lockedTotalStroops} stroops${contract?.ledger ? ` · ledger ${contract.ledger.toLocaleString()}` : ""}.`}
              </p>
              {contract && (
                <p className="panel-note">
                  Observed {new Date(contract.observedAt).toLocaleString()} ·
                  On-demand RPC read
                </p>
              )}
              <button
                type="button"
                disabled={rpcStatus === "loading"}
                onClick={refreshContract}
                className="action-button"
              >
                <SiteIcon
                  name="refresh"
                  size={17}
                  className={rpcStatus === "loading" ? "spin" : ""}
                />
                {rpcStatus === "loading"
                  ? "Querying…"
                  : "Refresh on-chain state"}
              </button>
            </div>
            <div className="glass-panel panel-pad">
              <div className="panel-head">
                <h3>
                  <SiteIcon name="layers" /> Deployed contract
                </h3>
                <span className="status-chip is-verified">
                  <SiteIcon name="check" size={14} />
                  {contract ? "RPC verified" : "Recorded"}
                </span>
              </div>
              <p className="field-caption">Stellar Testnet · Soroban</p>
              <code className="code-field">{evidence.contractId}</code>
              <div className="button-row">
                <button
                  type="button"
                  onClick={copyContract}
                  className="outline-button"
                >
                  <SiteIcon
                    name={copyState === "copied" ? "check" : "copy"}
                    size={17}
                  />
                  {copyState === "copied"
                    ? "Copied"
                    : copyState === "error"
                      ? "Copy unavailable"
                      : "Copy contract ID"}
                </button>
                <a
                  href={contractExplorer + evidence.contractId}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  Explorer <SiteIcon name="external" size={15} />
                </a>
              </div>
              <p role="status" className="sr-only">
                {copyState === "copied"
                  ? "Contract ID copied"
                  : copyState === "error"
                    ? "Copy unavailable, select the contract ID and copy manually."
                    : ""}
              </p>
              <p className="panel-note">
                Version 2 was verified in the recorded Testnet run. RPC
                observations are on demand, not continuous monitoring.
              </p>
            </div>
            <div className="glass-panel panel-pad">
              <div className="panel-head">
                <h3>
                  <SiteIcon name="proof" /> Agreement outcomes
                </h3>
              </div>
              <div className="outcome-row">
                <div className="outcome-icon">
                  <SiteIcon name="proof" />
                </div>
                <div>
                  <strong>Worker proof</strong>
                  <small>Artifact hash matched · worker paid</small>
                </div>
                <span className="status-chip is-verified">
                  {evidence.final.proofStatus}
                </span>
              </div>
              <div className="outcome-row">
                <div className="outcome-icon">
                  <SiteIcon name="clock" />
                </div>
                <div>
                  <strong>Deadline refund</strong>
                  <small>Expired agreement · client refunded</small>
                </div>
                <span className="status-chip">
                  {evidence.final.expiryStatus}
                </span>
              </div>
              <p className="panel-note">
                Each agreement funded {Number(evidence.amountStroops) / 1e7}{" "}
                Testnet XLM. Final locked obligations:{" "}
                {evidence.final.lockedTotalStroops} stroops.
              </p>
            </div>
            <div className="glass-panel panel-pad">
              <div className="panel-head">
                <h3>
                  <SiteIcon name="terminal" /> API connectivity
                </h3>
              </div>
              <div className="button-row">
                <span role="status" aria-live="polite" className="panel-copy">
                  {health === "idle"
                    ? "Not checked"
                    : health === "checking"
                      ? "Checking…"
                      : health === "online"
                        ? "API process reachable"
                        : "API unavailable"}
                </span>
                <button
                  type="button"
                  onClick={checkHealth}
                  disabled={health === "checking"}
                  className="outline-button"
                >
                  <SiteIcon name="activity" size={17} />
                  Check API
                </button>
              </div>
            </div>
          </div>
          <div className="glass-panel receipts-panel" id="evidence">
            <div className="receipts-head">
              <div>
                <h3>
                  <SiteIcon name="bytes" /> On-chain transaction evidence
                </h3>
                <p className="panel-note">Recorded Testnet run · {date} UTC</p>
              </div>
              <span className="status-chip is-verified">
                <SiteIcon name="check" size={15} />6 receipts
              </span>
            </div>
            <fieldset className="filter-group" aria-label="Filter transactions">
              {(["all", "settlement", "refund"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={activeTab === tab}
                  className={`filter-chip ${activeTab === tab ? "selected" : ""}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab === "all"
                    ? "All activity"
                    : tab === "settlement"
                      ? "Settlement"
                      : "Refund"}
                </button>
              ))}
            </fieldset>
            <ol className="tx-list">
              {transactions.map((tx) => (
                <TransactionRow key={tx.hash} tx={tx} />
              ))}
            </ol>
            <p className="receipts-foot">
              <SiteIcon name="info" size={18} />{" "}
              <span>
                Open any receipt in StellarExpert Testnet. All eight recorded
                transactions were previously independently verified through
                Horizon. This is historical evidence, not a live event stream.
              </span>
            </p>
          </div>
        </div>
      </section>

      <section className="ai-section" aria-labelledby="ai-settlement-heading">
        <div className="ai-top">
          <div>
            <p className="eyebrow">
              <SiteIcon name="cpu" size={17} /> Recorded AI-to-chain execution
            </p>
            <h2 id="ai-settlement-heading">
              From AI artifact
              <br />
              to <em>on-chain settlement.</em>
            </h2>
            <p>
              Local Ollama generated a public artifact, reviewed and
              hash-committed before funding. Matching bytes settled the escrow
              on Soroban.
            </p>
          </div>
          <span className="status-chip ai-status">
            <SiteIcon name="proof" size={18} />
            {aiEvidence.status.toUpperCase()}
          </span>
        </div>
        <div className="ai-metrics">
          <Metric
            icon="cpu"
            label="AI provider"
            value="Ollama"
            detail={aiEvidence.model}
          />
          <Metric
            icon="bytes"
            label="Artifact"
            value={aiEvidence.artifactBytes.toLocaleString() + " B"}
            detail="Public UTF-8 deliverable"
          />
          <Metric
            icon="wallet"
            label="Escrow payment"
            value={Number(aiEvidence.amountStroops) / 1e7 + " XLM"}
            detail="Testnet only"
          />
          <Metric
            icon="proof"
            label="On-chain steps"
            value={aiEvidence.transactions.length + " / 2"}
            detail="Confirmed transactions"
          />
        </div>
        <div className="ai-details">
          <div className="glass-panel panel-pad">
            <div className="panel-head">
              <h3>
                <SiteIcon name="hash" /> Committed deliverable
              </h3>
            </div>
            <p className="field-caption">Public task</p>
            <p className="ai-task">{aiEvidence.task}</p>
            <p className="field-caption">Artifact SHA-256</p>
            <code className="code-field">{aiEvidence.artifactSha256}</code>
            <p className="field-caption">Request ID</p>
            <code className="code-field">{aiEvidence.requestId}</code>
            <p className="panel-note">
              Hash matching proves byte equality, not AI output correctness,
              originality, provenance or independent post-funding generation.
            </p>
          </div>
          <div className="glass-panel receipts-panel">
            <div className="receipts-head">
              <h3>
                <SiteIcon name="release" /> AI settlement transactions
              </h3>
            </div>
            <ol className="tx-list">
              {aiEvidence.transactions.map((tx) => (
                <TransactionRow key={tx.hash} tx={tx} />
              ))}
            </ol>
            <p className="receipts-foot">
              <SiteIcon name="info" size={18} />
              <span>
                Completed local execution recorded on Stellar Testnet. Open each
                receipt to verify it on StellarExpert.
              </span>
            </p>
          </div>
        </div>
      </section>
      <footer className="site-footer">
        <div className="footer-brand">
          <span className="brand-mark">
            <SiteIcon name="mark" size={22} />
          </span>
          <div>
            <strong>AgentEscrow</strong>
            <p>Proof-to-Pay on Stellar.</p>
          </div>
        </div>
        <p className="footer-note">
          Testnet-only prototype. Public hash proof verifies exact bytes, not AI
          output quality or provenance.
        </p>
        <a href="#overview" className="text-link">
          Back to top <SiteIcon name="up" size={17} />
        </a>
      </footer>
    </main>
  );
}

function Metric({
  icon,
  label,
  value,
  detail,
}: {
  icon: IconName;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="metric-card">
      <div className="metric-label">
        <SiteIcon name={icon} size={21} />
        <span>{label}</span>
      </div>
      <p className="metric-value">{value}</p>
      <p className="metric-detail">{detail}</p>
    </div>
  );
}

function TransactionRow({ tx }: { tx: Transaction }) {
  return (
    <li className="tx-row">
      <span className="tx-icon">
        <SiteIcon
          name={
            /refund|expiry/i.test(tx.label)
              ? "clock"
              : /settle/i.test(tx.label)
                ? "proof"
                : /fund/i.test(tx.label)
                  ? "wallet"
                  : "layers"
          }
          size={21}
        />
      </span>
      <div className="tx-main">
        <div className="tx-title">
          <strong>{tx.label}</strong>
          <span className="status-chip is-verified">
            <SiteIcon name="check" size={13} />
            {tx.status}
          </span>
        </div>
        <p>Ledger {tx.ledger.toLocaleString()}</p>
        <a
          href={explorer + tx.hash}
          target="_blank"
          rel="noreferrer"
          title={tx.hash}
          className="tx-link"
        >
          {short(tx.hash)} <SiteIcon name="external" size={15} />
        </a>
      </div>
    </li>
  );
}
