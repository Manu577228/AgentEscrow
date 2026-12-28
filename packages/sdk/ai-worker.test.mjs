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
import { generatePublicArtifact } from "./ai-worker.mjs";
import { sha256Hex } from "./task-manifest.mjs";

test("generates a public artifact and returns its commitment", async () => {
  let called = false;
  const result = await generatePublicArtifact({
    task: "Write a short public summary",
    apiKey: "test-key",
    fetchImpl: async (url, options) => {
      called = true;
      assert.equal(url, "https://api.openai.com/v1/responses");
      assert.equal(options.method, "POST");
      assert.equal(JSON.parse(options.body).store, false);
      return {
        ok: true,
        json: async () => ({ status: "completed", output: [{ type: "message", content: [{ type: "output_text", text: "  Public result  " }] }] }),
      };
    },
  });
  assert.equal(called, true);
  assert.equal(result.artifact.toString(), "Public result");
  assert.equal(result.sha256, sha256Hex(result.artifact));
});

test("rejects missing credentials and oversized tasks", async () => {
  await assert.rejects(generatePublicArtifact({ task: "hello", apiKey: "" }), /OPENAI_API_KEY/);
  await assert.rejects(generatePublicArtifact({ task: "x".repeat(2049), apiKey: "test" }), /2048/);
});

test("rejects incomplete and empty model responses", async () => {
  const fetchImpl = async () => ({ ok: true, json: async () => ({ status: "incomplete", output: [] }) });
  await assert.rejects(generatePublicArtifact({ task: "hello", apiKey: "test", fetchImpl }), /not completed/);
  const emptyFetch = async () => ({ ok: true, json: async () => ({ status: "completed", output: [] }) });
  await assert.rejects(generatePublicArtifact({ task: "hello", apiKey: "test", fetchImpl: emptyFetch }), /1–4096/);
});

test("distinguishes quota exhaustion from rate limiting without leaking provider text", async () => {
  for (const [code, expected] of [
    ["insufficient_quota", /billing, credits/],
    ["rate_limit_exceeded", /Reduce request frequency/],
    ["unexpected_code", /quota or rate limit/],
  ]) {
    const fetchImpl = async () => ({
      ok: false,
      status: 429,
      json: async () => ({ error: { code, message: "SECRET_ACCOUNT_DETAILS" } }),
    });
    await assert.rejects(
      generatePublicArtifact({ task: "public task", apiKey: "test", fetchImpl }),
      (error) => expected.test(error.message) && !error.message.includes("SECRET_ACCOUNT_DETAILS"),
    );
  }
});

test("handles non-JSON 429 responses and avoids leaking other provider errors", async () => {
  const badJson = async () => ({ ok: false, status: 429, json: async () => { throw new SyntaxError("bad JSON"); } });
  await assert.rejects(generatePublicArtifact({ task: "hello", apiKey: "test", fetchImpl: badJson }), /quota or rate limit/);
  const otherError = async () => ({ ok: false, status: 401, json: async () => ({ error: { message: "PRIVATE_DETAILS" } }) });
  await assert.rejects(
    generatePublicArtifact({ task: "hello", apiKey: "test", fetchImpl: otherError }),
    (error) => error.message === "Model generation failed (HTTP 401)",
  );
});
