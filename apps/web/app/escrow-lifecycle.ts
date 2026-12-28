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

import type { ExecutionWallet } from "./execution-wallet";

export const ESCROW_CONTRACT =
  "CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO";
export const TESTNET_RPC = "https://soroban-testnet.stellar.org";
export const ACTION_KEY = "agentescrow-testnet-action-v1";
export type Reference = { client: string; id: string };
export type EscrowStatus =
  "Funded" | "Submitted" | "Settled" | "Rejected" | "Expired";
export type EscrowAction = "prove" | "refund";
export type Agreement = Reference & {
  worker: string;
  amount: string;
  status: EscrowStatus;
  submitDeadline: number;
  reviewDeadline: number;
  commitment: string | null;
  ledger: number;
  ledgerTime: number;
};
export type ActionReceipt = Reference & {
  hash: string;
  action: EscrowAction;
  status: "pending" | "confirmed" | "failed";
};
const digestPattern = /^[a-f0-9]{64}$/;
const addressPattern = /^G[A-Z2-7]{55}$/;
export const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (v) => v.toString(16).padStart(2, "0")).join("");
export const unhex = (value: string) =>
  Uint8Array.from(value.match(/.{2}/g) ?? [], (v) => parseInt(v, 16));
export function reference(client: string, id: string): Reference {
  const result = { client: client.trim(), id: id.trim().toLowerCase() };
  if (!addressPattern.test(result.client) || !digestPattern.test(result.id))
    throw Error(
      "Enter the client's public G-address and the 64-character escrow ID.",
    );
  return result;
}
export function importReference(raw: string): Reference {
  if (raw.length > 16384) throw Error("Receipt is too large.");
  const x: unknown = JSON.parse(raw);
  if (
    !x ||
    typeof x !== "object" ||
    !("client" in x) ||
    !("id" in x) ||
    typeof x.client !== "string" ||
    typeof x.id !== "string"
  )
    throw Error("Receipt needs a client address and escrow ID.");
  return reference(x.client, x.id);
}
export function restoreAction(raw: string): ActionReceipt {
  const ref = importReference(raw);
  const x = JSON.parse(raw);
  if (
    typeof x.hash !== "string" ||
    !digestPattern.test(x.hash) ||
    (x.action !== "prove" && x.action !== "refund")
  )
    throw Error("Invalid stored action receipt.");
  return { ...ref, hash: x.hash, action: x.action, status: "pending" };
}
export function formatXlm(stroops: string): string {
  if (!/^\d+$/.test(stroops)) throw Error("Invalid amount.");
  const padded = stroops.padStart(8, "0");
  return `${padded.slice(0, -7)}.${padded.slice(-7)}`
    .replace(/0+$/, "")
    .replace(/\.$/, "");
}
function validTime(n: unknown): number {
  const t = Number(n);
  if (!Number.isSafeInteger(t) || t <= 0 || t > 8640000000000)
    throw Error("Invalid ledger timestamp.");
  return t;
}
export function decodeAgreement(
  ref: Reference,
  value: unknown,
  ledger: number,
  ledgerTime: number,
): Agreement {
  if (!value || typeof value !== "object")
    throw Error("Invalid contract response.");
  const v = value as { status?: unknown[]; terms?: Record<string, unknown> };
  const t = v.terms;
  const status = v.status?.[0];
  const states = ["Funded", "Submitted", "Settled", "Rejected", "Expired"];
  if (
    typeof status !== "string" ||
    !states.includes(status) ||
    !t ||
    typeof t.worker !== "string" ||
    !addressPattern.test(t.worker) ||
    t.worker === ref.client ||
    typeof t.amount !== "bigint" ||
    t.amount <= BigInt(0) ||
    t.amount > BigInt("9223372036854775807")
  )
    throw Error("Invalid escrow record returned by Testnet.");
  const verification = t.verification;
  if (
    !Array.isArray(verification) ||
    (verification[0] !== "Attested" && verification[0] !== "HashMatch")
  )
    throw Error("Unsupported verification mode.");
  const commitment =
    verification[0] === "HashMatch" &&
    verification[1] instanceof Uint8Array &&
    verification[1].length === 32
      ? hex(verification[1])
      : null;
  if (verification[0] === "HashMatch" && !commitment)
    throw Error("Invalid commitment on-chain.");
  const submitDeadline = validTime(t.submit_deadline),
    reviewDeadline = validTime(t.review_deadline);
  if (
    reviewDeadline < submitDeadline ||
    (commitment && reviewDeadline !== submitDeadline)
  )
    throw Error("Invalid contract deadlines.");
  return {
    ...ref,
    status: status as EscrowStatus,
    worker: t.worker,
    amount: t.amount.toString(),
    commitment,
    submitDeadline,
    reviewDeadline,
    ledger,
    ledgerTime: validTime(ledgerTime),
  };
}
export function nextAction(
  a: Agreement,
  signer: string,
  digest: string,
): { action: EscrowAction | null; message: string } {
  if (a.status !== "Funded" && a.status !== "Submitted")
    return {
      action: null,
      message: `Agreement is ${a.status.toLowerCase()}. No further payout is possible.`,
    };
  const deadline =
    a.status === "Submitted" ? a.reviewDeadline : a.submitDeadline;
  if (a.ledgerTime >= deadline)
    return signer === a.client
      ? {
          action: "refund",
          message:
            "Deadline passed on-chain. Refund returns the locked XLM to the client.",
        }
      : {
          action: null,
          message:
            "Deadline passed. Connect the original client wallet to request a refund.",
        };
  if (a.status !== "Funded" || !a.commitment)
    return {
      action: null,
      message:
        "Attested agreements use the SDK or CLI for verifier-authorized settlement.",
    };
  if (signer !== a.worker)
    return {
      action: null,
      message:
        "Connect the named worker wallet to prove this agreement before expiry.",
    };
  if (digest !== a.commitment)
    return {
      action: null,
      message:
        "Generate the matching commitment from the exact public artifact in the proof lab above.",
    };
  return {
    action: "prove",
    message:
      "Exact commitment matches. The worker can sign proof and release payment atomically.",
  };
}

