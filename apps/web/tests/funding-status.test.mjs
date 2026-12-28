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
import test from "node:test";
import { observeFunding, restoreReceipt } from "../app/funding-status.ts";

test("ledger success confirms funding", async () => {
  const result = await observeFunding(async () => ({ status: "SUCCESS", ledger: 123 }));
  assert.equal(result.status, "confirmed");
  assert.match(result.message, /123/);
});

test("ledger failure permits another agreement", async () => {
  assert.equal((await observeFunding(async () => ({ status: "FAILED" }))).status, "failed");
});

test("NOT_FOUND or an unexpected RPC status never enables retry", async () => {
  for (const status of ["NOT_FOUND", "UNKNOWN"]) {
    assert.equal((await observeFunding(async () => ({ status }))).status, "pending");
  }
});

test("a timeout after submission preserves pending status", async () => {
  const result = await observeFunding(async () => { throw new Error("timeout"); });
  assert.equal(result.status, "pending");
  assert.match(result.message, /do not fund again/);
});

test("restores only a pending public receipt after reload", () => {
  const hash = "a".repeat(64);
  const receipt = { hash, id: hash, commitment: hash, deadline: 1700000000,
    client: "G" + "A".repeat(55), worker: "G" + "B".repeat(55), wallet: "desktop",
    fundingStatus: "confirmed" };
  assert.equal(restoreReceipt(JSON.stringify(receipt)).fundingStatus, "pending");
  assert.throws(() => restoreReceipt(JSON.stringify({ ...receipt, hash: "invalid" })));
});
