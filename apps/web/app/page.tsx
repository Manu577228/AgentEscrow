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

import { useCallback, useEffect, useState } from "react";
import AgentCircuit from "./AgentCircuit";
import AgentGate from "./AgentGate";
import type { GateSession } from "./agentgate-session";
import aiEvidence from "./ai-settlement-evidence.json";
import CinematicMotion, { CinematicArtwork } from "./CinematicMotion";
import EscrowPass from "./EscrowPass";
import lifecycleEvidence from "./lifecycle-evidence.json";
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
  ["Proof studio", "#proof-lab", "Proof"],
  ["Fund escrow", "#live-execution", "Fund"],
  ["Manage escrow", "#escrow-lifecycle", "Manage"],
  ["Network", "#network", "Network"],
  ["Transactions", "#evidence", "Receipts"],
];
const recordedTransactions: Transaction[] = [
  ...evidence.transactions,
  ...aiEvidence.transactions,
  ...lifecycleEvidence.transactions,
].sort((a, b) => b.ledger - a.ledger);

export default function Home() {
  const [gateOpen, setGateOpen] = useState(false);
  const [gateSession, setGateSession] = useState<GateSession | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const enterGuest = useCallback(() => {
    setGateSession(null);
    setSessionExpired(false);
    setGateOpen(false);
  }, []);
  const enterVerified = useCallback((session: GateSession) => {
    setGateSession(session);
    setSessionExpired(false);
    setGateOpen(false);
  }, []);
  useEffect(() => {
    if (!gateSession) return;
    const timer = window.setTimeout(
      () => {
        setGateSession(null);
        setSessionExpired(true);
      },
      Math.max(0, gateSession.expiresAt - Date.now()),
    );
    let disposed = false;
    const checkWallet = async () => {
      try {
        const f = await import("@stellar/freighter-api");
        const [a, n] = await Promise.all([
          f.getAddress(),
          f.getNetworkDetails(),
        ]);
        if (disposed) return;
        if (
          a.error ||
          n.error ||
          a.address !== gateSession.address ||
          n.networkPassphrase !== "Test SDF Network ; September 2015"
        ) {
          setGateSession(null);
          setSessionExpired(true);
        }
      } catch {
        if (!disposed) {
          setGateSession(null);
          setSessionExpired(true);
        }
      }
    };
    const recheck = window.setInterval(() => {
      if (!document.hidden) void checkWallet();
    }, 30000);
    window.addEventListener("focus", checkWallet);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      window.clearInterval(recheck);
      window.removeEventListener("focus", checkWallet);
    };
  }, [gateSession]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;
    const elements = document.querySelectorAll<HTMLElement>(".quickstart-card");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });
    elements.forEach((element) => {
      if (element.getBoundingClientRect().top < window.innerHeight * 0.85) {
        element.classList.add("is-revealed");
      } else {
        element.classList.add("will-reveal");
        observer.observe(element);
      }
    });
    return () => observer.disconnect();
  }, []);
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
    if (!autoplay || !motionAllowed || !pageVisible || gateOpen) return;
    const timer = window.setTimeout(
      () => setScene((scene + 1) % scenes.length),
      11000,
    );
    return () => window.clearTimeout(timer);
  }, [scene, autoplay, motionAllowed, pageVisible, gateOpen]);
  const [activeTab, setActiveTab] = useState<
    "all" | "funding" | "settlement" | "refund"
  >("all");
  const [query, setQuery] = useState("");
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
  const playing = autoplay && motionAllowed && !gateOpen;
  const transactions = recordedTransactions.filter((tx) => {
    const category =
      /\brefund\b/i.test(tx.label) && !/\bfund\b/i.test(tx.label)
        ? "refund"
        : /settle/i.test(tx.label)
          ? "settlement"
          : /\bfunds?\b/i.test(tx.label)
            ? "funding"
            : "setup";
    const search = query.trim().toLowerCase();
    return (
      (activeTab === "all" || category === activeTab) &&
      `${tx.label} ${tx.hash} ${tx.ledger}`.toLowerCase().includes(search)
    );
  });
  return (
    <main className="dashboard-shell">
      <CinematicMotion scene={scene} />
      {gateOpen && (
        <AgentGate onGuest={enterGuest} onVerified={enterVerified} />
      )}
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
          <button
            type="button"
            className={`gate-entry-button ${gateSession ? "is-verified" : ""}`}
            title={
              gateSession
                ? `Locally verified wallet ${gateSession.address}; open AgentGate to end this session`
                : "Open AgentGate session portal"
            }
            aria-label={
              gateSession
                ? "End local wallet session and open AgentGate"
                : "Open AgentGate"
            }
            onClick={() => {
              setGateSession(null);
              setSessionExpired(false);
              setGateOpen(true);
            }}
          >
            <SiteIcon name={gateSession ? "proof" : "scan"} size={18} />
            <span>
              {gateSession
                ? `${gateSession.address.slice(0, 5)}…${gateSession.address.slice(-4)}`
                : sessionExpired
                  ? "Session expired"
                  : "AgentGate"}
            </span>
          </button>
          <span className="testnet-pill">
            <span />
            Testnet
          </span>
        </div>
      </header>
      <section
        id="overview"
        className={`wallpaper-hero cinematic-hero wallpaper-${scene} ${playing && pageVisible ? "cinematic-playing" : ""}`}
        aria-label="AgentEscrow story"
      >
        <div className="wallpaper-backdrop" aria-hidden="true" />
        <div className="wallpaper-topline">
          <span>
            <SiteIcon name="network" size={16} /> Stellar Testnet
          </span>
          <span>
            <SiteIcon name="lock" size={15} /> Non-custodial wallet signing
          </span>
        </div>
        <div className="hero-content">
          <div className="wallpaper-body">
            <p className="wallpaper-kicker">
              <span />
              The payment layer for autonomous work
            </p>
            <h1>
              <span className="cinema-title-mask">
                <span className="cinema-title-word">Work.</span>
              </span>{" "}
              <span className="cinema-title-mask">
                <span className="cinema-title-word">Proven.</span>
              </span>
              <br />
              <span className="cinema-title-mask">
                <i className="cinema-title-word">Paid.</i>
              </span>
            </h1>
            <p className="wallpaper-description">
              Pay agents for agreed digital artifacts, not promises. Lock
              Testnet XLM, release payment on exact-byte proof, or recover funds
              at expiry. Soroban enforces the terms.
            </p>
            <div className="wallpaper-actions">
              <a href="#proof-lab" className="wallpaper-primary">
                Launch proof studio <SiteIcon name="arrow" size={20} />
              </a>
              <a href="/demo" className="wallpaper-secondary">
                Try 60-second demo <SiteIcon name="play" size={18} />
              </a>
            </div>
            <div className="hero-trustline">
              <span>
                <SiteIcon name="hash" size={16} /> SHA-256
              </span>
              <span>
                <SiteIcon name="proof" size={16} /> Soroban
              </span>
              <a href="#evidence">
                <SiteIcon name="activity" size={16} />{" "}
                {recordedTransactions.length} recorded transactions{" "}
                <SiteIcon name="external" size={13} />
              </a>
              <a href="/demo">
                <SiteIcon name="play" size={16} /> 60-second judge demo{" "}
                <SiteIcon name="external" size={13} />
              </a>
            </div>
          </div>
          <div className="hero-art-frame" aria-hidden="true">
            <CinematicArtwork scene={scene} />
            <EscrowPass scene={scene} label={selected.label} />
            <div className="hero-sweep" />
            <span className="hero-art-corner hero-art-corner-top" />
            <span className="hero-art-corner hero-art-corner-bottom" />
          </div>
          <div className="hero-phase" data-scene={scene}>
            <span className="phase-index">
              {String(scene + 1).padStart(2, "0")} /{" "}
              {String(scenes.length).padStart(2, "0")} · {selected.kicker}
            </span>
            <strong>
              {selected.first} <span>{selected.accent}</span>
            </strong>
            <p>{selected.description}</p>
          </div>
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
                  ? "Pause 3D animation and automatic scenes"
                  : "Resume 3D animation and automatic scenes"
              }
              aria-pressed={playing}
              disabled={!motionAllowed}
              onClick={() => {
                if (playing) setAutoplay(false);
                else setAutoplay(true);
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

      <section className="quickstart-flow" aria-labelledby="quickstart-title">
        <p className="quickstart-eyebrow">HOW IT WORKS</p>
        <h2 id="quickstart-title">Four steps from agreement to payment</h2>
        <ol className="quickstart-grid">
          {[
            ["01", "Prepare proof", "Agree on public artifact bytes and calculate their SHA-256 hash.", "#proof-lab", "hash"],
            ["02", "Fund escrow", "Lock 0.1 Testnet XLM with a worker and deadline.", "#live-execution", "lock"],
            ["03", "Submit proof", "The designated worker submits matching bytes for verification.", "#escrow-lifecycle", "proof"],
            ["04", "Settle or refund", "A match releases payment; an eligible expired escrow can be refunded.", "#escrow-lifecycle", "release"],
          ].map(([number, title, description, href, icon]) => (
            <li className="quickstart-card" key={number}>
              <div className="quickstart-card-top">
                <span className="quickstart-number">{number}</span>
                <span className="quickstart-icon"><SiteIcon name={icon as IconName} size={22} /></span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              <a href={href} aria-label={`Go to ${title}`} className="quickstart-link">Open step <SiteIcon name="arrow" size={17} /></a>
            </li>
          ))}
        </ol>
        <p className="quickstart-disclaimer">Stellar Testnet only. SHA-256 checks exact bytes, not the quality or authorship of the work.</p>
      </section>

      <nav className="command-deck" aria-label="Escrow shortcuts">
        <a href="#proof-lab" className="command-tile">
          <span className="command-icon">
            <SiteIcon name="hash" size={24} />
          </span>
          <span>
            <strong>Prepare an artifact</strong>
            <small>Generate or compare an exact SHA-256 commitment.</small>
          </span>
          <SiteIcon name="arrow" size={20} />
        </a>
        <a href="#live-execution" className="command-tile">
          <span className="command-icon">
            <SiteIcon name="lock" size={24} />
          </span>
          <span>
            <strong>Fund an agreement</strong>
            <small>Connect Testnet wallet and review the simulated fee.</small>
          </span>
          <SiteIcon name="arrow" size={20} />
        </a>
        <a href="#escrow-lifecycle" className="command-tile">
          <span className="command-icon">
            <SiteIcon name="release" size={24} />
          </span>
          <span>
            <strong>Settle or recover</strong>
            <small>
              Import a receipt, prove work or claim an expiry refund.
            </small>
          </span>
          <SiteIcon name="arrow" size={20} />
        </a>
      </nav>

      <ProofToPayStudio />

      <section
        className="protocol-showcase"
        aria-labelledby="protocol-showcase-heading"
      >
        <div>
          <p className="eyebrow">
            <SiteIcon name="network" size={17} /> Interactive protocol
          </p>
          <h2 id="protocol-showcase-heading">
            Two agents. <span>One agreement.</span>
          </h2>
          <p>
            Explore each step of the escrow protocol. The illustration is
            separate from actual on-chain state.
          </p>
          <fieldset
            className="protocol-scene-buttons"
            aria-label="Choose protocol phase"
          >
            {scenes.map((s, i) => (
              <button
                type="button"
                key={s.label}
                aria-pressed={scene === i}
                onClick={() => {
                  setScene(i);
                  setAutoplay(false);
                }}
              >
                {s.label}
              </button>
            ))}
            <button
              type="button"
              aria-label={
                playing ? "Pause protocol animation" : "Play protocol animation"
              }
              disabled={!motionAllowed}
              onClick={() => {
                setAutoplay(!playing);
              }}
            >
              <SiteIcon name={playing ? "pause" : "play"} size={15} />
            </button>
          </fieldset>
        </div>
        <AgentCircuit scene={scene} playing={playing && pageVisible} />
      </section>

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
            value={`${recordedTransactions.length} / ${recordedTransactions.length}`}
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
                  <SiteIcon name="activity" /> Live Stellar RPC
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
                <p className="panel-note">
                  Recorded Testnet evidence · December 18–20, 2026
                </p>
              </div>
              <span className="status-chip is-verified">
                <SiteIcon name="check" size={15} />{" "}
                {recordedTransactions.length} receipts
              </span>
            </div>
            <div className="evidence-search">
              <label htmlFor="receipt-search">Find transaction</label>
              <input
                id="receipt-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search hash, ledger or event…"
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            <fieldset className="filter-group" aria-label="Filter transactions">
              {(["all", "funding", "settlement", "refund"] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    aria-pressed={activeTab === tab}
                    className={`filter-chip ${activeTab === tab ? "selected" : ""}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab === "all"
                      ? "All"
                      : tab === "funding"
                        ? "Funding"
                        : tab === "settlement"
                          ? "Settlement"
                          : "Refund"}
                  </button>
                ),
              )}
            </fieldset>
            <p className="evidence-count" role="status">
              {transactions.length} of {recordedTransactions.length} recorded
              transactions
            </p>
            <ol className="tx-list">
              {transactions.map((tx) => (
                <TransactionRow key={tx.hash} tx={tx} />
              ))}
            </ol>
            {!transactions.length && (
              <p className="evidence-empty">
                No recorded transactions match this search.{" "}
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActiveTab("all");
                  }}
                >
                  Reset filters
                </button>
              </p>
            )}
            <p className="receipts-foot">
              <SiteIcon name="info" size={18} />{" "}
              <span>
                Open any receipt in StellarExpert Testnet. This is historical
                evidence from recorded successful runs, not a live event stream.
                Latest lifecycle smoke tests used temporary programmatically
                signed Testnet wallets.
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
        <div className="footer-links">
          <a
            className="text-link"
            href="https://github.com/Manu577228/AgentEscrow"
            target="_blank"
            rel="noreferrer"
          >
            <SiteIcon name="github" size={17} /> GitHub
          </a>
          <a href="#overview" className="text-link">
            Back to top <SiteIcon name="up" size={17} />
          </a>
        </div>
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
