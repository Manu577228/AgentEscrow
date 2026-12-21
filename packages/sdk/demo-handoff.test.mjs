import test from "node:test";
import assert from "node:assert/strict";
import { runHandoffDemo } from "./demo-handoff.mjs";

test("judge integration rejects tampering and accepts the agreed bytes without signing", async () => {
  const result = await runHandoffDemo();
  assert.match(result.artifactSha256, /^[a-f0-9]{64}$/);
  assert.equal(result.modifiedDelivery, "rejected before approval");
  assert.equal(result.exactDelivery, "accepted for explicit proof approval");
  assert.equal(result.approvals, 1);
  assert.equal(result.submittedTransactions, 0);
});
