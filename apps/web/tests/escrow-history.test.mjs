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
import { indexAgreement, searchHistory } from "../app/escrow-history.ts";
const client = "GBJ2VE3QCFS3C4JIQ3TJHZ2CWEVSPOLXQSESCQTDMLAXHAG6Z3W2N3WJ";
const id = "ab".repeat(32);
test("index transmits only public identifiers and rejects unacknowledged writes", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "/api/stellar/escrows/observe");
    assert.deepEqual(JSON.parse(options.body), {client, id, txHash: "cd".repeat(32)});
    return new Response(JSON.stringify({indexed: true, transactionIndexed: true}));
  });
  assert.equal(await indexAgreement({client, id, artifact: "never send this", status: "Settled"}, "cd".repeat(32)), true);
  mock.mock.mockImplementation(async () => new Response("unavailable", {status: 503}));
  await assert.rejects(indexAgreement({client, id}), /unavailable/);
});
test("history validates public addresses and bounds the server query", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url, `/api/stellar/escrows?address=${client}&limit=25`);
    return new Response(JSON.stringify({agreements: []}));
  });
  await assert.rejects(searchHistory("not a G-address"), /valid public/);
  assert.equal(mock.mock.callCount(), 0);
  assert.deepEqual(await searchHistory(client), []);
});
