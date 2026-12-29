import { createHash } from "node:crypto";
import { StrKey } from "@stellar/stellar-sdk";

const HASH = /^[a-f0-9]{64}$/;
const MONEY = /^(0|[1-9][0-9]{0,12})$/;
const MAX_I64 = 9_223_372_036_854_775_807n;
const MAX_ARTIFACT = 4096;
const POLICY = "public-invoice-reconciliation-v1";
const outputKeys = ["taskId", "currency", "invoiceCount", "totalStroops", "paidStroops", "outstandingStroops"];

export const hashBytes = (bytes) => createHash("sha256").update(bytes).digest("hex");
const jsonBytes = (value) => Buffer.from(JSON.stringify(value), "utf8");
const money = (value) => typeof value === "string" && MONEY.test(value);
const equal = (a, b) => a === b;

export function createInvoiceTask({ requestId, client, worker, verifier, amountStroops, submitDeadline, reviewDeadline, invoices }) {
  if (typeof requestId !== "string" || !HASH.test(requestId)) throw new Error("Invalid task ID");
  if (![client, worker, verifier].every((v) => typeof v === "string" && StrKey.isValidEd25519PublicKey(v)) ||
      new Set([client, worker, verifier]).size !== 3) throw new Error("Three distinct Stellar account roles required");
  if (typeof amountStroops !== "string" || !/^[1-9][0-9]{0,18}$/.test(amountStroops) ||
      BigInt(amountStroops) > MAX_I64) throw new Error("Invalid positive integer escrow amount");
  if (!Number.isSafeInteger(submitDeadline) || !Number.isSafeInteger(reviewDeadline) ||
      submitDeadline <= 0 || reviewDeadline <= submitDeadline) throw new Error("Invalid attested deadlines");
  if (!Array.isArray(invoices) || invoices.length < 1 || invoices.length > 20) throw new Error("Expected 1–20 public invoices");
  const ids = new Set();
  const rows = invoices.map((row) => {
    if (!row || typeof row.id !== "string" || !/^[A-Z0-9-]{1,24}$/.test(row.id) || ids.has(row.id) ||
        !money(row.dueStroops) || !money(row.paidStroops) || BigInt(row.paidStroops) > BigInt(row.dueStroops)) {
      throw new Error("Invalid invoice row");
    }
    ids.add(row.id);
    return Object.freeze({ id: row.id, dueStroops: row.dueStroops, paidStroops: row.paidStroops });
  });
  return Object.freeze({
    protocol: POLICY, network: "stellar-testnet", requestId, client, worker, verifier,
    amountStroops, submitDeadline, reviewDeadline, currency: "XLM", invoices: Object.freeze(rows),
  });
}

export function taskCommitment(task) {
  return hashBytes(jsonBytes(task));
}

export function calculateInvoiceTotals(task) {
  const total = task.invoices.reduce((sum, row) => sum + BigInt(row.dueStroops), 0n);
  const paid = task.invoices.reduce((sum, row) => sum + BigInt(row.paidStroops), 0n);
  return {
    taskId: task.requestId, currency: task.currency, invoiceCount: task.invoices.length,
    totalStroops: total.toString(), paidStroops: paid.toString(), outstandingStroops: (total - paid).toString(),
  };
}

export function workerPrompt(task) {
  // No expected output hash or expected totals are supplied to the worker.
  const prompt = "Reconcile these PUBLIC sample invoices using exact integer arithmetic. " +
    "Return one JSON object only (no markdown) with exactly the keys taskId, currency, invoiceCount (integer), " +
    "totalStroops, paidStroops, outstandingStroops (decimal strings). taskId and currency must match the task. " +
    "Compute total as sum of dueStroops, paid as sum of paidStroops, outstanding as total minus paid. " +
    "Never include secrets, personal data or other fields. Input:\n" +
    JSON.stringify({ taskId: task.requestId, currency: task.currency, invoices: task.invoices });
  if (Buffer.byteLength(prompt, "utf8") > 2048) throw new Error("Task prompt exceeds local model input limit");
  return prompt;
}

function boundedArtifact(input) {
  if (!(input instanceof Uint8Array) || input.byteLength < 1 || input.byteLength > MAX_ARTIFACT) {
    throw new Error("Artifact must be 1–4096 public bytes");
  }
  return Buffer.from(input);
}

