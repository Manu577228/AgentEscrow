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

import { sha256Hex } from "./task-manifest.mjs";

const MAX_TASK_BYTES = 2048;
const MAX_ARTIFACT_BYTES = 4096;

export async function generateLocalArtifact({
  task,
  model = process.env.AGENTESCROW_OLLAMA_MODEL || "llama3.2:3b",
  endpoint = "http://127.0.0.1:11434",
  fetchImpl = globalThis.fetch,
  purpose = "pre-funding",
} = {}) {
  if (typeof task !== "string" || !task.trim() || Buffer.byteLength(task, "utf8") > MAX_TASK_BYTES) {
    throw new Error("Public task must be 1–2048 UTF-8 bytes");
  }
  if (typeof model !== "string" || !/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,127}$/.test(model)) {
    throw new Error("Invalid Ollama model name");
  }
  const url = new URL(endpoint);
  if (url.protocol !== "http:" || !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname) ||
      (url.pathname !== "/" && url.pathname !== "") || url.search || url.hash || url.username || url.password) {
    throw new Error("Ollama endpoint must be a loopback HTTP origin");
  }
  if (!["pre-funding", "attested"].includes(purpose)) throw new Error("Invalid worker purpose");
  if (typeof fetchImpl !== "function") throw new TypeError("fetch implementation required");
  const response = await fetchImpl(new URL("/api/generate", url), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      stream: false,
      prompt: task,
      system: purpose === "attested"
        ? "Produce only the requested PUBLIC JSON artifact for an already-funded task. Do not include credentials, private data or code fences."
        : "Produce only a short PUBLIC UTF-8 artifact for a pre-funding escrow commitment. Do not include credentials, private data or code fences.",
      options: { num_predict: 700, temperature: 0 },
    }),
    signal: AbortSignal.timeout(120_000),
  });
  if (!response.ok) throw new Error(`Local Ollama generation failed (HTTP ${response.status}). Check that Ollama is running and the model is installed.`);
  const payload = await response.json();
  if (payload.done !== true || typeof payload.response !== "string") {
    throw new Error("Local Ollama response incomplete or invalid");
  }
  const artifact = Buffer.from(payload.response.trim(), "utf8");
  if (artifact.length < 1 || artifact.length > MAX_ARTIFACT_BYTES) {
    throw new Error("Generated public artifact must be 1–4096 UTF-8 bytes");
  }
  return { artifact, sha256: sha256Hex(artifact), model };
}
