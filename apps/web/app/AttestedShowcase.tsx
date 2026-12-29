"use client";

import { useEffect, useState } from "react";
import {
  type AttestedCase,
  type AttestedReport,
  attestedRecords,
  explorer,
  formatExact,
  reconcile,
  shortHash,
} from "./attested-records";
import SiteIcon, { type IconName } from "./SiteIcon";

const stages: {
  title: string;
  actor: string;
  icon: IconName;
  detail: string;
}[] = [
  {
    title: "Fund",
    actor: "Client",
    icon: "wallet",
    detail: "Commits task inputs, locks payment.",
  },
  {
    title: "Deliver",
    actor: "Worker",
    icon: "cpu",
    detail: "Produces result after confirmed funding.",
  },
  {
    title: "Verify",
    actor: "Verifier",
    icon: "proof",
    detail: "Recomputes invoice totals and checks the digest.",
  },
  {
    title: "Resolve",
    actor: "Soroban",
    icon: "release",
    detail: "Enforces the designated verifier’s decision.",
  },
];

export default function AttestedShowcase({
  judge = false,
}: {
  judge?: boolean;
}) {
  const [selected, setSelected] = useState<AttestedCase>("approve");
  const [step, setStep] = useState(4);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<AttestedReport | null>(null);
  const [error, setError] = useState(false);
  const record = attestedRecords[selected];
  const values = reconcile(record);
  const approved = selected === "approve";
  const allVerified =
    report?.checks.length === 6 &&
    report.checks.every((check) => check.status === "verified");
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setStep((current) => Math.min(4, current + 1));
      if (step >= 3) setPlaying(false);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [playing, step]);

  function select(value: AttestedCase) {
    setPlaying(false);
    setStep(4);
    setSelected(value);
    setReport(null);
    setError(false);
  }

  function replay() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStep(4);
      return;
    }
    setStep(0);
    setPlaying(true);
  }

  async function verify() {
    setBusy(true);
    setError(false);
    setReport(null);
    try {
      const response = await fetch(`/api/judge/attested?case=${selected}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(22000),
      });
      if (!response.ok) throw Error("Testnet verification unavailable");
      const data: AttestedReport = await response.json();
      if (
        data.network !== "testnet" ||
        data.scenario !== selected ||
        data.contractId !== record.contractId ||
        data.checks.length !== 6
      )
        throw Error("Unexpected report");
      setReport(data);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      id="attested"
      className="ae-attested"
      aria-labelledby="attested-heading"
    >
      <div className="ae-section-heading">
        <div>
          <p className="ae-overline">
            <span className="ae-online-dot" /> Recorded Testnet execution
          </p>
          <h2 id="attested-heading">
            {judge
              ? "See the protocol in action."
              : "Work first. Pay on proof."}
          </h2>
        </div>
        <p>
          Fund the task before the worker generates a result. A verifier checks
          the agreed policy, and Soroban settles or refunds the escrow.
        </p>
      </div>
      <div className="ae-proof-console" data-outcome={selected}>
        <div className="ae-console-header">
          <div className="ae-console-name">
            <span className="ae-console-mark">
              <SiteIcon name="activity" size={21} />
            </span>
            <div>
              <strong>Invoice reconciliation</strong>
              <small>Public synthetic task · Attested mode</small>
            </div>
          </div>
          <fieldset className="ae-scenario" aria-label="Recorded result">
            <button
              type="button"
              disabled={busy}
              aria-pressed={approved}
              onClick={() => select("approve")}
            >
              <SiteIcon name="check" size={17} /> Valid result
            </button>
            <button
              type="button"
              disabled={busy}
              aria-pressed={!approved}
              onClick={() => select("reject")}
            >
              <SiteIcon name="close" size={17} /> Invalid result
            </button>
          </fieldset>
        </div>
        <div className="ae-console-body">
          <div className="ae-flow-column">
            <div className="ae-flow-label">
              <span>RECORDED WORKFLOW</span>
              <button type="button" onClick={replay} disabled={playing}>
                <SiteIcon name="play" size={15} />{" "}
                {playing ? "Replaying…" : "Replay"}
              </button>
            </div>
            <ol className="ae-timeline" aria-label="Escrow lifecycle">
              {stages.map((stage, index) => {
                const transaction =
                  index === 0
                    ? record.transactions[0]
                    : index === 1
                      ? record.transactions[1]
                      : index === 3
                        ? record.transactions[2]
                        : null;
                const reached = step > index;
                return (
                  <li
                    className={reached ? "ae-stage reached" : "ae-stage"}
                    key={stage.title}
                  >
                    <span className="ae-stage-icon">
                      <SiteIcon name={stage.icon} size={22} />
                    </span>
                    <div>
                      <div className="ae-stage-title">
                        <strong>{stage.title}</strong>
                        <span>{stage.actor}</span>
                      </div>
                      <p>{stage.detail}</p>
                      {transaction && (
                        <a
                          href={explorer + transaction.hash}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Ledger {transaction.ledger.toLocaleString("en-US")}{" "}
                          <SiteIcon name="external" size={13} />
                        </a>
                      )}
                      {!transaction && (
                        <small>Off-chain deterministic verification</small>
                      )}
                    </div>
                    <span className="ae-stage-check" aria-hidden="true">
                      <SiteIcon name={reached ? "check" : "clock"} size={17} />
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="ae-result-column">
            <div className="ae-outcome" aria-live="polite">
              <span className="ae-outcome-label">RECORDED TERMINAL STATE</span>
              <div className="ae-outcome-main">
                <div>
                  <strong>{approved ? "Settled." : "Rejected."}</strong>
                  <p>
                    {approved
                      ? "Payment released to worker"
                      : "Payment returned to client"}
                  </p>
                </div>
                <span className="ae-outcome-icon">
                  <SiteIcon name={approved ? "check" : "release"} size={37} />
                </span>
              </div>
              <div className="ae-outcome-bottom">
                <strong>
                  0.1 <small>XLM</small>
                </strong>
                <a
                  href={explorer + record.transactions[2].hash}
                  target="_blank"
                  rel="noreferrer"
                >
                  View chain receipt <SiteIcon name="external" size={16} />
                </a>
              </div>
            </div>
            <div className="ae-arithmetic">
              <div className="ae-arithmetic-title">
                <strong>Invoice policy check</strong>
                <span className={values.valid ? "ae-pass" : "ae-fail"}>
                  <SiteIcon name={values.valid ? "check" : "close"} size={15} />{" "}
                  {values.valid ? "Pass" : "Fail"}
                </span>
              </div>
              <p>Expected versus submitted amount, in integer stroops.</p>
              <div className="ae-comparison">
                <div>
                  <span>Expected outstanding</span>
                  <strong>{formatExact(values.expected)}</strong>
                </div>
                <div className={values.valid ? "" : "ae-value-fail"}>
                  <span>Worker submitted</span>
                  <strong>{formatExact(values.received)}</strong>
                </div>
              </div>
              <small>
                {values.valid
                  ? "Exact match · all invoice checks passed."
                  : "One-stroop discrepancy · verifier rejected the result."}
              </small>
            </div>
            <button
              type="button"
              className="ae-button ae-verify-button"
              onClick={verify}
              disabled={busy}
            >
              <SiteIcon
                name={busy ? "refresh" : "proof"}
                size={20}
                className={busy ? "spin" : ""}
              />
              {busy ? "Checking live Testnet…" : "Verify on Testnet"}
              <SiteIcon name="arrow" size={19} />
            </button>
            <p className="ae-console-hint">
              Read-only RPC check. No wallet, new payment or transaction
              submission.
            </p>
          </div>
        </div>
        {(report || error) && (
          <div className="ae-live-report" aria-live="polite">
            <div className="ae-live-header">
              <strong>
                {error
                  ? "Live verification unavailable"
                  : allVerified
                    ? "All six live checks verified"
                    : "Some checks need attention"}
              </strong>
              {report && (
                <small>
                  Observed {new Date(report.observedAt).toLocaleString()}
                </small>
              )}
            </div>
            {error ? (
              <p>
                Unable to reach the verification service. Recorded receipts are
                still available; no live success is assumed.
              </p>
            ) : (
              report?.checks.map((check) => (
                <div className="ae-live-row" key={check.label}>
                  <span>
                    <strong>{check.label}</strong>
                    <small>{check.detail}</small>
                  </span>
                  <span
                    className={
                      check.status === "verified" ? "ae-pass" : "ae-fail"
                    }
                  >
                    {check.status}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
        <details className="ae-evidence-details">
          <summary>
            Inspect task, roles and commitments{" "}
            <SiteIcon name="right" size={17} />
          </summary>
          <div className="ae-evidence-details-body">
            <div>
              <strong>Client</strong>
              <code>{record.task.client}</code>
              <strong>Worker</strong>
              <code>{record.task.worker}</code>
              <strong>Verifier</strong>
              <code>{record.task.verifier}</code>
            </div>
            <div>
              <strong>Task SHA-256</strong>
              <code>{record.final.taskSha256}</code>
              <strong>Evidence SHA-256</strong>
              <code>{record.final.evidenceSha256}</code>
              <strong>Verdict SHA-256</strong>
              <code>{record.final.reportSha256}</code>
            </div>
          </div>
          <p>
            Wrong-evidence simulation rejected by contract (EvidenceMismatch).
            Not a broadcast transaction.
          </p>
          <a
            href={explorer + record.transactions[1].hash}
            target="_blank"
            rel="noreferrer"
            className="ae-inline-link"
          >
            Worker proof: {shortHash(record.transactions[1].hash)}{" "}
            <SiteIcon name="external" size={14} />
          </a>
        </details>
      </div>
      <p className="ae-disclosure">
        Recorded cases use disposable Testnet accounts controlled by one
        operator. The approved artifact was supplied through external stdin
        using ChatGPT after funding; the invalid case was a deterministic
        fixture. The selected verifier is trusted for the off-chain policy.
        Replay is illustrative; the read-only checker queries actual receipts
        and ledger state.
      </p>
    </section>
  );
}
