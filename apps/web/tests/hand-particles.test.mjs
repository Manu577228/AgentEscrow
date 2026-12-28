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
import {
  HandParticleField,
  paintHandParticles,
  PARTICLE_COLORS,
  PARTICLE_COUNT,
} from "../app/hand-particles.ts";

function palm() {
  const points = Array.from({ length: 21 }, () => ({ x: .5, y: .82 }));
  for (let j = 0; j < 4; j++) {
    points[j + 1] = { x: .43 - j * .055, y: .75 - j * .075 };
  }
  for (const [base, x] of [[5, .36], [9, .46], [13, .56], [17, .66]]) {
    for (let j = 0; j < 4; j++) {
      points[base + j] = { x, y: .60 - j * .105 };
    }
  }
  return points;
}
const near = (a, b, tolerance = 1e-6) => assert.ok(Math.abs(a - b) <= tolerance);
const moved = (points, dx, dy) => points.map(p => ({ x: p.x + dx, y: p.y + dy }));
function recordingContext() {
  return {
    canvas: { width: 480, height: 360 },
    clears: 0, fills: 0, trails: 0,
    clearRect() { this.clears++; },
    fillRect() { assert.ok(Number.isFinite(arguments[0]) && Number.isFinite(arguments[1])); this.fills++; },
    beginPath() {},
    moveTo() {},
    lineTo() { this.trails++; },
    stroke() {},
    drawImage() { assert.fail("The particle painter must not paint video pixels"); },
  };
}

test("particle field clears on absent, malformed or collapsed landmarks", () => {
  const field = new HandParticleField();
  const ctx = recordingContext();
  const broken = palm();
  broken[8].x = NaN;
  for (const invalid of [undefined, palm().slice(0, 20), broken, Array.from({ length: 21 }, () => ({ x: .5, y: .5 }))]) {
    assert.equal(field.setHand(palm(), "palm"), true);
    assert.equal(field.setHand(invalid, "palm"), false);
    assert.equal(field.active, false);
    assert.equal(field.pose, "none");
    paintHandParticles(ctx, field, true);
  }
  assert.equal(ctx.clears, 4);
  assert.equal(ctx.fills, 0);
});

test("all particle targets translate with the actual landmarks, not a fixed screen anchor", () => {
  const field = new HandParticleField();
  const points = palm();
  field.setHand(points, "palm");
  const original = field.targets.slice();
  field.setHand(moved(points, .15, .1), "palm");
  field.step(100, false);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    near(field.positions[i * 2] - original[i * 2], .15);
    near(field.positions[i * 2 + 1] - original[i * 2 + 1], .1);
  }
  assert.deepEqual(field.positions, field.targets);
  assert.deepEqual(field.previous, field.positions);
});

test("pinch and thumbs up concentrate particles at the actual gesture fingertips", () => {
  const field = new HandParticleField();
  const points = palm();
  points[4] = { x: .38, y: .33 };
  points[8] = { x: .40, y: .33 };
  const span = .30;
  field.setHand(points, "pinch");
  for (let i = 610; i < PARTICLE_COUNT; i++) {
    assert.ok(Math.hypot(field.targets[i * 2] - .39, field.targets[i * 2 + 1] - .33) <= span * .085 + 1e-6);
  }
  field.setHand(points, "thumb");
  for (let i = 610; i < PARTICLE_COUNT; i++) {
    assert.ok(Math.hypot(field.targets[i * 2] - .38, field.targets[i * 2 + 1] - .33) <= span * .15 + 1e-6);
  }
  assert.notDeepEqual(PARTICLE_COLORS.palm, PARTICLE_COLORS.pinch);
});

test("animated particles interpolate followed movement and respect paused motion", () => {
  const field = new HandParticleField();
  field.setHand(palm(), "palm");
  field.step(100, true);
  const before = field.positions.slice();
  field.setHand(moved(palm(), .15, 0), "palm");
  field.step(133, true);
  assert.deepEqual(field.previous, before);
  assert.ok(field.positions[0] > before[0] && field.positions[0] < field.targets[0]);
  field.step(100000, true);
  assert.ok(field.positions.every(Number.isFinite));
  field.step(100033, false);
  assert.deepEqual(field.positions, field.targets);
  assert.deepEqual(field.previous, field.positions);
});

test("painter draws 720 microdots, bounded trails and no raw video", () => {
  const field = new HandParticleField();
  const ctx = recordingContext();
  field.setHand(palm(), "palm");
  field.step(100, true);
  field.setHand(moved(palm(), .15, 0), "palm");
  field.step(133, true);
  paintHandParticles(ctx, field, true);
  assert.equal(ctx.clears, 1);
  assert.equal(ctx.fills, PARTICLE_COUNT);
  assert.ok(ctx.trails > 0 && ctx.trails <= PARTICLE_COUNT);
  const paused = recordingContext();
  field.step(166, false);
  paintHandParticles(paused, field, false);
  assert.equal(paused.fills, PARTICLE_COUNT);
  assert.equal(paused.trails, 0);
  field.clear();
  paintHandParticles(ctx, field, true);
  assert.equal(ctx.clears, 2);
  assert.equal(ctx.fills, PARTICLE_COUNT);
});

test("reacquired hand starts in its current location without stale trails", () => {
  const field = new HandParticleField();
  field.setHand(palm(), "palm");
  field.step(100, true);
  field.clear();
  field.setHand(moved(palm(), .20, .1), "fist");
  assert.equal(field.pose, "fist");
  assert.deepEqual(field.positions, field.targets);
  assert.deepEqual(field.previous, field.positions);
});
