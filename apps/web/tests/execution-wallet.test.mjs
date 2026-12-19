import test from "node:test";
import assert from "node:assert/strict";
import {testnetAddress} from "../app/execution-wallet.ts";

const address="GBJ2VE3QCFS3C4JIQ3TJHZ2CWEVSPOLXQSESCQTDMLAXHAG6Z3W2N3WJ";
const session=(accounts=["stellar:testnet:"+address],methods=["stellar_signXDR"],expiry=Math.floor(Date.now()/1000)+300)=>({expiry,namespaces:{stellar:{accounts,methods}}});

test("selects the approved Testnet public key",()=>assert.equal(testnetAddress(session()),address));
test("rejects Mainnet and mixed-network sessions",()=>{
  assert.throws(()=>testnetAddress(session(["stellar:pubnet:"+address])),/Testnet/);
  assert.throws(()=>testnetAddress(session(["stellar:testnet:"+address,"stellar:pubnet:"+address])),/Testnet/);
});
test("rejects missing signing permission",()=>assert.throws(()=>testnetAddress(session(undefined,["stellar_signAndSubmitXDR"])),/signing/));
test("rejects expired and empty sessions",()=>{
  assert.throws(()=>testnetAddress(session(undefined,undefined,1)),/session/);
  assert.throws(()=>testnetAddress(session([])),/Testnet/);
});
test("rejects structurally invalid account IDs",()=>assert.throws(()=>testnetAddress(session(["stellar:testnet:bad"])),/invalid/));
