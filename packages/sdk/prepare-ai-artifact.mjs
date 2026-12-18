import { writeFile } from "node:fs/promises";
import { generatePublicArtifact } from "./ai-worker.mjs";

const task = process.argv.slice(2).join(" ").trim();
if (!task) {
  console.error('Usage: npm run worker:prepare -- "Public task description"');
  process.exitCode = 1;
} else {
  try {
    const { artifact, sha256, model } = await generatePublicArtifact({ task });
    const path = process.env.AGENTESCROW_ARTIFACT_PATH || "worker-artifact.txt";
    await writeFile(path, artifact, { flag: "wx", mode: 0o600 });
    console.log(JSON.stringify({ model, artifactPath: path, artifactSha256: sha256, bytes: artifact.length, phase: "PRE_FUNDING" }, null, 2));
    console.log("Review the public artifact before funding. No escrow transaction was submitted.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
