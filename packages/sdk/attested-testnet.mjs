import { randomBytes } from "node:crypto";
import { Address, Asset, BASE_FEE, Contract, Keypair, Networks, TransactionBuilder,
  nativeToScVal, rpc, scValToNative, xdr } from "@stellar/stellar-sdk";
import { CONTRACT_ID, AMOUNT_STROOPS } from "./settle-ai-artifact.mjs";
import { createInvoiceTask, runAttestedInvoiceTask } from "./attested-task.mjs";

const RPC_URL = "https://soroban-testnet.stellar.org";
const symbol = (value) => xdr.ScVal.scvSymbol(value);
const bytes = (hex) => xdr.ScVal.scvBytes(Buffer.from(hex, "hex"));
const address = (value) => Address.fromString(value).toScVal();
const u64 = (value) => nativeToScVal(BigInt(value), { type: "u64" });
const i128 = (value) => nativeToScVal(BigInt(value), { type: "i128" });
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function struct(fields) {
  return xdr.ScVal.scvMap(Object.keys(fields).sort().map(
    (key) => new xdr.ScMapEntry({ key: symbol(key), val: fields[key] }),
  ));
}

function toHex(value) {
  if (value === undefined || value === null) return null;
  if (!(value instanceof Uint8Array) || value.length !== 32) throw new Error("Unexpected contract commitment type");
  return Buffer.from(value).toString("hex");
}

export function attestedAgreementArgs(task, taskHash) {
  return struct({
    amount: i128(task.amountStroops),
    review_deadline: u64(task.reviewDeadline),
    submit_deadline: u64(task.submitDeadline),
    task_hash: bytes(taskHash),
    verification: xdr.ScVal.scvVec([symbol("Attested"), address(task.verifier)]),
    worker: address(task.worker),
  });
}

export function decodeAttestedAgreement(record) {
  if (!record || record.terms?.verification?.[0] !== "Attested") throw new Error("Unexpected escrow verification mode");
  const { terms } = record;
  return {
    status: record.status[0], taskHash: toHex(terms.task_hash),
    worker: terms.worker, verifier: terms.verification[1], amountStroops: terms.amount.toString(),
    submitDeadline: Number(terms.submit_deadline), reviewDeadline: Number(terms.review_deadline),
    evidenceHash: toHex(record.evidence_hash), verdictHash: toHex(record.verdict_hash),
  };
}

export const PUBLIC_INVOICES = Object.freeze([
  Object.freeze({ id: "INV-A", dueStroops: "121250003", paidStroops: "21110001" }),
  Object.freeze({ id: "INV-B", dueStroops: "75750007", paidStroops: "75750007" }),
  Object.freeze({ id: "INV-C", dueStroops: "43999999", paidStroops: "0" }),
]);

