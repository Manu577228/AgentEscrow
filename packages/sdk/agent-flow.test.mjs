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

import test from "node:test";
import assert from "node:assert/strict";
import { Keypair } from "@stellar/stellar-sdk";
import { executePublicArtifactTask, prepareTask } from "./agent-flow.mjs";

const nowUnix = 1800000000;
const taskBytes = Buffer.from("Return the public fixture exactly");
const artifact = Buffer.from("fixture output");
const parties = () => ({ client: Keypair.random().publicKey(), worker: Keypair.random().publicKey() });
const offer = () => prepareTask({ ...parties(), taskBytes, expectedArtifact: artifact, amountStroops: "1000000", deadlineUnix: nowUnix + 600, nowUnix, requestId: Buffer.alloc(32, 7) });

test("client commits to task bytes and worker verifies them before approval", async () => {
  let approvals = 0;
  const result = await executePublicArtifactTask({
    manifest: offer(), taskBytes,
    fetchArtifact: async () => artifact,
    approveProof: async () => { approvals++; return true; },
  });
  assert.deepEqual(result.artifact, artifact);
  assert.equal(approvals, 1);
});
test("wrong task bytes stop execution before fetching", async () => {
  let fetched = false;
  await assert.rejects(executePublicArtifactTask({
    manifest: offer(), taskBytes: Buffer.from("modified"),
    fetchArtifact: async () => { fetched = true; return artifact; },
    approveProof: async () => true,
  }), /commitment/);
  assert.equal(fetched, false);
});
test("incorrect worker result never reaches approval", async () => {
  let approved = false;
  await assert.rejects(executePublicArtifactTask({
    manifest: offer(), taskBytes,
    fetchArtifact: async () => Buffer.from("wrong"),
    approveProof: async () => { approved = true; return true; },
  }), /digest/);
  assert.equal(approved, false);
});
test("approval is mandatory before a proof can be returned", async () => {
  await assert.rejects(executePublicArtifactTask({
    manifest: offer(), taskBytes, fetchArtifact: async () => artifact,
    approveProof: async () => false,
  }), /not approved/);
});
