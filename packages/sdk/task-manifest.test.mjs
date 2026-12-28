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

import test from "node:test";
import assert from "node:assert/strict";
import { Keypair } from "@stellar/stellar-sdk";
import { sha256Hex, validateTaskManifest, verifyArtifact } from "./task-manifest.mjs";

const nowUnix = 1_800_000_000;
const artifact = Buffer.from("public task result", "utf8");
function valid() {
  return {
    version: "1",
    request_id: "ab".repeat(32),
    client: Keypair.random().publicKey(),
    worker: Keypair.random().publicKey(),
    network: "testnet",
    artifact_sha256: sha256Hex(artifact),
    task_sha256: "cd".repeat(32),
    amount_stroops: "1000000",
    submit_deadline_unix: nowUnix + 600,
    review_deadline_unix: nowUnix + 600,
  };
}
const check = (manifest) => validateTaskManifest(manifest, { nowUnix });

test("accepts a bounded manifest and matching public artifact", () => {
  const manifest = check(valid());
  assert.equal(verifyArtifact(manifest, artifact), true);
  assert.equal(verifyArtifact(manifest, Buffer.from("wrong")), false);
});
test("rejects unknown fields, Mainnet and malformed addresses", () => {
  assert.throws(() => check({ ...valid(), secret: "no" }), /Unknown field/);
  assert.throws(() => check({ ...valid(), network: "mainnet" }), /Testnet/);
  assert.throws(() => check({ ...valid(), client: "bad" }), /client/);
});
test("rejects unsafe payment amounts", () => {
  for (const amount_stroops of ["0", "-1", "1.2", "01", "9223372036854775808"]) {
    assert.throws(() => check({ ...valid(), amount_stroops }), /Amount/);
  }
});
test("enforces equal future deadlines and seven-day limit", () => {
  assert.throws(() => check({ ...valid(), submit_deadline_unix: nowUnix }), /deadlines/);
  assert.throws(() => check({ ...valid(), review_deadline_unix: nowUnix + 601 }), /deadlines/);
  assert.throws(() => check({ ...valid(), submit_deadline_unix: nowUnix + 604801, review_deadline_unix: nowUnix + 604801 }), /deadlines/);
});
test("enforces the contract's public byte limit", () => {
  assert.throws(() => verifyArtifact(valid(), new Uint8Array()), /1–4096/);
  assert.throws(() => verifyArtifact(valid(), new Uint8Array(4097)), /1–4096/);
});
