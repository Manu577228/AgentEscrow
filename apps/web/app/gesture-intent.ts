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

export type HandPose = "palm" | "thumb" | "pinch" | "fist" | "none";
export type GestureAction =
  "wake" | "confirm" | "select" | "lock" | "previous" | "next";
export type HandSample = {
  pose: HandPose;
  x: number;
  y: number;
  score: number;
};
export type Point = { x: number; y: number };

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

function extendedFinger(points: Point[], mcp: number, span: number) {
  const a = points[mcp],
    b = points[mcp + 1],
    c = points[mcp + 3];
  const ab = distance(a, b),
    bc = distance(b, c);
  if (ab < span * 0.12 || bc < span * 0.15) return false;
  const cosine =
    ((a.x - b.x) * (c.x - b.x) + (a.y - b.y) * (c.y - b.y)) / (ab * bc);
  return (
    cosine < -0.65 &&
    distance(points[0], c) > distance(points[0], b) + span * 0.14
  );
}

function isOpenPalm(points: Point[], span: number) {
  return (
    span > 0.035 &&
    [5, 9, 13, 17].every((mcp) => extendedFinger(points, mcp, span))
  );
}

export function classifyHand(
  points: Point[] | undefined,
  category: string,
  score: number,
): HandSample {
  if (
    points?.length !== 21 ||
    points.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y))
  )
    return { pose: "none", x: 0, y: 0, score: 0 };
  const x = 1 - (points[0].x + points[9].x) / 2;
  const y = (points[0].y + points[9].y) / 2;
  const span = distance(points[5], points[17]);
  if (category === "Closed_Fist" && score >= 0.72)
    return { pose: "fist", x, y, score };
  if (category === "Thumb_Up" && score >= 0.72)
    return { pose: "thumb", x, y, score };
  if (category === "Open_Palm" && score >= 0.65)
    return { pose: "palm", x, y, score: Math.max(score, 0.72) };
  if (
    span > 0.035 &&
    distance(points[4], points[8]) < span * 0.22 &&
    distance(points[8], points[9]) > span * 0.75
  )
    return { pose: "pinch", x, y, score: 1 };
  if (
    (category === "None" || category === "Open_Palm" || score < 0.45) &&
    isOpenPalm(points, span)
  )
    return { pose: "palm", x, y, score: 0.72 };
  return { pose: "none", x, y, score: 0 };
}

export class GestureIntent {
  private start:
    | (HandSample & {
        time: number;
        frames: number;
        held: number;
        lastGood: number;
        missed: boolean;
      })
    | null = null;
  private latched = false;
  private lastTime = -1;
  progress = 0;
  get needsRelease() {
    return this.latched;
  }
  reset() {
    this.start = null;
    this.latched = false;
    this.lastTime = -1;
    this.progress = 0;
  }

  update(
    sample: HandSample,
    now: number,
    awake: boolean,
  ): GestureAction | null {
    if (!Number.isFinite(now) || now <= this.lastTime) return null;
    if (this.lastTime >= 0 && now - this.lastTime > 900) this.reset();
    this.lastTime = now;
    if (sample.pose === "none" || sample.score < 0.72) {
      if (
        !awake &&
        this.start?.pose === "palm" &&
        this.start.frames >= 2 &&
        !this.start.missed &&
        now - this.start.lastGood <= 500
      ) {
        this.start.missed = true;
        return null;
      }
      this.start = null;
      this.latched = false;
      this.progress = 0;
      return null;
    }
    if (this.latched) return null;
    if (!this.start || this.start.pose !== sample.pose) {
      this.start = {
        ...sample,
        time: now,
        frames: 1,
        held: 0,
        lastGood: now,
        missed: false,
      };
      this.progress = 0;
      return null;
    }
    const moved =
      Math.hypot(sample.x - this.start.x, sample.y - this.start.y) > 0.16;
    const elapsed = now - this.start.time;
    if (
      awake &&
      sample.pose === "palm" &&
      elapsed >= 200 &&
      elapsed <= 900 &&
      Math.abs(sample.x - this.start.x) >= 0.22 &&
      Math.abs(sample.y - this.start.y) < 0.15
    ) {
      this.latched = true;
      return sample.x > this.start.x ? "next" : "previous";
    }
    if (awake && sample.pose === "palm") {
      if (elapsed > 900)
        this.start = {
          ...sample,
          time: now,
          frames: 1,
          held: 0,
          lastGood: now,
          missed: false,
        };
      return null;
    }
    if (moved) {
      this.start = {
        ...sample,
        time: now,
        frames: 1,
        held: 0,
        lastGood: now,
        missed: false,
      };
      this.progress = 0;
      return null;
    }
    this.start.frames++;
    if (!this.start.missed)
      this.start.held += Math.min(now - this.start.lastGood, 350);
    this.start.lastGood = now;
    this.start.missed = false;
    const hold = !awake && sample.pose === "palm" ? 600 : 700;
    this.progress = Math.min(100, Math.round((this.start.held / hold) * 100));
    if (this.start.held < hold || this.start.frames < 3) return null;
    if (sample.pose === "palm" && !awake) {
      this.latched = true;
      return "wake";
    }
    if (sample.pose === "fist") {
      this.latched = true;
      return "lock";
    }
    if (awake && sample.pose === "thumb") {
      this.latched = true;
      return "confirm";
    }
    if (awake && sample.pose === "pinch") {
      this.latched = true;
      return "select";
    }
    return null;
  }
}