export function verifyInvoiceArtifact(task, input) {
  const artifact = boundedArtifact(input);
  let parsed = null;
  let validShape = false;
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(artifact);
    // The policy accepts only a flat JSON object with unescaped ASCII values and
    // one occurrence of each expected key. Reject ambiguous duplicate/escaped keys.
    if (text.includes("\\")) throw new Error("Escaped fields are unsupported");
    parsed = JSON.parse(text);
    const keys = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? Object.keys(parsed) : [];
    const tokens = [...text.matchAll(/"([A-Za-z]+)"\s*:/g)].map((match) => match[1]);
    validShape = keys.length === outputKeys.length && tokens.length === outputKeys.length &&
      outputKeys.every((key) => keys.includes(key) && tokens.filter((token) => token === key).length === 1);
  } catch {
    validShape = false;
  }
  const expected = calculateInvoiceTotals(task);
  const checks = {
    exactSchema: validShape,
    taskId: validShape && equal(parsed.taskId, expected.taskId),
    currency: validShape && equal(parsed.currency, expected.currency),
    invoiceCount: validShape && equal(parsed.invoiceCount, expected.invoiceCount),
    totalStroops: validShape && equal(parsed.totalStroops, expected.totalStroops),
    paidStroops: validShape && equal(parsed.paidStroops, expected.paidStroops),
    outstandingStroops: validShape && equal(parsed.outstandingStroops, expected.outstandingStroops),
  };
  const report = {
    policy: POLICY, requestId: task.requestId, taskSha256: taskCommitment(task),
    evidenceSha256: hashBytes(artifact), decision: Object.values(checks).every(Boolean) ? "approve" : "reject", checks,
  };
  return Object.freeze({
    report: Object.freeze({ ...report, checks: Object.freeze(checks) }),
    reportSha256: hashBytes(jsonBytes(report)),
    // Only policy-validated public data is returned, never arbitrary model text.
    acceptedOutput: report.decision === "approve" ? expected : null,
  });
}

function assertState(task, snapshot, status, evidenceHash = null, verdictHash = null) {
  if (!snapshot || snapshot.status !== status || snapshot.taskHash !== taskCommitment(task) ||
      snapshot.worker !== task.worker || snapshot.verifier !== task.verifier ||
      snapshot.amountStroops !== task.amountStroops || snapshot.submitDeadline !== task.submitDeadline ||
      snapshot.reviewDeadline !== task.reviewDeadline || (snapshot.evidenceHash ?? null) !== evidenceHash ||
      (snapshot.verdictHash ?? null) !== verdictHash) throw new Error(`Confirmed escrow does not match the ${status} task`);
}

/**
 * Run the bounded, provider-independent workflow. The transport owns its own
 * signers and chain-confirmation checks. The worker never receives a signing key.
 * A model response cannot authorize payment; the chosen verifier applies a
 * separate deterministic policy to the exact committed bytes.
 */
export async function runAttestedInvoiceTask({
  task, transport, generateArtifact, approved = false, checkpoint = async () => {},
} = {}) {
  if (approved !== true) throw new Error("Explicit Testnet funding approval required");
  if (!transport || typeof generateArtifact !== "function") throw new Error("Transport and worker required");
  task = createInvoiceTask(task);
  const prompt = workerPrompt(task); // validate before any money is locked
  const taskHash = taskCommitment(task);
  const progress = async (phase, details = {}) => checkpoint({ phase, taskId: task.requestId, ...details });

  await transport.fund(task, taskHash);
  assertState(task, await transport.read(task), "Funded");
  await progress("funded", { taskSha256: taskHash });

  // Calls the external worker only after independently reading the Funded state.
  await progress("worker-started");
  const artifact = boundedArtifact(await generateArtifact({ task, prompt }));
  const evidenceHash = hashBytes(artifact);
  await progress("worker-completed", { evidenceSha256: evidenceHash, artifactBytes: artifact.length });
  // Refresh terms before signing any new state-changing action.
  assertState(task, await transport.read(task), "Funded");

  await transport.submit(task, evidenceHash);
  assertState(task, await transport.read(task), "Submitted", evidenceHash);
  await progress("submitted", { evidenceSha256: evidenceHash });

  const verdict = verifyInvoiceArtifact(task, artifact);
  if (verdict.report.evidenceSha256 !== evidenceHash) throw new Error("Verifier checked different bytes");
  await progress("verified", { report: verdict.report, reportSha256: verdict.reportSha256,
    acceptedOutput: verdict.acceptedOutput });
  if (transport.probeWrongEvidence) await transport.probeWrongEvidence(task, evidenceHash, verdict.reportSha256);
  assertState(task, await transport.read(task), "Submitted", evidenceHash);

  await transport.resolve(task, evidenceHash, verdict.reportSha256, verdict.report.decision === "approve");
  const status = verdict.report.decision === "approve" ? "Settled" : "Rejected";
  assertState(task, await transport.read(task), status, evidenceHash, verdict.reportSha256);
  await progress("terminal", { status });
  return { status, ...verdict, evidenceSha256: evidenceHash, taskSha256: taskHash };
}
