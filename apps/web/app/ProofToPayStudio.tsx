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
import {
  decodePublicArtifact,
  MAX_LOCAL_ARTIFACT_BYTES,
  MAX_ONCHAIN_ARTIFACT_BYTES,
} from "./artifact-import";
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
  const [importedName, setImportedName] = useState("");
  const byteCount = new TextEncoder().encode(artifact).length;
  const executionDigest = mode === "verify" && !match ? "" : digest;
  const onchainReady =
    !!executionDigest &&
    byteCount > 0 &&
    byteCount <= MAX_ONCHAIN_ARTIFACT_BYTES;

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
      if (bytes.length > MAX_LOCAL_ARTIFACT_BYTES)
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
  async function importArtifact(file: File) {
    setBusy(true);
    setMessage("");
    try {
      if (file.size > MAX_LOCAL_ARTIFACT_BYTES)
        throw Error("Choose a UTF-8 text file of at most 64 KiB.");
      const value = decodePublicArtifact(
        new Uint8Array(await file.arrayBuffer()),
      );
      invalidate();
      setArtifact(value);
      setImportedName(file.name);
      setMessage(
        "Imported locally with exact UTF-8 bytes preserved. No upload or transaction.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to read the selected file.",
      );
    } finally {
      setBusy(false);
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
            <SiteIcon name="proof" size={17} /> Escrow workspace
          </p>
          <h2 id="proof-title">
            Proof-to-<span>Pay.</span>
          </h2>
          <p className="proof-workspace-caption">
            Create a commitment, fund an agreement, then verify or recover it.
          </p>
        </div>
        <div className="proof-intro">
          <div
            className={`workspace-readiness ${onchainReady ? "is-ready" : ""}`}
            role="status"
          >
            <SiteIcon name={onchainReady ? "check" : "hash"} size={21} />
            <span>
              {onchainReady
                ? "Commitment ready for Testnet"
                : mode === "verify" && digest && !match
                  ? "Comparison mismatch · review the artifact"
                  : digest
                    ? "Local digest · exceeds on-chain byte limit"
                    : "No commitment generated"}
            </span>
          </div>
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
      <nav className="proof-track" aria-label="Agreement workflow">
        {stages.map((stage, i) => (
          <a
            href={
              i === 0
                ? "#proof-lab"
                : i === 1
                  ? "#live-execution"
                  : "#escrow-lifecycle"
            }
            className={`proof-track-item ${i === 0 && digest ? "stage-complete" : ""}`}
            key={stage.title}
          >
            <div className="stage-icon">
              <SiteIcon
                name={i === 0 && digest ? "check" : stage.icon}
                size={25}
              />
            </div>
            <div>
              <strong>{stage.title}</strong>
              <span>{stage.detail}</span>
            </div>
            {i < 3 && (
              <SiteIcon className="stage-next" name="right" size={17} />
            )}
          </a>
        ))}
      </nav>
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
            <div className="artifact-tools">
              <label className="artifact-file-button">
                <SiteIcon name="bytes" size={15} /> Import file
                <input
                  type="file"
                  accept="text/*,.txt,.md,.json,.csv,.html,.css,.js,.ts,.xml,.yaml,.yml"
                  disabled={busy}
                  aria-label="Import public UTF-8 artifact"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) void importArtifact(file);
                  }}
                />
              </label>
              <button
                type="button"
                disabled={busy}
                className="sample-button"
                onClick={() => {
                  setArtifact("abc");
                  setImportedName("");
                  invalidate();
                }}
              >
                Use sample <SiteIcon name="arrow" size={15} />
              </button>
            </div>
          </div>
          {importedName && (
            <p className="artifact-origin">
              <SiteIcon name="bytes" size={15} /> {importedName} · exact bytes
              preserved until edited
            </p>
          )}
          <textarea
            id="proof-artifact"
            rows={5}
            disabled={busy}
            value={artifact}
            onChange={(e) => {
              setArtifact(e.target.value);
              setImportedName("");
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
              byteCount > MAX_LOCAL_ARTIFACT_BYTES ||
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
          {byteCount > MAX_LOCAL_ARTIFACT_BYTES && (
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
                <div className="digest-actions">
                  <button
                    type="button"
                    className="proof-copy"
                    onClick={copyDigest}
                  >
                    <SiteIcon
                      name={copyFeedback ? "check" : "copy"}
                      size={17}
                    />
                    {copyFeedback ? "Copied" : "Copy hash"}
                  </button>
                  {mode === "generate" && (
                    <button
                      type="button"
                      className="proof-copy"
                      onClick={() => {
                        setExpected(digest);
                        setMode("verify");
                        invalidate();
                      }}
                    >
                      <SiteIcon name="compare" size={17} /> Verify this hash
                    </button>
                  )}
                  {onchainReady && (
                    <a className="proof-next" href="#live-execution">
                      Continue to funding <SiteIcon name="arrow" size={17} />
                    </a>
                  )}
                </div>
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
      <LiveExecution digest={executionDigest} artifact={artifact} />
      <HumanSeal
        key={mode === "verify" && match ? digest : "unverified"}
        digest={mode === "verify" && match ? digest : ""}
      />
      <p className="proof-colophon">
        <SiteIcon name="info" size={16} /> Local hashing supports up to 64 KiB;
        on-chain proof submission is limited to 4 KiB. Local proof demonstrates
        byte equality, not payment or work quality. Testnet execution is
        optional.
      </p>
    </section>
  );
}
