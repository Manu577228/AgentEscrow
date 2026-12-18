"use client";

import { useState } from "react";
import evidence from "./testnet-evidence.json";
import aiEvidence from "./ai-settlement-evidence.json";

type Health = "idle" | "checking" | "online" | "offline";
type ContractState = { network: string; contractId: string; version: number; lockedTotalStroops: string; observedAt: string; source: string; ledger?: number; rpcProvider?: string };
const explorer = "https://horizon-testnet.stellar.org/transactions/";
const short = (value: string) => `${value.slice(0, 10)}…${value.slice(-8)}`;

export default function Home() {
  const [flowStep, setFlowStep] = useState(0);
  const [activeTab, setActiveTab] = useState<"all" | "settlement" | "refund">("all");
  const [health, setHealth] = useState<Health>("idle");
  const [copied, setCopied] = useState(false);
  const [contract, setContract] = useState<ContractState | null>(null);
  const [rpcStatus, setRpcStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");

  async function refreshContract() {
    setRpcStatus("loading");
    try {
      const response = await fetch("/api/stellar/contract", { cache: "no-store", signal: AbortSignal.timeout(60000) });
      if (!response.ok) throw new Error("RPC read failed");
      const state: ContractState = await response.json();
      if (state.contractId !== evidence.contractId) throw new Error("Contract ID mismatch");
      setContract(state);
      setRpcStatus("ready");
    } catch {
      setContract(null);
      setRpcStatus("error");
    }
  }

  async function checkHealth() {
    setHealth("checking");
    try {
      const response = await fetch("/api/health", { cache: "no-store", signal: AbortSignal.timeout(5000) });
      if (!response.ok) throw new Error("Health request failed");
      const body = await response.json();
      setHealth(body.status === "ok" && body.service === "agentescrow-api" ? "online" : "offline");
    } catch {
      setHealth("offline");
    }
  }

  async function copyContract() {
    await navigator.clipboard.writeText(evidence.contractId);
    setCopied(true);
  }

  return (
    <main className="dashboard-shell mx-auto min-h-screen max-w-[1440px] px-5 py-5 sm:px-10">
      <header className="topbar flex flex-wrap items-center justify-between gap-4 px-5 py-3"><nav className="hidden items-center gap-7 text-[11px] font-medium text-white/70 md:flex"><a href="#overview">Overview</a><a href="#network">Network</a><a href="#evidence">Transactions</a><a href="#ai-settlement-heading">AI Settlement</a></nav>
        <div className="flex items-center gap-3 text-lg font-bold tracking-tight"><span className="brand-mark" aria-hidden="true">AE</span> AgentEscrow <span className="testnet-pill px-3 py-1 text-[10px] font-bold tracking-[0.16em]">TESTNET</span></div>
        <a className="source-link text-sm" href="https://github.com/Manu577228/AgentEscrow" target="_blank" rel="noreferrer">View source ↗</a>
      </header>
      <section id="overview" className="hero-panel relative grid gap-12 overflow-hidden py-16 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <div className="relative z-10">
          <p className="eyebrow mb-6 text-xs font-bold uppercase tracking-[0.28em]">THE TRUST LAYER FOR AUTONOMOUS COMMERCE</p>
          <h1 className="hero-title max-w-3xl text-5xl font-semibold leading-[1.03] tracking-[-0.055em] sm:text-7xl">The future of agent payments starts with proof.</h1>
          <p className="mt-7 max-w-2xl text-base leading-8 text-slate-400 sm:text-lg">An entirely new standard for autonomous work. Fund securely, verify deliverables and settle on Stellar — with every transaction independently inspectable.</p>
        </div>
        <div className="relative z-10"><div className="hero-orbit" aria-hidden="true"><div className="orbit-ring orbit-one"/><div className="orbit-ring orbit-two"/><div className="orbit-core">✦<span>PROOF / SETTLE</span></div><span className="orbit-node node-a">CLIENT</span><span className="orbit-node node-b">WORKER</span><span className="orbit-node node-c">SOROBAN</span></div><div className="grid grid-cols-2 gap-3">
          <Metric label="Contract" value={contract ? `v${contract.version}` : "v2"} detail={contract ? "Live RPC observation" : "Previously verified RPC read"} />
          <Metric label="Contract tests" value="14 / 14" detail="Rust unit tests passed" />
          <Metric label="Demo transactions" value="6 / 6" detail="Confirmed on Testnet" />
          <Metric label="Outstanding escrow" value={contract ? `${Number(contract.lockedTotalStroops) / 1e7} XLM` : "0 XLM"} detail={contract ? "Live RPC observation" : "Previously verified RPC read"} />
        </div></div>
      </section>
      <section className="experience-section" aria-labelledby="experience-heading">
        <div className="experience-heading"><div><p className="eyebrow">01 / THE TRUST ENGINE</p><h2 id="experience-heading">From intent.<br/><em>To irreversible proof.</em></h2></div><p>One workflow. Four cryptographically accountable moments. Explore the recorded Testnet lifecycle.</p></div>
        <div className="experience-stage">
          <div className="experience-visual">
            <div className="experience-grid" aria-hidden="true"/>
            <div className="experience-halo halo-outer" aria-hidden="true"/><div className="experience-halo halo-inner" aria-hidden="true"/>
            <div className="experience-axis axis-horizontal" aria-hidden="true"/><div className="experience-axis axis-vertical" aria-hidden="true"/>
            <div className="experience-center"><span className="experience-cross">✳</span><span>AGENT / ESCROW</span><strong>{["COMMIT","FUND","PROVE","SETTLE"][flowStep]}</strong></div>
            <div className={`experience-satellite satellite-client ${flowStep >= 0 ? "lit" : ""}`}><span>01</span>CLIENT</div>
            <div className={`experience-satellite satellite-worker ${flowStep >= 2 ? "lit" : ""}`}><span>02</span>AI WORKER</div>
            <div className={`experience-satellite satellite-chain ${flowStep >= 3 ? "lit" : ""}`}><span>03</span>SOROBAN</div>
            <div className="experience-corner corner-tl">STELLAR / TESTNET</div><div className="experience-corner corner-br">CRYPTOGRAPHIC SETTLEMENT ENGINE</div>
          </div>
          <div className="experience-console">
            <div className="console-top"><span className="console-led"/> INTERACTIVE EXECUTION REPLAY <span className="console-recorded">RECORDED</span></div>
            <p className="console-overline">PHASE 0{flowStep + 1} / 04</p>
            <h3>{["Define the commitment.","Lock the funds.","Verify the artifact.","Release on proof."][flowStep]}</h3>
            <p className="console-description">{[
              "The public artifact's exact SHA-256 hash is committed before the client funds escrow.",
              "The client locks 0.1 Testnet XLM in the deployed Soroban contract. The worker cannot withdraw it early.",
              "The worker submits the artifact. The contract checks that its bytes match the precommitted SHA-256 hash.",
              "The verified proof settles the agreement and pays the worker. The recorded contract state is Settled."
            ][flowStep]}</p>
            <div className="console-readout"><span>{["ARTIFACT SHA-256","ESCROW AMOUNT","PROOF CHECK","FINAL STATE"][flowStep]}</span><strong>{[
              short(aiEvidence.artifactSha256),
              "0.1 TESTNET XLM",
              "HASH MATCH",
              "SETTLED"
            ][flowStep]}</strong></div>
            <div className="console-progress">{[0,1,2,3].map(step => <button key={step} type="button" onClick={() => setFlowStep(step)} className={`console-progress-step ${flowStep === step ? "current" : ""} ${flowStep > step ? "completed" : ""}`} aria-label={`Show phase ${step+1}`} aria-current={flowStep === step ? "step" : undefined}><span>0{step+1}</span></button>)}</div>
            <div className="console-actions"><button type="button" className="console-prev" disabled={flowStep === 0} onClick={() => setFlowStep(step => Math.max(0,step-1))}>← PREVIOUS</button><button type="button" className="console-next" onClick={() => setFlowStep(step => (step+1)%4)}>{flowStep === 3 ? "REPLAY FLOW ↻" : "NEXT PHASE →"}</button></div>
            <p className="console-footnote">Illustrative step-through of the completed on-chain AI settlement; no transactions are submitted here.</p>
          </div>
        </div>
      </section>
      <div className="section-intro"><p className="eyebrow">BUILT FOR VERIFIABLE AUTONOMY</p><h2>Powering the agents shaping the future of work.</h2><p>From first commitment to final settlement, a transparent infrastructure layer for AI-native commerce.</p></div>\n      <section id="network" className="grid gap-6 py-10 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6">
          <div className="glass-panel p-6" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Live Stellar RPC</h2><button type="button" disabled={rpcStatus === "loading"} onClick={refreshContract} className="action-button px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{rpcStatus === "loading" ? "Querying…" : "Refresh on-chain state"}</button></div>
            <p className="mt-4 text-sm text-slate-400">{rpcStatus === "idle" ? "Not queried yet. Historical values shown elsewhere." : rpcStatus === "loading" ? "Reading Testnet ledger entries…" : rpcStatus === "error" ? "Live RPC unavailable. Historical evidence remains unchanged." : `Verified contract v${contract?.version}; locked ${contract?.lockedTotalStroops} stroops${contract?.ledger ? ` · ledger ${contract.ledger.toLocaleString()}` : ""}.`}</p>
            {contract && <p className="mt-2 text-xs text-slate-500">Observed {new Date(contract.observedAt).toLocaleString()} · Live Testnet RPC ledger read</p>}
          </div>
          <div className="glass-panel p-6">
            <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-semibold">Deployed contract</h2><span className="text-xs font-semibold text-emerald-300">RPC VERIFIED</span></div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-slate-500">Stellar Testnet · Soroban</p>
            <p className="break-all font-mono text-sm leading-6">{evidence.contractId}</p>
            <button type="button" onClick={copyContract} className="mt-4 outline-button px-4 py-2 text-sm font-semibold">{copied ? "Copied" : "Copy contract ID"}</button>
            <p className="mt-5 text-sm leading-6 text-slate-500">Contract version 2 was verified in the recorded Testnet run. Locked escrow is also readable from live Stellar RPC. This is an on-demand observation, not continuous monitoring.</p>
          </div>
          <div className="glass-panel p-6">
            <h2 className="mb-5 text-xl font-semibold">Agreement outcomes</h2>
            <div className="flex items-center justify-between border-b border-white/10 py-4"><div><p className="font-semibold">Worker proof</p><p className="text-sm text-slate-500">Artifact hash matched · worker paid</p></div><span className="font-bold text-emerald-300">{evidence.final.proofStatus}</span></div>
            <div className="flex items-center justify-between py-4"><div><p className="font-semibold">Deadline refund</p><p className="text-sm text-slate-500">Expired agreement · client refunded</p></div><span className="font-bold text-cyan-300">{evidence.final.expiryStatus}</span></div>
            <p className="mt-4 text-xs text-slate-500">Each agreement funded {Number(evidence.amountStroops) / 1e7} Testnet XLM. Final locked obligations: {evidence.final.lockedTotalStroops} stroops.</p>
          </div>
          <div className="glass-panel p-6">
            <h2 className="text-xl font-semibold">API connectivity</h2>
            <div className="mt-4 flex items-center justify-between gap-4"><span role="status" aria-live="polite" className="text-sm">{health === "idle" ? "Not checked" : health === "checking" ? "Checking…" : health === "online" ? "API process reachable" : "API unavailable"}</span><button type="button" onClick={checkHealth} disabled={health === "checking"} className="action-button px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Check API</button></div>
          </div>
        </div>
        <div className="glass-panel">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-6 py-5"><h2 className="text-xl font-semibold">On-chain transaction evidence</h2><span className="text-xs text-slate-500">Recorded Testnet run · {new Date(evidence.final.completedAt).toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "short", day: "numeric" })} UTC</span></div>
          <div className="flex flex-wrap gap-2 px-6 pt-5"><button className={`filter-chip ${activeTab === "all" ? "selected" : ""}`} onClick={() => setActiveTab("all")}>All activity</button><button className={`filter-chip ${activeTab === "settlement" ? "selected" : ""}`} onClick={() => setActiveTab("settlement")}>Settlement</button><button className={`filter-chip ${activeTab === "refund" ? "selected" : ""}`} onClick={() => setActiveTab("refund")}>Refund</button></div><ol className="divide-y divide-white/10">{evidence.transactions.filter((tx) => activeTab === "all" || (activeTab === "refund" ? /expiry|refund/i.test(tx.label) : !/expiry|refund/i.test(tx.label))).map((tx, index) => <li key={tx.hash} className="flex items-start gap-4 px-6 py-5"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 text-xs font-semibold">{index + 1}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{tx.label}</h3><span className="text-xs font-bold text-emerald-300">{tx.status}</span></div><p className="mt-1 text-sm text-slate-500">Ledger {tx.ledger}</p><a href={explorer + tx.hash} target="_blank" rel="noreferrer" className="mt-2 inline-block break-all font-mono text-xs text-cyan-300 underline underline-offset-4" title={tx.hash}>{short(tx.hash)} ↗</a></div></li>)}</ol>
          <div className="border-t border-white/10 bg-white/[0.025] px-6 py-5 text-sm leading-6 text-slate-400">Transaction links open Stellar Testnet Horizon, which independently returned HTTP 200 and successful=true for all eight recorded transactions. This dashboard displays a captured demo, not a live event stream.</div>
        </div>
      </section>
      <div className="section-intro"><p className="eyebrow">PROOF, NOT PROMISES</p><h2>Your agent economy, verified on-chain.</h2><p>Real Testnet activity, with cryptographic commitments and publicly verifiable settlement.</p></div>\n      <section className="border-t border-white/10 py-12" aria-labelledby="ai-settlement-heading">
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">Recorded AI-to-chain execution</p>
            <h2 id="ai-settlement-heading" className="text-3xl font-semibold tracking-tight">Ollama artifact → Soroban settlement</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-400">A locally generated public artifact was reviewed and hash-committed before funding. The worker then submitted matching bytes and the escrow reached Settled. This is recorded evidence, not a live agent execution feed.</p>
          </div>
          <span className="border border-emerald-400/40 px-3 py-2 text-sm font-bold text-emerald-300">{aiEvidence.status.toUpperCase()}</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Metric label="AI provider" value="Ollama" detail={aiEvidence.model} />
          <Metric label="Artifact" value={aiEvidence.artifactBytes.toLocaleString() + " B"} detail="Public UTF-8 deliverable" />
          <Metric label="Escrow payment" value={(Number(aiEvidence.amountStroops) / 1e7) + " XLM"} detail="Testnet only" />
          <Metric label="On-chain steps" value={aiEvidence.transactions.length + " / 2"} detail="Confirmed Testnet transactions" />
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="glass-panel p-6">
            <h3 className="text-lg font-semibold">Committed deliverable</h3>
            <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-slate-500">Public task</p>
            <p className="mt-2 text-sm">{aiEvidence.task}</p>
            <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-slate-500">Artifact SHA-256</p>
            <p className="mt-2 break-all font-mono text-xs leading-6">{aiEvidence.artifactSha256}</p>
            <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-slate-500">Request ID</p>
            <p className="mt-2 break-all font-mono text-xs leading-6">{aiEvidence.requestId}</p>
            <p className="mt-5 text-xs text-slate-500">Hash matching proves byte equality, not AI output correctness, originality or provenance.</p>
          </div>
          <div className="glass-panel">
            <h3 className="border-b border-white/10 px-6 py-5 text-lg font-semibold">AI settlement transactions</h3>
            <ol className="divide-y divide-white/10">
              {aiEvidence.transactions.map((tx, index) => (
                <li key={tx.hash} className="flex gap-4 px-6 py-5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 text-xs font-semibold">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">{tx.label}</p><span className="text-xs font-bold text-emerald-300">{tx.status}</span></div>
                    <p className="mt-1 text-sm text-slate-500">Ledger {tx.ledger.toLocaleString()}</p>
                    <a href={explorer + tx.hash} target="_blank" rel="noreferrer" title={tx.hash} className="mt-2 inline-block break-all font-mono text-xs text-cyan-300 underline underline-offset-4">{short(tx.hash)} ↗</a>
                  </div>
                </li>
              ))}
            </ol>
            <p className="border-t border-white/10 bg-white/[0.025] px-6 py-4 text-xs leading-5 text-slate-400">Recorded transaction results from the completed local run. Links open Stellar Testnet Horizon. All eight recorded transaction hashes were independently verified there; this panel does not continuously poll the ledger.</p>
          </div>
        </div>
      </section>
      <footer className="border-t border-white/10 py-6 text-sm text-slate-500">AgentEscrow · Testnet-only prototype · Public hash proof verifies exact bytes, not AI output quality or provenance.</footer>
    </main>
  );
}
function Metric({label,value,detail}:{label:string;value:string;detail:string}) {
  return <div className="metric-card glass-panel p-5"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p><p className="metric-value mt-3 text-3xl font-semibold tracking-tight">{value}</p><p className="mt-2 text-xs text-slate-500">{detail}</p></div>;
}
