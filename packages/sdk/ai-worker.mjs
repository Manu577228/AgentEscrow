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

const MAX_ARTIFACT_BYTES = 4096;

export async function generatePublicArtifact({
  task,
  apiKey = process.env.OPENAI_API_KEY,
  model = process.env.AGENTESCROW_WORKER_MODEL || "gpt-4.1-mini",
  fetchImpl = globalThis.fetch,
}) {
  if (typeof task !== "string" || !task.trim() || Buffer.byteLength(task, "utf8") > 2048) {
    throw new Error("Public task must be 1–2048 UTF-8 bytes");
  }
  if (typeof apiKey !== "string" || !apiKey) throw new Error("OPENAI_API_KEY required");
  if (typeof fetchImpl !== "function") throw new TypeError("fetch implementation required");
  const response = await fetchImpl("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      store: false,
      max_output_tokens: 700,
      instructions: "You are a worker preparing a PUBLIC UTF-8 artifact for an escrow agreement. Return only the final artifact text. Never include secrets, credentials, or personal data. Do not use markdown code fences.",
      input: task,
    }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) {
    let code;
    try {
      const body = await response.json();
      if (typeof body?.error?.code === "string") code = body.error.code;
    } catch {
    }
    if (response.status === 429) {
      if (code === "insufficient_quota") {
        throw new Error("Model generation failed (HTTP 429: insufficient_quota). Check API billing, credits and project spending limits.");
      }
      if (code === "rate_limit_exceeded") {
        throw new Error("Model generation failed (HTTP 429: rate_limit_exceeded). Reduce request frequency and check project rate limits.");
      }
      throw new Error("Model generation failed (HTTP 429: quota or rate limit). Check API billing, usage and rate limits.");
    }
    throw new Error(`Model generation failed (HTTP ${response.status})`);
  }
  const payload = await response.json();
  if (payload.status !== "completed") throw new Error("Model response not completed");
  const text = (payload.output || [])
    .flatMap((item) => item.type === "message" ? (item.content || []) : [])
    .filter((item) => item.type === "output_text")
    .map((item) => item.text)
    .join("");
  const artifact = Buffer.from(text.trim(), "utf8");
  if (!artifact.length || artifact.length > MAX_ARTIFACT_BYTES) {
    throw new Error("Generated public artifact must be 1–4096 UTF-8 bytes");
  }
  return { artifact, sha256: sha256Hex(artifact), model };
}
