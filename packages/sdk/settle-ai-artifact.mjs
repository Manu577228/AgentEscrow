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

import { createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Address, Asset, BASE_FEE, Contract, Keypair, Networks, TransactionBuilder, nativeToScVal, rpc, scValToNative, xdr } from "@stellar/stellar-sdk";
import { prepareTask, executePublicArtifactTask } from "./agent-flow.mjs";
import { sha256Hex } from "./task-manifest.mjs";

export const CONTRACT_ID = "CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO";
export const AMOUNT_STROOPS = 1_000_000n;
const RPC_URL = "https://soroban-testnet.stellar.org";
const hash = (value) => createHash("sha256").update(value).digest();
const sym = (value) => xdr.ScVal.scvSymbol(value);
const scBytes = (value) => xdr.ScVal.scvBytes(value);
const addr = (value) => Address.fromString(value).toScVal();
const u64 = (value) => nativeToScVal(BigInt(value), { type: "u64" });
const i128 = (value) => nativeToScVal(BigInt(value), { type: "i128" });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function validateSettlementInput({ artifact, taskBytes, expectedSha256 }) {
  if (!(artifact instanceof Uint8Array) || artifact.length < 1 || artifact.length > 4096) throw new Error("Public artifact must be 1–4096 bytes");
  if (!(taskBytes instanceof Uint8Array) || taskBytes.length < 1 || taskBytes.length > 2048) throw new Error("Public task must be 1–2048 bytes");
  if (typeof expectedSha256 !== "string" || !/^[a-f0-9]{64}$/.test(expectedSha256)) throw new Error("Expected SHA-256 must be 64 lowercase hex characters");
  if (sha256Hex(artifact) !== expectedSha256) throw new Error("Artifact SHA-256 mismatch: refusing to fund");
  return { artifactSha256: expectedSha256, taskSha256: sha256Hex(taskBytes) };
}

function terms({ worker, deadline, taskBytes, artifact }) {
  const fields = {
    amount: i128(AMOUNT_STROOPS),
    review_deadline: u64(deadline),
    submit_deadline: u64(deadline),
    task_hash: scBytes(hash(taskBytes)),
    verification: xdr.ScVal.scvVec([sym("HashMatch"), scBytes(hash(artifact))]),
    worker: addr(worker),
  };
  return xdr.ScVal.scvMap(Object.keys(fields).sort().map((key) => new xdr.ScMapEntry({ key: sym(key), val: fields[key] })));
}

export async function settlePreparedArtifact({
  artifact, taskBytes, expectedSha256, approved = false,
  server = new rpc.Server(RPC_URL), faucetFetch = globalThis.fetch,
} = {}) {
  validateSettlementInput({ artifact, taskBytes, expectedSha256 });
  if (approved !== true) throw new Error("Explicit client approval required before Testnet funding");
  const payer = Keypair.random();
  const worker = Keypair.random();
  const contract = new Contract(CONTRACT_ID);
  const evidence = {
    network: "testnet", contractId: CONTRACT_ID,
    client: payer.publicKey(), worker: worker.publicKey(),
    amountStroops: AMOUNT_STROOPS.toString(),
    artifactSha256: expectedSha256, taskSha256: sha256Hex(taskBytes),
    transactions: [],
  };
  async function fund(key) {
    const url = new URL("https://friendbot.stellar.org/");
    url.searchParams.set("addr", key.publicKey());
    const response = await faucetFetch(url, { signal: AbortSignal.timeout(60_000) });
    if (!response.ok) throw new Error(`Testnet faucet failed (HTTP ${response.status})`);
    const result = await response.json();
    if (result.successful !== true) throw new Error("Testnet faucet funding not confirmed");
  }
  async function send(label, signer, operation) {
    const account = await server.getAccount(signer.publicKey());
    const tx = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET })
      .addOperation(operation).setTimeout(180).build();
    const simulation = await server.simulateTransaction(tx);
    if (rpc.Api.isSimulationError(simulation)) throw new Error(`${label} simulation rejected`);
    const prepared = rpc.assembleTransaction(tx, simulation).build();
    prepared.sign(signer);
    const submitted = await server.sendTransaction(prepared);
    if (!["PENDING", "DUPLICATE"].includes(submitted.status)) throw new Error(`${label} submission rejected`);
    console.log(`${label}: submitted ${submitted.hash}`);
    for (let i = 0; i < 60; i++) {
      const result = await server.getTransaction(submitted.hash);
      if (result.status === "SUCCESS") {
        evidence.transactions.push({ label, hash: submitted.hash, ledger: result.ledger });
        return result.returnValue;
      }
      if (result.status === "FAILED") throw new Error(`${label} failed: ${submitted.hash}`);
      await sleep(2000);
    }
    throw new Error(`${label} pending: ${submitted.hash}; inspect before retrying`);
  }
  async function view(name, args = []) {
    const account = await server.getAccount(payer.publicKey());
    const tx = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET })
      .addOperation(contract.call(name, ...args)).setTimeout(60).build();
    const result = await server.simulateTransaction(tx);
    if (rpc.Api.isSimulationError(result) || !result.result?.retval) throw new Error(`Read-only ${name} failed`);
    return scValToNative(result.result.retval);
  }
  if ((await server.getHealth()).status !== "healthy") throw new Error("Testnet RPC unhealthy");
  await Promise.all([fund(payer), fund(worker)]);
  if ((await view("version")) !== 2) throw new Error("Unexpected escrow contract version");
  if ((await view("asset")) !== Asset.native().contractId(Networks.TESTNET)) throw new Error("Unexpected escrow asset");
  const health = await server.getHealth();
  const nowUnix = Number(health.latestLedgerCloseTime);
  if (!Number.isSafeInteger(nowUnix) || nowUnix <= 0) throw new Error("Invalid ledger time");
  const deadline = nowUnix + 600;
  const requestId = randomBytes(32);
  const manifest = prepareTask({
    client: payer.publicKey(), worker: worker.publicKey(),
    taskBytes, expectedArtifact: artifact,
    amountStroops: AMOUNT_STROOPS.toString(), deadlineUnix: deadline,
    nowUnix, requestId,
  });
  evidence.requestId = requestId.toString("hex");
  evidence.deadlineUnix = deadline;
  await send("Fund AI artifact escrow", payer,
    contract.call("create", addr(payer.publicKey()), scBytes(requestId),
      terms({ worker: worker.publicKey(), deadline, taskBytes, artifact })));
  evidence.funded = true;
  const workerResult = await executePublicArtifactTask({
    manifest, taskBytes,
    fetchArtifact: async () => artifact,
    approveProof: async ({ manifest: offer }) => offer.worker === worker.publicKey(),
  });
  await send("Prove AI artifact and settle", worker,
    contract.call("prove", addr(payer.publicKey()), scBytes(requestId), scBytes(workerResult.artifact)));
  const agreement = await view("get", [addr(payer.publicKey()), scBytes(requestId)]);
  if (agreement.status[0] !== "Settled") throw new Error("Settlement not confirmed");
  evidence.status = agreement.status[0];
  evidence.proofRecipient = worker.publicKey();
  return evidence;
}

export async function readPreparedArtifact(path, expectedSha256, task) {
  const artifact = await readFile(path);
  const taskBytes = Buffer.from(task, "utf8");
  validateSettlementInput({ artifact, taskBytes, expectedSha256 });
  return { artifact, taskBytes };
}
