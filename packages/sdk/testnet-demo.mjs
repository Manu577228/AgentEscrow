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
import { prepareTask, executePublicArtifactTask } from "./agent-flow.mjs";
import { createHash, randomBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  Address,
  Asset,
  BASE_FEE,
  Contract,
  Keypair,
  Networks,
  Operation,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  scValToNative,
  xdr,
} from "@stellar/stellar-sdk";

const RPC_URL = "https://soroban-testnet.stellar.org";
const WASM = new URL("../../target/wasm32v1-none/release/agentescrow_escrow.wasm", import.meta.url);
const AMOUNT = 1_000_000n;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const digest = (input) => createHash("sha256").update(input).digest();
const symbol = (value) => xdr.ScVal.scvSymbol(value);
const bytes = (value) => xdr.ScVal.scvBytes(value);
const address = (value) => Address.fromString(value).toScVal();
const u64 = (value) => nativeToScVal(BigInt(value), { type: "u64" });
const i128 = (value) => nativeToScVal(BigInt(value), { type: "i128" });

function struct(fields) {
  return xdr.ScVal.scvMap(
    Object.keys(fields).sort().map((key) => new xdr.ScMapEntry({ key: symbol(key), val: fields[key] })),
  );
}

async function faucet(key) {
  const url = new URL("https://friendbot.stellar.org/");
  url.searchParams.set("addr", key.publicKey());
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`Testnet faucet rejected funding (${response.status})`);
  const result = await response.json();
  if (!result.successful) throw new Error("Testnet faucet did not confirm funding");
  return result.hash;
}

