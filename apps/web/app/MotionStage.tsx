"use client";

import { useEffect, useRef, useState } from "react";
import {
  type AttestedCase,
  attestedRecords,
  explorer,
  formatExact,
  reconcile,
  shortHash,
} from "./attested-records";
import SiteIcon, { type IconName } from "./SiteIcon";

const stages = [
  { label: "Fund", icon: "wallet" },
  { label: "Deliver", icon: "bytes" },
  { label: "Verify", icon: "proof" },
  { label: "Resolve", icon: "release" },
] as const;

type Direction = "right" | "left" | "none";

function Rail({
  direction,
  type,
  label,
}: {
  direction: Direction;
  type: "payment" | "evidence";
  label: string;
}) {
  const icon = type === "payment" ? "wallet" : "bytes";
  return (
    <div
      className={`journey-rail journey-rail-${type}`}
      data-direction={direction}
      aria-hidden="true"
    >
      <span className="journey-rail-label">{label}</span>
      <span className="journey-rail-track" />
      {direction !== "none" && (
        <span className="journey-packet" key={direction + type}>
          <SiteIcon name={icon} size={14} />
        </span>
      )}
      <span className="journey-rail-arrow">
        <SiteIcon name={direction === "left" ? "left" : "right"} size={13} />
      </span>
    </div>
  );
}

function Actor({
  actorName,
  icon,
  status,
  active,
  variant,
}: {
  actorName: string;
  icon: IconName;
  status: string;
  active: boolean;
  variant: "client" | "agent";
}) {
  return (
    <div className={`journey-node journey-${variant}`} data-active={active}>
      <span className="journey-node-icon">
        <SiteIcon name={icon} size={27} />
      </span>
      <strong>{actorName}</strong>
      <span className="journey-node-status">{status}</span>
    </div>
  );
}

