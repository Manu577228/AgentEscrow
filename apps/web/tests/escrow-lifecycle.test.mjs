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
import { decodeAgreement, formatXlm, importReference, nextAction, reference, restoreAction } from "../app/escrow-lifecycle.ts";
const client = "GBJ2VE3QCFS3C4JIQ3TJHZ2CWEVSPOLXQSESCQTDMLAXHAG6Z3W2N3WJ";
const worker = "GCCLOKYYQROXKFYNO7PH6V4RBPXRWZV5XNW2BGBAML7YNSK4DU4NYPV5";
const outsider = "GCOCZYUWONIWSEFU4CTGHITQSAXRPIYKXESZMO3JT37JLWPVQRTKQWOO";
const id = "12".repeat(32), commitment = "ab".repeat(32);
const ref = {client, id};
const terms = {worker, amount: 1000000n, submit_deadline: 1000n, review_deadline: 1000n, verification: ["HashMatch", Uint8Array.from({length: 32},()=>0xab)]};
const decoded = (status="Funded",time=999,t=terms)=>decodeAgreement(ref,{status:[status],terms:t},55,time);
test("imports both legacy and current public receipts without trusting their claimed status",()=>{
  assert.deepEqual(importReference(JSON.stringify({...ref,confirmed:true,worker,commitment})),ref);
  assert.deepEqual(importReference(JSON.stringify({...ref,fundingStatus:"pending"})),ref);
  assert.throws(()=>importReference('{"client":"bad","id":"bad"}'));
  assert.throws(()=>reference(client,"b".repeat(63)));
});
test("reads exact stroop amounts and a 32-byte commitment from contract state",()=>{
  assert.equal(decoded().amount,"1000000"); assert.equal(decoded().commitment,commitment);
  assert.equal(formatXlm("1000000"),"0.1"); assert.equal(formatXlm("2023979"),"0.2023979"); assert.equal(formatXlm("9223372036854775807"),"922337203685.4775807");
});
test("only the named worker with matching exact bytes can choose proof before deadline",()=>{
  const a=decoded(); assert.equal(nextAction(a,worker,commitment).action,"prove");
  assert.equal(nextAction(a,client,commitment).action,null);
  assert.equal(nextAction(a,outsider,commitment).action,null);
  assert.equal(nextAction(a,worker,"cd".repeat(32)).action,null);
});
test("at the exact ledger deadline proof is blocked; only the client can request browser refund",()=>{
  assert.equal(nextAction(decoded("Funded",999),client,commitment).action,null);
  assert.equal(nextAction(decoded("Funded",1000),worker,commitment).action,null);
  assert.equal(nextAction(decoded("Funded",1000),client,"").action,"refund");
  assert.equal(nextAction(decoded("Funded",1001),outsider,"").action,null);
});
test("terminal states cannot trigger another payment",()=>{
  for(const status of ["Settled","Rejected","Expired"]) for(const signer of [client,worker]) assert.equal(nextAction(decoded(status,2000),signer,commitment).action,null);
});
test("attested escrow is read-only until the relevant review deadline",()=>{
  const attested={...terms,review_deadline:1200n,verification:["Attested",outsider]};
  assert.equal(nextAction(decoded("Funded",999,attested),worker,commitment).action,null);
  assert.equal(nextAction(decoded("Submitted",1000,attested),client,"").action,null);
  assert.equal(nextAction(decoded("Submitted",1200,attested),client,"").action,"refund");
});
test("malformed on-chain amounts, mode, status, roles, commitment or deadlines fail closed",()=>{
  for(const t of [{...terms,amount:0n},{...terms,amount:1},{...terms,worker:client},{...terms,verification:["HashMatch",new Uint8Array(31)]},{...terms,verification:["unknown"]},{...terms,review_deadline:1001n}]) assert.throws(()=>decoded("Funded",999,t));
  assert.throws(()=>decoded("Unknown")); assert.throws(()=>decoded("Funded",NaN));
});
test("saved action receipts always require RPC reconciliation after reload",()=>{
  const pending=restoreAction(JSON.stringify({...ref,hash:"ab".repeat(32),action:"prove",status:"confirmed"}));
  assert.equal(pending.status,"pending"); assert.throws(()=>restoreAction(JSON.stringify({...ref,hash:"bad",action:"refund"})));
});

test("reviewed XDR requires an exact Testnet transaction and a valid connected-wallet signature", async()=>{
  const s=await import('@stellar/stellar-sdk'); const {verifyReviewedSignature}=await import('../app/escrow-lifecycle.ts');
  const signer=s.Keypair.random(), stranger=s.Keypair.random();
  const make=(network=s.Networks.TESTNET)=>new s.TransactionBuilder(new s.Account(signer.publicKey(),'0'),{networkPassphrase:network,fee:'100'}).addOperation(s.Operation.payment({destination:stranger.publicKey(),asset:s.Asset.native(),amount:'0.1'})).setTimeout(300).build();
  const reviewed=make(); assert.throws(()=>verifyReviewedSignature(s,reviewed,reviewed.toXDR(),signer.publicKey()),/signature/);
  const wrong=s.TransactionBuilder.fromXDR(reviewed.toXDR(),s.Networks.TESTNET); wrong.sign(stranger);assert.throws(()=>verifyReviewedSignature(s,reviewed,wrong.toXDR(),signer.publicKey()),/signature/);
  const main=s.TransactionBuilder.fromXDR(reviewed.toXDR(),s.Networks.PUBLIC); main.sign(signer);assert.throws(()=>verifyReviewedSignature(s,reviewed,main.toXDR(),signer.publicKey()),/signature/);
  const good=s.TransactionBuilder.fromXDR(reviewed.toXDR(),s.Networks.TESTNET);good.sign(signer);assert.equal(verifyReviewedSignature(s,reviewed,good.toXDR(),signer.publicKey()).hash().toString('hex'),reviewed.hash().toString('hex'));
});
