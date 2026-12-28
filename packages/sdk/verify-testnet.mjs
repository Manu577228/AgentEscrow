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

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  Address, BASE_FEE, Contract, Networks, TransactionBuilder, rpc,
  scValToNative, xdr,
} from "@stellar/stellar-sdk";

const file = process.argv[2] ?? new URL("../../docs/testnet/first-demo.json", import.meta.url);
const evidence = JSON.parse(await readFile(file, "utf8"));
assert.equal(evidence.network, "Stellar Testnet");
const server = new rpc.Server("https://soroban-testnet.stellar.org");
const contract = new Contract(evidence.contractId);
for (const expected of evidence.transactions) {
  const tx = await server.getTransaction(expected.hash);
  assert.equal(tx.status, "SUCCESS",
    `Transaction ${expected.hash} not confirmed by this RPC; history can expire or Testnet can reset`);
  assert.equal(tx.ledger, expected.ledger);
  console.log(`PASS ${expected.label}: ${expected.hash} (ledger ${tx.ledger})`);
}

async function query(name, ...args) {
  const source = await server.getAccount(evidence.payer);
  const tx = new TransactionBuilder(source, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET })
    .addOperation(contract.call(name, ...args)).setTimeout(60).build();
  const response = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(response)) throw new Error(response.error);
  return scValToNative(response.result.retval);
}

assert.equal(await query("asset"), evidence.asset);
const payer = Address.fromString(evidence.payer).toScVal();
const proof = await query("get", payer, xdr.ScVal.scvBytes(Buffer.from(evidence.proofRequestId, "hex")));
const expired = await query("get", payer, xdr.ScVal.scvBytes(Buffer.from(evidence.expiryRequestId, "hex")));
assert.equal(proof.status[0], "Settled");
assert.equal(expired.status[0], "Expired");
assert.equal(proof.terms.amount, BigInt(evidence.amountStroops));
assert.equal(expired.terms.amount, BigInt(evidence.amountStroops));
assert.equal(proof.terms.worker, evidence.worker);
assert.equal(Buffer.from(proof.evidence_hash).toString("hex"), evidence.expectedArtifactSha256);
console.log("PASS contract asset, terminal states, amounts, worker and proof digest");
console.log("Current total outstanding stroops (may include unrelated agreements):", String(await query("locked_total")));
