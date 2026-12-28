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

import type { HandPose, Point } from "./gesture-intent";

export const PARTICLE_COUNT = 720;
const LINKS = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [13, 17],
  [17, 18],
  [18, 19],
  [19, 20],
  [0, 17],
] as const;
const PALM = [
  [0, 5, 9],
  [0, 9, 13],
  [0, 13, 17],
] as const;
const TIPS = [4, 8, 12, 16, 20] as const;
const FOCUS_START = 610;
function noise(index: number) {
  const value = Math.sin(index * 12.9898 + 7.233) * 43758.5453;
  return value - Math.floor(value);
}

export const PARTICLE_COLORS: Record<
  HandPose,
  readonly [string, string, string]
> = {
  none: ["#698f8d", "#96c6bd", "#d9fff2"],
  palm: ["#23b7a1", "#79ffda", "#eafff8"],
  thumb: ["#42ce8e", "#c3ffb2", "#fff6cb"],
  pinch: ["#d58046", "#ffbc8d", "#fff2ce"],
  fist: ["#c87c56", "#efb583", "#fff0dc"],
};

export class HandParticleField {
  readonly targets = new Float32Array(PARTICLE_COUNT * 2);
  readonly positions = new Float32Array(PARTICLE_COUNT * 2);
  readonly previous = new Float32Array(PARTICLE_COUNT * 2);
  readonly weights = new Float32Array(PARTICLE_COUNT);
  private phase = new Float32Array(PARTICLE_COUNT);
  private offsets = new Float32Array(PARTICLE_COUNT);
  private lastTime: number | null = null;
  private span = 0;
  active = false;
  pose: HandPose = "none";

  constructor() {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      this.weights[i] = noise(i * 3 + 19);
      this.phase[i] = noise(i * 5 + 21) * Math.PI * 2;
      this.offsets[i] = noise(i * 7 + 31) * 2 - 1;
    }
  }

  clear() {
    this.active = false;
    this.pose = "none";
    this.lastTime = null;
  }

  setHand(points: readonly Point[] | undefined, pose: HandPose): boolean {
    if (
      points?.length !== 21 ||
      points.some(
        (p) =>
          !Number.isFinite(p.x) ||
          !Number.isFinite(p.y) ||
          Math.abs(p.x) > 3 ||
          Math.abs(p.y) > 3,
      )
    ) {
      this.clear();
      return false;
    }
    const span = Math.hypot(
      points[5].x - points[17].x,
      points[5].y - points[17].y,
    );
    if (span < 0.012 || span > 2) {
      this.clear();
      return false;
    }
    this.span = span;
    this.pose = pose;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      let x: number, y: number;
      const seed = this.weights[i],
        phase = this.phase[i];
      const focus = i >= FOCUS_START && (pose === "pinch" || pose === "thumb");
      if (focus) {
        const thumb = points[4],
          index = points[8];
        x = pose === "pinch" ? (thumb.x + index.x) / 2 : thumb.x;
        y = pose === "pinch" ? (thumb.y + index.y) / 2 : thumb.y;
        const spread =
          span * (pose === "pinch" ? 0.085 : 0.15) * Math.sqrt(seed);
        x += Math.cos(phase) * spread;
        y += Math.sin(phase) * spread;
      } else if (i < 440) {
        const [a, b] = LINKS[i % LINKS.length];
        const p = points[a],
          q = points[b];
        const dx = q.x - p.x,
          dy = q.y - p.y;
        const length = Math.max(0.0001, Math.hypot(dx, dy));
        const t = noise(i * 13 + 77);
        const lateral =
          this.offsets[i] * span * (pose === "fist" ? 0.036 : 0.065);
        x = p.x + dx * t - (dy / length) * lateral;
        y = p.y + dy * t + (dx / length) * lateral;
      } else if (i < 610) {
        const [a, b, c] = PALM[i % PALM.length];
        const p = points[a],
          q = points[b],
          r = points[c];
        let u = seed,
          v = noise(i * 11 + 97);
        if (u + v > 1) {
          u = 1 - u;
          v = 1 - v;
        }
        x = p.x + (q.x - p.x) * u + (r.x - p.x) * v;
        y = p.y + (q.y - p.y) * u + (r.y - p.y) * v;
      } else {
        const tip = points[TIPS[i % TIPS.length]];
        const spread = span * 0.055 * Math.sqrt(seed);
        x = tip.x + Math.cos(phase) * spread;
        y = tip.y + Math.sin(phase) * spread;
      }
      this.targets[i * 2] = x;
      this.targets[i * 2 + 1] = y;
    }
    if (!this.active) {
      this.positions.set(this.targets);
      this.previous.set(this.targets);
      this.lastTime = null;
    }
    this.active = true;
    return true;
  }

  step(time: number, animate: boolean) {
    if (!this.active || !Number.isFinite(time)) return;
    this.previous.set(this.positions);
    if (!animate) {
      this.positions.set(this.targets);
      this.previous.set(this.targets);
      this.lastTime = time;
      return;
    }
    const delta =
      this.lastTime === null
        ? 16
        : Math.max(0, Math.min(60, time - this.lastTime));
    this.lastTime = time;
    const strength = 1 - Math.exp(-delta / 63);
    const speed = time / 720;
    const shimmer =
      this.span *
      (this.pose === "palm" ? 0.029 : this.pose === "fist" ? 0.008 : 0.017);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const x = i * 2,
        y = x + 1;
      const wobble = this.phase[i] + speed * (1.2 + this.weights[i]);
      const tx = this.targets[x] + Math.sin(wobble) * shimmer;
      const ty = this.targets[y] + Math.cos(wobble * 0.77) * shimmer;
      this.positions[x] += (tx - this.positions[x]) * strength;
      this.positions[y] += (ty - this.positions[y]) * strength;
    }
  }
}

export function paintHandParticles(
  ctx: CanvasRenderingContext2D,
  field: HandParticleField,
  motion: boolean,
) {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  if (!field.active) return;
  const palette = PARTICLE_COLORS[field.pose];
  const scale = Math.max(0.8, Math.min(2, width / 480));
  const { positions, previous, weights } = field;
  if (motion) {
    ctx.strokeStyle = palette[0];
    ctx.lineWidth = 0.7 * scale;
    ctx.globalAlpha = 0.27;
    ctx.beginPath();
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const x = i * 2,
        y = x + 1;
      const dx = positions[x] - previous[x],
        dy = positions[y] - previous[y];
      const distance = Math.hypot(dx, dy);
      if (distance < 0.002) continue;
      const trail = Math.min(2.1, 0.046 / distance);
      ctx.moveTo(
        (positions[x] - dx * trail) * width,
        (positions[y] - dy * trail) * height,
      );
      ctx.lineTo(positions[x] * width, positions[y] * height);
    }
    ctx.stroke();
  }
  for (let band = 0; band < 3; band++) {
    ctx.fillStyle = palette[band];
    ctx.globalAlpha = band === 0 ? 0.53 : band === 1 ? 0.87 : 0.98;
    for (let i = band; i < PARTICLE_COUNT; i += 3) {
      const x = positions[i * 2] * width,
        y = positions[i * 2 + 1] * height;
      const size =
        scale * (band === 2 ? 1.25 + weights[i] * 1.5 : 1.4 + weights[i] * 2.1);
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
    }
  }
  ctx.globalAlpha = 1;
}
