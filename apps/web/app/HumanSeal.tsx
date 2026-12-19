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
 const available=await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
 if(!available)throw new Error("No supported platform authenticator was detected.");
 const nonce=crypto.getRandomValues(new Uint8Array(32));
 const challenge=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("AgentEscrow/HumanSeal/local-demo/v1:"+digest+":"+Array.from(nonce,b=>b.toString(16).padStart(2,"0")).join("")));
 const credential=await navigator.credentials.create({publicKey:{challenge,rp:{name:"AgentEscrow HumanSeal"},user:{id:crypto.getRandomValues(new Uint8Array(32)),name:"humanseal-demo",displayName:"AgentEscrow local demo"},pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],authenticatorSelection:{authenticatorAttachment:"platform",residentKey:"discouraged",userVerification:"required"},attestation:"none",timeout:60000}});
 if(!credential)throw new Error("No credential returned.");
 setState("complete");setDetail("Device credential created. This local demonstration is not server-verified authorization.");
 }catch(e){setState("idle");setDetail(e instanceof Error?e.message:"Device verification cancelled.");}
 }
 return <section className={"humanseal "+state} aria-label="HumanSeal device verification"><div className="hs-top"><span>HUMANSEAL / 003</span><span>WEBAUTHN · EXPERIMENTAL</span></div><div className="hs-core"><div className="hs-orbit"/><div className="hs-orbit hs-orbit-two"/><svg viewBox="0 0 160 160" width="160" height="160" fill="none" aria-hidden="true"><path d="M15 48V15h33m64 0h33v33m0 64v33h-33m-64 0H15v-33" stroke="currentColor" strokeWidth="2"/>{[0,1,2,3,4].map(i=><path key={i} d={`M${35+i*9} ${105+i*3} V75 A${45-i*9} ${45-i*9} 0 0 1 ${125-i*9} 75 V${101+i*4}`} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>)}<path d="M80 78v37" stroke="currentColor" strokeWidth="3"/></svg><div className="hs-scan"/></div><div className="hs-copy"><small>DEVICE TRUST / LOCAL EXPERIMENT</small><h3>HUMAN.<br/><em>{state==="complete"?"CREDENTIAL CREATED.":"IN CONTROL."}</em></h3><p>Explore native device verification using a challenge derived from your verified artifact commitment and a random nonce.</p><code>{digest||"AWAITING MATCHING PROOF"}</code><button type="button" disabled={!digest||state==="scanning"||state==="complete"} onClick={enroll}>{state==="scanning"?"AWAITING DEVICE…":state==="complete"?"CREDENTIAL CREATED":"CREATE DEVICE CREDENTIAL"} <span aria-hidden="true">↗</span></button><p role="status">{detail}</p><small>May create a passkey on your device. Device PIN or biometrics may be used. No server-side verification, wallet signing or payment authorization. No raw biometric data collected.</small></div></section>
}
