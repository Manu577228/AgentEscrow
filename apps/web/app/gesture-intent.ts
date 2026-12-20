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
  // Pinch requires a fine tip-to-tip contact relative to the palm, with the
  // index tip away from the palm center. A clenched fist is handled first.
  if (category === "Closed_Fist" && score >= 0.72)
    return { pose: "fist", x, y, score };
  if (category === "Thumb_Up" && score >= 0.72)
    return { pose: "thumb", x, y, score };
  if (category === "Open_Palm" && score >= 0.72)
    return { pose: "palm", x, y, score };
  if (
    span > 0.035 &&
    distance(points[4], points[8]) < span * 0.22 &&
    distance(points[8], points[9]) > span * 0.75
  )
    return { pose: "pinch", x, y, score: 1 };
  return { pose: "none", x, y, score: 0 };
}

/** Stable, intentional poses only. A neutral frame resets the latch. */
export class GestureIntent {
  private start: (HandSample & { time: number }) | null = null;
  private latched = false;
  private lastTime = -1;
  reset() {
    this.start = null;
    this.latched = false;
    this.lastTime = -1;
  }

  update(
    sample: HandSample,
    now: number,
    awake: boolean,
  ): GestureAction | null {
    if (!Number.isFinite(now) || now <= this.lastTime) return null;
    // Do not let a paused/backgrounded camera count towards a held gesture.
    if (this.lastTime >= 0 && now - this.lastTime > 350) this.reset();
    this.lastTime = now;
    if (sample.pose === "none" || sample.score < 0.72) {
      this.start = null;
      this.latched = false;
      return null;
    }
    if (this.latched) return null;
    if (!this.start || this.start.pose !== sample.pose) {
      this.start = { ...sample, time: now };
      return null;
    }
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
    if (
      elapsed < 700 ||
      Math.hypot(sample.x - this.start.x, sample.y - this.start.y) > 0.16
    )
      return null;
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
