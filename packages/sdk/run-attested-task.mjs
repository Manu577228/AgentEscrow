import { open, rename, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { runAttestedTestnet } from "./attested-testnet.mjs";
import { calculateInvoiceTotals } from "./attested-task.mjs";
import { generateLocalArtifact } from "./ollama-worker.mjs";

const mode = process.argv[2] || "ollama";
const supported = ["ollama", "external-stdin", "fixture", "invalid-fixture"];
const output = process.env.AGENTESCROW_DEMO_OUTPUT;
if (process.env.AGENTESCROW_CONFIRM_TESTNET !== "YES" || !supported.includes(mode) || !output) {
  console.error("Usage: AGENTESCROW_CONFIRM_TESTNET=YES AGENTESCROW_DEMO_OUTPUT=<new-public-evidence.json> npm run testnet:attested -- [ollama|external-stdin|fixture|invalid-fixture]");
  process.exitCode = 1;
} else {
  let input;
  try {
    // Fail before faucet or payment if the output path would overwrite evidence.
    const file = await open(output, "wx");
    await file.close();
    if (mode === "ollama") {
      // Preflight the configured local model without generating any artifact.
      const response = await fetch("http://127.0.0.1:11434/api/tags", { signal: AbortSignal.timeout(5_000) });
      if (!response.ok) throw new Error("Start Ollama before funding");
      const model = process.env.AGENTESCROW_OLLAMA_MODEL || "llama3.2:3b";
      const tags = await response.json();
      if (!tags.models?.some((entry) => entry.name === model || entry.model === model)) {
        throw new Error(`Install the local Ollama model ${model} before funding`);
      }
    }
    const generateArtifact = async ({ task, prompt }) => {
      if (mode === "ollama") {
        const generated = await generateLocalArtifact({ task: prompt, purpose: "attested" });
        return generated.artifact;
      }
      if (mode === "external-stdin") {
        // One JSON line from any separate worker after the Funded state read.
        // Timing of generation by that external process is not independently proved.
        input = createInterface({ input: stdin, output: stdout });
        console.log(prompt);
        const line = await input.question("Paste worker JSON now: ");
        input.close();
        input = null;
        return Buffer.from(line, "utf8");
      }
      const artifact = calculateInvoiceTotals(task);
      if (mode === "invalid-fixture") artifact.outstandingStroops = (BigInt(artifact.outstandingStroops) + 1n).toString();
      return Buffer.from(JSON.stringify(artifact, null, 2), "utf8");
    };
    const evidence = await runAttestedTestnet({
      approved: true, workerMode: mode, generateArtifact,
      checkpoint: async (evidence) => {
        const temp = output + ".tmp";
        await writeFile(temp, JSON.stringify(evidence, null, 2) + "\n", { mode: 0o600 });
        await rename(temp, output);
      },
    });
    console.log(JSON.stringify(evidence.final, null, 2));
    console.log(`Public evidence: ${output}`);
    if (mode === "invalid-fixture" ? evidence.final.status !== "Rejected" : evidence.final.status !== "Settled") {
      throw new Error("Unexpected terminal outcome; inspect actual evidence, do not retry blindly");
    }
  } catch (error) {
    console.error(error.message);
    console.error("Check any recorded Testnet transaction hash and agreement before retrying. Deadlines permit permissionless refund to the original client; demo keys are disposable.");
    process.exitCode = 1;
  } finally {
    input?.close();
  }
}
