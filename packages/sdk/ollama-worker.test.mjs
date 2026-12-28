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
import { test } from "node:test";
import { generateLocalArtifact } from "./ollama-worker.mjs";
import { sha256Hex } from "./task-manifest.mjs";

test("Ollama generates a bounded artifact with matching commitment", async () => {
  const result = await generateLocalArtifact({
    task: "Summarize a public protocol",
    fetchImpl: async (url, init) => {
      assert.equal(url.toString(), "http://127.0.0.1:11434/api/generate");
      assert.equal(init.method, "POST");
      const body = JSON.parse(init.body);
      assert.equal(body.stream, false);
      assert.equal(body.prompt, "Summarize a public protocol");
      return { ok: true, json: async () => ({ done: true, response: "  Local public artifact  " }) };
    },
  });
  assert.equal(result.artifact.toString(), "Local public artifact");
  assert.equal(result.sha256, sha256Hex(result.artifact));
});

test("Ollama rejects remote endpoints and invalid tasks", async () => {
  await assert.rejects(generateLocalArtifact({ task: "test", endpoint: "https://example.com" }), /loopback/);
  await assert.rejects(generateLocalArtifact({ task: "test", endpoint: "http://127.0.0.1:11434@evil.test" }), /loopback/);
  await assert.rejects(generateLocalArtifact({ task: "x".repeat(2049) }), /2048/);
});

test("Ollama rejects incomplete, empty and failed responses", async () => {
  const failed = async () => ({ ok: false, status: 404 });
  await assert.rejects(generateLocalArtifact({ task: "test", fetchImpl: failed }), /HTTP 404/);
  const incomplete = async () => ({ ok: true, json: async () => ({ done: false, response: "partial" }) });
  await assert.rejects(generateLocalArtifact({ task: "test", fetchImpl: incomplete }), /incomplete/);
  const empty = async () => ({ ok: true, json: async () => ({ done: true, response: " " }) });
  await assert.rejects(generateLocalArtifact({ task: "test", fetchImpl: empty }), /1–4096/);
});