export async function runDemo({ signers, outputPath } = {}) {
  const payer = signers?.payer ?? Keypair.random();
  const worker = signers?.worker ?? Keypair.random();
  const network = Networks.TESTNET;
  const server = new rpc.Server(RPC_URL);
  const nativeAsset = Asset.native().contractId(network);
  const wasm = await readFile(WASM);
  const wasmHash = digest(wasm);
  const evidence = {
    network: "Stellar Testnet",
    rpcUrl: RPC_URL,
    wasmSha256: wasmHash.toString("hex"),
    asset: nativeAsset,
    payer: payer.publicKey(),
    worker: worker.publicKey(),
    amountStroops: AMOUNT.toString(),
    transactions: [],
  };
  const health = await server.getHealth();
  assert.equal(health.status, "healthy");
  if (!signers) {
    const funding = await Promise.all([faucet(payer), faucet(worker)]);
    evidence.faucetFunding = funding;
  }
  async function send(label, signer, operation) {
    const account = await server.getAccount(signer.publicKey());
    const tx = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: network })
      .addOperation(operation).setTimeout(180).build();
    const simulation = await server.simulateTransaction(tx);
    if (rpc.Api.isSimulationError(simulation)) {
      throw new Error(`${label} simulation rejected: ${simulation.error}`);
    }
    const prepared = rpc.assembleTransaction(tx, simulation).build();
    prepared.sign(signer);
    const result = await server.sendTransaction(prepared);
    if (result.status !== "PENDING" && result.status !== "DUPLICATE") {
      throw new Error(`${label} submission status: ${result.status}`);
    }
    console.log(`${label}: submitted ${result.hash}`);
    for (let attempt = 0; attempt < 60; attempt++) {
      const final = await server.getTransaction(result.hash);
      if (final.status === "SUCCESS") {
        evidence.transactions.push({ label, hash: result.hash, ledger: final.ledger, status: final.status });
        if (outputPath) await writeFile(outputPath, JSON.stringify(evidence, null, 2) + "\n");
        console.log(`${label}: confirmed on ledger ${final.ledger}`);
        return final.returnValue;
      }
      if (final.status === "FAILED") throw new Error(`${label} failed on-chain (${result.hash})`);
      await sleep(2_000);
    }
    throw new Error(`${label} confirmation timed out (${result.hash}); check Testnet explorer`);
  }
  async function view(contract, name, args) {
    const account = await server.getAccount(payer.publicKey());
    const tx = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: network })
      .addOperation(contract.call(name, ...args)).setTimeout(60).build();
    const simulation = await server.simulateTransaction(tx);
    if (rpc.Api.isSimulationError(simulation)) throw new Error(`${name}: ${simulation.error}`);
    if (!simulation.result?.retval) throw new Error(`${name}: no simulated return value`);
    return scValToNative(simulation.result.retval);
  }
  const ledgerTime = async () => Number((await server.getHealth()).latestLedgerCloseTime);

  await send("Upload escrow Wasm", payer, Operation.uploadContractWasm({ wasm }));
  const contractReturn = await send("Deploy immutable native-asset escrow", payer,
    Operation.createCustomContract({
      address: Address.fromString(payer.publicKey()),
      wasmHash,
      salt: randomBytes(32),
      constructorArgs: [address(nativeAsset)],
    }));
  const contractId = Address.fromScVal(contractReturn).toString();
  const contract = new Contract(contractId);
  evidence.contractId = contractId;
  console.log(`Contract ID: ${contractId}`);
  assert.equal(await view(contract, "asset", []), nativeAsset);
  assert.equal(await view(contract, "version", []), 2);

  const artifact = Buffer.from("AgentEscrow: public content-addressed artifact v1", "utf8");
  const taskBytes = Buffer.from("Deliver the public artifact matching the specified SHA-256", "utf8");
  const hash = digest(artifact);
  const payerArg = address(payer.publicKey());
  const workerArg = address(worker.publicKey());
  function terms(deadline) {
    return struct({
      amount: i128(AMOUNT),
      review_deadline: u64(deadline),
      submit_deadline: u64(deadline),
      task_hash: bytes(digest(taskBytes)),
      verification: xdr.ScVal.scvVec([symbol("HashMatch"), bytes(hash)]),
      worker: workerArg,
    });
  }

  const expiryId = randomBytes(32);
  const expiry = (await ledgerTime()) + 65;
  evidence.expiryRequestId = expiryId.toString("hex");
  evidence.expiryDeadline = expiry;
  await send("Fund expiry agreement", payer, contract.call("create", payerArg, bytes(expiryId), terms(expiry)));
  assert.equal(await view(contract, "locked_total", []), AMOUNT);

  const proofId = randomBytes(32);
  evidence.proofRequestId = proofId.toString("hex");
  evidence.expectedArtifactSha256 = hash.toString("hex");
  evidence.artifact = artifact.toString("utf8");
  const deadline = (await ledgerTime()) + 600;
  const manifest = prepareTask({
    client: payer.publicKey(), worker: worker.publicKey(), taskBytes,
    expectedArtifact: artifact, amountStroops: AMOUNT.toString(),
    deadlineUnix: deadline, nowUnix: await ledgerTime(), requestId: proofId,
  });
  evidence.taskManifest = manifest;
  assert.equal(manifest.task_sha256, digest(taskBytes).toString("hex"));
  assert.equal(manifest.artifact_sha256, hash.toString("hex"));
  await send("Client agent funds committed task", payer, contract.call("create", payerArg, bytes(proofId), terms(deadline)));
  assert.equal(await view(contract, "locked_total", []), 2n * AMOUNT);
  const workerResult = await executePublicArtifactTask({
    manifest, taskBytes,
    fetchArtifact: async () => artifact,
    approveProof: async ({ manifest: offer }) => offer.worker === worker.publicKey(),
  });
  await send("Worker agent proves artifact and settles", worker, contract.call("prove", payerArg, bytes(proofId), bytes(workerResult.artifact)));
  const settled = await view(contract, "get", [payerArg, bytes(proofId)]);
  assert.equal(settled.status[0], "Settled");
  assert.equal(await view(contract, "locked_total", []), AMOUNT);

  console.log("Waiting for Testnet ledger time to reach the expiry deadline…");
  const waitUntil = Date.now() + 180_000;
  while ((await ledgerTime()) < expiry) {
    if (Date.now() >= waitUntil) throw new Error("Testnet ledger expiry wait timed out");
    await sleep(3_000);
  }
  await send("Refund expired agreement", worker, contract.call("refund_expired", payerArg, bytes(expiryId)));
  const expired = await view(contract, "get", [payerArg, bytes(expiryId)]);
  assert.equal(expired.status[0], "Expired");
  const remaining = await view(contract, "locked_total", []);
  assert.equal(remaining, 0n);
  evidence.final = {
    proofStatus: settled.status[0],
    expiryStatus: expired.status[0],
    lockedTotalStroops: remaining.toString(),
    proofRecipient: worker.publicKey(),
    refundRecipient: payer.publicKey(),
    completedAt: new Date().toISOString(),
  };
  if (outputPath) await writeFile(outputPath, JSON.stringify(evidence, null, 2) + "\n");
  console.log(JSON.stringify(evidence, null, 2));
  return evidence;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runDemo({ outputPath: process.env.AGENTESCROW_DEMO_OUTPUT }).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
