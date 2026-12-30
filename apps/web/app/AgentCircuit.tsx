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

function Agent({ variant }: { variant: "client" | "worker" }) {
  return (
    <div className={`station station-${variant}`}>
      <div className="station-pad" />
      <div className="agent-float">
        <div className="agent-torso">
          <SiteIcon name={variant === "client" ? "wallet" : "code"} />
        </div>
        <div className="agent-helmet">
          <div className="agent-antenna" />
          <div className="agent-shell" />
          <div className="agent-glass">
            <div className="agent-eyes" />
          </div>
          <div className="agent-ear" />
        </div>
      </div>
      <span>{variant} agent</span>
    </div>
  );
}

function Vault({ icon, scene }: { icon: IconName; scene: number }) {
  return (
    <div className="station station-vault">
      <div className="station-pad" />
      <div className="vault-float">
        <div
          className="vault-turn"
          style={{ transform: `rotateY(${scene * 90}deg)` }}
        >
          <div className="vault-spin">
            {["front", "right", "back", "left", "top", "bottom"].map((side) => (
              <div key={side} className={`vault-face vault-${side}`}>
                <SiteIcon
                  name={side === "top" || side === "bottom" ? "mark" : icon}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      <span>Soroban</span>
    </div>
  );
}

function Signals() {
  return (
    <svg
      className="protocol-links"
      viewBox="0 0 100 60"
      fill="none"
      aria-hidden="true"
    >
      {["client", "worker"].map((variant, index) => (
        <g
          key={variant}
          className={`link-${variant}`}
          transform={index ? "translate(100 0) scale(-1 1)" : undefined}
        >
          <path
            d="M17 43H30L34 39H50M17 45H31L35 41H50"
            stroke="currentColor"
            opacity=".34"
            strokeWidth=".18"
          />
          <path
            d="M19 22H31L34 25H48"
            stroke="currentColor"
            opacity=".44"
            strokeWidth=".24"
          />
          <path
            className="signal"
            d="M19 22H31L34 25H48"
            stroke="currentColor"
            strokeWidth=".6"
            strokeLinecap="round"
            strokeDasharray="4 26"
            pathLength="30"
          />
          <circle cx="31" cy="22" r=".68" fill="currentColor" />
          <circle cx="34" cy="25" r=".52" fill="currentColor" />
        </g>
      ))}
    </svg>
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
      <div className="protocol-stage" aria-hidden="true">
        <Signals />
        <Agent variant="client" />
        <Vault icon={phase.icon} scene={scene} />
        <Agent variant="worker" />
      </div>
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
