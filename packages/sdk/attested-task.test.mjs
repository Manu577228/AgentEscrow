import test from "node:test";
import assert from "node:assert/strict";
import { Keypair, scValToNative } from "@stellar/stellar-sdk";
import { calculateInvoiceTotals, createInvoiceTask, hashBytes, runAttestedInvoiceTask, taskCommitment,
  verifyInvoiceArtifact, workerPrompt } from "./attested-task.mjs";
import { attestedAgreementArgs, decodeAttestedAgreement, PUBLIC_INVOICES } from "./attested-testnet.mjs";

const roles = Object.fromEntries(["client", "worker", "verifier"].map((role) => [role, Keypair.random().publicKey()]));
const raw = {
  requestId: "ab".repeat(32), ...roles, amountStroops: "1000000",
  submitDeadline: 1000, reviewDeadline: 1100, invoices: PUBLIC_INVOICES,
};
const task = createInvoiceTask(raw);
const artifact = (value = calculateInvoiceTotals(task)) => Buffer.from(JSON.stringify(value));
const correct = calculateInvoiceTotals(task);

test("attested terms commit to inputs and distinct roles, not expected output bytes", () => {
  assert.equal(taskCommitment(task), taskCommitment(createInvoiceTask(raw)));
  assert.notEqual(taskCommitment(task), taskCommitment(createInvoiceTask({ ...raw, requestId: "bc".repeat(32) })));
  assert.equal(task.expectedArtifactSha256, undefined);
  assert.equal(workerPrompt(task).includes(correct.outstandingStroops), false);
  assert.throws(() => createInvoiceTask({ ...raw, verifier: roles.worker }), /distinct/);
  assert.throws(() => createInvoiceTask({ ...raw, amountStroops: "1.5" }), /integer/);
  assert.throws(() => createInvoiceTask({ ...raw, reviewDeadline: 1000 }), /deadlines/);
  assert.throws(() => createInvoiceTask({ ...raw, invoices: [PUBLIC_INVOICES[0], PUBLIC_INVOICES[0]] }), /row/);
  assert.throws(() => createInvoiceTask({ ...raw, invoices: [{ id: "X", dueStroops: "1", paidStroops: "2" }] }), /row/);
});

test("reconciles exact integer amounts with an output digest not known before funding", () => {
  assert.deepEqual(correct, {
    taskId: task.requestId, currency: "XLM", invoiceCount: 3, totalStroops: "241000009",
    paidStroops: "96860008", outstandingStroops: "144140001",
  });
  const a = artifact();
  const b = Buffer.from(JSON.stringify(correct, null, 2));
  for (const bytes of [a, b]) {
    const v = verifyInvoiceArtifact(task, bytes);
    assert.equal(v.report.decision, "approve");
    assert.equal(v.report.evidenceSha256, hashBytes(bytes));
    assert.equal(v.report.taskSha256, taskCommitment(task));
    assert.equal(v.reportSha256, hashBytes(Buffer.from(JSON.stringify(v.report))));
  }
  assert.notEqual(hashBytes(a), hashBytes(b));
});

test("verifier rejects incorrect, substituted, malformed, extra, duplicate and ambiguous fields", () => {
  const cases = [
    artifact({ ...correct, outstandingStroops: "144140002" }),
    artifact({ ...correct, taskId: "cd".repeat(32) }),
    artifact({ ...correct, totalStroops: 241000009 }),
    artifact({ ...correct, currency: "USD" }),
    artifact({ ...correct, extra: "pay me" }),
    Buffer.from(artifact().toString().replace('"invoiceCount":3', '"invoiceCount":2,"invoiceCount":3')),
    Buffer.from('{"bad":'),
    Buffer.from(artifact().toString().replace('taskId', 'task\\u0049d')),
    Buffer.from([0xff, 0xfe]),
  ];
  for (const input of cases) {
    const rejected = verifyInvoiceArtifact(task, input);
    assert.equal(rejected.report.decision, "reject");
    assert.equal(rejected.acceptedOutput, null);
    assert.equal(rejected.report.evidenceSha256, hashBytes(input));
  }
  assert.throws(() => verifyInvoiceArtifact(task, Buffer.alloc(4097)), /4096/);
});

