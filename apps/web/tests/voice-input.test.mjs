import test from "node:test";
import assert from "node:assert/strict";
import { GateVoiceController, VOICE_PHRASES, parseVoiceCommand, supportsLocalVoice } from "../app/voice-input.ts";

function fixture({ local = true, supported = true } = {}) {
  const instances = [], updates = [], commands = [];
  class FakeRecognition {
    constructor() { if (local) this.processLocally = false; this.starts = 0; this.aborts = 0; instances.push(this); }
    start() { this.starts++; this.onstart?.(); }
    abort() { this.aborts++; this.onend?.(); }
    say(transcript, final = true) {
      const result = [{ transcript }];
      result.isFinal = final;
      this.onresult?.({ resultIndex: 0, results: [result] });
    }
  }
  const controller = new GateVoiceController(() => supported ? FakeRecognition : undefined, state => updates.push(state), command => commands.push(command));
  return { controller, FakeRecognition, instances, updates, commands, current: () => instances.at(-1), state: () => updates.at(-1) };
}

test("voice accepts only complete prefixed entry commands; no signing or payment commands", () => {
  for (const [command, phrase] of Object.entries(VOICE_PHRASES)) assert.equal(parseVoiceCommand(phrase), command);
  assert.equal(parseVoiceCommand("Wake AgentGate!"), "wake");
  assert.equal(parseVoiceCommand("  AGENT GATE   VERIFY WALLET.  "), "verify");
  for (const phrase of ["", "verify wallet", "send XLM", "Agent sign transaction", "Agent approve payment", "do not Agent verify wallet", "Agent verify wallet now", "Agent pay worker", "Agent wake Agent verify wallet"]) assert.equal(parseVoiceCommand(phrase), null, phrase);
});
test("private voice fails closed when local processing is unavailable; browser voice starts only after explicit request", () => {
  const f = fixture({ local: false });
  assert.equal(supportsLocalVoice(f.FakeRecognition), false);
  f.controller.start("local");
  assert.equal(f.state().phase, "error");
  assert.ok(f.instances.every(r => r.starts === 0));
  f.controller.start("browser");
  assert.equal(f.current().starts, 1);
  assert.equal(f.state().phase, "listening");
  assert.equal(f.state().mode, "browser");
  f.controller.stop();
  assert.equal(f.current().aborts, 1);
});
test("private voice sets processLocally; only final recognized commands dispatch and only canonical labels remain", () => {
  const f = fixture();
  f.controller.start("local");
  const r = f.current();
  assert.equal(r.processLocally, true);
  assert.equal(r.lang, "en-US");
  assert.equal(r.interimResults, false);
  r.say("Agent wake", false);
  r.say("private conversation and irrelevant text");
  assert.deepEqual(f.commands, []);
  assert.ok(!JSON.stringify(f.updates).includes("private conversation"));
  r.say("Agent wake");
  r.say("Agent verify wallet");
  assert.deepEqual(f.commands, ["wake", "verify"]);
  assert.equal(f.state().lastCommand, "verify");
  r.say("Agent stop listening");
  assert.equal(f.state().phase, "off");
  assert.equal(r.aborts, 1);
  r.say("Agent enter as guest");
  assert.deepEqual(f.commands, ["wake", "verify"]);
});
test("error, natural end, explicit stop and disposal release recognition and never auto-restart", () => {
  const f = fixture();
  f.controller.start("local");
  let r = f.current();
  const late = r.onresult;
  r.onerror({ error: "not-allowed" });
  assert.equal(r.aborts, 1); assert.equal(f.state().phase, "error");
  late({resultIndex:0,results:[Object.assign([{transcript:"Agent wake"}],{isFinal:true})]});
  assert.deepEqual(f.commands, []);
  f.controller.start("browser"); r = f.current();
  r.onend(); assert.equal(f.state().phase, "ended"); assert.equal(r.aborts, 1);
  f.controller.start("local"); r = f.current(); f.controller.dispose();
  assert.equal(r.aborts, 1); assert.equal(r.onresult, null);
  assert.equal(f.instances.filter(r=>r.starts).length,3);
});
test("listening session times out and shuts off, without retrying", t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const f = fixture();
  f.controller.start("local");
  const r = f.current();
  t.mock.timers.tick(90_000);
  assert.equal(f.state().phase, "off");
  assert.match(f.state().message, /timed out/);
  assert.equal(r.aborts, 1);
});
test("preparing English pack does not activate the microphone; unsupported browsers remain usable", async () => {
  const f = fixture();
  f.FakeRecognition.available = async options => { assert.deepEqual(options, { langs: ["en-US"], processLocally: true }); return "downloadable"; };
  f.FakeRecognition.install = async () => true;
  await f.controller.prepareLocal();
  assert.equal(f.state().phase, "off");
  assert.match(f.state().message, /installed/);
  assert.ok(f.instances.every(r=>r.starts===0));
  const unavailable = fixture({ supported: false });
  unavailable.controller.start("local");
  assert.equal(unavailable.state().phase, "error");
});
test("a late language pack result cannot reactivate or alter a stopped session", async () => {
  const f = fixture();
  let resolve;
  f.FakeRecognition.available = () => new Promise(r => { resolve = r; });
  f.FakeRecognition.install = async () => { throw Error("must not start"); };
  const p = f.controller.prepareLocal();
  f.controller.stop();
  resolve("downloadable"); await p;
  assert.equal(f.state().phase, "off");
  assert.ok(f.instances.every(r=>r.starts===0));
});
