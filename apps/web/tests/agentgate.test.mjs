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

import test from "node:test";
import assert from "node:assert/strict";
import { Keypair } from "@stellar/stellar-sdk";
import { ChallengeVerifier, challengeMessage, makeChallenge, SESSION_TTL_MS } from "../app/agentgate-session.ts";
import { classifyHand, GestureIntent } from "../app/gesture-intent.ts";
import { decodePublicArtifact } from "../app/artifact-import.ts";
const signer = Keypair.random(), other = Keypair.random();
const origin = "https://agentescrow.example", now = 1797740000000;
const make = () => makeChallenge(signer.publicKey(), origin, now);
const signed = (c, key = signer) => key.signMessage(challengeMessage(c));
test("AgentGate verifies a fresh SEP-53 wallet message and creates only a bounded local session", () => {
 const c=make(); assert.notEqual(c.nonce,make().nonce); assert.match(challengeMessage(c),/Stellar Testnet/);assert.match(challengeMessage(c),/No transaction, fee or payment authorization/);
 const sig=Buffer.from(signed(c)).toString("base64");assert.deepEqual(new ChallengeVerifier(c).verify(sig,signer.publicKey(),origin,now+1),{address:signer.publicKey(),expiresAt:now+1+SESSION_TTL_MS});
});
test("AgentGate rejects another signature, wrong address or modified domain",()=>{
 const c=make(),sig=signed(c);assert.throws(()=>new ChallengeVerifier(c).verify(signed(c,other),signer.publicKey(),origin,now+1),/signature/);assert.throws(()=>new ChallengeVerifier(c).verify(sig,other.publicKey(),origin,now+1),/changed/);assert.throws(()=>new ChallengeVerifier(c).verify(sig,signer.publicKey(),"https://evil.example",now+1),/changed/);assert.throws(()=>new ChallengeVerifier(make()).verify(sig,signer.publicKey(),origin,now+1),/signature/);
});
test("AgentGate rejects expired, future, malformed, empty and replayed challenges",()=>{
 const c=make(),sig=signed(c),v=new ChallengeVerifier(c);assert.throws(()=>new ChallengeVerifier(c).verify(sig,signer.publicKey(),origin,c.expiresAt),/time/);assert.throws(()=>new ChallengeVerifier(c).verify(sig,signer.publicKey(),origin,now-1),/time/);assert.throws(()=>new ChallengeVerifier(c).verify("not a signature",signer.publicKey(),origin,now+1),/signature/);assert.throws(()=>new ChallengeVerifier(c).verify(null,signer.publicKey(),origin,now+1),/signature/);v.verify(sig,signer.publicKey(),origin,now+1);assert.throws(()=>v.verify(sig,signer.publicKey(),origin,now+2),/consumed/);
});
const sample=(pose,x=.5,y=.5,score=1)=>({pose,x,y,score});
function hold(i,pose,awake,t=100){let result=null;for(let n=0;n<=800;n+=100){result=i.update(sample(pose),t+n,awake)??result;}return result;}
test("stable open palm wakes once; transient or low-confidence gestures never act",()=>{const i=new GestureIntent();assert.equal(i.update(sample("palm"),100,false),null);assert.equal(i.update(sample("none"),200,false),null);assert.equal(i.update(sample("palm",.5,.5,.2),300,false),null);assert.equal(hold(i,"palm",false,400),"wake");assert.equal(i.update(sample("palm"),1300,false),null);});
test("thumb and pinch require awake mode and neutral release; fist resets",()=>{const i=new GestureIntent();assert.equal(hold(i,"thumb",false),null);i.reset();assert.equal(hold(i,"thumb",true),"confirm");assert.equal(i.update(sample("pinch"),1000,true),null);i.update(sample("none"),1100,true);assert.equal(hold(i,"pinch",true,1200),"select");i.update(sample("none"),2100,true);assert.equal(hold(i,"fist",true,2200),"lock");});
test("swipes select while awake; background gaps do not count as hold",()=>{const i=new GestureIntent();i.update(sample("palm",.2),100,true);i.update(sample("palm",.3),200,true);assert.equal(i.update(sample("palm",.48),350,true),"next");i.reset();i.update(sample("palm",.8),500,true);i.update(sample("palm",.7),600,true);assert.equal(i.update(sample("palm",.49),750,true),"previous");i.reset();i.update(sample("palm"),1000,false);assert.equal(i.update(sample("palm"),2000,false),null);});
test("missing landmarks are neutral; pinch is derived from hand geometry",()=>{assert.equal(classifyHand(undefined,"Open_Palm",1).pose,"none");const p=Array.from({length:21},()=>({x:.5,y:.5}));p[5]={x:.4,y:.5};p[17]={x:.6,y:.5};p[4]={x:.5,y:.3};p[8]={x:.51,y:.3};assert.equal(classifyHand(p,"None",0).pose,"pinch");assert.equal(classifyHand(p,"Closed_Fist",.9).pose,"fist");});
test("artifact imports preserve UTF-8 BOM, CRLF and multibyte bytes",()=>{const bytes=new TextEncoder().encode("\ufeffHello\r\n世界\n");assert.deepEqual(new TextEncoder().encode(decodePublicArtifact(bytes)),bytes);assert.throws(()=>decodePublicArtifact(new Uint8Array()),/nonempty/);assert.throws(()=>decodePublicArtifact(new Uint8Array(65537)),/64 KiB/);assert.throws(()=>decodePublicArtifact(Uint8Array.from([255,254,0])),/UTF-8/);});

test("extended hand landmarks recover an unclassified open palm, not a V sign or bent fist",()=>{
  const p=Array.from({length:21},()=>({x:.5,y:.82}));
  p[4]={x:.25,y:.52};
  for(const [base,x] of [[5,.36],[9,.46],[13,.56],[17,.66]])for(let j=0;j<4;j++)p[base+j]={x,y:.60-j*.105};
  assert.equal(classifyHand(p,"None",.82).pose,"palm");
  assert.equal(classifyHand(p,"Open_Palm",.61).pose,"palm");
  const v=p.map(q=>({...q}));for(const base of [13,17])v[base+3]={x:v[base].x,y:.65};
  assert.equal(classifyHand(v,"Victory",.92).pose,"none");
  assert.equal(classifyHand(v,"None",.92).pose,"none");
  assert.equal(classifyHand(p,"Closed_Fist",.82).pose,"fist");
});
test("slow camera wake requires three frames and tolerates a single brief missed palm frame",()=>{
  const i=new GestureIntent();assert.equal(i.update(sample("palm"),100,false),null);assert.equal(i.update(sample("palm"),550,false),null);assert.ok(i.progress>0 && i.progress<100);
  assert.equal(i.update(sample("palm"),1000,false),"wake");assert.equal(i.progress,100);
  i.reset();i.update(sample("palm"),100,false);i.update(sample("palm"),400,false);i.update(sample("none"),500,false);assert.equal(i.update(sample("palm"),600,false),null);assert.equal(i.update(sample("palm"),900,false),"wake");
  i.reset();i.update(sample("palm"),100,false);i.update(sample("palm"),450,false);i.update(sample("none"),500,false);i.update(sample("none"),600,false);assert.equal(i.update(sample("palm"),800,false),null);assert.equal(i.progress,0);
});
test("a steady multi-frame palm swipe selects after wake without requesting a wallet signature",()=>{
  const i=new GestureIntent();for(const [t,x] of [[100,.3],[250,.4],[400,.49]])assert.equal(i.update(sample("palm",x),t,true),null);assert.equal(i.update(sample("palm",.54),550,true),"next");
});
