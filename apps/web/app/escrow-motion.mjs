// Original procedural escrow choreography. No network calls, signatures or funds.
export function mountEscrowMotion(root) {
  const phases = [
    {
      key: "Fund",
      headline: "Funds locked.",
      desc: "The client funds the escrow before the agent starts.",
      label: "FUNDED",
      from: "CLIENT",
      to: "ESCROW",
      color: "#59ff9b",
      detail: "01 / 04",
    },
    {
      key: "Deliver",
      headline: "Work committed.",
      desc: "The worker commits a digest of the delivered artifact.",
      label: "SUBMITTED",
      from: "WORKER",
      to: "ESCROW",
      color: "#79acff",
      detail: "02 / 04",
    },
    {
      key: "Verify",
      headline: "Proof checked.",
      desc: "The verifier recomputes the result and checks the committed evidence.",
      label: "VERIFIED",
      from: "VERIFIER",
      to: "ESCROW",
      color: "#59ff9b",
      detail: "03 / 04",
    },
    {
      key: "Resolve",
      headline: "Payment released.",
      desc: "Soroban enforces the verdict; an approved result releases payment.",
      label: "SETTLED",
      from: "ESCROW",
      to: "WORKER",
      color: "#59ff9b",
      detail: "04 / 04",
    },
  ];
  root.innerHTML = `<div class="m2-scene" data-phase="0">
    <canvas class="m2-canvas" aria-hidden="true"></canvas>
    <div class="m2-scene-grid" aria-hidden="true"></div>
    <div class="m2-scene-top"><span><i></i> THE ESCROW ENGINE</span><span>STELLAR / SOROBAN</span></div>
    <div class="m2-scene-copy"><div class="m2-scene-index" data-index>01 / 04</div><h2 data-headline>Funds locked.</h2><p data-description>The client funds the escrow before the agent starts.</p></div>
    <div class="m2-visual-tag"><span data-status>FUNDED</span><small>ILLUSTRATIVE LIFECYCLE</small></div>
    <div class="m2-scene-bottom"><div class="m2-scene-steps" aria-label="Explore the lifecycle">${phases.map((p, i) => `<button type="button" data-step="${i}" aria-pressed="${i === 0}"><span>0${i + 1}</span>${p.key}<i></i></button>`).join("")}</div><button type="button" aria-label="Pause animation" class="m2-pause" data-pause><span aria-hidden="true">Ⅱ</span><span data-pause-text>Pause</span></button></div>
    </div>`;
  const scene = root.querySelector(".m2-scene");
  const canvas = root.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const steps = [...root.querySelectorAll("[data-step]")];
  const pause = root.querySelector("[data-pause]");
  let w = 0,
    h = 0,
    dpr = 1,
    phase = 0,
    elapsed = 0,
    prev = 0,
    raf = 0,
    visible = true,
    paused = reduced.matches,
    disposed = false;
  let mx = 0,
    my = 0,
    px = 0,
    py = 0,
    scroll = 0,
    sc = 0,
    angle = 0,
    open = 0;
  const duration = 3900;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function resize() {
    const rect = scene.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    draw(performance.now());
  }
  function phaseChange(n) {
    phase = (n + phases.length) % phases.length;
    elapsed = 0;
    const p = phases[phase];
    scene.dataset.phase = String(phase);
    scene.style.setProperty("--motion-accent", p.color);
    for (const [selector, value] of [
      ["[data-index]", p.detail],
      ["[data-headline]", p.headline],
      ["[data-description]", p.desc],
      ["[data-status]", p.label],
    ])
      root.querySelector(selector).textContent = value;
    steps.forEach((b, i) => {
      b.setAttribute("aria-pressed", String(i === phase));
      b.style.setProperty("--step-progress", i < phase ? "100%" : "0%");
    });
    if (!reduced.matches)
      root.querySelector(".m2-scene-copy").animate(
        [
          { opacity: 0.25, transform: "translateY(17px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 580, easing: "cubic-bezier(.16,1,.3,1)" },
      );
    draw(performance.now());
  }
  function syncPause() {
    pause.setAttribute(
      "aria-label",
      paused ? "Play animation" : "Pause animation",
    );
    pause.querySelector("span").textContent = paused ? "▷" : "Ⅱ";
    pause.querySelector("[data-pause-text]").textContent = paused
      ? "Play"
      : "Pause";
    scene.classList.toggle("m2-paused", paused);
    if (!paused) start();
  }
  const onStep = (e) => {
    const button = e.target.closest("[data-step]");
    if (button) {
      phaseChange(Number(button.dataset.step));
      if (paused) draw(performance.now());
    }
  };
  const onPause = () => {
    paused = !paused;
    syncPause();
    if (paused) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  const onPointer = (e) => {
    if (reduced.matches) return;
    const b = scene.getBoundingClientRect();
    mx = clamp(((e.clientX - b.left) / b.width) * 2 - 1, -1, 1);
    my = clamp(((e.clientY - b.top) / b.height) * 2 - 1, -1, 1);
  };
  const onLeave = () => {
    mx = 0;
    my = 0;
  };
  const onScroll = () => {
    const b = scene.getBoundingClientRect();
    scroll = clamp(
      (window.innerHeight * 0.5 - (b.top + b.height * 0.5)) /
        Math.max(window.innerHeight * 0.5, 1),
      -1,
      1,
    );
    if (paused) draw(performance.now());
  };
  const onReduce = () => {
    paused = reduced.matches;
    syncPause();
    if (paused) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    draw(performance.now());
  };
  root.addEventListener("click", onStep);
  pause.addEventListener("click", onPause);
  scene.addEventListener("pointermove", onPointer);
  scene.addEventListener("pointerleave", onLeave);
  window.addEventListener("scroll", onScroll, { passive: true });
  reduced.addEventListener("change", onReduce);
  const ro = new ResizeObserver(resize);
  ro.observe(scene);
  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      if (visible) start();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    { threshold: 0.05 },
  );
  io.observe(scene);
  function project(v, camera) {
    const [x, y, z] = v;
    const cy = Math.cos(camera.ry),
      sy = Math.sin(camera.ry),
      cx = Math.cos(camera.rx),
      sx = Math.sin(camera.rx);
    const X = x * cy + z * sy;
    let Z = -x * sy + z * cy;
    const Y = y * cx - Z * sx;
    Z = y * sx + Z * cx;
    const perspective = 5.3 / (5.3 - Z);
    return [
      camera.x + X * camera.s * perspective,
      camera.y + Y * camera.s * perspective,
      Z,
      perspective,
    ];
  }
  const line = (points, color, width = 1, close = false) => {
    if (!points.length) return;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++)
      ctx.lineTo(points[i][0], points[i][1]);
    if (close) ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  };
  function fill(points, color) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++)
      ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  const lerp = (a, b, t) => a + (b - a) * t;
  function draw(now) {
    if (!w || !h) return;
    const p = phases[phase],
      time = paused ? 0 : now / 1000,
      small = w < 650;
    px = lerp(px, mx, 0.07);
    py = lerp(py, my, 0.07);
    sc = lerp(sc, scroll, 0.065);
    const targetOpen = [0.1, 0.54, 1.08, 0.22][phase];
    open = lerp(open, targetOpen, paused ? 1 : 0.055);
    angle = lerp(angle, [0.28, 0.95, 1.58, 2.4][phase], paused ? 1 : 0.025);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const camera = {
      x: small ? w * 0.5 : w * 0.65,
      y: small ? h * 0.48 : h * 0.48,
      s: Math.min(small ? w * 0.205 : w * 0.164, h * 0.255),
      ry: angle + time * 0.14 + px * 0.13 + sc * 0.23,
      rx: -0.55 + py * 0.13 + Math.sin(time * 0.48) * 0.035,
    };
    const projectPoint = (v) => project(v, camera),
      accent = p.color;
    // Quiet architectural grid, luminous orbit rings and a responsive perspective camera.
    ctx.save();
    ctx.globalAlpha = 0.55;
    for (let j = -7; j <= 7; j++) {
      line(
        [
          projectPoint([j * 0.45, 1.12, -3.5]),
          projectPoint([j * 0.45, 1.12, 3.5]),
        ],
        "#17442c",
        0.65,
      );
      line(
        [
          projectPoint([-3.5, 1.12, j * 0.45]),
          projectPoint([3.5, 1.12, j * 0.45]),
        ],
        "#17442c",
        0.65,
      );
    }
    ctx.restore();
    for (let r = 1.52; r < 2.7; r += 0.43) {
      const a = [];
      for (let k = 0; k <= 100; k++) {
        const t = (k / 100) * Math.PI * 2;
        a.push(projectPoint([Math.cos(t) * r, 1.1, Math.sin(t) * r]));
      }
      line(a, "rgba(77,204,126,.17)", 1);
    }
    // Four solid, extruded, depth-sorted glass plates form the escrow vault.
    const faces = [];
    for (let layer = 0; layer < 4; layer++) {
      const y =
        0.78 -
        layer * 0.47 +
        (layer === 3 ? -open : layer === 2 ? -open * 0.38 : 0) +
        Math.sin(time * 1.3 + layer * 0.8) * 0.045;
      const s = 1.17 - layer * 0.095,
        dy = 0.16;
      const verts = [
        [-s, y, -s],
        [s, y, -s],
        [s, y, s],
        [-s, y, s],
        [-s, y + dy, -s],
        [s, y + dy, -s],
        [s, y + dy, s],
        [-s, y + dy, s],
      ].map(projectPoint);
      const sides = [
        [0, 1, 2, 3],
        [4, 5, 6, 7],
        [0, 1, 5, 4],
        [1, 2, 6, 5],
        [2, 3, 7, 6],
        [3, 0, 4, 7],
      ];
      sides.forEach((ids, i) => {
        const pts = ids.map((id) => verts[id]);
        faces.push({ pts, z: pts.reduce((z, v) => z + v[2], 0) / 4, layer, i });
      });
    }
    faces.sort((a, b) => a.z - b.z);
    for (const f of faces) {
      const top = f.i === 0;
      fill(
        f.pts,
        top
          ? f.layer === 3
            ? "rgba(31,106,65,.93)"
            : "rgba(16,58,38,.90)"
          : "rgba(11,30,24,.97)",
      );
      line(
        f.pts,
        top ? "rgba(125,255,174,.66)" : "rgba(88,225,143,.38)",
        top ? 1.6 : 1,
        true,
      );
    }
    // Moving core and circuit detail on the uppermost vault layer.
    const yy =
      0.78 - 3 * 0.47 - open + Math.sin(time * 1.3 + 2.4) * 0.045 - 0.015;
    for (let j = 0; j < 3; j++) {
      const s = 0.65 - j * 0.17;
      line(
        [
          projectPoint([-s, yy, -s]),
          projectPoint([s, yy, -s]),
          projectPoint([s, yy, s]),
          projectPoint([-s, yy, s]),
        ],
        j === 1 ? accent : "rgba(93,255,158,.45)",
        j === 1 ? 2.1 : 1,
        true,
      );
    }
    const center = projectPoint([0, yy, 0]);
    ctx.save();
    ctx.translate(center[0], center[1]);
    ctx.rotate(-0.25);
    ctx.shadowBlur = 22;
    ctx.shadowColor = accent;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    const cr = camera.s * 0.18;
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3;
      const x = Math.cos(a) * cr,
        y = Math.sin(a) * cr;
      j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.moveTo(-cr * 0.42, 0);
    ctx.lineTo(-cr * 0.1, cr * 0.31);
    ctx.lineTo(cr * 0.51, -cr * 0.37);
    ctx.stroke();
    ctx.restore();
    // Particles move from the current source toward the vault, or out to the worker.
    const dir = phase === 3 ? -1 : 1;
    const path = (t) => {
      const a = dir === 1 ? 1 - t : t;
      return projectPoint([
        Math.cos(a * Math.PI * 1.2 + phase * 0.82) * 2.7 * a,
        -0.2 - Math.sin(t * Math.PI) * 0.6,
        Math.sin(a * Math.PI * 1.2 + phase * 0.82) * 2.7 * a,
      ]);
    };
    const ribbon = [];
    for (let j = 0; j <= 64; j++) ribbon.push(path(j / 64));
    line(ribbon, accent, 0.7);
    for (let j = 0; j < 18; j++) {
      const t = paused ? j / 18 : (time * 0.45 + j / 18) % 1;
      const a = path(t),
        b = path(clamp(t - 0.05, 0, 1));
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.65 * Math.sin(t * Math.PI);
      ctx.shadowBlur = 16;
      ctx.shadowColor = accent;
      line([b, a], accent, 1.7);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(a[0], a[1], j % 5 === 0 ? 3 : 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (let j = 0; j < 36; j++) {
      const a = j * 2.399;
      const r = 1.5 + (j % 9) * 0.16;
      const v = projectPoint([
        Math.cos(a + time * 0.08) * r,
        Math.sin(j * 1.27) * 0.55,
        Math.sin(a + time * 0.08) * r,
      ]);
      ctx.fillStyle = j % 5 === 0 ? accent : "#267448";
      ctx.globalAlpha = 0.22 + (j % 5) * 0.12;
      ctx.fillRect(
        v[0],
        v[1],
        j % 5 === 0 ? 2.5 : 1.2,
        j % 5 === 0 ? 2.5 : 1.2,
      );
    }
    ctx.globalAlpha = 1;
    // Orbit nodes travel visibly around the physical vault.
    for (let j = 0; j < 3; j++) {
      const a = time * 0.46 + (j * 2 * Math.PI) / 3;
      const v = projectPoint([
        Math.cos(a) * 2.22,
        0.75 + Math.sin(time + j) * 0.08,
        Math.sin(a) * 2.22,
      ]);
      ctx.strokeStyle = accent;
      ctx.fillStyle = "#102b1e";
      ctx.beginPath();
      ctx.arc(v[0], v[1], 5 * v[3], 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (!paused) {
      steps[phase].style.setProperty(
        "--step-progress",
        `${Math.min(100, (elapsed / duration) * 100)}%`,
      );
    }
  }
  function tick(now) {
    raf = 0;
    if (disposed || paused || !visible) return;
    const dt = prev ? Math.min(now - prev, 50) : 0;
    prev = now;
    elapsed += dt;
    if (elapsed >= duration) phaseChange(phase + 1);
    draw(now);
    raf = requestAnimationFrame(tick);
  }
  function start() {
    if (!raf && !paused && visible && !disposed) {
      prev = 0;
      raf = requestAnimationFrame(tick);
    }
  }
  syncPause();
  resize();
  start();
  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    root.removeEventListener("click", onStep);
    pause.removeEventListener("click", onPause);
    scene.removeEventListener("pointermove", onPointer);
    scene.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("scroll", onScroll);
    reduced.removeEventListener("change", onReduce);
    root.replaceChildren();
  };
}
