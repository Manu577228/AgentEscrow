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

import { readPreparedArtifact, settlePreparedArtifact } from "./settle-ai-artifact.mjs";

const expectedSha256 = process.env.AGENTESCROW_EXPECTED_SHA256;
const task = process.env.AGENTESCROW_TASK;
const path = process.env.AGENTESCROW_ARTIFACT_PATH || "worker-artifact.txt";
if (process.env.AGENTESCROW_CONFIRM_TESTNET !== "YES" || !expectedSha256 || !task) {
  console.error("Required: AGENTESCROW_CONFIRM_TESTNET=YES, AGENTESCROW_EXPECTED_SHA256=<64-hex>, AGENTESCROW_TASK=<original task>. Testnet funding will submit real transactions.");
  process.exitCode = 1;
} else {
  try {
    const { artifact, taskBytes } = await readPreparedArtifact(path, expectedSha256, task);
    console.log(`Approved artifact: ${artifact.length} public bytes, SHA-256 ${expectedSha256}`);
    const result = await settlePreparedArtifact({ artifact, taskBytes, expectedSha256, approved: true });
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
