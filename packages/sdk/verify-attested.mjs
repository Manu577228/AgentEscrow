import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { Address, Asset, BASE_FEE, Contract, Networks, TransactionBuilder, rpc, scValToNative, xdr } from "@stellar/stellar-sdk";
import { CONTRACT_ID } from "./settle-ai-artifact.mjs";
import { createInvoiceTask, hashBytes, taskCommitment, verifyInvoiceArtifact } from "./attested-task.mjs";
import { attestedAgreementArgs, decodeAttestedAgreement } from "./attested-testnet.mjs";

const [file, artifactFile] = process.argv.slice(2);
if (!file) throw new Error("Usage: npm run testnet:attested-verify -- <evidence.json> [exact-public-artifact]");
const evidence = JSON.parse(await readFile(file, "utf8"));
const { final, transactions } = evidence;
assert.equal(evidence.schema, "agentescrow-attested-testnet-v1");
assert.equal(evidence.network, "Stellar Testnet");
assert.equal(evidence.contractId, CONTRACT_ID);
const task = createInvoiceTask(evidence.task);
const taskHash = taskCommitment(task);
assert.equal(final.taskSha256, taskHash);
assert.equal(final.report.taskSha256, taskHash);
assert.equal(final.report.evidenceSha256, final.evidenceSha256);
assert.equal(final.report.requestId, task.requestId);
assert.equal(hashBytes(Buffer.from(JSON.stringify(final.report))), final.reportSha256);
assert.ok(["Settled", "Rejected"].includes(final.status));
const approved = final.status === "Settled";
assert.equal(final.report.decision, approved ? "approve" : "reject");
assert.equal(final.recipient, approved ? task.worker : task.client);
if (artifactFile) {
  const actual = verifyInvoiceArtifact(task, await readFile(artifactFile));
  assert.deepEqual(actual.report, final.report);
  assert.equal(actual.reportSha256, final.reportSha256);
  assert.deepEqual(actual.acceptedOutput, final.acceptedOutput);
  console.log("PASS exact public artifact, independent invoice arithmetic and verdict digest");
} else {
  console.log("Artifact not provided: checking commitments and chain only, not re-running the content policy");
}

const server = new rpc.Server("https://soroban-testnet.stellar.org");
assert.equal((await server.getNetwork()).passphrase, Networks.TESTNET);
const contract = new Contract(CONTRACT_ID);
const bytes = (hex) => xdr.ScVal.scvBytes(Buffer.from(hex, "hex"));
const args = [Address.fromString(task.client).toScVal(), bytes(task.requestId)];
const steps = [
  ["client", contract.call("create", ...args, attestedAgreementArgs(task, taskHash)), "Funded", null, null],
  ["worker", contract.call("submit", ...args, bytes(final.evidenceSha256)), "Submitted", final.evidenceSha256, null],
  ["verifier", contract.call("resolve", ...args, bytes(final.evidenceSha256), bytes(final.reportSha256), xdr.ScVal.scvBool(approved)),
    final.status, final.evidenceSha256, final.reportSha256],
];
function expectedState(status, evidenceHash, verdictHash) {
  return { status, taskHash, worker: task.worker, verifier: task.verifier, amountStroops: task.amountStroops,
    submitDeadline: task.submitDeadline, reviewDeadline: task.reviewDeadline, evidenceHash, verdictHash };
}
const invocation = (operation) => operation.body.invokeHostFunctionOp.hostFunction.invokeContract.toXdr("base64");
assert.equal(transactions.length, steps.length);
for (const [i, [role, operation, status, evidenceHash, verdictHash]] of steps.entries()) {
  const expected = transactions[i];
  assert.equal(expected.role, role);
  assert.equal(expected.status, "SUCCESS");
  const receipt = await server.getTransaction(expected.hash);
  assert.equal(receipt.status, "SUCCESS", "Receipt unavailable or failed; Testnet history may expire or reset");
  assert.equal(receipt.ledger, expected.ledger);
  const decoded = TransactionBuilder.fromXDR(receipt.envelopeXdr, Networks.TESTNET);
  assert.equal(decoded.source, task[role]);
  assert.equal(Buffer.from(decoded.hash()).toString("hex"), expected.hash);
  assert.equal(receipt.envelopeXdr.type, "envelopeTypeTx");
  const ops = receipt.envelopeXdr.v1.tx.operations;
  assert.equal(ops.length, 1);
  assert.equal(ops[0].sourceAccount, null);
  assert.equal(invocation(ops[0]), invocation(operation));
  const returnValue = typeof receipt.returnValue === "string"
    ? xdr.ScVal.fromXDR(receipt.returnValue, "base64") : receipt.returnValue;
  assert.deepEqual(decodeAttestedAgreement(scValToNative(returnValue)), expectedState(status, evidenceHash, verdictHash));
  console.log(`PASS ${role} → ${status}: ${expected.hash} (ledger ${receipt.ledger})`);
}
async function query(name, ...params) {
  const source = await server.getAccount(task.client);
  const tx = new TransactionBuilder(source, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET })
    .addOperation(contract.call(name, ...params)).setTimeout(60).build();
  const response = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(response) || !response.result?.retval) throw new Error(`Live read failed: ${name}`);
  return scValToNative(response.result.retval);
}
assert.equal(await query("asset"), Asset.native().contractId(Networks.TESTNET));
assert.equal(await query("version"), 2);
assert.deepEqual(decodeAttestedAgreement(await query("get", ...args)), expectedState(final.status, final.evidenceSha256, final.reportSha256));
console.log(`PASS live terminal state ${final.status}, exact amount ${task.amountStroops} stroops, roles and both commitments`);
