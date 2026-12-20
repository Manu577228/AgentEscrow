"use client";
import { useState } from "react";
import SiteIcon from "./SiteIcon";

const original = "AgentEscrow / Deliverable approved.";
const hash = async (s: string) =>
  new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
  );
const hex = (a: Uint8Array) =>
  Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
const ringAngles = Array.from({ length: 128 }, (_, i) => (i * 360) / 128);
function Ring({ bytes, label }: { bytes: Uint8Array | null; label: string }) {
  return (
    <div className="fracture-ring">
      <svg
        viewBox="0 0 200 200"
        role="img"
        aria-label={label + " digest visualization"}
      >
        <circle
          cx="100"
          cy="100"
          r="94"
          fill="none"
          stroke="#f9773d"
          strokeDasharray="1 5"
        />
        <circle
          cx="100"
          cy="100"
          r="79"
          fill="none"
          stroke="#f9773d"
          opacity=".3"
        />
        {ringAngles.map((angle, i) => {
          const v = bytes ? (bytes[i >> 2] >> (6 - 2 * (i % 4))) & 3 : 0;
          return (
            <path
              key={angle}
              d={`M100 13v${5 + v * 12}`}
              transform={`rotate(${angle} 100 100)`}
              stroke={v === 3 ? "#f5eee4" : "#ff9b5d"}
              opacity={bytes ? 0.35 + v * 0.2 : 0.15}
              strokeWidth="2"
            />
          );
        })}
        <path
          d="M100 73 123 86v28l-23 13-23-13V86Z"
          fill="#171512"
          stroke="#f9773d"
        />
        <path
          d="M91 95h18M91 105h18m-5-17-5 24m10-24-5 24"
          stroke="#ffba85"
          strokeWidth="1.45"
          opacity=".9"
        />
      </svg>
      <code>{bytes ? hex(bytes) : "Awaiting computation"}</code>
    </div>
  );
}
export default function HumanSeal({ digest: _digest }: { digest: string }) {
  const [a, setA] = useState<Uint8Array | null>(null);
  const [b, setB] = useState<Uint8Array | null>(null);
  const [changed, setChanged] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mutated, setMutated] = useState(false);
  async function run() {
    setBusy(true);
    setError("");
    try {
      const x = await hash(original),
        y = await hash(original.slice(0, -1) + "!");
      let n = 0;
      for (let i = 0; i < 32; i++) {
        let z = x[i] ^ y[i];
        while (z) {
          n += z & 1;
          z >>>= 1;
        }
      }
      setA(x);
      setB(y);
      setChanged(n);
      setMutated(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to compute digest.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      className="fracture"
      aria-label="Proof Fracture avalanche experiment"
    >
      <div className="fracture-head">
        <div>
          <p className="dark-eyebrow">
            <SiteIcon name="fracture" size={18} /> Proof Fracture
          </p>
          <h3>
            One byte.
            <br />
            <em>A different proof.</em>
          </h3>
        </div>
        <p>
          Change the final ASCII byte and observe the avalanche effect across a
          real 256-bit digest.
        </p>
      </div>
      <div className="fracture-visual">
        <div className="fracture-card">
          <div className="fracture-caption">
            <span>Original artifact</span>
            <span>SHA-256</span>
          </div>
          <Ring bytes={a} label="Original" />
          <code className="fracture-sample">{original}</code>
        </div>
        <div className="fracture-axis">
          <SiteIcon name="fracture" size={28} />
        </div>
        <div className="fracture-card">
          <div className="fracture-caption">
            <span>Mutated artifact</span>
            <span>SHA-256</span>
          </div>
          <Ring bytes={b} label="Mutated" />
          <code className="fracture-sample">
            {original.slice(0, -1)}
            <b>{mutated ? "!" : "."}</b>
          </code>
        </div>
      </div>
      <div className="fracture-bottom">
        <div className="fracture-result" role="status">
          <strong>{mutated ? changed + " / 256" : "— / 256"}</strong>
          <span>
            Hash bits changed{" "}
            {mutated ? "· " + ((changed / 256) * 100).toFixed(1) + "%" : ""}
          </span>
        </div>
        <button
          type="button"
          className="fracture-button"
          disabled={busy}
          onClick={() => {
            if (mutated) {
              setA(null);
              setB(null);
              setMutated(false);
              setChanged(0);
            } else void run();
          }}
        >
          <SiteIcon name={mutated ? "refresh" : "fracture"} size={19} />
          {busy
            ? "Computing…"
            : mutated
              ? "Reset experiment"
              : "Fracture the artifact"}
          <SiteIcon name="arrow" size={18} />
        </button>
      </div>
      {error && (
        <p role="alert" className="proof-message">
          {error}
        </p>
      )}
      <p className="fracture-note">
        Real browser-side SHA-256. Fixed public sample. No permissions or
        on-chain transaction.
      </p>
    </section>
  );
}
