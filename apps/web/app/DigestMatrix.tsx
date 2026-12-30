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

import { useState } from "react";
import SiteIcon from "./SiteIcon";

const traces = [0, 90, 180, 270];
const contacts = ["north", "east", "south", "west"];

function CircuitBoard() {
  return (
    <svg
      className="matrix-traces"
      viewBox="-180 -125 360 250"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      fill="none"
    >
      {traces.map((angle) => (
        <g
          key={angle}
          transform={`rotate(${angle})`}
          stroke="currentColor"
          strokeWidth=".85"
        >
          <path d="M42 -30H94L122 -58H186M42 -21H100L121 -42H154M42 -12H109L124 -27H186M42 -3H145M42 6H120L132 18H186M42 15H110L137 42H186M42 24H102L130 52V77M42 33H98L119 54V91" />
          <path
            className="matrix-pulse"
            d="M186 -58H122L94 -30H42M42 15H110L137 42H186"
            strokeWidth="1.7"
            strokeDasharray="9 150"
          />
          <circle cx="154" cy="-42" r="2.5" />
          <circle cx="145" cy="-3" r="2.5" />
          <circle cx="130" cy="77" r="2.5" />
          <circle cx="119" cy="91" r="2.5" />
        </g>
      ))}
    </svg>
  );
}

function Bits({ digest }: { digest: string }) {
  return (
    <svg viewBox="0 0 192 192" className="matrix-grid" aria-hidden="true">
      {Array.from(digest, (digit, index) => {
        const nibble = Number.parseInt(digit, 16);
        const x = (index % 4) * 48;
        const y = Math.floor(index / 4) * 12;
        return (
          <g key={`${x}:${y}`} transform={`translate(${x} ${y})`}>
            {[8, 4, 2, 1].map((mask, i) => (
              <rect
                key={mask}
                x={i * 12 + 1}
                y="1"
                width="10"
                height="10"
                rx="1.5"
                className={nibble & mask ? "matrix-one" : "matrix-zero"}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export default function DigestMatrix({ digest }: { digest: string }) {
  const [paused, setPaused] = useState(false);
  return (
    <div
      className={`digest-matrix ${digest ? "digest-ready" : ""}`}
      data-paused={paused}
    >
      <div className="matrix-topline">
        <span>SHA-256 bit map</span>
        <span>{digest ? "256 bits" : "Awaiting digest"}</span>
      </div>
      <div className="matrix-content">
        <CircuitBoard />
        <div className="matrix-chip" aria-hidden="true">
          <div className="matrix-socket">
            {contacts.map((side) => (
              <span key={side} className={`matrix-pins pins-${side}`} />
            ))}
          </div>
          <div className="matrix-conductor" />
          <div className="matrix-die">
            {digest ? (
              <Bits digest={digest} />
            ) : (
              <SiteIcon name="hash" className="chip-symbol" />
            )}
          </div>
        </div>
        {!digest && (
          <button
            type="button"
            className="matrix-pause"
            aria-label={
              paused ? "Play processor animation" : "Pause processor animation"
            }
            onClick={() => setPaused(!paused)}
          >
            <SiteIcon name={paused ? "play" : "pause"} size={15} />
          </button>
        )}
      </div>
      <div className="matrix-info">
        {digest ? (
          <>
            <span className="matrix-tag">
              <i />1 bit
            </span>
            <span className="matrix-tag">
              <i />0 bit
            </span>
            <code>{digest.slice(0, 8)}…</code>
          </>
        ) : (
          <span>Generate a commitment to see its bits.</span>
        )}
      </div>
    </div>
  );
}
