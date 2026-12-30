"use client";

import { useEffect, useRef } from "react";

// Rasterize the dust once. Only the light trails move during playback.
function drawDust(ctx: CanvasRenderingContext2D) {
  let seed = 2026;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  ctx.translate(800, 800);
  ctx.scale(2, 2);
  ctx.rotate(-0.42);
  const tau = 2 * Math.PI;
  ctx.fillStyle = "#e0d6ff";
  for (let i = 0; i < 2300; i++) {
    const r = 240 + random() * 205;
    const a = random() * tau;
    const size = random() ** 5 * 1.5 + 0.4;
    ctx.globalAlpha = random() * (1 - r / 470);
    ctx.fillRect(r * Math.cos(a), r * Math.sin(a), size, size);
  }
  ctx.globalCompositeOperation = "lighter";
  // Project rippled latitude lines onto the visible hemisphere.
  for (let row = 0; row < 215; row++) {
    const lat = (row / 215 - 0.5) * Math.PI;
    const radius = 230 * Math.cos(lat);
    for (let j = 0; j < radius * 1.55; j++) {
      const a = (j / (radius * 1.55)) * Math.PI;
      const depth = Math.sin(a) * Math.cos(lat);
      const x = Math.cos(a) * radius;
      const y =
        230 * Math.sin(lat) +
        depth *
          (21 * Math.sin(3 * a + lat * 4) + 10 * Math.cos(6 * a - lat * 6));
      const size = 0.7 + random() * 1.12;
      ctx.globalAlpha = (0.13 + 0.75 * (1 - depth) ** 2) * random();
      ctx.fillStyle = row % 4 === 0 ? "#d2bfff" : "#9057ff";
      ctx.fillRect(x, y, size, size);
    }
  }
  for (let i = 0; i < 33000; i++) {
    const a = random() * tau;
    const r = 230 + (random() - 0.5) * random() ** 3 * 75;
    const size = random() ** 4 * 1.8 + 0.38;
    ctx.globalAlpha = random() * (0.42 + 0.36 * Math.cos(a * 2));
    ctx.fillStyle = i % 6 === 0 ? "#ebe6ff" : "#905aff";
    ctx.fillRect(Math.cos(a) * r, Math.sin(a) * r, size, size);
  }
  for (let i = 0; i < 19000; i++) {
    const a = random() * tau;
    const r = 310 + (random() - 0.5) * random() * 155;
    const x = r * Math.cos(a);
    const y = r * 0.245 * Math.sin(a);
    if (y < 0 && Math.hypot(x, y) < 230) continue;
    ctx.globalAlpha = random() * 0.63;
    ctx.fillStyle = i % 5 === 0 ? "#ffffff" : "#956bff";
    ctx.fillRect(x, y + (random() - 0.5) * random() ** 3 * 29, 1.25, 1.25);
  }
}

export default function Orbit() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.reset();
    drawDust(ctx);
  }, []);
  return (
    <div className="orbit" aria-hidden="true">
      <div className="planet" />
      <canvas width="1600" height="1600" ref={ref} />
      <svg viewBox="0 0 800 800" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="silver" x2="0.4" y2="1">
            <stop stopColor="white" />
            <stop offset=".5" stopColor="#f9f7ff" />
            <stop offset="1" stopColor="#a287ff" />
          </linearGradient>
          <linearGradient id="arc">
            <stop stopColor="#8953ff" />
            <stop offset=".28" stopColor="#ede4ff" />
            <stop offset=".64" stopColor="#ae79ff" />
            <stop offset="1" stopColor="white" />
          </linearGradient>
        </defs>
        <g transform="translate(400 400) rotate(-24)">
          <g stroke="url(#arc)" strokeWidth=".8">
            <path d="M-220 -35 C-420 -6 -347 78 0 78 S420 -6 220 -35" />
            <path
              d="M-220 -35 C-420 -6 -347 78 0 78 S420 -6 220 -35"
              className="flare"
              strokeWidth="3"
              strokeDasharray="65 935"
              pathLength="1000"
            />
            <path
              d="M-228 -40 C-490 20 -325 95 0 95 S490 20 228 -40"
              opacity=".54"
            />
            <path
              d="M-220 -27 C-360 3 -309 63 0 63 S360 3 220 -27"
              opacity=".68"
            />
            <circle r="255" strokeDasharray="1 7" opacity=".55" />
          </g>
          <g
            stroke="url(#silver)"
            strokeWidth="14"
            transform="translate(0 -18)"
          >
            <path d="M-74 -14 A75 75 0 0 1 74 -14 M-104 -14 H104 M74 14 A75 75 0 0 1 -74 14 M-104 14 H104" />
          </g>
        </g>
      </svg>
    </div>
  );
}
