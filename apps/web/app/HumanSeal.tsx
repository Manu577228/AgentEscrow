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
import { useEffect, useState } from "react";
import SiteIcon from "./SiteIcon";

const original = "AgentEscrow / Deliverable approved.";
const hash = async (s: string) =>
  new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
  );
const hex = (a: Uint8Array) =>
  Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
const cells = Array.from(
  { length: 256 },
  (_, i) => `M${(i % 16) * 10 + 1} ${Math.floor(i / 16) * 10 + 1}h8v8h-8Z`,
);
const grid = cells.join("");
function BitField({
  bytes,
  against,
  label,
}: {
  bytes: Uint8Array | null;
  against?: Uint8Array | null;
  label: string;
}) {
  // Use one path per layer, keeping the same row-major, high-bit-first order in both views.
  let ones = "";
  let changedZeros = "";
  let changedOnes = "";
  if (bytes) {
    cells.forEach((cell, i) => {
      const index = i >> 3;
      const mask = 128 >> (i % 8);
      if (bytes[index] & mask) ones += cell;
      if (against && (bytes[index] ^ against[index]) & mask) {
        if (bytes[index] & mask) changedOnes += cell;
        else changedZeros += cell;
      }
    });
  }
  return (
    <div className="fracture-bitfield">
      <div className="digest-stage">
        <div className="digest-board">
          <svg
            className="digest-base"
            viewBox="0 0 160 160"
            role="img"
            aria-label={`${label} 256-bit digest matrix`}
          >
            <path d={grid} fill="#413730" stroke="#675346" strokeWidth=".55" />
            <path
              d={changedZeros}
              stroke="#6af3d4"
              strokeWidth="1.4"
              fill="none"
            />
          </svg>
          {ones && (
            <div className="digest-relief" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((level) => (
                <svg
                  key={level}
                  viewBox="0 0 160 160"
                  style={{ transform: `translateZ(${level * 0.42}cqw)` }}
                  aria-hidden="true"
                >
                  <path
                    d={ones}
                    fill={level === 4 ? "#ffb779" : "#a45121"}
                    stroke={level === 4 ? "#ffe3bc" : "#944823"}
                    strokeWidth=".55"
                  />
                  {level === 4 && (
                    <path
                      d={changedOnes}
                      stroke="#6af3d4"
                      strokeWidth="1.4"
                      fill="none"
                    />
                  )}
                </svg>
              ))}
            </div>
          )}
        </div>
      </div>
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
  const [flat, setFlat] = useState(false);
  const [mutated, setMutated] = useState(false);
  useEffect(() => {
    let active = true;
    hash(original).then(
      (bytes) => {
        if (active) setA(bytes);
      },
      () => {
        if (active) setError("Unable to compute the sample digest.");
      },
    );
    return () => {
      active = false;
    };
  }, []);
  async function run() {
    setBusy(true);
    setError("");
    try {
      const x = a ?? (await hash(original)),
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
      id="proof-fracture"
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
      <div className="fracture-toolbar">
        <span>
          <i />1 bit
        </span>
        <span>
          <i />0 bit
        </span>
        {mutated && (
          <span>
            <i />
            Changed bit
          </span>
        )}
        <button
          type="button"
          aria-pressed={flat}
          onClick={() => setFlat(!flat)}
        >
          <SiteIcon name={flat ? "mark" : "layers"} size={16} /> Flat view
        </button>
      </div>
      <div className="fracture-visual" data-flat={flat}>
        <div className="fracture-card">
          <div className="fracture-caption">
            <span>Original artifact</span>
            <span>SHA-256</span>
          </div>
          <BitField bytes={a} label="Original" />
          <code className="fracture-sample">{original}</code>
        </div>
        <div className="fracture-axis">
          <SiteIcon name="fracture" size={28} />
        </div>
        <div className="fracture-card">
          <div className="fracture-caption">
            <span>{mutated ? "Mutated artifact" : "Before change"}</span>
            <span>SHA-256</span>
          </div>
          <BitField
            key={mutated ? "after" : "before"}
            bytes={b ?? a}
            against={b ? a : null}
            label={mutated ? "Mutated" : "Before change"}
          />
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
