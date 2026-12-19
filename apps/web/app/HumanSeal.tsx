"use client";
import {useState} from "react";
export default function HumanSeal({digest}:{digest:string}) {
 const [state,setState]=useState("idle");
 const [detail,setDetail]=useState("");
 async function enroll(){
 if(!digest)return;
 setState("scanning");setDetail("");
 try{
 if(!window.PublicKeyCredential || !navigator.credentials)throw new Error("Passkeys are unavailable in this browser.");
 if(!window.isSecureContext)throw new Error("Open the HTTPS website in Safari or Chrome.");
 const nonce=crypto.getRandomValues(new Uint8Array(32));
 const challenge=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("AgentEscrow/HumanSeal/local-demo/v1:"+digest+":"+Array.from(nonce,b=>b.toString(16).padStart(2,"0")).join("")));
 const credential=await navigator.credentials.create({publicKey:{challenge,rp:{name:"AgentEscrow HumanSeal"},user:{id:crypto.getRandomValues(new Uint8Array(32)),name:"humanseal-"+digest.slice(0,12),displayName:"AgentEscrow local demo"},pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],authenticatorSelection:{authenticatorAttachment:"platform",residentKey:"required",userVerification:"required"},attestation:"none",timeout:60000}});
 if(!credential)throw new Error("No credential returned.");
 setState("complete");setDetail("Device credential created. This local demonstration is not server-verified authorization.");
 }catch(e){setState("idle");setDetail(e instanceof Error?e.message:"Device verification cancelled.");}
 }
 return <section className={"humanseal "+state} aria-label="HumanSeal device verification"><div className="hs-top"><span>HUMANSEAL / 003</span><span>WEBAUTHN · EXPERIMENTAL</span></div><div className="hs-core"><div className="hs-orbit"/><div className="hs-orbit hs-orbit-two"/><svg viewBox="0 0 160 160" width="160" height="160" fill="none" aria-hidden="true"><path d="M15 48V15h33m64 0h33v33m0 64v33h-33m-64 0H15v-33" stroke="currentColor" strokeWidth="2"/>{[0,1,2,3,4].map(i=><path key={i} d={`M${35+i*9} ${105+i*3} V75 A${45-i*9} ${45-i*9} 0 0 1 ${125-i*9} 75 V${101+i*4}`} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>)}<path d="M80 78v37" stroke="currentColor" strokeWidth="3"/><circle cx="80" cy="80" r="73" stroke="currentColor" strokeDasharray="1 5" opacity=".5"/>{Array.from({length:12},(_,i)=><g key={i} transform={`rotate(${i*30} 80 80)`}><path d="M80 3v7m-3 2h6" stroke="currentColor" opacity=".7"/></g>)}<path d="M5 80h16m118 0h16M80 5v12m0 126v12" stroke="currentColor" strokeWidth="1"/><path d="M27 125l13-13m80 0 13 13" stroke="currentColor" strokeDasharray="2 3"/></svg><div className="hs-scan"/></div><div className="hs-copy"><small>DEVICE TRUST / LOCAL EXPERIMENT</small><h3>HUMAN.<br/><em>{state==="complete"?"CREDENTIAL CREATED.":"IN CONTROL."}</em></h3><p>Explore native device verification using a challenge derived from your verified artifact commitment and a random nonce.</p><code>{digest||"LOCKED / VERIFY AN ARTIFACT FIRST"}</code><button type="button" disabled={!digest||state==="scanning"||state==="complete"} onClick={enroll}>{state==="scanning"?"AWAITING DEVICE…":state==="complete"?"CREDENTIAL CREATED":"CREATE DEVICE PASSKEY"} <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2 22 8v8l-10 6L2 16V8Z" stroke="currentColor"/><circle cx="12" cy="10" r="3" stroke="currentColor"/><path d="M12 13v5m0-2h3" stroke="currentColor" strokeWidth="1.5"/></svg></button>{!digest && <p>Unlock: COMMIT your text, copy its hash, switch to VERIFY, paste the hash and verify the unchanged text.</p>}<p role="status">{detail}</p><a href="#proof-to-pay" style={{color:"#ff5b20",fontSize:12}}>RETURN TO PROOF ENGINE</a><small>May create a passkey on your device. Device PIN or biometrics may be used. No server-side verification, wallet signing or payment authorization. No raw biometric data collected.</small></div></section>
}
