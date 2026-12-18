"use client";

import { useState } from "react";
import evidence from "./testnet-evidence.json";
import aiEvidence from "./ai-settlement-evidence.json";

type Health = "idle" | "checking" | "online" | "offline";
type ContractState = { network: string; contractId: string; version: number; lockedTotalStroops: string; observedAt: string; source: string };
const explorer = "https://horizon-testnet.stellar.org/transactions/";
const short = (value: string) => `${value.slice(0, 10)}…${value.slice(-8)}`;

export default function Home() {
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
    <main className="mx-auto min-h-screen max-w-7xl px-5 py-8 text-neutral-950 sm:px-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-black/15 pb-6">
        <div className="flex items-center gap-3 text-lg font-bold tracking-tight"><span className="brand-mark" aria-hidden="true">AE</span> AgentEscrow <span className="border border-red-900 px-2 py-1 text-xs font-medium text-red-900">TESTNET</span></div>
        <a className="text-sm underline underline-offset-4" href="https://github.com/Manu577228/AgentEscrow" target="_blank" rel="noreferrer">View source ↗</a>
      </header>
      <section className="grid gap-10 border-b border-black/15 py-14 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <div>
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.2em] text-red-900">Stellar Hacks · Full Orbit 2026</p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.07] tracking-tight sm:text-7xl">Trust for the autonomous agent economy.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-neutral-600">Client-funded escrow. Worker-submitted public proof. Soroban-enforced settlement and expiry refunds. Real Testnet transactions—not a simulated payment UI.</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Metric label="Contract" value={contract ? `v${contract.version}` : "v2"} detail={contract ? "Live RPC observation" : "Previously verified RPC read"} />
          <Metric label="Contract tests" value="14 / 14" detail="Rust unit tests passed" />
          <Metric label="Demo transactions" value="6 / 6" detail="Confirmed on Testnet" />
          <Metric label="Outstanding escrow" value={contract ? `${Number(contract.lockedTotalStroops) / 1e7} XLM` : "0 XLM"} detail={contract ? "Live RPC observation" : "Previously verified RPC read"} />
        </div>
      </section>
      <section className="grid gap-8 py-10 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6">
          <div className="border border-black/15 p-6" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Live Stellar RPC</h2><button type="button" disabled={rpcStatus === "loading"} onClick={refreshContract} className="bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{rpcStatus === "loading" ? "Querying…" : "Refresh on-chain state"}</button></div>
            <p className="mt-4 text-sm text-neutral-600">{rpcStatus === "idle" ? "Not queried yet. Historical values shown elsewhere." : rpcStatus === "loading" ? "Simulating read-only contract calls…" : rpcStatus === "error" ? "Live RPC unavailable. Historical evidence remains unchanged." : `Verified contract v${contract?.version}; locked ${contract?.lockedTotalStroops} stroops.`}</p>
            {contract && <p className="mt-2 text-xs text-neutral-500">Observed {new Date(contract.observedAt).toLocaleString()} · Read-only Testnet simulation</p>}
          </div>
          <div className="border border-black/15 p-6">
            <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-semibold">Deployed contract</h2><span className="text-xs font-semibold text-green-700">RPC VERIFIED</span></div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-neutral-500">Stellar Testnet · Soroban</p>
            <p className="break-all font-mono text-sm leading-6">{evidence.contractId}</p>
            <button type="button" onClick={copyContract} className="mt-4 border border-black px-4 py-2 text-sm font-semibold hover:bg-neutral-100">{copied ? "Copied" : "Copy contract ID"}</button>
            <p className="mt-5 text-sm leading-6 text-neutral-500">Contract version 2 and locked total 0 were independently queried using read-only Stellar CLI simulations. These are recorded observations, not continuous monitoring.</p>
          </div>
          <div className="border border-black/15 p-6">
            <h2 className="mb-5 text-xl font-semibold">Agreement outcomes</h2>
            <div className="flex items-center justify-between border-b border-black/10 py-4"><div><p className="font-semibold">Worker proof</p><p className="text-sm text-neutral-500">Artifact hash matched · worker paid</p></div><span className="font-bold text-green-700">{evidence.final.proofStatus}</span></div>
            <div className="flex items-center justify-between py-4"><div><p className="font-semibold">Deadline refund</p><p className="text-sm text-neutral-500">Expired agreement · client refunded</p></div><span className="font-bold text-red-900">{evidence.final.expiryStatus}</span></div>
            <p className="mt-4 text-xs text-neutral-500">Each agreement funded {Number(evidence.amountStroops) / 1e7} Testnet XLM. Final locked obligations: {evidence.final.lockedTotalStroops} stroops.</p>
          </div>
          <div className="border border-black/15 p-6">
            <h2 className="text-xl font-semibold">API connectivity</h2>
            <div className="mt-4 flex items-center justify-between gap-4"><span role="status" aria-live="polite" className="text-sm">{health === "idle" ? "Not checked" : health === "checking" ? "Checking…" : health === "online" ? "API process reachable" : "API unavailable"}</span><button type="button" onClick={checkHealth} disabled={health === "checking"} className="bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Check API</button></div>
          </div>
        </div>
        <div className="border border-black/15">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/15 px-6 py-5"><h2 className="text-xl font-semibold">On-chain transaction evidence</h2><span className="text-xs text-neutral-500">Recorded Testnet run · {new Date(evidence.final.completedAt).toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "short", day: "numeric" })} UTC</span></div>
          <ol className="divide-y divide-black/10">{evidence.transactions.map((tx, index) => <li key={tx.hash} className="flex items-start gap-4 px-6 py-5"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/20 text-xs font-semibold">{index + 1}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{tx.label}</h3><span className="text-xs font-bold text-green-700">{tx.status}</span></div><p className="mt-1 text-sm text-neutral-500">Ledger {tx.ledger}</p><a href={explorer + tx.hash} target="_blank" rel="noreferrer" className="mt-2 inline-block break-all font-mono text-xs text-red-900 underline underline-offset-4" title={tx.hash}>{short(tx.hash)} ↗</a></div></li>)}</ol>
          <div className="border-t border-black/15 bg-neutral-50 px-6 py-5 text-sm leading-6 text-neutral-600">Transaction links open Stellar Testnet Horizon, which independently returned HTTP 200 and successful=true for all eight recorded transactions. This dashboard displays a captured demo, not a live event stream.</div>
        </div>
      </section>
      <section className="border-t border-black/15 py-12" aria-labelledby="ai-settlement-heading">
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-red-900">Recorded AI-to-chain execution</p>
            <h2 id="ai-settlement-heading" className="text-3xl font-semibold tracking-tight">Ollama artifact → Soroban settlement</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-neutral-600">A locally generated public artifact was reviewed and hash-committed before funding. The worker then submitted matching bytes and the escrow reached Settled. This is recorded evidence, not a live agent execution feed.</p>
          </div>
          <span className="border border-green-700 px-3 py-2 text-sm font-bold text-green-700">{aiEvidence.status.toUpperCase()}</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Metric label="AI provider" value="Ollama" detail={aiEvidence.model} />
          <Metric label="Artifact" value={aiEvidence.artifactBytes.toLocaleString() + " B"} detail="Public UTF-8 deliverable" />
          <Metric label="Escrow payment" value={(Number(aiEvidence.amountStroops) / 1e7) + " XLM"} detail="Testnet only" />
          <Metric label="On-chain steps" value={aiEvidence.transactions.length + " / 2"} detail="Confirmed Testnet transactions" />
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="border border-black/15 p-6">
            <h3 className="text-lg font-semibold">Committed deliverable</h3>
            <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-neutral-500">Public task</p>
            <p className="mt-2 text-sm">{aiEvidence.task}</p>
            <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-neutral-500">Artifact SHA-256</p>
            <p className="mt-2 break-all font-mono text-xs leading-6">{aiEvidence.artifactSha256}</p>
            <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-neutral-500">Request ID</p>
            <p className="mt-2 break-all font-mono text-xs leading-6">{aiEvidence.requestId}</p>
            <p className="mt-5 text-xs text-neutral-500">Hash matching proves byte equality, not AI output correctness, originality or provenance.</p>
          </div>
          <div className="border border-black/15">
            <h3 className="border-b border-black/15 px-6 py-5 text-lg font-semibold">AI settlement transactions</h3>
            <ol className="divide-y divide-black/10">
              {aiEvidence.transactions.map((tx, index) => (
                <li key={tx.hash} className="flex gap-4 px-6 py-5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/20 text-xs font-semibold">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">{tx.label}</p><span className="text-xs font-bold text-green-700">{tx.status}</span></div>
                    <p className="mt-1 text-sm text-neutral-500">Ledger {tx.ledger.toLocaleString()}</p>
                    <a href={explorer + tx.hash} target="_blank" rel="noreferrer" title={tx.hash} className="mt-2 inline-block break-all font-mono text-xs text-red-900 underline underline-offset-4">{short(tx.hash)} ↗</a>
                  </div>
                </li>
              ))}
            </ol>
            <p className="border-t border-black/15 bg-neutral-50 px-6 py-4 text-xs leading-5 text-neutral-600">Recorded transaction results from the completed local run. Links open Stellar Testnet Horizon. All eight recorded transaction hashes were independently verified there; this panel does not continuously poll the ledger.</p>
          </div>
        </div>
      </section>
      <footer className="border-t border-black/15 py-6 text-sm text-neutral-500">AgentEscrow · Testnet-only prototype · Public hash proof verifies exact bytes, not AI output quality or provenance.</footer>
    </main>
  );
}
function Metric({label,value,detail}:{label:string;value:string;detail:string}) {
  return <div className="border border-black/15 p-5"><p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{label}</p><p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p><p className="mt-2 text-xs text-neutral-500">{detail}</p></div>;
}
