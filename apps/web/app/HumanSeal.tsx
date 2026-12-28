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
import SiteIcon from "./SiteIcon";

const original = "AgentEscrow / Deliverable approved.";
const hash = async (s: string) =>
  new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
  );
const hex = (a: Uint8Array) =>
  Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
const bitPositions = Array.from({ length: 256 }, (_, bit) => bit);
function BitField({
  bytes,
  against,
  label,
}: {
  bytes: Uint8Array | null;
  against?: Uint8Array | null;
  label: string;
}) {
  return (
    <div className="fracture-bitfield">
      <svg
        viewBox="0 0 176 176"
        role="img"
        aria-label={label + " 256-bit digest matrix"}
      >
        <rect
          x="1"
          y="1"
          width="174"
          height="174"
          rx="5"
          fill="#101214"
          stroke="#8d6348"
          strokeOpacity=".5"
        />
        {bitPositions.map((bit) => {
          const set = bytes ? (bytes[bit >> 3] >> (7 - (bit % 8))) & 1 : 0;
          const changed = Boolean(
            bytes &&
              against &&
              ((bytes[bit >> 3] ^ against[bit >> 3]) >> (7 - (bit % 8))) & 1,
          );
          return (
            <rect
              key={bit}
              x={8 + (bit % 16) * 10}
              y={8 + Math.floor(bit / 16) * 10}
              width="7.4"
              height="7.4"
              rx=".8"
              fill={set ? "#ffbc8d" : "#292521"}
              stroke={changed ? "#6af3d4" : "none"}
              strokeWidth={changed ? 1.15 : 0}
              opacity={bytes ? 1 : 0.52}
            />
          );
        })}
      </svg>
      <code>{bytes ? hex(bytes) : "Awaiting computation"}</code>
      {bytes && against && (
        <small className="fracture-bit-legend">
          <i /> Outline indicates a changed bit
        </small>
      )}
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
          <BitField bytes={a} label="Original" />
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
          <BitField bytes={b} against={a} label="Mutated" />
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
