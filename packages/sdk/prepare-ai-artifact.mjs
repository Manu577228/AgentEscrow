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

import { writeFile } from "node:fs/promises";
import { generatePublicArtifact } from "./ai-worker.mjs";
import { generateLocalArtifact } from "./ollama-worker.mjs";

const task = process.argv.slice(2).join(" ").trim();
if (!task) {
  console.error('Usage: npm run worker:prepare -- "Public task description"');
  process.exitCode = 1;
} else {
  try {
    const provider = process.env.AGENTESCROW_WORKER_PROVIDER || "openai";
    if (!["openai", "ollama"].includes(provider)) throw new Error("AGENTESCROW_WORKER_PROVIDER must be openai or ollama");
    const { artifact, sha256, model } = provider === "ollama"
      ? await generateLocalArtifact({ task })
      : await generatePublicArtifact({ task });
    const path = process.env.AGENTESCROW_ARTIFACT_PATH || "worker-artifact.txt";
    await writeFile(path, artifact, { flag: "wx", mode: 0o600 });
    console.log(JSON.stringify({ provider, model, artifactPath: path, artifactSha256: sha256, bytes: artifact.length, phase: "PRE_FUNDING" }, null, 2));
    console.log("Review the public artifact before funding. No escrow transaction was submitted.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
