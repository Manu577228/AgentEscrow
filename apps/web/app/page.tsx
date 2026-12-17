"use client";

import { useState } from "react";

type Health = "idle" | "checking" | "online" | "offline";

export default function Home() {
  const [health, setHealth] = useState<Health>("idle");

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

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-10 sm:px-12">
      <header className="flex items-center justify-between gap-4 border-b border-black/15 pb-6">
        <div className="flex items-center gap-3 font-semibold tracking-tight">
          <span className="brand-mark" aria-hidden="true">
            AE
          </span>
          AgentEscrow
        </div>
        <a
          href="https://github.com/Manu577228/AgentEscrow"
          className="text-sm underline underline-offset-4"
        >
          Source
        </a>
      </header>
      <section className="flex flex-1 flex-col justify-center gap-8 py-20">
        <div className="max-w-3xl">
          <p className="mb-4 text-sm font-semibold text-[var(--blue)]">
            Development foundation
          </p>
          <h1 className="text-5xl font-semibold leading-tight tracking-tight sm:text-7xl">
            The trust layer for the autonomous agent economy.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 sm:text-lg">
            AgentEscrow is in development. Escrow, agent execution, and Stellar
            settlement are not yet implemented.
          </p>
        </div>
        <div className="max-w-xl border border-black/20 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold">API connectivity</h2>
              <p
                role="status"
                aria-live="polite"
                className="mt-2 flex items-center gap-2 text-sm"
              >
                <span className={`status-dot ${health}`} aria-hidden="true" />
                {
                  {
                    idle: "Not checked",
                    checking: "Checking…",
                    online: "API process reachable",
                    offline: "API unavailable",
                  }[health]
                }
              </p>
            </div>
            <button
              type="button"
              className="bg-[var(--blue)] px-4 py-3 text-sm font-semibold text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black disabled:opacity-60"
              onClick={checkHealth}
              disabled={health === "checking"}
            >
              Check API
            </button>
          </div>
        </div>
      </section>
      <footer className="border-t border-black/15 pt-5 text-sm">
        Stellar Hacks: Full Orbit 2026
      </footer>
    </main>
  );
}
