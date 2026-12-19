"use client";

import { useState } from "react";

const CONTRACT = "CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO";
const steps = ["Define", "Commit", "Fund", "Deliver", "Settle"];
const hex = (buffer: ArrayBuffer) => Array.from(new Uint8Array(buffer)).map(v => v.toString(16).padStart(2, "0")).join("");

export default function ProofToPayStudio() {
  const [artifact, setArtifact] = useState("");
  const [digest, setDigest] = useState("");
  const [busy, setBusy] = useState(false);
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const [step, setStep] = useState(0);

  async function prepare() {
    setBusy(true);
    setMessage("");
    try {
      if (!artifact.trim()) throw new Error("Enter the exact deliverable bytes before generating a commitment.");
      const bytes = new TextEncoder().encode(artifact);
      if (bytes.byteLength > 65536) throw new Error("Keep the artifact under 64 KiB for this browser preview.");
      const value = hex(await crypto.subtle.digest("SHA-256", bytes));
      setDigest(value);
      setStep(1);
      setMessage("SHA-256 commitment prepared locally. No transaction was sent.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not prepare commitment.");
    } finally { setBusy(false); }
  }

  async function connect() {
    setBusy(true);
    setMessage("");
    try {
      const wallet = await import("@stellar/freighter-api");
      const available = await wallet.isConnected();
      if (!available.isConnected) throw new Error("Freighter not detected. Install or unlock Freighter, then try again.");
      const result = await wallet.requestAccess();
      if (result.error || !result.address) throw new Error(result.error || "Wallet connection was declined.");
      const network = await wallet.getNetworkDetails();
      if (network.error || network.network !== "TESTNET") throw new Error("Switch Freighter to Stellar Testnet. Mainnet signing is disabled here.");
      setAddress(result.address);
      setMessage("Freighter connected on Stellar Testnet. Signing is not enabled in this preview.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Wallet connection failed.");
    } finally { setBusy(false); }
  }

  return <section id="proof-to-pay" className="proof-studio" aria-labelledby="proof-title">
    <div className="proof-studio-head">
      <div><p className="proof-overline">THE INTERACTIVE PROTOCOL / 001</p><h2 id="proof-title">Proof becomes <em>payment.</em></h2><p>Prepare a verifiable artifact commitment in your browser. Connect a Testnet wallet to explore the next generation of agent-native commerce.</p></div>
      <div className="proof-status"><span className="proof-status-dot" /> STELLAR TESTNET <small>LOCAL PREPARATION · NO FUNDS MOVED</small></div>
    </div>
    <div className="proof-workspace">
      <div className="proof-visual" aria-hidden="true"><div className="proof-grid" /><div className="proof-ring proof-ring-a" /><div className="proof-ring proof-ring-b" /><div className="proof-core"><span>✳</span><strong>PROOF<br/>TO PAY</strong></div><div className="proof-node proof-node-a">01 / COMMIT</div><div className="proof-node proof-node-b">02 / VERIFY</div><div className="proof-node proof-node-c">03 / SETTLE</div><div className="proof-visual-foot">TRUST IS A PROTOCOL. NOT A PROMISE.</div></div>
      <div className="proof-controls">
        <div className="proof-control-top"><span>INTERACTIVE LAB</span><span>TESTNET ONLY</span></div>
        <div className="proof-stepper">{steps.map((name, i) => <span key={name} className={i <= step ? "is-active" : ""}>{String(i + 1).padStart(2,"0")} {name}</span>)}</div>
        <label htmlFor="proof-artifact">01 / ARTIFACT CONTENT</label>
        <textarea id="proof-artifact" value={artifact} onChange={e => {setArtifact(e.target.value);setDigest("");setStep(0);}} placeholder="Paste the exact public artifact bytes you want to commit to…" rows={5} />
        <p className="proof-hint">SHA-256 runs locally via Web Crypto. Never paste private keys, credentials or confidential deliverables.</p>
        <button className="proof-main-button" type="button" disabled={busy || !artifact.trim()} onClick={prepare}>{busy ? "WORKING…" : "GENERATE CRYPTOGRAPHIC PROOF ↗"}</button>
        <div className="proof-output"><span>COMMITMENT / SHA-256</span><code>{digest || "Awaiting artifact input — 64 hexadecimal characters"}</code>{digest && <button type="button" onClick={() => navigator.clipboard.writeText(digest)}>COPY HASH ↗</button>}</div>
        <div className="proof-wallet"><div><strong>{address ? `${address.slice(0,6)}…${address.slice(-6)}` : "Connect your wallet"}</strong><p>{address ? "Freighter · Stellar Testnet" : "Freighter wallet · Testnet only"}</p></div><button type="button" onClick={connect} disabled={busy}>{address ? "RECONNECT ↗" : "CONNECT ↗"}</button></div>
        {message && <p role="status" className="proof-message">{message}</p>}
        <p className="proof-disclaimer">This lab prepares a real SHA-256 commitment and can connect Freighter. It does not yet construct, sign, fund, or settle escrow transactions. The verified on-chain transactions below are separate recorded evidence.</p>
      </div>
    </div>
    <div className="proof-bottom"><span>DETERMINISTIC PROOF</span><span>CLIENT-APPROVED COMMITMENTS</span><a href={`https://stellar.expert/explorer/testnet/contract/${CONTRACT}`} target="_blank" rel="noreferrer">INSPECT SOROBAN CONTRACT ↗</a></div>
  </section>;
}
