"use client";

import { useState } from "react";
import DigestMatrix from "./DigestMatrix";
import HumanSeal from "./HumanSeal";
import LiveExecution from "./LiveExecution";
import SiteIcon, { type IconName } from "./SiteIcon";

const CONTRACT = "CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO";
const stages: { title: string; detail: string; icon: IconName }[] = [
  { title: "Agree", detail: "Commit exact bytes", icon: "hash" },
  { title: "Lock", detail: "Fund escrow", icon: "lock" },
  { title: "Prove", detail: "Match the artifact", icon: "proof" },
  { title: "Release", detail: "Settle or refund", icon: "release" },
];
const hex = (buffer: ArrayBuffer) =>
  Array.from(new Uint8Array(buffer), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");

export default function ProofToPayStudio() {
  const [artifact, setArtifact] = useState("");
  const [mode, setMode] = useState<"generate" | "verify">("generate");
  const [expected, setExpected] = useState("");
  const [digest, setDigest] = useState("");
  const match = !!digest && digest === expected.trim().toLowerCase();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [copyFeedback, setCopyFeedback] = useState(false);
  const byteCount = new TextEncoder().encode(artifact).length;

  function invalidate() {
    setDigest("");
    setMessage("");
    setCopyFeedback(false);
  }
  async function prepare() {
    setBusy(true);
    setMessage("");
    setCopyFeedback(false);
    try {
      const bytes = new TextEncoder().encode(artifact);
      if (!bytes.length)
        throw new Error("Enter your public deliverable first.");
      if (bytes.length > 65536)
        throw new Error("Maximum artifact size is 64 KiB.");
      if (mode === "verify" && !/^[a-fA-F0-9]{64}$/.test(expected.trim()))
        throw new Error("Enter a valid 64-character SHA-256 commitment.");
      setDigest(hex(await crypto.subtle.digest("SHA-256", bytes)));
      setMessage(
        mode === "verify"
          ? "Compared locally. No on-chain proof submitted."
          : "Generated locally. No wallet transaction submitted.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to generate commitment.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function copyDigest() {
    try {
      await navigator.clipboard.writeText(digest);
      setCopyFeedback(true);
      setMessage("SHA-256 commitment copied.");
    } catch {
      setMessage("Clipboard unavailable. Select and copy the hash manually.");
    }
  }

  return (
    <section
      id="proof-to-pay"
      className="proof-studio"
      aria-labelledby="proof-title"
    >
      <div className="proof-headline">
        <div className="proof-heading-block">
          <p className="eyebrow">
            <SiteIcon name="proof" size={17} /> The payment primitive
          </p>
          <h2 id="proof-title">
            Work.
            <br />
            <span>Proven.</span>
            <br />
            Paid.
          </h2>
        </div>
        <div className="proof-intro">
          <div className="proof-seal" aria-hidden="true">
            <SiteIcon name="proof" size={48} />
          </div>
          <h3>Payment follows evidence.</h3>
          <p>
            Proof-to-Pay turns exact-byte commitments into enforceable
            conditions. Explore the cryptography without connecting a wallet.
          </p>
          <a
            className="text-link"
            href={`https://stellar.expert/explorer/testnet/contract/${CONTRACT}`}
            target="_blank"
            rel="noreferrer"
          >
            View deployed contract <SiteIcon name="external" size={17} />
          </a>
        </div>
      </div>
      <div className="proof-track">
        {stages.map((stage, i) => (
          <div className="proof-track-item" key={stage.title}>
            <div className="stage-icon">
              <SiteIcon name={stage.icon} size={25} />
            </div>
            <div>
              <strong>{stage.title}</strong>
              <span>{stage.detail}</span>
            </div>
            {i < 3 && (
              <SiteIcon className="stage-next" name="right" size={17} />
            )}
          </div>
        ))}
      </div>
      <div id="proof-lab" className="proof-lab">
        <div className="proof-lab-intro">
          <p className="dark-eyebrow">
            <SiteIcon name="hash" size={18} /> Commitment lab
          </p>
          <h3>
            Make it
            <br />
            <i>verifiable.</i>
          </h3>
          <p>
            Hash the exact artifact. Then compare it against an agreed
            commitment. Your input stays in the browser.
          </p>
          <div className="proof-attributes">
            <span>
              <SiteIcon name="terminal" size={19} /> Local SHA-256
            </span>
            <span>
              <SiteIcon name="lock" size={19} /> No custody or transfer
            </span>
            <span>
              <SiteIcon name="proof" size={19} /> Exact-byte comparison
            </span>
          </div>
          <DigestMatrix digest={digest} />
        </div>
        <div className="proof-terminal">
          <div className="proof-terminal-top">
            <span>
              <SiteIcon name="terminal" size={18} /> Proof engine
            </span>
            <span className="local-status">
              <i /> Browser-side
            </span>
          </div>
          <fieldset className="proof-mode" aria-label="Proof engine mode">
            {(["generate", "verify"] as const).map((m) => (
              <button
                key={m}
                type="button"
                disabled={busy}
                aria-pressed={mode === m}
                onClick={() => {
                  setMode(m);
                  invalidate();
                }}
              >
                <SiteIcon
                  name={m === "generate" ? "hash" : "compare"}
                  size={23}
                />
                <div>
                  <strong>{m === "generate" ? "Commit" : "Verify"}</strong>
                  <span>
                    {m === "generate" ? "Create hash" : "Compare evidence"}
                  </span>
                </div>
              </button>
            ))}
          </fieldset>
          {mode === "verify" && (
            <div className="proof-expected">
              <label htmlFor="proof-expected">
                Expected SHA-256 commitment
              </label>
              <input
                id="proof-expected"
                value={expected}
                disabled={busy}
                onChange={(e) => {
                  setExpected(e.target.value);
                  invalidate();
                }}
                placeholder="Paste the 64-character commitment"
                spellCheck={false}
                autoComplete="off"
              />
              <small>{expected.trim().length} / 64 characters</small>
            </div>
          )}
          <div className="proof-input-label">
            <label htmlFor="proof-artifact">Public artifact text</label>
            <button
              type="button"
              disabled={busy}
              className="sample-button"
              onClick={() => {
                setArtifact("abc");
                invalidate();
              }}
            >
              Use sample <SiteIcon name="arrow" size={15} />
            </button>
          </div>
          <textarea
            id="proof-artifact"
            rows={5}
            disabled={busy}
            value={artifact}
            onChange={(e) => {
              setArtifact(e.target.value);
              invalidate();
            }}
            placeholder="Enter the exact artifact text to commit…"
            spellCheck={false}
          />
          <div className="proof-input-foot">
            <span>UTF-8 · Max 64 KiB</span>
            <span>{byteCount.toLocaleString()} bytes</span>
          </div>
          <button
            className="proof-generate"
            type="button"
            disabled={
              busy ||
              !artifact.length ||
              byteCount > 65536 ||
              (mode === "verify" && !/^[a-fA-F0-9]{64}$/.test(expected.trim()))
            }
            onClick={prepare}
          >
            <span>
              <SiteIcon
                name={mode === "verify" ? "compare" : "hash"}
                size={20}
              />
              {busy
                ? "Computing…"
                : mode === "verify"
                  ? "Verify exact bytes"
                  : "Generate commitment"}
            </span>
            <SiteIcon name="arrow" size={20} />
          </button>
          {byteCount > 65536 && (
            <p className="proof-message" role="alert">
              Maximum artifact size is 64 KiB.
            </p>
          )}
          <div className="proof-result">
            <div className="proof-result-label">
              <span>SHA-256 digest</span>
              <span>
                {digest
                  ? mode === "verify"
                    ? "Comparison complete"
                    : "Commitment generated"
                  : "Awaiting input"}
              </span>
            </div>
            {digest ? (
              <>
                <code>{digest}</code>
                <button
                  type="button"
                  className="proof-copy"
                  onClick={copyDigest}
                >
                  <SiteIcon name={copyFeedback ? "check" : "copy"} size={17} />
                  {copyFeedback ? "Copied" : "Copy hash"}
                </button>
              </>
            ) : (
              <p className="proof-empty">
                The 64-character digest will appear here.
              </p>
            )}
          </div>
          {mode === "verify" && digest && (
            <div
              className={`proof-verdict ${match ? "is-match" : "is-mismatch"}`}
              role="status"
            >
              <SiteIcon name={match ? "proof" : "close"} size={38} />
              <div>
                <small>Local comparison</small>
                <strong>{match ? "Match" : "Mismatch"}</strong>
                <p>
                  {match
                    ? "The artifact matches the supplied commitment."
                    : "The artifact does not match the supplied commitment."}
                </p>
              </div>
            </div>
          )}
          {message && (
            <p className="proof-message" role="status">
              {message}
            </p>
          )}
        </div>
      </div>
      <HumanSeal
        key={mode === "verify" && match ? digest : "unverified"}
        digest={mode === "verify" && match ? digest : ""}
      />
      <LiveExecution digest={digest} artifact={artifact} />
      <p className="proof-colophon">
        <SiteIcon name="info" size={16} /> Local hashing supports up to 64 KiB;
        on-chain proof submission is limited to 4 KiB. Local proof demonstrates
        byte equality, not payment or work quality. Testnet execution is
        optional.
      </p>
    </section>
  );
}
