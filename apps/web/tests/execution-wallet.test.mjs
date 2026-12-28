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
import {connectDesktop,DesktopNetworkMismatch,testnetAddress,varialPairingLink,VARIAL_APP_LINK} from "../app/execution-wallet.ts";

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


const testnetPassphrase = "Test SDF Network ; September 2015";
const mainnetPassphrase = "Public Global Stellar Network ; September 2015";
function desktopMock(initialNetwork = {network: "TESTNET", networkPassphrase: testnetPassphrase}) {
  let network = initialNetwork;
  const calls = [];
  return {
    api: {
      isConnected: async () => ({isConnected: true}),
      requestAccess: async () => ({address}),
      getNetworkDetails: async () => network,
      getAddress: async () => ({address}),
      signTransaction: async (xdr, opts) => {
        calls.push({xdr, opts});
        return {signedTxXdr: "signed-fixture", signerAddress: address};
      },
    },
    calls,
    setNetwork: (value) => { network = value; },
  };
}

test("blocks reported PUBLIC Mainnet, then reconnects after a real Testnet switch", async () => {
  const wallet = desktopMock({network: "PUBLIC", networkPassphrase: mainnetPassphrase});
  await assert.rejects(connectDesktop(wallet.api), (e) => {
    assert.ok(e instanceof DesktopNetworkMismatch);
    assert.equal(e.reportedNetwork, "Mainnet (PUBLIC)");
    return true;
  });
  assert.equal(wallet.calls.length, 0);
  wallet.setNetwork({network: "TESTNET", networkPassphrase: testnetPassphrase});
  const ready = await connectDesktop(wallet.api);
  assert.equal(ready.address, address);
  assert.equal(wallet.calls.length, 0);
  assert.equal(await ready.sign("test-fixture"), "signed-fixture");
  assert.deepEqual(wallet.calls, [{xdr: "test-fixture", opts: {networkPassphrase: testnetPassphrase, address}}]);
});

test("rejects Mainnet even when the reported display name says Testnet", async () => {
  const wallet = desktopMock({network: "TESTNET", networkPassphrase: mainnetPassphrase});
  await assert.rejects(connectDesktop(wallet.api), DesktopNetworkMismatch);
  assert.equal(wallet.calls.length, 0);
});

test("fails closed when the wallet cannot report its network or passphrase", async () => {
  const wallet = desktopMock({network: "TESTNET"});
  await assert.rejects(connectDesktop(wallet.api), DesktopNetworkMismatch);
  wallet.setNetwork({network: "TESTNET", networkPassphrase: testnetPassphrase, error: {message: "locked"}});
  await assert.rejects(connectDesktop(wallet.api), /Unable to read wallet network/);
  assert.equal(wallet.calls.length, 0);
});

test("blocks signing when the connected desktop wallet changes to Mainnet", async () => {
  const wallet = desktopMock();
  const ready = await connectDesktop(wallet.api);
  wallet.setNetwork({network: "PUBLIC", networkPassphrase: mainnetPassphrase});
  await assert.rejects(ready.sign("test-fixture"), DesktopNetworkMismatch);
  assert.equal(wallet.calls.length, 0);
});

test("revalidation detects a wallet switch after signing and before submission", async () => {
  const wallet = desktopMock();
  const ready = await connectDesktop(wallet.api);
  await ready.sign("test-fixture");
  wallet.setNetwork({network: "PUBLIC", networkPassphrase: mainnetPassphrase});
  await assert.rejects(ready.validate(), DesktopNetworkMismatch);
  assert.equal(wallet.calls.length, 1);
});