/** Fixed Testnet deployment, disposable faucet-funded signers; never Mainnet. */
export async function runAttestedTestnet({
  approved = false, generateArtifact, workerMode, checkpoint = async () => {},
  log = console.log, server = new rpc.Server(RPC_URL, { timeout: 20_000 }),
  faucetFetch = globalThis.fetch,
} = {}) {
  if (approved !== true) throw new Error("Explicit Testnet funding approval required");
  if (typeof generateArtifact !== "function" || !["ollama", "external-stdin", "fixture", "invalid-fixture"].includes(workerMode)) {
    throw new Error("Explicit worker mode required");
  }
  const keys = { client: Keypair.random(), worker: Keypair.random(), verifier: Keypair.random() };
  const roles = Object.fromEntries(Object.entries(keys).map(([role, key]) => [role, key.publicKey()]));
  const contract = new Contract(CONTRACT_ID);
  const evidence = {
    schema: "agentescrow-attested-testnet-v1", network: "Stellar Testnet",
    rpcUrl: RPC_URL, contractId: CONTRACT_ID, workerMode, roles, transactions: [], phases: [],
    note: "Disposable demo accounts controlled by one operator. Not proof of independent verifier operation or AI authorship.",
  };
  const persist = async () => checkpoint(structuredClone(evidence));
  const recordPhase = async (phase) => {
    evidence.phases.push({ ...phase, observedAt: new Date().toISOString() });
    await persist();
    log(`ATTESTED TASK · ${phase.phase}` + (phase.status ? ` · ${phase.status}` : ""));
  };

  async function faucet(role) {
    const url = new URL("https://friendbot.stellar.org/");
    url.searchParams.set("addr", roles[role]);
    const response = await faucetFetch(url, { signal: AbortSignal.timeout(60_000) });
    if (!response.ok) throw new Error(`Testnet faucet rejected ${role} (HTTP ${response.status})`);
    const result = await response.json();
    if (result.successful !== true) throw new Error(`Faucet funding unconfirmed for ${role}`);
    return result.hash;
  }

  async function txFor(role, operation) {
    const account = await server.getAccount(roles[role]);
    return new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET })
      .addOperation(operation).setTimeout(180).build();
  }

  async function view(name, args = []) {
    const tx = await txFor("client", contract.call(name, ...args));
    const sim = await server.simulateTransaction(tx);
    if (rpc.Api.isSimulationError(sim) || !sim.result?.retval) throw new Error(`Read-only ${name} failed`);
    return scValToNative(sim.result.retval);
  }

  async function send(label, role, operation) {
    const tx = await txFor(role, operation);
    const sim = await server.simulateTransaction(tx);
    if (rpc.Api.isSimulationError(sim)) throw new Error(`${label} simulation rejected: ${sim.error}`);
    const prepared = rpc.assembleTransaction(tx, sim).build();
    prepared.sign(keys[role]);
    const pending = await server.sendTransaction(prepared);
    const receipt = { label, role, hash: pending.hash, status: pending.status };
    evidence.transactions.push(receipt);
    await persist(); // record the hash before polling; never blindly retry
    if (!["PENDING", "DUPLICATE"].includes(pending.status)) throw new Error(`${label} submission ${pending.status}: ${pending.hash}`);
    log(`${label}: submitted ${pending.hash}`);
    for (let attempt = 0; attempt < 60; attempt++) {
      const result = await server.getTransaction(pending.hash);
      if (result.status === "SUCCESS" || result.status === "FAILED") {
        receipt.status = result.status;
        receipt.ledger = result.ledger;
        await persist();
        if (result.status !== "SUCCESS") throw new Error(`${label} failed: ${pending.hash}`);
        log(`${label}: confirmed ledger ${result.ledger}`);
        return;
      }
      await pause(2_000);
    }
    throw new Error(`${label} still pending: ${pending.hash}; inspect it before any retry`);
  }

  const network = await server.getNetwork();
  if (network.passphrase !== Networks.TESTNET) throw new Error("RPC is not Stellar Testnet");
  if ((await server.getHealth()).status !== "healthy") throw new Error("Testnet RPC unhealthy");
  // Each key is distinct and never persisted. The faucet funds test assets only.
  evidence.faucetFunding = {};
  for (const role of Object.keys(roles)) {
    evidence.faucetFunding[role] = await faucet(role);
    await persist();
  }
  if (await view("version") !== 2 || await view("asset") !== Asset.native().contractId(Networks.TESTNET)) {
    throw new Error("Unexpected deployed contract version or asset");
  }
  const now = Number((await server.getHealth()).latestLedgerCloseTime);
  if (!Number.isSafeInteger(now) || now <= 0) throw new Error("Invalid ledger time");
  const task = createInvoiceTask({
    requestId: randomBytes(32).toString("hex"), ...roles, amountStroops: AMOUNT_STROOPS.toString(),
    submitDeadline: now + 600, reviewDeadline: now + 900, invoices: PUBLIC_INVOICES,
  });
  evidence.task = task;
  await persist();
  const keyArgs = [address(task.client), bytes(task.requestId)];
  const transport = {
    fund: async (t, hash) => send("Fund attested task", "client",
      contract.call("create", ...keyArgs, attestedAgreementArgs(t, hash))),
    read: async () => decodeAttestedAgreement(await view("get", keyArgs)),
    submit: async (_task, hash) => send("Worker commits delivered result", "worker",
      contract.call("submit", ...keyArgs, bytes(hash))),
    resolve: async (_task, hash, reportHash, approve) => send(
      approve ? "Verifier approves and settles" : "Verifier rejects and refunds", "verifier",
      contract.call("resolve", ...keyArgs, bytes(hash), bytes(reportHash), xdr.ScVal.scvBool(approve))),
    probeWrongEvidence: async (_task, hash, reportHash) => {
      // Mutate one digest byte. This is a simulation only, never a transaction.
      const wrong = (hash.slice(0, 2) === "00" ? "01" : "00") + hash.slice(2);
      const probe = await txFor("verifier",
        contract.call("resolve", ...keyArgs, bytes(wrong), bytes(reportHash), xdr.ScVal.scvBool(true)));
      const outcome = await server.simulateTransaction(probe);
      if (!rpc.Api.isSimulationError(outcome)) throw new Error("Unexpectedly accepted mismatched evidence simulation; no resolve submitted");
      const expected = /Error\(Contract,\s*#10\)/i.test(outcome.error || "");
      evidence.wrongEvidenceSimulation = {
        status: expected ? "EXPECTED_CONTRACT_REJECTION" : "UNVERIFIED_SIMULATION_ERROR",
        expectedError: "EvidenceMismatch (10)", submitted: false,
      };
      await persist();
      log(`Wrong-evidence simulation: ${evidence.wrongEvidenceSimulation.status}`);
    },
  };
  const result = await runAttestedInvoiceTask({
    task, transport, generateArtifact, approved, checkpoint: recordPhase,
  });
  evidence.final = { ...result, recipient: result.status === "Settled" ? task.worker : task.client };
  await persist();
  return evidence;
}
