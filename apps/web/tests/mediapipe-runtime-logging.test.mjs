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
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext, Script } from "node:vm";
import {
  adaptMediaPipeLoader,
  createMediaPipeStderr,
} from "../scripts/mediapipe-runtime-logging.mjs";

const success = "INFO: Created TensorFlow Lite XNNPACK delegate for CPU.";
const binding = "var err=console.error.bind(console);";
function record() {
  const infos = [];
  const errors = [];
  const console = {
    info(...args) {
      assert.equal(this, console);
      infos.push(args);
    },
    error(...args) {
      assert.equal(this, console);
      errors.push(args);
    },
  };
  return { console, infos, errors };
}

test("the exact XNNPACK informational message becomes console.info, including surrounding whitespace", () => {
  const log = record();
  const stderr = createMediaPipeStderr(log.console);
  stderr(success);
  stderr(`  ${success}\n`);
  assert.deepEqual(log.infos, [[success], [`  ${success}\n`]]);
  assert.deepEqual(log.errors, []);
});

test("other native stderr, errors, multi-argument diagnostics and similar messages remain console.error", () => {
  const log = record();
  const stderr = createMediaPipeStderr(log.console);
  const exception = new Error("Inference failed");
  const failures = [
    ["ERROR: XNNPACK delegate creation failed"],
    [success + " extra diagnostic"],
    ["INFO: Another runtime message"],
    [exception],
    [success, exception],
    [null],
  ];
  for (const args of failures) stderr(...args);
  assert.deepEqual(log.infos, []);
  assert.deepEqual(log.errors, failures);
});

test("generated loader adapter is scoped to one stderr binding and does not replace global console methods", () => {
  const log = record();
  const original = log.console.error;
  const context = { console: log.console };
  const script = adaptMediaPipeLoader(`${binding}\nerr(${JSON.stringify(success)});err("ERROR: genuine failure");console.error("unrelated application error");`);
  runInNewContext(script, context);
  assert.equal(log.console.error, original);
  assert.deepEqual(log.infos, [[success]]);
  assert.deepEqual(log.errors, [["ERROR: genuine failure"], ["unrelated application error"]]);
  assert.throws(() => adaptMediaPipeLoader("unknown loader"), /loader has changed/);
  assert.throws(() => adaptMediaPipeLoader(binding + binding), /loader has changed/);
});

test("both installed pinned MediaPipe loaders expose the exact expected stderr binding and retain all other code", () => {
  for (const name of ["vision_wasm_internal.js", "vision_wasm_nosimd_internal.js"]) {
    const source = readFileSync(new URL(`../node_modules/@mediapipe/tasks-vision/wasm/${name}`, import.meta.url), "utf8");
    const adapted = adaptMediaPipeLoader(source);
    assert.equal(adapted, source.replace(binding, `var err=(${createMediaPipeStderr.toString()})(console);`));
    assert.ok(adapted.includes('Module["printErr"]'));
    assert.equal(source.split(binding).length, 2);
    new Script(adapted);
  }
});
