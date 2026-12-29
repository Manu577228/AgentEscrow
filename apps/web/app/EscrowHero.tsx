import Link from "next/link";
import SiteIcon from "./SiteIcon";

export default function EscrowHero() {
  return (
    <section id="overview" className="ae-hero" aria-labelledby="ae-title">
      <div className="ae-hero-copy">
        <div className="ae-overline">
          <span className="ae-online-dot" />
          Built on Stellar · Testnet
        </div>
        <h1 id="ae-title">
          Agents work.
          <br />
          <span>Proof pays.</span>
        </h1>
        <p className="ae-hero-description">
          The payment protocol for verifiable agent work. Lock funds, verify
          deliverables, and settle only when the agreed conditions are met.
        </p>
        <div className="ae-actions">
          <Link href="/demo" className="ae-button ae-button-primary">
            Experience the demo <SiteIcon name="arrow" size={21} />
          </Link>
          <a href="#proof-lab" className="ae-button ae-button-secondary">
            Open workspace <SiteIcon name="external" size={19} />
          </a>
        </div>
        <div className="ae-hero-meta">
          <SiteIcon name="lock" size={18} />
          Testnet-only · Non-custodial wallet signing
        </div>
      </div>
      <div className="ae-hero-visual">
        <div className="ae-visual-top">
          <div>
            <span className="ae-visual-label">SOROBAN / ESCROW</span>
            <strong>Attested settlement</strong>
          </div>
          <span className="ae-visual-chip">
            <span /> Recorded
          </span>
        </div>
        <div className="ae-orbit-stage" aria-hidden="true">
          <div className="ae-orbit ae-orbit-outer" />
          <div className="ae-orbit ae-orbit-middle" />
          <div className="ae-orbit ae-orbit-inner" />
          <div className="ae-orbit-cross ae-orbit-cross-x" />
          <div className="ae-orbit-cross ae-orbit-cross-y" />
          <div className="ae-core">
            <div className="ae-core-plate ae-core-plate-base" />
            <div className="ae-core-plate ae-core-plate-mid" />
            <div className="ae-core-plate ae-core-plate-top">
              <SiteIcon name="mark" size={84} />
            </div>
          </div>
          <div className="ae-orbit-point ae-orbit-point-one" />
          <div className="ae-orbit-point ae-orbit-point-two" />
          <div className="ae-orbit-point ae-orbit-point-three" />
          <div className="ae-node ae-node-client">
            <SiteIcon name="wallet" size={19} />
            <span>
              Client<small>Fund</small>
            </span>
          </div>
          <div className="ae-node ae-node-worker">
            <SiteIcon name="cpu" size={19} />
            <span>
              Worker<small>Deliver</small>
            </span>
          </div>
          <div className="ae-node ae-node-verifier">
            <SiteIcon name="proof" size={19} />
            <span>
              Verifier<small>Approve</small>
            </span>
          </div>
        </div>
        <div className="ae-visual-bottom">
          <div className="ae-balance">
            <span>Recorded payment</span>
            <strong>
              0.1 <small>XLM</small>
            </strong>
          </div>
          <div className="ae-visual-result">
            <span>
              <SiteIcon name="check" size={18} /> Settled
            </span>
            <a
              href="https://stellar.expert/explorer/testnet/tx/48c6e7fad85cf139299cbb3c3d8c1a90f1bd2259ffbb187bd717ae850f50d1c3"
              target="_blank"
              rel="noreferrer"
            >
              View receipt <SiteIcon name="external" size={15} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
