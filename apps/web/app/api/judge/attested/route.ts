import { createHash } from "node:crypto";
import {
  Address,
  Contract,
  Networks,
  nativeToScVal,
  rpc,
  scValToNative,
  TransactionBuilder,
  xdr,
} from "@stellar/stellar-sdk";
import {
  type AttestedCase,
  type AttestedRecord,
  attestedRecords,
  type LiveCheck,
  reconcile,
} from "../../../attested-records";

export const dynamic = "force-dynamic";

const rpcUrl = "https://soroban-testnet.stellar.org";
const contractId = "CBRF7KGWEL65M5VZ2HZ2SZKMYB3B5SJ23DWNZJYDO2MPJJDYXQQER5QO";
const sha = (value: string) =>
  createHash("sha256").update(value, "utf8").digest("hex");
const bytes = (hex: string) => xdr.ScVal.scvBytes(Buffer.from(hex, "hex"));
const hex = (value: unknown) =>
  value instanceof Uint8Array ? Buffer.from(value).toString("hex") : null;
const address = (value: string) => Address.fromString(value).toScVal();

function result(label: string, matches: boolean, detail: string): LiveCheck {
  return {
    label,
    status: matches ? "verified" : "mismatch",
    detail: matches ? detail : "Live data differs from the recorded evidence.",
  };
}