function fixture() {
  const calls = [];
  let state;
  const transport = {
    async fund(t, taskHash) {
      calls.push("fund");
      state = { status: "Funded", taskHash, worker: t.worker, verifier: t.verifier,
        amountStroops: t.amountStroops, submitDeadline: t.submitDeadline,
        reviewDeadline: t.reviewDeadline, evidenceHash: null, verdictHash: null };
    },
    async read() { calls.push("read"); return { ...state }; },
    async submit(_t, evidenceHash) { calls.push("submit"); state = { ...state, status: "Submitted", evidenceHash }; },
    async probeWrongEvidence() { calls.push("probe"); },
    async resolve(_t, evidenceHash, verdictHash, approve) {
      calls.push(approve ? "approve" : "reject");
      assert.equal(state.evidenceHash, evidenceHash);
      state = { ...state, status: approve ? "Settled" : "Rejected", verdictHash };
    },
  };
  return { calls, transport, get state() { return state; } };
}

test("confirmed funding precedes worker generation, submitted digest precedes verification and settlement", async () => {
  const f = fixture();
  const phases = [];
  const result = await runAttestedInvoiceTask({
    task, approved: true, transport: f.transport,
    generateArtifact: async () => {
      assert.equal(f.state.status, "Funded");
      assert.deepEqual(f.calls, ["fund", "read"]);
      f.calls.push("worker");
      return artifact();
    },
    checkpoint: async ({ phase }) => phases.push(phase),
  });
  assert.equal(result.status, "Settled");
  assert.deepEqual(f.calls, ["fund", "read", "worker", "read", "submit", "read", "probe", "read", "approve", "read"]);
  assert.deepEqual(phases, ["funded", "worker-started", "worker-completed", "submitted", "verified", "terminal"]);
});

test("a one-stroop discrepancy causes a rejection and never approves payment", async () => {
  const f = fixture();
  const result = await runAttestedInvoiceTask({ task, approved: true, transport: f.transport,
    generateArtifact: async () => artifact({ ...correct, outstandingStroops: "144140002" }) });
  assert.equal(result.status, "Rejected");
  assert.equal(result.report.checks.outstandingStroops, false);
  assert.ok(f.calls.includes("reject"));
  assert.ok(!f.calls.includes("approve"));
});

test("no explicit approval or invalid task means no funding", async () => {
  const f = fixture();
  await assert.rejects(runAttestedInvoiceTask({ task, transport: f.transport, generateArtifact: async () => artifact() }), /approval/);
  await assert.rejects(runAttestedInvoiceTask({ task: { ...task, verifier: task.worker }, approved: true,
    transport: f.transport, generateArtifact: async () => artifact() }), /distinct/);
  assert.deepEqual(f.calls, []);
});

test("unexpected funded terms, worker failure, or substituted submission prevents payment", async () => {
  const bad = fixture();
  const read = bad.transport.read;
  bad.transport.read = async () => ({ ...await read(), verifier: task.worker });
  let called = false;
  await assert.rejects(runAttestedInvoiceTask({ task, approved: true, transport: bad.transport,
    generateArtifact: async () => { called = true; return artifact(); } }), /Funded/);
  assert.equal(called, false);

  const failed = fixture();
  await assert.rejects(runAttestedInvoiceTask({ task, approved: true, transport: failed.transport,
    generateArtifact: async () => { throw new Error("model unavailable"); } }), /model unavailable/);
  assert.ok(!failed.calls.includes("submit"));

  const substituted = fixture();
  const submit = substituted.transport.submit;
  substituted.transport.submit = async (t) => submit(t, "00".repeat(32));
  await assert.rejects(runAttestedInvoiceTask({ task, approved: true, transport: substituted.transport,
    generateArtifact: async () => artifact() }), /Submitted/);
  assert.ok(!substituted.calls.includes("approve") && !substituted.calls.includes("reject"));
});

test("Soroban attested agreement XDR and decoded record preserve exact terms", () => {
  const terms = scValToNative(attestedAgreementArgs(task, taskCommitment(task)));
  assert.deepEqual(terms.verification, ["Attested", task.verifier]);
  assert.equal(terms.amount, 1000000n);
  assert.deepEqual(decodeAttestedAgreement({ terms, status: ["Funded"] }), {
    status: "Funded", taskHash: taskCommitment(task), worker: task.worker, verifier: task.verifier,
    amountStroops: task.amountStroops, submitDeadline: task.submitDeadline, reviewDeadline: task.reviewDeadline,
    evidenceHash: null, verdictHash: null,
  });
  assert.throws(() => decodeAttestedAgreement({ terms: { verification: ["HashMatch"] } }), /mode/);
});
