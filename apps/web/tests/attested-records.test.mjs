import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const records = JSON.parse(readFileSync(new URL("../app/attested-records.json", import.meta.url), "utf8"));
const sha = (text) => createHash("sha256").update(text, "utf8").digest("hex");

for (const [key, file] of [["approve", "attested-external-worker"], ["reject", "attested-rejected-fixture"]]) {
  test(`web evidence copies the exact public ${key} task, artifact and receipts`, () => {
    const record = records[key];
    const source = JSON.parse(readFileSync(new URL(`../../../docs/testnet/${file}.json`, import.meta.url), "utf8"));
    const artifact = readFileSync(new URL(`../../../docs/testnet/${file}.artifact.json`, import.meta.url), "utf8");
    assert.equal(record.artifact, artifact);
    assert.deepEqual(record.task, source.task);
    assert.deepEqual(record.transactions, source.transactions);
    assert.deepEqual(record.final, source.final);
    assert.equal(sha(record.artifact), record.final.evidenceSha256);
    assert.equal(sha(JSON.stringify(record.task)), record.final.taskSha256);
    assert.equal(sha(JSON.stringify(record.final.report)), record.final.reportSha256);
    assert.equal(record.transactions.length, 3);
    assert.ok(record.transactions.every((receipt) => receipt.status === "SUCCESS"));
    assert.equal(record.final.status, key === "approve" ? "Settled" : "Rejected");
  });
  test(`web ${key} invoice arithmetic uses integer stroops`, () => {
    const record = records[key], output = JSON.parse(record.artifact);
    const expected = record.task.invoices.reduce((sum, row) => sum + BigInt(row.dueStroops) - BigInt(row.paidStroops), 0n);
    const difference = BigInt(output.outstandingStroops) - expected;
    assert.equal(difference, key === "approve" ? 0n : 1n);
    assert.equal(output.taskId, record.task.requestId);
  });
}
