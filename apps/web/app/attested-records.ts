import records from "./attested-records.json";

export type AttestedCase = keyof typeof records;
export type AttestedRecord = (typeof records)[AttestedCase];
export type LiveCheck = {
  label: string;
  status: "verified" | "mismatch" | "unavailable";
  detail: string;
};
export type AttestedReport = {
  scenario: AttestedCase;
  network: "testnet";
  contractId: string;
  observedAt: string;
  checks: LiveCheck[];
};

export const attestedRecords = records;
export const explorer = "https://stellar.expert/explorer/testnet/tx/";
export const shortHash = (value: string) =>
  `${value.slice(0, 8)}…${value.slice(-6)}`;

export function reconcile(record: AttestedRecord) {
  const total = record.task.invoices.reduce(
    (sum, row) => sum + BigInt(row.dueStroops),
    BigInt(0),
  );
  const paid = record.task.invoices.reduce(
    (sum, row) => sum + BigInt(row.paidStroops),
    BigInt(0),
  );
  const outstanding = total - paid;
  const output = JSON.parse(record.artifact) as {
    taskId: string;
    currency: string;
    invoiceCount: number;
    totalStroops: string;
    paidStroops: string;
    outstandingStroops: string;
  };
  const valid =
    Object.keys(output).length === 6 &&
    output.taskId === record.task.requestId &&
    output.currency === record.task.currency &&
    output.invoiceCount === record.task.invoices.length &&
    output.totalStroops === String(total) &&
    output.paidStroops === String(paid) &&
    output.outstandingStroops === String(outstanding);
  return {
    total: String(total),
    paid: String(paid),
    expected: String(outstanding),
    received: output.outstandingStroops,
    valid,
  };
}

export function formatExact(value: string) {
  return BigInt(value).toLocaleString("en-US");
}