async function guarded(
  label: string,
  work: () => Promise<LiveCheck>,
): Promise<LiveCheck> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      work(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(Error("Read timed out")), 14000);
      }),
    ]);
  } catch {
    return {
      label,
      status: "unavailable",
      detail: "Testnet data unavailable. No verification assumed.",
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function snapshotMatches(
  record: AttestedRecord,
  value: unknown,
  phase: "Funded" | "Submitted" | "Settled" | "Rejected",
) {
  if (!value || typeof value !== "object") return false;
  const v = value as {
    status?: unknown[];
    terms?: Record<string, unknown>;
    evidence_hash?: unknown;
    verdict_hash?: unknown;
  };
  const terms = v.terms;
  if (!terms) return false;
  const mode = terms.verification;
  const terminal = phase === "Settled" || phase === "Rejected";
  return (
    v.status?.[0] === phase &&
    terms.worker === record.task.worker &&
    String(terms.amount) === record.task.amountStroops &&
    String(terms.submit_deadline) === String(record.task.submitDeadline) &&
    String(terms.review_deadline) === String(record.task.reviewDeadline) &&
    hex(terms.task_hash) === record.final.taskSha256 &&
    Array.isArray(mode) &&
    mode[0] === "Attested" &&
    mode[1] === record.task.verifier &&
    hex(v.evidence_hash) ===
      (phase === "Funded" ? null : record.final.evidenceSha256) &&
    hex(v.verdict_hash) === (terminal ? record.final.reportSha256 : null)
  );
}

function agreementArgs(record: AttestedRecord) {
  const t = record.task;
  const fields = {
    amount: nativeToScVal(BigInt(t.amountStroops), { type: "i128" }),
    review_deadline: nativeToScVal(BigInt(t.reviewDeadline), { type: "u64" }),
    submit_deadline: nativeToScVal(BigInt(t.submitDeadline), { type: "u64" }),
    task_hash: bytes(record.final.taskSha256),
    verification: xdr.ScVal.scvVec([
      xdr.ScVal.scvSymbol("Attested"),
      address(t.verifier),
    ]),
    worker: address(t.worker),
  };
  return xdr.ScVal.scvMap(
    Object.entries(fields).map(
      ([key, val]) =>
        new xdr.ScMapEntry({ key: xdr.ScVal.scvSymbol(key), val }),
    ),
  );
}

export async function GET(request: Request) {
  const scenario = new URL(request.url).searchParams.get("case");
  if (scenario !== "approve" && scenario !== "reject") {
    return Response.json(
      { error: "Choose approve or reject." },
      { status: 400 },
    );
  }
  const selected: AttestedCase = scenario;
  const record = attestedRecords[selected];
  const final = record.final.status === "Settled" ? "Settled" : "Rejected";
  const contract = new Contract(contractId);
  const server = new rpc.Server(rpcUrl, { timeout: 12000 });
  const reference = [address(record.task.client), bytes(record.task.requestId)];
  const ops = [
    contract.call("create", ...reference, agreementArgs(record)),
    contract.call("submit", ...reference, bytes(record.final.evidenceSha256)),
    contract.call(
      "resolve",
      ...reference,
      bytes(record.final.evidenceSha256),
      bytes(record.final.reportSha256),
      xdr.ScVal.scvBool(selected === "approve"),
    ),
  ];
  const statuses = ["Funded", "Submitted", final] as const;
  const signers = [
    record.task.client,
    record.task.worker,
    record.task.verifier,
  ];
  const arithmetic = reconcile(record);
  const local = result(
    "Public artifact & policy",
    record.contractId === contractId &&
      sha(record.artifact) === record.final.evidenceSha256 &&
      sha(JSON.stringify(record.task)) === record.final.taskSha256 &&
      sha(JSON.stringify(record.final.report)) === record.final.reportSha256 &&
      arithmetic.valid === (selected === "approve"),
    "Exact artifact and report hashes match. Invoice totals recomputed using integers.",
  );
  const networkCheck = guarded("Testnet network", async () => {
    const network = await server.getNetwork();
    return result(
      "Testnet network",
      network.passphrase === Networks.TESTNET,
      "RPC network passphrase matches Stellar Testnet.",
    );
  });
  const agreementCheck = guarded("Live escrow state", async () => {
    const key = xdr.LedgerKey.contractData(
      new xdr.LedgerKeyContractData({
        contract: Address.fromString(contractId).toScAddress(),
        key: xdr.ScVal.scvVec([xdr.ScVal.scvSymbol("Escrow"), ...reference]),
        durability: xdr.ContractDataDurability.persistent,
      }),
    );
    const read = await server.getLedgerEntries(key);
    const entry = read.entries[0];
    if (entry?.val.type !== "contractData") throw Error("Entry missing");
    return result(
      "Live escrow state",
      entry.key.toXDR("base64") === key.toXDR("base64") &&
        snapshotMatches(record, scValToNative(entry.val.value.val), final),
      `${final} · exact amount, task, roles and both commitments match · ledger ${read.latestLedger}`,
    );
  });
  const receipts = record.transactions.map((tx, index) =>
    guarded(tx.label, async () => {
      const receipt = await server.getTransaction(tx.hash);
      if (receipt.status !== "SUCCESS") {
        return {
          label: tx.label,
          status: receipt.status === "FAILED" ? "mismatch" : "unavailable",
          detail: "Confirmed successful receipt not available.",
        };
      }
      const decoded = TransactionBuilder.fromXDR(
        receipt.envelopeXdr,
        Networks.TESTNET,
      );
      const invocation =
        receipt.envelopeXdr.type === "envelopeTypeTx"
          ? receipt.envelopeXdr.v1.tx.operations[0]
          : null;
      const expected = ops[index].body;
      const actual = invocation?.body;
      const callMatches =
        expected.type === "invokeHostFunction" &&
        actual?.type === "invokeHostFunction" &&
        actual.invokeHostFunctionOp.hostFunction.type ===
          "hostFunctionTypeInvokeContract" &&
        expected.invokeHostFunctionOp.hostFunction.type ===
          "hostFunctionTypeInvokeContract" &&
        actual.invokeHostFunctionOp.hostFunction.invokeContract.toXdr(
          "base64",
        ) ===
          expected.invokeHostFunctionOp.hostFunction.invokeContract.toXdr(
            "base64",
          );
      const matches =
        receipt.ledger === tx.ledger &&
        receipt.envelopeXdr.type === "envelopeTypeTx" &&
        receipt.envelopeXdr.v1.tx.operations.length === 1 &&
        invocation?.sourceAccount === null &&
        "source" in decoded &&
        decoded.source === signers[index] &&
        Buffer.from(decoded.hash()).toString("hex") === tx.hash &&
        callMatches &&
        receipt.returnValue !== undefined &&
        snapshotMatches(
          record,
          scValToNative(receipt.returnValue),
          statuses[index],
        );
      return result(
        tx.label,
        matches,
        `${statuses[index]} · actual signed invocation and returned state match · ledger ${tx.ledger}`,
      );
    }),
  );
  const checks = await Promise.all([networkCheck, agreementCheck, ...receipts]);
  return Response.json(
    {
      scenario: selected,
      network: "testnet",
      contractId,
      observedAt: new Date().toISOString(),
      checks: [local, ...checks],
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
