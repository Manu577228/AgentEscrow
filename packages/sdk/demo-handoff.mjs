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
import { pathToFileURL } from "node:url";
import { executePublicArtifactTask, prepareTask } from "./agent-flow.mjs";

export async function runHandoffDemo() {
  const taskBytes = Buffer.from("Retrieve approved release manifest v1");
  const expectedArtifact = Buffer.from('{"release":"v1","files":["report.csv"],"status":"approved"}');
  const nowUnix = 1800000000;
  const manifest = prepareTask({
    client: "GALC4PAS6LQI4IZSHZJCGOLUHYQYO5NHZZOSRYLKX4XCI37MKWGNK3FN",
    worker: "GBJ2VE3QCFS3C4JIQ3TJHZ2CWEVSPOLXQSESCQTDMLAXHAG6Z3W2N3WJ",
    taskBytes,
    expectedArtifact,
    amountStroops: "1000000",
    deadlineUnix: nowUnix + 600,
    nowUnix,
  });

  const approvedRelease = Buffer.from('{"release":"v1","files":["report.csv"],"status":"approved"}');
  const modifiedRelease = Buffer.from('{"release":"v2","files":["report.csv"],"status":"approved"}');
  let approvals = 0;
  const approveProof = async () => {
    approvals++;
    return true;
  };

  await assert.rejects(
    executePublicArtifactTask({
      manifest,
      taskBytes,
      fetchArtifact: async () => modifiedRelease,
      approveProof,
    }),
    /does not match precommitted digest/,
  );
  assert.equal(approvals, 0, "Modified bytes must not reach approval");

  const result = await executePublicArtifactTask({
    manifest,
    taskBytes,
    fetchArtifact: async () => approvedRelease,
    approveProof,
  });
  assert.deepEqual(result.artifact, expectedArtifact);
  assert.equal(approvals, 1);
  return {
    artifactSha256: manifest.artifact_sha256,
    modifiedDelivery: "rejected before approval",
    exactDelivery: "accepted for explicit proof approval",
    approvals,
    submittedTransactions: 0,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(await runHandoffDemo(), null, 2));
}