export async function readAgreement(ref: Reference): Promise<Agreement> {
  const s = await import("@stellar/stellar-sdk");
  if (!s.StrKey.isValidEd25519PublicKey(ref.client))
    throw Error("The client G-address checksum is invalid.");
  const server = new s.rpc.Server(TESTNET_RPC);
  const key = s.xdr.LedgerKey.contractData(
    new s.xdr.LedgerKeyContractData({
      contract: s.Address.fromString(ESCROW_CONTRACT).toScAddress(),
      key: s.xdr.ScVal.scvVec([
        s.xdr.ScVal.scvSymbol("Escrow"),
        s.Address.fromString(ref.client).toScVal(),
        s.xdr.ScVal.scvBytes(unhex(ref.id)),
      ]),
      durability: s.xdr.ContractDataDurability.persistent,
    }),
  );
  const entries = await server.getLedgerEntries(key);
  if (entries.entries.length !== 1)
    throw Error(
      "Agreement not found on the deployed Testnet contract (or archived). Check the client and escrow ID.",
    );
  const entry = entries.entries[0].val;
  if (
    entry.type !== "contractData" ||
    entries.entries[0].key.toXDR("base64") !== key.toXDR("base64")
  )
    throw Error("Invalid escrow ledger entry.");
  const data = entry.value.val;
  const response = await fetch(
    "https://horizon-testnet.stellar.org/ledgers?order=desc&limit=1",
    { cache: "no-store" },
  );
  if (!response.ok) throw Error("Unable to verify Testnet ledger time.");
  const time =
    Date.parse((await response.json())._embedded?.records?.[0]?.closed_at) /
    1000;
  return decodeAgreement(
    ref,
    s.scValToNative(data),
    entries.latestLedger,
    time,
  );
}

export function verifyReviewedSignature(
  s: typeof import("@stellar/stellar-sdk"),
  prepared: import("@stellar/stellar-sdk").Transaction,
  signedXdr: string,
  signer: string,
) {
  const signed = s.TransactionBuilder.fromXDR(signedXdr, s.Networks.TESTNET);
  if (
    !(signed instanceof s.Transaction) ||
    hex(signed.hash()) !== hex(prepared.hash()) ||
    !signed.signatures.some((sig) =>
      s.Keypair.fromPublicKey(signer).verify(signed.hash(), sig.signature),
    )
  ) {
    throw Error(
      "Wallet returned a different transaction or no valid connected-wallet signature. Nothing submitted.",
    );
  }
  return signed;
}

export async function prepareAction(
  ref: Reference,
  action: EscrowAction,
  wallet: ExecutionWallet,
  artifact: string,
) {
  await wallet.validate();
  const latest = await readAgreement(ref);
  const bytes = new TextEncoder().encode(artifact);
  const digest =
    action === "prove"
      ? hex(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)))
      : "";
  if (action === "prove" && (!bytes.length || bytes.length > 4096))
    throw Error("Proof must contain 1–4096 exact public UTF-8 bytes.");
  const decision = nextAction(latest, wallet.address, digest);
  if (decision.action !== action) throw Error(decision.message);
  const s = await import("@stellar/stellar-sdk");
  const server = new s.rpc.Server(TESTNET_RPC);
  const account = await server.getAccount(wallet.address);
  const contract = new s.Contract(ESCROW_CONTRACT);
  const args = [
    s.Address.fromString(ref.client).toScVal(),
    s.xdr.ScVal.scvBytes(unhex(ref.id)),
  ];
  const op =
    action === "prove"
      ? contract.call("prove", ...args, s.xdr.ScVal.scvBytes(bytes))
      : contract.call("refund_expired", ...args);
  const tx = new s.TransactionBuilder(account, {
    fee: s.BASE_FEE,
    networkPassphrase: s.Networks.TESTNET,
  })
    .addOperation(op)
    .setTimeout(300)
    .build();
  const simulation = await server.simulateTransaction(tx);
  if (s.rpc.Api.isSimulationError(simulation))
    throw Error(`Simulation rejected: ${simulation.error}`);
  if (!simulation.result?.retval) throw Error("Missing simulation result.");
  const simulated = decodeAgreement(
    ref,
    s.scValToNative(simulation.result.retval),
    latest.ledger,
    latest.ledgerTime,
  );
  if (
    simulated.status !== (action === "prove" ? "Settled" : "Expired") ||
    simulated.worker !== latest.worker ||
    simulated.amount !== latest.amount ||
    simulated.commitment !== latest.commitment
  )
    throw Error("Simulation did not return the intended settlement or refund.");
  const prepared = s.rpc.assembleTransaction(tx, simulation).build();
  return { s, server, prepared, latest };
}
