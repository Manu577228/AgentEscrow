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

import SiteIcon, { type IconName } from "./SiteIcon";

const phases: { label: string; icon: IconName; detail: string }[] = [
  { label: "Agent network", icon: "network", detail: "Client ↔ worker" },
  { label: "Commitment", icon: "hash", detail: "SHA-256" },
  { label: "Escrow", icon: "lock", detail: "Conditional custody" },
  { label: "Proof", icon: "proof", detail: "Exact-byte verification" },
  { label: "Settlement", icon: "release", detail: "Release or refund" },
];

function Robot({ x, variant }: { x: number; variant: "client" | "worker" }) {
  return (
    <g
      transform={`translate(${x} 142)`}
      className={`circuit-robot circuit-robot-${variant}`}
    >
      <g className="circuit-hover">
        <path
          d="M-56 127H56M-38 133H38"
          stroke="currentColor"
          strokeOpacity=".32"
          fill="none"
        />
        <path
          d="M-27 34 -43 51 -42 92 -20 111H20L42 92 43 51 27 34Z"
          fill="url(#circuit-metal)"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M-24 54H24L32 66 23 92H-23L-32 66Z"
          fill="#111315"
          stroke="currentColor"
          strokeOpacity=".6"
        />
        <path
          d="M0 58 14 66V82L0 90-14 82V66Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path
          d="M-6 74h12M0 68v12"
          stroke="currentColor"
          strokeWidth="1.5"
          className="circuit-heart"
        />
        <g
          className="circuit-arms"
          fill="url(#circuit-metal)"
          stroke="currentColor"
          strokeOpacity=".9"
        >
          <path d="M-45 48h-11l-17 20 7 27 10-2 3-17 10-14Z" />
          <path d="M45 48h11l17 20-7 27-10-2-3-17-10-14Z" />
        </g>
        <path d="M-15 34V24h30v10" fill="#111315" stroke="currentColor" />
        <path
          d="M-28-28H28L45-13V15L29 31h-58l-16-16v-28Z"
          fill="url(#circuit-metal)"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M-33-16H33L37-8V12L27 21h-54l-10-9V-8Z"
          fill="#0a0b0d"
          stroke="currentColor"
          strokeOpacity=".6"
        />
        <g className="circuit-eyes" fill="currentColor">
          <rect x="-24" y="-7" width="17" height="5" rx="2.5" />
          <rect x="7" y="-7" width="17" height="5" rx="2.5" />
        </g>
        <path
          d="M-11 12h22M-5 16H5"
          stroke="currentColor"
          strokeOpacity=".48"
          strokeLinecap="round"
        />
        <path d="M0-29v-17m-6 0h12" stroke="currentColor" strokeWidth="1.4" />
        <circle
          cx="0"
          cy="-48"
          r="3.2"
          fill="currentColor"
          className="circuit-heart"
        />
        <path
          d="M-47-5h-7v16h7m94-16h7v16h-7"
          fill="none"
          stroke="currentColor"
        />
      </g>
    </g>
  );
}

export default function AgentCircuit({
  scene,
  playing,
}: {
  scene: number;
  playing: boolean;
}) {
  const phase = phases[scene];
  return (
    <div
      className={`agent-circuit ${playing ? "circuit-playing" : ""} circuit-stage-${scene}`}
    >
      <div className="circuit-header">
        <span>
          <span className="circuit-indicator" /> Protocol visualization
        </span>
        <span>Illustrative</span>
      </div>
      <svg className="circuit-diagram" viewBox="0 0 520 330" aria-hidden="true">
        <defs>
          <linearGradient id="circuit-metal" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#454547" />
            <stop offset=".48" stopColor="#16191c" />
            <stop offset="1" stopColor="#29221e" />
          </linearGradient>
          <linearGradient id="circuit-aura" x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#f9773d" stopOpacity="0" />
            <stop offset=".5" stopColor="#f9773d" stopOpacity=".10" />
            <stop offset="1" stopColor="#f9773d" stopOpacity="0" />
          </linearGradient>
          <pattern
            id="circuit-grid"
            width="26"
            height="26"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M26 0H0v26"
              fill="none"
              stroke="#dfb28c"
              strokeOpacity=".09"
            />
          </pattern>
        </defs>
        <rect width="520" height="330" fill="url(#circuit-grid)" />
        <rect
          x="124"
          y="52"
          width="272"
          height="218"
          fill="url(#circuit-aura)"
        />
        <path
          d="M24 44H64V18m392 26h40V18M24 286h40v26m392-26h40v26"
          stroke="#d5ab85"
          strokeOpacity=".4"
          fill="none"
        />
        <path
          d="M194 88h-18v34m150-34h18v34M176 200v34h18m150-34v34h-18"
          stroke="#ffc79b"
          strokeOpacity=".32"
          fill="none"
        />
        <path
          d="M90 128h66l23 24h24M430 128h-66l-23 24h-24M90 217h66l23-24h24M430 217h-66l-23-24h-24"
          stroke="#946c52"
          strokeOpacity=".5"
          strokeWidth="1.6"
          fill="none"
        />
        <path
          className="circuit-signal circuit-signal-left"
          d="M90 128h66l23 24h24"
          stroke="#ffb67e"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          strokeDasharray="14 125"
        />
        <path
          className="circuit-signal circuit-signal-right"
          d="M430 217h-66l-23-24h-24"
          stroke="#69e4ae"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          strokeDasharray="14 125"
        />
        <Robot x={93} variant="client" />
        <Robot x={427} variant="worker" />
        <g transform="translate(260 161)" className="circuit-core">
          <path
            d="M0-59 51-30v60L0 59-51 30v-60Z"
            fill="#0e1113"
            stroke="#ffb67e"
            strokeWidth="1.7"
          />
          <path
            d="M0-59 51-30 0 0-51-30Z"
            fill="#e79356"
            fillOpacity=".13"
            stroke="#f9a369"
          />
          <path
            d="M0 0v59M-51-30 0 0l51-30"
            fill="none"
            stroke="#f9a369"
            strokeOpacity=".65"
          />
          <path
            d="M0-43 37-21v42L0 43-37 21v-42Z"
            fill="none"
            stroke="#ffba85"
            strokeDasharray="3 5"
          />
          <rect
            x="-24"
            y="-24"
            width="48"
            height="48"
            rx="5"
            fill="#101214"
            stroke="#ffba85"
            strokeOpacity=".85"
          />
        </g>
        <g
          fill="#c4b4a5"
          fontFamily="monospace"
          fontSize="10"
          textAnchor="middle"
        >
          <text x="93" y="300">
            CLIENT AGENT
          </text>
          <text x="427" y="300">
            WORKER AGENT
          </text>
          <text x="260" y="300">
            SOROBAN
          </text>
        </g>
        <path
          d="M63 310h60m277 0h55m-226 0h62"
          stroke="#bc916e"
          strokeOpacity=".4"
        />
        <g transform="translate(246 147)" className="circuit-core-icon">
          <SiteIcon name={phase.icon} size={28} />
        </g>
      </svg>
      <div className="circuit-footer">
        <span>
          <SiteIcon name={phase.icon} size={20} />
          <strong>{phase.label}</strong>
        </span>
        <span>{phase.detail}</span>
      </div>
    </div>
  );
}
