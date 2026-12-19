"use client";

import { useState } from "react";
import HumanSeal from "./HumanSeal";

const CONTRACT = "CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO";
const stages = ["AGREE", "LOCK", "PROVE", "RELEASE"];
const hex = (buffer: ArrayBuffer) => Array.from(new Uint8Array(buffer), n => n.toString(16).padStart(2, "0")).join("");

export default function ProofToPayStudio() {
  const [artifact, setArtifact] = useState("");
  const [mode, setMode] = useState<"generate" | "verify">("generate");
  const [expected, setExpected] = useState("");
  const [digest, setDigest] = useState("");
  const match = !!digest && digest === expected.trim().toLowerCase();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function prepare() {
    setBusy(true);
    setMessage("");
    try {
      const bytes = new TextEncoder().encode(artifact);
      if (!bytes.length) throw new Error("Enter your public deliverable first.");
      if (bytes.length > 65536) throw new Error("Maximum artifact size is 64 KiB.");
      if (mode === "verify" && !/^[a-fA-F0-9]{64}$/.test(expected.trim())) throw new Error("Enter a valid 64-character SHA-256 commitment.");
      setDigest(hex(await crypto.subtle.digest("SHA-256", bytes)));
      setMessage(mode === "verify" ? "Comparison performed locally. No on-chain proof has been submitted." : "Commitment generated locally. No wallet transaction has been submitted.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to generate commitment.");
    } finally { setBusy(false); }
  }

  return <section id="proof-to-pay" className="proof-studio" aria-labelledby="proof-title">
    <div className="proof-masthead"><span>AGENTESCROW® / PROTOCOL EXPERIMENT 001</span><span>STELLAR TESTNET <b>●</b> EXPERIMENTAL</span></div>
    <div className="proof-headline">
      <div className="proof-index">[ THE NEW PAYMENT PRIMITIVE ]<span>01—04</span></div>
      <h2 id="proof-title">WORK.<br/><span>PROVEN.</span><br/><em>PAID.</em></h2>
      <div className="proof-intro"><svg className="proof-asterisk" width="76" height="76" viewBox="0 0 76 76" fill="none" aria-hidden="true" style={{display:"block",color:"#ff5b20",maxWidth:"100%",flexShrink:0}}><path d="M38 3 73 23v30L38 73 3 53V23L38 3Z" stroke="currentColor" strokeWidth="1.6"/><path d="M38 13 63 27v22L38 63 13 49V27L38 13Z" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 4"/><path d="M24 38l10 10 19-21" stroke="currentColor" strokeWidth="4" strokeLinecap="square" strokeLinejoin="miter"/><path d="M38 3v10M73 23l-10 4M3 53l10-4M38 63v10" stroke="currentColor" strokeWidth="1.6"/></svg><p>Payment should follow evidence.<br/>Not reputation. Not promises.<br/><strong>Proof-to-Pay turns exact-byte commitments into enforceable conditions.</strong></p><a href={`https://stellar.expert/explorer/testnet/contract/${CONTRACT}`} target="_blank" rel="noreferrer">VIEW DEPLOYED CONTRACT <span aria-hidden="true">↗</span></a></div>
    </div>
    <div className="proof-track" aria-label="Escrow protocol stages">{stages.map((stage,i)=><div className="proof-track-item" key={stage}><span>0{i+1} /</span><strong>{stage}</strong><span aria-hidden="true">{i===3?"■":"↗"}</span></div>)}</div>
    <div className="proof-lab">
      <div className="proof-lab-intro"><span className="proof-section-number">/ 01</span><h3>Make it<br/><i>verifiable.</i></h3><p>Every agreement begins with a precise commitment. Type the exact public deliverable and create its cryptographic fingerprint. The bytes never leave your browser.</p><div className="proof-bracket">SHA—256<br/>LOCAL COMPUTATION<br/>NO CUSTODY / NO TRANSFER</div></div>
      <div className="proof-terminal">
        <div className="proof-terminal-top"><span><i /> PROOF ENGINE</span><span>CLIENT SIDE / ACTIVE</span></div>
        <div className="proof-mode" role="group" aria-label="Proof engine mode">{(["generate","verify"] as const).map((m,i)=><button key={m} type="button" disabled={busy} aria-pressed={mode===m} onClick={()=>{setMode(m);setDigest("");setMessage("");}}><small>0{i+1} /</small><strong>{m==="generate"?"COMMIT":"VERIFY"}</strong><span>{m==="generate"?"Create fingerprint":"Compare evidence"}</span></button>)}</div>
        {mode==="verify" && <div className="proof-expected"><label htmlFor="proof-expected">00 / EXPECTED SHA-256 COMMITMENT</label><input id="proof-expected" value={expected} disabled={busy} onChange={e=>{setExpected(e.target.value);setDigest("");setMessage("");}} placeholder="Paste the 64-character commitment" spellCheck={false} autoComplete="off" /><small>{expected.trim().length} / 64 CHARACTERS</small></div>}
        <label htmlFor="proof-artifact">01 / PUBLIC DELIVERABLE INPUT</label>
        <textarea id="proof-artifact" rows={6} disabled={busy} value={artifact} onChange={e=>{setArtifact(e.target.value);setDigest("");setMessage("");}} placeholder="Enter the exact artifact text to commit…" spellCheck={false}/>
        <div className="proof-input-foot"><span>UTF-8 · MAX 64 KiB</span><span>{new TextEncoder().encode(artifact).length.toLocaleString()} BYTES</span></div>
        <button className="proof-generate" type="button" disabled={busy || !artifact.length || (mode==="verify" && !/^[a-fA-F0-9]{64}$/.test(expected.trim()))} onClick={prepare}><span>{busy?"COMPUTING…":mode==="verify"?"VERIFY EXACT BYTES":"GENERATE COMMITMENT"}</span><span aria-hidden="true">↗</span></button>
        <div className="proof-result"><div className="proof-result-label"><span>02 / CRYPTOGRAPHIC FINGERPRINT</span><span>{digest?(mode==="verify"?"COMPARISON COMPLETE":"COMMITMENT GENERATED"):"AWAITING INPUT"}</span></div><code>{digest || "————————————————————————————————————————————————————————————————"}</code>{digest && <button type="button" onClick={()=>navigator.clipboard.writeText(digest)}>COPY HASH ↗</button>}</div>
        {mode==="verify" && digest && <div className={`proof-verdict ${match?"is-match":"is-mismatch"}`} role="status"><svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true"><path d="M22 2 42 13v18L22 42 2 31V13Z" stroke="currentColor" strokeWidth="1.5"/>{match?<path d="m12 22 7 7 13-14" stroke="currentColor" strokeWidth="3"/>:<path d="m15 15 14 14m0-14L15 29" stroke="currentColor" strokeWidth="3"/>}</svg><div><small>LOCAL / EXACT-BYTE COMPARISON</small><strong>{match?"MATCH.":"MISMATCH."}</strong><p>{match?"The artifact matches the supplied commitment.":"The artifact does not match the supplied commitment."}</p></div></div>}
        {message && <p className="proof-message" role="status">{message}</p>}
      </div>
    </div>
    <HumanSeal key={mode==="verify" && match ? digest : "unverified"} digest={mode==="verify" && match ? digest : ""}/>
    <div className="proof-end"><div><span>THE NEXT STEP / WALLET EXECUTION</span><p>Freighter signing, escrow funding, and settlement are not yet enabled in this lab. Explore the real recorded transactions below.</p></div><a href="https://www.freighter.app/" target="_blank" rel="noreferrer">GET FREIGHTER <span>↗</span></a></div>
    <div className="proof-colophon"><span>DESIGNED FOR AUTONOMOUS COMMERCE.</span><span>NOT A SIMULATED PAYMENT. REAL LOCAL CRYPTOGRAPHY.</span><span>© AGENTESCROW</span></div>
  </section>;
}
