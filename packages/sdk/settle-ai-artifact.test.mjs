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
import { Keypair } from "@stellar/stellar-sdk";
import { sha256Hex } from "./task-manifest.mjs";
import { validateSettlementInput, settlePreparedArtifact } from "./settle-ai-artifact.mjs";

const artifact = Buffer.from("Public AI-generated artifact");
const taskBytes = Buffer.from("Explain SHA-256 commitments in AI-agent escrow.");
const expectedSha256 = sha256Hex(artifact);

test("validates exact artifact commitment before Testnet funding", () => {
  assert.deepEqual(validateSettlementInput({ artifact, taskBytes, expectedSha256 }), {
    artifactSha256: expectedSha256, taskSha256: sha256Hex(taskBytes),
  });
  assert.throws(() => validateSettlementInput({ artifact: Buffer.from("tampered"), taskBytes, expectedSha256 }), /mismatch/);
  assert.throws(() => validateSettlementInput({ artifact, taskBytes, expectedSha256: "xyz" }), /64 lowercase/);
  assert.throws(() => validateSettlementInput({ artifact: Buffer.alloc(4097), taskBytes, expectedSha256 }), /4096/);
  assert.throws(() => validateSettlementInput({ artifact, taskBytes: Buffer.alloc(2049), expectedSha256 }), /2048/);
});

test("refuses to contact Testnet without explicit client approval", async () => {
  let called = false;
  const server = { getHealth: async () => { called = true; return { status: "healthy" }; } };
  await assert.rejects(
    settlePreparedArtifact({ artifact, taskBytes, expectedSha256, server, approved: false }),
    /Explicit client approval/,
  );
  assert.equal(called, false);
});

test("rejects modified artifact even when client approval is supplied", async () => {
  let called = false;
  const server = { getHealth: async () => { called = true; } };
  await assert.rejects(
    settlePreparedArtifact({ artifact: Buffer.from("different"), taskBytes, expectedSha256, server, approved: true }),
    /mismatch/,
  );
  assert.equal(called, false);
});