export default function MotionStage() {
  const stageRef = useRef<HTMLElement>(null);
  const [scenario, setScenario] = useState<AttestedCase>("approve");
  const [stage, setStage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const valid = scenario === "approve";
  const record = attestedRecords[scenario];
  const result = reconcile(record);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setPaused(preference.matches);
    change();
    preference.addEventListener("change", change);
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(node);
    return () => {
      preference.removeEventListener("change", change);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!visible || paused) return;
    const timer = window.setInterval(
      () => setStage((current) => (current + 1) % stages.length),
      5200,
    );
    return () => window.clearInterval(timer);
  }, [visible, paused]);

  const descriptions = [
    {
      title: "The client locks the reward.",
      text: "0.1 Testnet XLM goes into Soroban escrow before the agent begins the invoice reconciliation task.",
      state: "FUNDED",
    },
    {
      title: "The agent delivers its result.",
      text: "The agent returns the invoice calculation and commits the exact artifact digest. The reward stays locked.",
      state: "SUBMITTED",
    },
    {
      title: valid ? "The numbers match." : "One stroop is wrong.",
      text: valid
        ? "The designated verifier recomputes the invoice totals, checks the committed evidence, and approves the result."
        : "The designated verifier recomputes the invoice totals and rejects the result because the submitted amount is different.",
      state: valid ? "APPROVED" : "REJECTED BY VERIFIER",
    },
    {
      title: valid ? "The agent is paid." : "The client gets a refund.",
      text: valid
        ? "Soroban enforces the approved verdict and releases the locked reward to the agent."
        : "Soroban enforces the rejected verdict and returns the locked reward to the client.",
      state: record.final.status.toUpperCase(),
    },
  ];
  const current = descriptions[stage];
  const leftDirection: Direction =
    stage === 0 ? "right" : stage === 3 && !valid ? "left" : "none";
  const rightDirection: Direction =
    stage === 1 ? "left" : stage === 3 && valid ? "right" : "none";
  const failure = !valid && stage >= 2;

  function selectStage(index: number) {
    setStage(index);
    setPaused(true);
  }

  return (
    <section
      ref={stageRef}
      className="journey"
      data-stage={stage}
      data-failure={failure}
      data-playing={visible && !paused}
      aria-labelledby="journey-title"
    >
      <div className="journey-top">
        <div className="journey-label">
          <span className="journey-live-dot" />
          Recorded Testnet lifecycle
        </div>
        <fieldset className="journey-scenarios" aria-label="Recorded outcome">
          <button
            type="button"
            aria-pressed={valid}
            onClick={() => {
              setScenario("approve");
              setPaused(true);
            }}
          >
            <SiteIcon name="check" size={16} />
            Valid result
          </button>
          <button
            type="button"
            aria-pressed={!valid}
            onClick={() => {
              setScenario("reject");
              setPaused(true);
            }}
          >
            <SiteIcon name="close" size={16} />
            Invalid result
          </button>
        </fieldset>
      </div>

      <div className="journey-explainer" key={stage + scenario}>
        <div>
          <h2 id="journey-title">{current.title}</h2>
          <p>{current.text}</p>
        </div>
        <div className="journey-state">
          <SiteIcon name={failure ? "close" : "activity"} size={17} />
          {current.state}
        </div>
      </div>

      <div className="journey-board">
        <div className="journey-actors">
          <Actor
            actorName="Client"
            icon="wallet"
            status={stage === 3 && !valid ? "Refund received" : "Funds task"}
            active={stage === 0 || (stage === 3 && !valid)}
            variant="client"
          />
          <Rail
            direction={leftDirection}
            type="payment"
            label={stage === 3 && !valid ? "Refund" : "Fund"}
          />
          <div className="journey-node journey-escrow" data-active="true">
            <div className="journey-lock">
              <SiteIcon name={stage === 3 ? "check" : "lock"} size={27} />
            </div>
            <strong>Soroban escrow</strong>
            <div className="journey-amount">
              {stage === 3 ? "0.0" : "0.1"} <small>XLM</small>
            </div>
            <span className="journey-node-status">
              {stage === 3 ? "No funds locked" : "Locked reward"}
            </span>
          </div>
          <Rail
            direction={rightDirection}
            type={stage === 1 ? "evidence" : "payment"}
            label={stage === 1 ? "Send hash" : "Release"}
          />
          <Actor
            actorName="Worker agent"
            icon="cpu"
            status={stage === 3 && valid ? "Reward received" : "Delivers work"}
            active={stage === 1 || (stage === 3 && valid)}
            variant="agent"
          />
        </div>
        <div className="journey-verifier-rail" data-active={stage === 2}>
          <span />
          <SiteIcon name="up" size={15} />
          <i />
        </div>
        <div
          className="journey-verifier"
          data-active={stage === 2 || stage === 3}
        >
          <div className="journey-verifier-head">
            <span className="journey-node-icon">
              <SiteIcon name="proof" size={22} />
            </span>
            <div>
              <strong>Designated verifier</strong>
              <span>Independent invoice policy check</span>
            </div>
            <div className="journey-verdict">
              {stage < 2 ? (
                <>
                  <SiteIcon name="clock" size={15} /> Pending
                </>
              ) : (
                <>
                  <SiteIcon name={valid ? "check" : "close"} size={15} />
                  {valid ? "Match" : "Mismatch"}
                </>
              )}
            </div>
          </div>
          <div className="journey-report">
            <div>
              <span>Expected outstanding</span>
              <strong className="journey-value">
                {formatExact(result.expected)}
              </strong>
            </div>
            <div className="journey-compare" aria-hidden="true">
              {stage >= 2 ? (valid ? "=" : "≠") : "·"}
            </div>
            <div>
              <span>Submitted outstanding</span>
              <strong className="journey-value">
                {stage >= 1 ? formatExact(result.received) : "Awaiting result"}
              </strong>
            </div>
          </div>
          <div className="journey-report-note">
            <span>
              Exact integer stroops · {record.task.invoices.length} invoices
            </span>
            {stage >= 1 && (
              <span title={record.final.evidenceSha256}>
                SHA-256 {shortHash(record.final.evidenceSha256)}
              </span>
            )}
          </div>
        </div>
        <div className="journey-receipt-slot">
          {stage === 3 ? (
            <a
              className="journey-receipt"
              href={explorer + record.transactions[2].hash}
              target="_blank"
              rel="noreferrer"
            >
              <SiteIcon name="check" size={16} />
              {valid
                ? "0.1 XLM released to worker"
                : "0.1 XLM returned to client"}
              <span>
                View actual receipt <SiteIcon name="external" size={14} />
              </span>
            </a>
          ) : (
            <span>
              The reward stays locked until Soroban enforces the verdict.
            </span>
          )}
        </div>
      </div>

      <div className="journey-controls">
        <fieldset
          className="journey-steps"
          aria-label="Payment lifecycle steps"
        >
          {stages.map((item, index) => (
            <button
              key={item.label}
              type="button"
              className="journey-step"
              aria-pressed={stage === index}
              data-complete={stage > index}
              onClick={() => selectStage(index)}
            >
              <SiteIcon name={item.icon} size={19} />
              <span>{item.label}</span>
              <i key={stage === index ? scenario + stage : item.label} />
            </button>
          ))}
        </fieldset>
        <button
          className="journey-pause"
          type="button"
          onClick={() => setPaused((current) => !current)}
          aria-label={
            paused
              ? "Play automatic walkthrough"
              : "Pause automatic walkthrough"
          }
        >
          <SiteIcon name={paused ? "play" : "pause"} size={17} />
          <span>{paused ? "Play" : "Pause"}</span>
        </button>
      </div>
    </section>
  );
}
