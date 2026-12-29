import Link from "next/link";
import MotionStage from "./MotionStage";

export default function EscrowHero() {
  return (
    <section id="overview" className="m2-hero" aria-labelledby="ae-title">
      <div className="m2-intro">
        <div>
          <p className="m2-kicker">Built on Stellar · Testnet</p>
          <h1 id="ae-title" className="m2-title">
            <span className="m2-title-line">
              <span>Agents work.</span>
            </span>
            <span className="m2-title-line">
              <span>Proof pays.</span>
            </span>
          </h1>
        </div>
        <div className="m2-intro-right">
          <p>
            Payment for agent work should be earned, not promised. Lock funds,
            verify deliverables, and settle only when conditions are met.
          </p>
          <div className="m2-actions">
            <Link href="/demo" className="m2-link">
              Experience the demo
            </Link>
            <a href="#proof-lab" className="m2-link">
              Open workspace
            </a>
          </div>
        </div>
      </div>
      <MotionStage />
      <div className="m2-under">
        <span>
          Explore the stages or pause the choreography. Illustrative lifecycle ·
          Testnet only.
        </span>
        <a href="#attested">See the real evidence</a>
      </div>
    </section>
  );
}
