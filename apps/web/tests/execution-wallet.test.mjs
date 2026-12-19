import test from "node:test";
import assert from "node:assert/strict";
import {testnetAddress,varialPairingLink,VARIAL_APP_LINK} from "../app/execution-wallet.ts";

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

test("creates a native Varial handoff without leaking the pairing URI into an HTTPS URL",()=>{
  const uri="wc:"+("a".repeat(64))+"@2?relay-protocol=irn&symKey="+("b".repeat(64));
  const target=new URL(varialPairingLink(uri));
  assert.equal(target.protocol,"freighterwallet:");
  assert.equal(target.hostname,"wc");
  assert.equal(target.searchParams.get("uri"),uri);
  assert.equal(VARIAL_APP_LINK,"freighterwallet://");
});
test("rejects non-WalletConnect input for the native app handoff",()=>{
  assert.throws(()=>varialPairingLink("https://example.com/"),/Invalid WalletConnect/);
  assert.throws(()=>varialPairingLink("wc:invalid@2?relay-protocol=irn"),/Invalid WalletConnect/);
});
