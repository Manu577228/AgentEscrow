import record from "./ai-settlement-evidence.json";
import SiteIcon from "./SiteIcon";

const details = [
  ["Worker", record.model],
  ["SHA-256", record.artifactSha256],
  ["Funding transaction", record.transactions[0].hash],
  ["Public artifact", `${record.artifactBytes} bytes`],
  ["Settlement transaction", record.transactions[1].hash],
];

// Offset each curve independently to form a continuous engraved wave.
const engraving = Array.from({ length: 54 }, (_, n) => {
  const y = n * 4;
  return `M-20 ${66 + y} C140 ${370 - y * 0.6} 252 ${-136 + y * 2.1} 540 ${180 - y * 0.75}`;
});

export default function EscrowPass({
  scene,
  label,
}: {
  scene: number;
  label: string;
}) {
  const [field, value] = details[scene];
  return (
    <div className="pass-stage" aria-hidden="true">
      <div className="pass-tilt">
        <div className="pass-body" key={label}>
          {[-2, -1, 0, 1, 2].map((z) => (
            <div
              key={z}
              className="pass-edge"
              style={{ transform: `translateZ(${z}px)` }}
            />
          ))}
          <div className="pass-face pass-front">
            <svg
              className="pass-lines"
              viewBox="0 0 500 310"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.85"
              aria-hidden="true"
            >
              {engraving.map((d) => (
                <path d={d} key={d} />
              ))}
            </svg>
            <div className="pass-brand">
              <SiteIcon name="mark" />
              AgentEscrow
            </div>
            <span className="pass-series">0{scene + 1} / 05</span>
            <div className="pass-emblem">
              <svg
                aria-hidden="true"
                viewBox="-52 -52 104 104"
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
              >
                <g transform="rotate(-28)">
                  <path d="M-36 -7 A37 37 0 0 1 36 -7 M-51 -7 H51 M36 7 A37 37 0 0 1 -36 7 M-51 7 H51" />
                </g>
              </svg>
            </div>
            <div className="pass-stage-name">
              <small>Stellar Testnet</small>
              {label}
            </div>
          </div>
          <div className="pass-face pass-back">
            <div className="pass-brand">
              <SiteIcon name="proof" />
              Recorded escrow
            </div>
            <span className="pass-series">TESTNET</span>
            <div className="pass-amount">
              {Number(record.amountStroops) / 1e7} <span>XLM</span>
            </div>
            <div className="pass-data">
              <small>{field}</small>
              {value.length > 30
                ? `${value.slice(0, 14)}…${value.slice(-12)}`
                : value}
            </div>
            <SiteIcon name="mark" />
          </div>
        </div>
      </div>
    </div>
  );
}
