/* Datum hero art. Four live pictures, one per domain, each true to its physics.
   window.Art.mount(canvas, {domain, seed, still}) -> {destroy, caption, set, stats}
   window.Art.icon(domain) -> inline SVG string
   The canvas needs a CSS size; the drawing buffer follows it (device pixel ratio capped at 2). */
(function () {
  "use strict";
  const TAU = Math.PI * 2;
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

  function rng(seed) {                       // mulberry32
    let a = (seed * 2654435761 + 1013904223) >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hex = h => { h = h.replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const css = (c, a) => a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  function ramp(stops) {                     // stops: [[pos, "#hex"], ...] -> f(t)
    const s = stops.map(([p, c]) => [p, hex(c)]);
    return t => {
      t = clamp(t, 0, 1);
      for (let i = 1; i < s.length; i++) if (t <= s[i][0]) return mix(s[i - 1][1], s[i][1], (t - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
      return s[s.length - 1][1];
    };
  }
  function isDark() {
    const t = document.documentElement.getAttribute("data-theme");
    if (t === "dark" || t === "light") return t === "dark";
    return matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function token(name, fallback) {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) ? v : fallback;
  }
  const bodyFont = () => getComputedStyle(document.documentElement).getPropertyValue("--body").trim() || "sans-serif";
  function sheet(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; }
  // Center of the subject: a little above the middle, clear of the caption along the bottom.
  const focus = (w, h) => [w * .5, h * .455];

  /* ---------- Materials: recrystallizing metal under polarized light ----------
     Every grain grows at the same speed v from its own start time. Two fronts meet where
     r_i = r_j + v (t_j - t_i), so the distance to the boundary along any ray has a closed form. */
  const HEAT = ramp([[0, "#f0cf7a"], [.13, "#e2a83a"], [.29, "#c4682c"], [.44, "#9c3526"], [.57, "#6d2446"], [.70, "#3d2a70"], [.83, "#1f4e9e"], [1, "#8fbbd8"]]);
  function Polycrystal(env) {
    const { w, h, rand } = env, V = 25, RAYS = 80;
    const size = clamp(Math.sqrt(w * h) * 0.145, 46, 96);
    let base = [], touch = [], stage = rand() * Math.PI, time = 0, under, light, done = 0, skip = 0, lastTouch = null;

    function limit(g, list, ca, sa) {        // distance from g to its boundary along (ca, sa)
      let r = g.max;
      for (const o of list) {
        const dx = o.x - g.x, dy = o.y - g.y, c = V * (g.t0 - o.t0), den = 2 * (dx * ca + dy * sa + c);
        if (den > 1e-6) { const q = (dx * dx + dy * dy - c * c) / den; if (q < r) { r = q; limit.who = o; } }
      }
      return r;
    }
    function outline(g, others) {
      const near = others.filter(o => o !== g && Math.hypot(o.x - g.x, o.y - g.y) > V * Math.abs(o.t0 - g.t0) + .5 && Math.hypot(o.x - g.x, o.y - g.y) < g.max * 2.2 + size);
      const at = a => { limit.who = null; const r = limit(g, near, Math.cos(a), Math.sin(a)); return [a, r, limit.who]; };
      const pts = []; let prev = at(0);
      pts.push(prev);
      for (let i = 1; i <= RAYS; i++) {
        const cur = at(i / RAYS * TAU);
        if (cur[2] !== prev[2]) {            // the neighbor changes here: home in on the triple point
          let lo = prev, hi = cur;
          for (let k = 0; k < 9; k++) { const m = at((lo[0] + hi[0]) / 2); if (m[2] === lo[2]) lo = m; else hi = m; }
          pts.push(lo, hi);
        }
        if (i < RAYS) pts.push(cur);
        prev = cur;
      }
      g.dir = pts.map(p => [Math.cos(p[0]), Math.sin(p[0]), p[1]]);
      g.far = Math.max(...pts.map(p => p[1]));
      g.path = null;
    }
    function make(x, y, t0, max) {
      const g = { x, y, t0, max, phi: rand() * Math.PI, tint: Math.pow(rand(), .85), bands: [], path: null };
      if (rand() < .5) {                     // annealing twins: straight bands with a mirrored lattice
        const n = 1 + (rand() * 3 | 0), a = rand() * Math.PI; let off = (rand() - .75) * size * .5;
        for (let i = 0; i < n; i++) { const wd = size * (.05 + rand() * .13); g.bands.push([Math.cos(a), Math.sin(a), off, off + wd]); off += wd + size * (.05 + rand() * .2); }
      }
      return g;
    }
    function half(poly, nx, ny, d) {         // keep the part of poly with p.n >= d
      const out = [];
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length], a = p[0] * nx + p[1] * ny - d, b = q[0] * nx + q[1] * ny - d;
        if (a >= 0) out.push(p);
        if ((a >= 0) !== (b >= 0)) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
      }
      return out;
    }
    const trace = poly => { const p = new Path2D(); poly.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; };
    function shape(g, r) {
      const poly = g.dir.map(d => { const k = d[2] < r ? d[2] : r; return [g.x + d[0] * k, g.y + d[1] * k]; });
      const twins = [];
      for (const [nx, ny, a, b] of g.bands) {
        const c = g.x * nx + g.y * ny, s = half(half(poly, nx, ny, c + a), -nx, -ny, -(c + b));
        if (s.length > 2) twins.push(trace(s));
      }
      return { p: trace(poly), twins };
    }
    function color(g, twin) {                // four extinctions per turn of the stage
      const s = Math.sin(2 * (g.phi + (twin ? .82 : 0) - stage)), I = s * s;
      let c = HEAT(clamp(g.tint + (twin ? (g.tint > .5 ? -.13 : .13) : 0) + .07 * Math.sin(2 * (g.phi - stage)), 0, 1));
      const k = .58 + .5 * I;
      c = k < 1 ? mix([22, 8, 10], c, k) : mix(c, [255, 244, 222], (k - 1) * 2.2);
      return css(c);
    }
    function init() {
      const want = Math.round((w + size) * (h + size) / (size * size)), cand = [];
      for (let i = 0; i < want * 14 && base.length < want; i++) {
        const x = -size / 2 + rand() * (w + size), y = -size / 2 + rand() * (h + size), t0 = 3 * (base.length / want) + rand() * .3;
        if (base.every(o => { const d = Math.hypot(o.x - x, o.y - y); return d > size * .52 && d > V * (t0 - o.t0) + 6; })) base.push(make(x, y, t0, size * 4));
      }
      base.forEach(g => outline(g, base));
      done = Math.max(...base.map(g => g.t0 + g.far / V));
      // The cold-worked metal underneath: old grains rolled out flat, dark because they are strained.
      under = sheet(w * env.dpr, h * env.dpr);
      const c = under.getContext("2d"); c.scale(env.dpr, env.dpr);
      c.fillStyle = "#2a1110"; c.fillRect(0, 0, w, h);
      for (let i = 0; i < w * h / 700; i++) {
        const x = rand() * w, y = rand() * h, L = size * (.7 + rand() * 1.6), t = 2 + rand() * 6;
        c.fillStyle = css(mix([34, 13, 14], HEAT(rand()), .12 + rand() * .22), .8);
        c.beginPath(); c.moveTo(x - L, y); c.quadraticCurveTo(x, y - t, x + L, y + (rand() - .5) * 3); c.quadraticCurveTo(x, y + t, x - L, y); c.fill();
      }
      light = sheet(256, 256);               // polish texture: fine noise, almost invisible
      const lc = light.getContext("2d"), im = lc.createImageData(256, 256);
      for (let i = 0; i < 65536; i++) { const v = rand() < .5 ? 0 : 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = rand() * 15; }
      lc.putImageData(im, 0, 0);
      time = 2;
    }
    init();
    let edges = null, edgeCount = -1;
    function paint(ctx, list, now, front) {
      let frozen = 0; const lw = 1.25;
      for (const g of list) {
        const r = (now - g.t0) * V;
        if (r <= 0) continue;
        const full = r >= g.far;
        const s = full ? (g.path || (g.path = shape(g, r))) : shape(g, r);
        ctx.fillStyle = ctx.strokeStyle = color(g, false); ctx.fill(s.p);
        if (s.twins.length) { ctx.fillStyle = color(g, true); for (const t of s.twins) ctx.fill(t); }
        if (full && !front) frozen++;
        else if (full) { ctx.lineWidth = lw; ctx.strokeStyle = "rgba(20,6,8,.8)"; ctx.stroke(s.p); }
        else { ctx.lineWidth = 1.4; ctx.strokeStyle = "rgba(255,226,170,.75)"; ctx.stroke(s.p); }
      }
      if (!front) {
        if (frozen !== edgeCount) { edges = new Path2D(); edgeCount = frozen; for (const g of list) if (g.path) edges.addPath(g.path.p); }
        ctx.save(); ctx.translate(.8, .8); ctx.lineWidth = 1; ctx.strokeStyle = "rgba(255,240,215,.22)"; ctx.stroke(edges); ctx.restore();
        ctx.lineWidth = lw; ctx.strokeStyle = "rgba(20,6,8,.8)"; ctx.stroke(edges);
      }
    }
    function seedAt(x, y) {
      const g = make(x, y, time, size * (.55 + rand() * .45));
      touch.push(g); if (touch.length > 160) touch.shift();
      const live = touch.filter(o => (time - o.t0) * V < o.far + 1 || o === g);
      live.forEach(o => outline(o, live));
    }
    return {
      ground: "#2a1110",
      caption: "New grains growing until they meet. Color is lattice orientation. Touch to seed one.",
      detail: "Metal recrystallizing: new grains nucleate, grow and stop where they meet. Color stands for lattice orientation; it shifts as if the sample turned under polarized light. Touch to seed grains.",
      frame(ctx, dt) {
        time += dt; stage += dt * .075;
        // Once nothing is growing only the slow color shift is left, so a third of the frames is plenty.
        if (dt && time > done + .2 && (skip = (skip + 1) % 3) && !touch.some(g => (time - g.t0) * V < g.far + 4)) return;
        this.paint(ctx, time);
      },
      paint(ctx, seen) {
        if (time < done) ctx.drawImage(under, 0, 0, w, h);
        paint(ctx, base, time, false);
        if (touch.length) paint(ctx, touch, seen, true);
        if (!this.pat) this.pat = ctx.createPattern(light, "repeat");
        ctx.fillStyle = this.pat; ctx.fillRect(0, 0, w, h);
      },
      still(ctx) { time = Math.max(time, done + .1); this.paint(ctx, time + 60); },
      down(x, y) { lastTouch = [x, y]; seedAt(x, y); },
      move(x, y) { if (lastTouch && Math.hypot(x - lastTouch[0], y - lastTouch[1]) > size * .42) { lastTouch = [x, y]; seedAt(x, y); } }
    };
  }

  /* ---------- Physics: interference of circular waves, summed at every pixel ----------
     u = sum a(r) cos(k r - wt + p). cos and sin parts are stored per source, so a frame is a few
     multiplications per pixel. Amplitude falls as 1/sqrt(r), as energy spreads round a growing circle. */
  function Waves(env) {
    const { w, h, rand } = env;
    const scale = Math.min(1, Math.sqrt(170000 / (w * h))), W = Math.max(8, Math.round(w * scale)), H = Math.max(8, Math.round(h * scale)), N = W * H;
    const n = rand() < .55 ? 2 : 3, lam = clamp(Math.min(w, h) * (.066 + rand() * .025), 20, 40), k = TAU / lam;
    const src = [], [cx, cy] = focus(w, h), turn = rand() * TAU, R = lam * (n === 2 ? 1.5 + rand() * .9 : 1.9 + rand() * .8);
    for (let i = 0; i < n; i++) {
      const a = turn + i / n * TAU;
      src.push({ x: clamp(cx + Math.cos(a) * R, 24, w - 24), y: clamp(cy + Math.sin(a) * R, 22, h * .78), C: new Float32Array(N), S: new Float32Array(N), ph: rand() * TAU, drift: i ? (rand() < .5 ? -1 : 1) * (.16 + rand() * .12) : 0 });
    }
    const buf = sheet(W, H), bc = buf.getContext("2d"), img = bc.createImageData(W, H), px = new Uint32Array(img.data.buffer), f = new Float32Array(N);
    const T = 4096, ct = new Float32Array(T), st = new Float32Array(T), maxr = Math.hypot(w, h) + 200;
    for (let i = 0; i < T; i++) { const r = i / T * maxr, a = 1 / Math.sqrt(1 + r / (lam * 1.5)); ct[i] = a * Math.cos(k * r); st[i] = a * Math.sin(k * r); }
    function fill(s) {
      const g = T / maxr, ix = 1 / scale;
      for (let y = 0, i = 0; y < H; y++) {
        const dy = (y + .5) * ix - s.y, d2 = dy * dy;
        for (let x = 0; x < W; x++, i++) {
          const dx = (x + .5) * ix - s.x, q = Math.sqrt(dx * dx + d2) * g, j = q | 0, e = q - j, m = j < T - 1 ? j + 1 : j;
          s.C[i] = ct[j] + (ct[m] - ct[j]) * e; s.S[i] = st[j] + (st[m] - st[j]) * e;
        }
      }
    }
    src.forEach(fill);
    // Color table: height across, slope toward the light down.
    const tone = ramp([[0, "#040d24"], [.24, "#0c2a63"], [.48, "#1f4e9e"], [.68, "#4d86cc"], [.86, "#b3d3ec"], [1, "#fdfbf0"]]);
    const LUT = new Uint32Array(256 * 64);
    for (let s = 0; s < 64; s++) for (let i = 0; i < 256; i++) {
      const sl = (s - 32) / 32; let c = tone(i / 255);
      c = sl > 0 ? mix(c, [255, 247, 224], Math.pow(sl, 1.7) * .55) : mix(c, [3, 9, 30], Math.pow(-sl, 1.25) * .6);
      LUT[s * 256 + i] = 0xff000000 | (c[2] | 0) << 16 | (c[1] | 0) << 8 | (c[0] | 0);
    }
    let t = rand() * 10, held = -1; const dot = clamp(lam * .32, 7, 12);
    const gain = n === 2 ? 112 : 92, slopeGain = 32 * .42 * lam * scale / TAU;
    return {
      ground: "#1f4e9e",
      get caption() { return (n === 2 ? "Two" : "Three") + " wave sources. Along the calm lines, crest meets trough and they cancel. Drag one."; },
      get detail() { return (n === 2 ? "Two" : "Three") + " point sources making waves of nearly equal frequency. Crests that meet add up; crest on trough cancels, leaving calm lines that drift with the phase. Drag a source."; },
      frame(ctx, dt) {
        t += dt; const om = 3.4;
        const a0 = om * t + src[0].ph, c0 = Math.cos(a0), s0 = Math.sin(a0), A0 = src[0].C, B0 = src[0].S;
        const a1 = (om + src[1].drift) * t + src[1].ph, c1 = Math.cos(a1), s1 = Math.sin(a1), A1 = src[1].C, B1 = src[1].S;
        if (n === 2) for (let i = 0; i < N; i++) f[i] = A0[i] * c0 + B0[i] * s0 + A1[i] * c1 + B1[i] * s1;
        else {
          const a2 = (om + src[2].drift) * t + src[2].ph, c2 = Math.cos(a2), s2 = Math.sin(a2), A2 = src[2].C, B2 = src[2].S;
          for (let i = 0; i < N; i++) f[i] = A0[i] * c0 + B0[i] * s0 + A1[i] * c1 + B1[i] * s1 + A2[i] * c2 + B2[i] * s2;
        }
        for (let y = 0, i = 0; y < H; y++) {
          const back = y ? W : 0;
          for (let x = 0; x < W; x++, i++) {
            let v = 122 + f[i] * gain | 0; v = v < 0 ? 0 : v > 255 ? 255 : v;
            let s = 32 + (f[i] - f[i - back - (x ? 1 : 0)]) * slopeGain | 0; s = s < 0 ? 0 : s > 63 ? 63 : s;
            px[i] = LUT[s << 8 | v];
          }
        }
        bc.putImageData(img, 0, 0);
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
        ctx.drawImage(buf, 0, 0, w, h);
        src.forEach((s, i) => {
          ctx.beginPath(); ctx.arc(s.x, s.y, held === i ? dot * 1.5 : dot, 0, TAU); ctx.fillStyle = "#081a40"; ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = "#f0c44c"; ctx.stroke();
          ctx.beginPath(); ctx.arc(s.x, s.y, dot * .32, 0, TAU); ctx.fillStyle = "#f0c44c"; ctx.fill();
        });
      },
      still(ctx) { this.frame(ctx, 0); },
      down(x, y) { let b = 1e9; src.forEach((s, i) => { const d = Math.hypot(s.x - x, s.y - y); if (d < b) { b = d; held = i; } }); if (b > 70) { this.move(x, y); } },
      move(x, y) { const s = src[held]; if (!s) return; s.x = clamp(x, 0, w); s.y = clamp(y, 0, h); fill(s); },
      up() { held = -1; }
    };
  }

  /* ---------- Chemistry: hydrogen orbitals, positions drawn from |psi|^2 ----------
     Radius from the numerical CDF of r^2 R(r)^2; direction by rejection against the real harmonic.
     Lengths in Bohr radii, Z = 1. */
  const S3 = Math.sqrt(3);
  const ORB = [
    { n: 2, l: 0, name: "2s", y: () => 1 },
    { n: 4, l: 3, name: "4f z³", y: (x, y, z) => z * (5 * z * z - 3) / 2 },
    { n: 2, l: 1, name: "2p", y: (x, y, z) => z },
    { n: 3, l: 2, name: "3d xy", y: (x, y, z) => 2 * x * y },
    { n: 4, l: 3, name: "4f xyz", y: (x, y, z) => 3 * S3 * x * y * z },
    { n: 3, l: 1, name: "3p", y: (x, y, z) => z },
    { n: 4, l: 2, name: "4d z²", y: (x, y, z) => (3 * z * z - 1) / 2 },
    { n: 4, l: 3, name: "4f z(x²−y²)", y: (x, y, z) => 1.5 * S3 * z * (x * x - y * y) },
    { n: 3, l: 2, name: "3d z²", y: (x, y, z) => (3 * z * z - 1) / 2 }
  ];
  function radialR(n, l, r) {                // unnormalized R_nl: rho^l e^(-rho/2) L_{n-l-1}^{2l+1}(rho)
    const p = 2 * r / n, a = 2 * l + 1, m = n - l - 1;
    let L0 = 1, L1 = 1 + a - p, L = m === 0 ? 1 : L1;
    for (let k = 1; k < m; k++) { L = ((2 * k + 1 + a - p) * L1 - (k + a) * L0) / (k + 1); L0 = L1; L1 = L; }
    return Math.pow(p, l) * Math.exp(-p / 2) * L;
  }
  function sampler(o, rand) {
    const M = 2400, rmax = 4 * o.n * o.n + 8, cdf = new Float64Array(M + 1);
    for (let i = 1; i <= M; i++) { const r = (i - .5) / M * rmax, R = radialR(o.n, o.l, r); cdf[i] = cdf[i - 1] + r * r * R * R; }
    const tot = cdf[M];
    const radius = u => { u *= tot; let a = 0, b = M; while (b - a > 1) { const m = a + b >> 1; if (cdf[m] <= u) a = m; else b = m; } return (a + (u - cdf[a]) / (cdf[b] - cdf[a] || 1)) / M * rmax; };
    return {
      radius,
      draw(out) {
        const r = radius(rand()); let x, y, z, v;
        do { z = 2 * rand() - 1; const a = TAU * rand(), s = Math.sqrt(1 - z * z); x = s * Math.cos(a); y = s * Math.sin(a); v = o.y(x, y, z); } while (rand() > v * v);
        out[0] = x * r; out[1] = y * r; out[2] = z * r; out[3] = v * radialR(o.n, o.l, r) >= 0 ? 1 : -1;
        return out;
      }
    };
  }
  function Orbital(env) {
    const { w, h, rand, dpr, seed } = env;
    const o = ORB[((seed % ORB.length) + ORB.length) % ORB.length], smp = sampler(o, rand);
    const N = Math.round(clamp(w * h / 4.2, 20000, 36000));
    const P = new Float32Array(N * 4), age = new Float32Array(N), q = [0, 0, 0, 0];
    for (let i = 0; i < N; i++) { smp.draw(q); P.set(q, i * 4); age[i] = 1; }
    // Screen box for the cloud; 92% of the electron lies inside radius Rb.
    const Rb = smp.radius(.92), rad = Math.min(h * .37, w * .42), [cx, cy] = focus(w, h);
    const x0 = Math.max(0, Math.floor((cx - rad * 1.75) * dpr)), x1 = Math.min(Math.floor(w * dpr), Math.ceil((cx + rad * 1.75) * dpr));
    const y0 = 0, y1 = Math.min(Math.floor(h * dpr), Math.ceil((cy + rad * 1.7) * dpr)), BW = x1 - x0, BH = y1 - y0;
    let img = null, px = null, D = null, live = N;
    const field = [21, 14, 6], bg = (0xff000000 | field[2] << 16 | field[1] << 8 | field[0]) >>> 0;
    // Sign of psi: straw and pale blue, the two ends of the heat-tint range. Light adds up, so dense regions glow;
    // far points are dimmer and deeper in hue.
    const near = [hex("#ffcf5c"), hex("#a8d4ff")], farc = [hex("#a8431c"), hex("#2f4fae")], LV = 32, col = [0, 1].map(s => {
      const a = []; for (let i = 0; i < LV; i++) { const t = i / (LV - 1); a.push(mix(farc[s], near[s], t).map(v => v * (.34 + .5 * t))); } return a;
    });
    let yaw = rand() * TAU, tilt = -.42 - rand() * .25, lean = .35 + rand() * .75, vy = 0, t = 0, next = 0;
    if (o.l === 0) lean = 0;
    const font = bodyFont();
    const px1 = rad * dpr, sp = dpr >= 1.5 || px1 > 170 ? 1 : 0, extra = px1 > 330 ? 1 : 0, gain = clamp(px1 / (dpr >= 1.5 ? 270 : 195), .72, 1.3); // dot size and light follow the picture size
    return {
      ground: css(field),
      caption: "Hydrogen " + o.name + ". Dots are drawn from |ψ|², color is the sign of ψ. Drag to turn it.",
      detail: "Hydrogen " + o.name + " orbital. Each dot is one place the electron could be found, drawn from |ψ|². The two colors are the sign of ψ" + (o.n - o.l > 1 && o.l ? "; the gaps are nodes, where ψ is zero." : ".") + " Drag to turn it.",
      frame(ctx, dt) {
        if (!img) { img = ctx.createImageData(BW, BH); px = new Uint32Array(img.data.buffer); D = img.data; }
        t += dt; yaw += dt * .3 + vy * dt; vy *= Math.exp(-dt * 1.6);
        // Keep re-measuring: a few hundred dots are redrawn from |psi|^2 every frame.
        const fresh = Math.min(260, Math.round(N * dt * .28));
        for (let j = 0; j < fresh; j++) { smp.draw(q); P.set(q, next * 4); age[next] = 0; next = (next + 7919) % N; }
        const grow = 1 - Math.pow(1 - clamp((t + .5) / 2.1, 0, 1), 3), k = rad / Rb * dpr * grow;
        // z axis leans by `lean`, turns by yaw, then the camera tips by tilt.
        const cl = Math.cos(lean), sl = Math.sin(lean), cw = Math.cos(yaw), sw = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
        const ox = cx * dpr - x0, oy = cy * dpr - y0, dz = LV / 2 / (Rb * 1.02), decay = dt * 1.8;
        px.fill(bg);
        for (let i = 0, p = 0; i < live; i++, p += 4) {
          const x = P[p], y = P[p + 1], z = P[p + 2];
          const a = x * cl + z * sl, up = z * cl - x * sl;
          const X = a * cw - y * sw, Zd = a * sw + y * cw;       // Zd points at the viewer
          const Y = up * ct + Zd * st, Z = Zd * ct - up * st;
          let lv = LV / 2 + Z * dz | 0; lv = lv < 0 ? 0 : lv >= LV ? LV - 1 : lv;
          const persp = 1 + Z / Rb * .13, sx = ox + X * k * persp, sy = oy - Y * k * persp;
          const ix = sx | 0, iy = sy | 0;
          if (ix < 1 || iy < 1 || ix >= BW - 5 || iy >= BH - 5) continue;
          let c = col[P[p + 3] > 0 ? 0 : 1][lv], al = gain;
          if (age[i] < 1) { age[i] += decay; al *= age[i] < 1 ? age[i] : 1; }
          const cr = c[0], cg = c[1], cb = c[2], fx = sx - ix, fy = sy - iy, big = sp ? (lv > 11 ? lv > 27 ? 2 : 1 : 0) + extra : 0;
          // Soft-edged square dot of 2 to 3.x device pixels, edges weighted by the subpixel position.
          for (let v = 0; v <= big + 1; v++) {
            const wy = v === 0 ? 1 - fy : v === big + 1 ? fy : 1;
            let m = ((iy + v) * BW + ix) * 4;
            for (let u = 0; u <= big + 1; u++, m += 4) {
              const A = al * wy * (u === 0 ? 1 - fx : u === big + 1 ? fx : 1);
              D[m] += cr * A; D[m + 1] += cg * A; D[m + 2] += cb * A;
            }
          }
        }
        ctx.fillStyle = css(field); ctx.fillRect(0, 0, w, h);
        ctx.putImageData(img, x0, y0);
        if (o.l) {                             // the z axis, for reading the shape
          const ax = sl * cw, az = sl * sw, Y = cl * ct + az * st, R = rad * 1.04, len = Math.hypot(ax, Y);
          ctx.globalAlpha = clamp(len * 2.5 - .8, 0, 1);            // no label when the axis points at the viewer
          ctx.strokeStyle = "rgba(255,236,190,.4)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - ax * R, cy + Y * R); ctx.lineTo(cx + ax * R, cy - Y * R); ctx.stroke();
          ctx.fillStyle = "#f3dfae"; ctx.font = "italic 600 14px " + font; ctx.textAlign = "center"; ctx.textBaseline = "middle"; 
          let lx = cx + ax * (R + 11), ly = cy - Y * (R + 11);
          if (w < 640 && ly < 72 && (lx < 158 || lx > w - 66)) {   // the app's name and search button cover these corners on a phone
            const f = clamp((cy - 76) / (cy - ly), .3, 1); lx = cx + (lx - cx) * f + (lx < cx ? -14 : 14); ly = cy + (ly - cy) * f;
          }
          ctx.lineWidth = 4; ctx.strokeStyle = css(field); ctx.strokeText("z", lx, ly); ctx.fillText("z", lx, ly); ctx.globalAlpha = 1;
        }
        ctx.fillStyle = "#fff6d8"; ctx.beginPath(); ctx.arc(cx, cy, 1.8, 0, TAU); ctx.fill();   // the proton, not to scale
      },
      ease() { if (live > 12000) live = Math.round(live * .7); },   // slow device: fewer dots
      still(ctx) { t = 9; age.fill(1); this.frame(ctx, 0); },
      down(x, y) { this.l = [x, y]; vy = 0; },
      move(x, y, dt) { if (!this.l) return; const dx = x - this.l[0], dy = y - this.l[1]; yaw += dx * .009; tilt = clamp(tilt - dy * .006, -1.35, 1.35); vy = clamp(dx * .009 / Math.max(dt, .012), -5, 5); this.l = [x, y]; },
      up() { this.l = null; }
    };
  }

  /* ---------- Composites: a quasi-isotropic stack of unidirectional plies ----------
     Carbon looks bright only where the fiber runs across the light-view half vector, which is why
     plies of different angle flash at different moments as the light or the part moves. */
  function Laminate(env) {
    const { w, h, rand, dpr } = env;
    const seqs = [[45, 0, -45, 90], [0, 45, 90, -45], [45, 90, -45, 0], [0, -45, 90, 45]];
    const seq = seqs[rand() * seqs.length | 0], n = 4, tows = 14;
    const s = Math.min(w * .272, h * .315), kx = .577, kz = .816, thick = Math.max(4, s * .045), gapMax = Math.min(h * .098, s * .36);
    const cx = focus(w, h)[0] - 12, cy = focus(w, h)[1], T = Math.round(clamp(2 * s * dpr, 200, 720)), field = token("--com", "#123c40"), yellow = token("--aramid", "#f2d43a");
    const base0 = Math.PI / 4;
    const tracer = seq.map(() => [3 + rand() * 3 | 0, 9 + rand() * 3 | 0]);
    // Two pictures of each ply: unlit, and with the fibers catching the light.
    function ply(angle, tr) {
      const make = lit => {
        const c = sheet(T, T), x = c.getContext("2d"), im = x.createImageData(T, T), d = im.data, L = T * 1.5, prof = new Float32Array(L * 3 | 0), M = L | 0;
        const r2 = rng(angle * 31 + 7 + tr[0] * 91), pitch = T / tows, half = L / 2, tone = [];
        for (let i = 0; i < 40; i++) tone.push(r2());
        for (let i = 0; i < M; i++) {
          const across = i - half + T / 2, tw = Math.floor(across / pitch), u = across / pitch - tw, edge = Math.min(u, 1 - u) * pitch / dpr;
          const crown = Math.sin(Math.PI * u), fil = r2(), isY = tw === tr[0] || tw === tr[1], g = edge < .9 ? .25 : 1;
          let col;
          if (isY) col = mix([120, 92, 12], hex(yellow), (lit ? .75 : .5) + .22 * crown + .16 * fil);
          else if (lit) col = mix([70, 88, 90], [216, 230, 226], .1 + .42 * crown * (.55 + .45 * tone[(tw + 20) % 40]) + .34 * fil * fil);
          else col = mix([10, 13, 15], [52, 62, 65], .2 + .3 * crown * (.4 + .6 * tone[(tw + 20) % 40]) + .32 * fil);
          prof[i * 3] = col[0] * g; prof[i * 3 + 1] = col[1] * g; prof[i * 3 + 2] = col[2] * g;
        }
        const a = angle * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), mid = T / 2;
        for (let y = 0, i = 0; y < T; y++) for (let xx = 0; xx < T; xx++, i += 4) {
          const along = (xx - mid) * ca + (y - mid) * sa, ac = -(xx - mid) * sa + (y - mid) * ca + .35 * Math.sin(along * .035 + ac0(ac_(xx, y, sa, ca, mid), pitch));
          const j = clamp(Math.round(ac + half), 0, M - 1) * 3;
          d[i] = prof[j]; d[i + 1] = prof[j + 1]; d[i + 2] = prof[j + 2]; d[i + 3] = 255;
        }
        x.putImageData(im, 0, 0); return c;
      };
      return { dark: make(false), lit: make(true), a: angle * Math.PI / 180 };
    }
    function ac_(x, y, sa, ca, mid) { return -(x - mid) * sa + (y - mid) * ca; }
    function ac0(v, pitch) { return Math.floor(v / pitch) * 1.7; }
    const plies = seq.map((a, i) => ply(-a, tracer[i])); // minus: screen y runs down, ply angles are counted counterclockwise from above
    const pos = new Float32Array(n), vel = new Float32Array(n);
    let t = rand() * 3, spread = 0, user = null, hold = 0, sx0 = 0, s0 = 0, light = rand() * 3, yaw = base0;
    const cycle = tt => { const c = tt % 15; return c < 1 ? 0 : c < 9.5 ? 1 : 0; };
    const font = bodyFont();
    function drawPly(ctx, i, x, y) {
      const p = plies[i], c = Math.cos(yaw), sn = Math.sin(yaw), P = (u, v) => [x + (u * c - v * sn) * s, y + (u * sn + v * c) * s * kx];
      const q = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], nor = [[0, -1], [1, 0], [0, 1], [-1, 0]], th = thick * kz;
      for (let e = 0; e < 4; e++) {          // the two edge faces that look at us
        if (nor[e][0] * sn + nor[e][1] * c <= 0) continue;
        const a = q[e], b = q[(e + 1) % 4], left = nor[e][0] * c - nor[e][1] * sn < 0;
        ctx.fillStyle = left ? "#0b1012" : "#1c2527";
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(b[0], b[1] + th); ctx.lineTo(a[0], a[1] + th); ctx.fill();
        // Tow ends show on a cut edge unless the tows run along it.
        const run = Math.abs(nor[e][0] * Math.cos(p.a) + nor[e][1] * Math.sin(p.a));
        if (run > .2) {
          const m = Math.round(tows * run); ctx.beginPath();
          for (let j = 1; j < m; j++) { const f = j / m, X = lerp(a[0], b[0], f), Y = lerp(a[1], b[1], f); ctx.moveTo(X, Y + 1); ctx.lineTo(X, Y + th); }
          ctx.lineWidth = .8; ctx.strokeStyle = left ? "rgba(120,150,150,.35)" : "rgba(150,180,178,.45)"; ctx.stroke();
        }
      }
      const k = 2 * s / T, th2 = p.a + yaw - light, al = Math.pow(1 - .92 * Math.cos(th2) ** 2, 2.6);
      ctx.save();
      ctx.transform(k * c, k * sn * kx, -k * sn, k * c * kx, x, y); ctx.translate(-T / 2, -T / 2);
      ctx.drawImage(p.dark, 0, 0); ctx.globalAlpha = .1 + .82 * al; ctx.drawImage(p.lit, 0, 0);
      ctx.restore();
      ctx.beginPath(); q.forEach((a, j) => j ? ctx.lineTo(a[0], a[1]) : ctx.moveTo(a[0], a[1])); ctx.closePath();
      ctx.lineWidth = 1; ctx.strokeStyle = "rgba(190,215,210,.5)"; ctx.stroke();
      return q;
    }
    const obj = {
      ground: field,
      caption: "Carbon plies at " + seq.map(a => (a < 0 ? "−" + -a : a) + "°").join(", ") + " with aramid tracer tows. Drag to spread them.",
      detail: "Four carbon plies at " + seq.map(a => (a < 0 ? "−" + -a : a) + "°").join(", ") + ", top to bottom, with yellow aramid tracer tows. Each ply is stiff along its fibers; together the stack is about equally stiff in every in-plane direction. Drag to spread it.",
      frame(ctx, dt) {
        t += dt; light += dt * .33; yaw = base0 + .2 * Math.sin(t * .23);
        if (user === null && hold > 0) hold -= dt;
        const target = user !== null ? user : hold > 0 ? spread : cycle(t); if (user !== null) spread = user;
        for (let i = 0; i < n; i++) {        // light springs; upper plies answer first
          const K = 26 - i * 4, C = 2 * .72 * Math.sqrt(K);
          for (let q = 0; q < 2; q++) { const d = dt / 2; vel[i] += (K * (target - pos[i]) - C * vel[i]) * d; pos[i] += vel[i] * d; }
        }
        this.draw(ctx);
      },
      draw(ctx) {
        ctx.fillStyle = field; ctx.fillRect(0, 0, w, h);
        const c = Math.cos(yaw), sn = Math.sin(yaw), step = i => thick + pos[i] * gapMax, mid = (n - 1) / 2;
        const avg = (pos[0] + pos[1] + pos[2] + pos[3]) / 4;
        // Contact shadow on the ground, widening as the stack opens
        const fy = cy + mid * (thick + avg * gapMax) * kz + thick + 7 + avg * 6;
        for (let q = 0; q < 5; q++) {
          const e = s * (1.0 + q * .035); ctx.fillStyle = "rgba(3,14,16,.15)"; ctx.beginPath();
          [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v], j) => { const X = cx + (u * c - v * sn) * e, Y = fy + (u * sn + v * c) * e * kx; j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.fill();
        }
        for (let i = n - 1; i >= 0; i--) {   // bottom ply first
          const z = (mid - i), slide = pos[i] * z * s * .07, y = cy - z * step(i) * kz, x = cx + slide;
          const q = drawPly(ctx, i, x, y), r = q.reduce((a, b) => b[0] > a[0] ? b : a), op = clamp(pos[i] * 1.6 - .6, 0, 1);
          if (op > .02) {
            const lx = r[0] + 14; ctx.globalAlpha = op;
            ctx.strokeStyle = yellow; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(r[0] + 3, r[1] + 1); ctx.lineTo(lx - 3, r[1] + 1); ctx.stroke();
            ctx.fillStyle = "#f4f1dc"; ctx.font = "600 " + Math.round(clamp(h * .03, 13, 18)) + "px " + font; ctx.textBaseline = "middle"; ctx.textAlign = "left";
            ctx.fillText((seq[i] < 0 ? "−" + -seq[i] : seq[i]) + "°", lx, r[1] + 1); ctx.globalAlpha = 1;
          }
        }
      },
      still(ctx) { pos.fill(1); vel.fill(0); this.draw(ctx); },
      down(x) { sx0 = x; s0 = pos[1]; user = clamp(s0, 0, 1.35); },
      move(x) { user = clamp(s0 + (x - sx0) / (s * 1.1), 0, 1.35); },
      up() { spread = user === null ? 1 : user; user = null; hold = 2.5; },
      settle() { if (user !== null) { pos.fill(user); vel.fill(0); } }
    };
    return obj;
  }

  const SCENES = { mat: Polycrystal, phy: Waves, che: Orbital, com: Laminate };

  function mount(canvas, opts) {
    const ctx = canvas.getContext("2d", { alpha: false });
    const mq = matchMedia("(prefers-reduced-motion: reduce)"), dq = matchMedia("(prefers-color-scheme: dark)");
    let o = Object.assign({ domain: "mat", seed: 0, still: false }, opts), scene = null, w = 0, h = 0, dpr = 1, raf = 0, last = 0, visible = true, dead = false, press = false, moved = 0, slow = 0, dark = isDark();
    const stats = { frames: 0, ms: 0, max: 0 };
    const quiet = () => o.still || mq.matches;
    if (!SCENES[o.domain]) o.domain = "mat";
    canvas.style.touchAction = "pan-y";
    if (!canvas.hasAttribute("role")) canvas.setAttribute("role", "img");

    function build() {
      if (!w || !h || dead) return;
      dark = isDark();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1;
      scene = SCENES[o.domain]({ w, h, dpr, dark, seed: o.seed | 0, rand: rng(o.seed | 0) });
      ctx.fillStyle = scene.ground; ctx.fillRect(0, 0, w, h);
      canvas.setAttribute("aria-label", scene.detail);
      if (quiet()) scene.still(ctx); else { scene.frame(ctx, 1 / 30); run(); }
    }
    function size() {
      const cw = Math.round(canvas.clientWidth), ch = Math.round(canvas.clientHeight), d = Math.min(2, window.devicePixelRatio || 1);
      if (!cw || !ch || (cw === w && ch === h && d === dpr && scene)) return;
      w = cw; h = ch; dpr = d;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      if (Math.round(canvas.clientWidth) !== w) canvas.style.width = w + "px";     // no CSS size given: pin it
      if (Math.round(canvas.clientHeight) !== h) canvas.style.height = h + "px";
      build();
    }
    function loop(now) {
      raf = 0;
      if (dead || !scene || quiet() || !visible || document.hidden) return;
      raf = requestAnimationFrame(loop);
      const gap = now - last;
      if (last && gap < 31) return;           // about 30 frames a second
      const dt = last ? Math.min(gap / 1000, .06) : 1 / 30; last = now;
      const a = performance.now(); scene.frame(ctx, dt); const ms = performance.now() - a;
      if ((slow = ms > 17 ? slow + 1 : Math.max(0, slow - 1)) > 12) { slow = 0; if (scene.ease) scene.ease(); }
      stats.frames++; stats.ms += ms; if (ms > stats.max) stats.max = ms;
    }
    function run() { if (!raf && !dead && scene && !quiet() && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(loop); } }
    const nudge = () => { if (quiet() && scene) { if (scene.settle) scene.settle(); scene.still === undefined || (o.domain === "com" ? scene.draw(ctx) : scene.still(ctx)); } };
    const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * w / (r.width || 1), (e.clientY - r.top) * h / (r.height || 1)]; };
    const L = [
      [canvas, "pointerdown", e => { if (!scene || e.button > 0) return; press = true; moved = e.timeStamp; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} scene.down(...at(e)); nudge(); }],
      [canvas, "pointermove", e => { if (!press || !scene) return; const dt = (e.timeStamp - moved) / 1000; moved = e.timeStamp; scene.move(...at(e), dt); nudge(); }],
      [canvas, "pointerup", () => { if (press && scene && scene.up) scene.up(); press = false; }],
      [canvas, "pointercancel", () => { if (press && scene && scene.up) scene.up(); press = false; }],
      [document, "visibilitychange", run],
      [mq, "change", () => build()],
      [dq, "change", () => { if (isDark() !== dark) build(); }]
    ];
    L.forEach(([t, e, f]) => t.addEventListener(e, f));
    const ro = new ResizeObserver(size); ro.observe(canvas);
    const io = new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; if (visible) run(); }); io.observe(canvas);
    const mo = new MutationObserver(() => { if (isDark() !== dark) build(); }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    size();
    return {
      stats,
      get caption() { if (scene) return scene.caption; const f = SCENES[o.domain]({ w: 60, h: 60, dpr: 1, seed: o.seed | 0, rand: rng(o.seed | 0) }); return f.caption; },
      set(p) { Object.assign(o, p); if (!SCENES[o.domain]) o.domain = "mat"; if (press && scene && scene.up) scene.up(); press = false; if (raf) cancelAnimationFrame(raf); raf = 0; scene = null; stats.frames = stats.ms = stats.max = 0; if (w) build(); else size(); },
      destroy() { dead = true; if (raf) cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); mo.disconnect(); L.forEach(([t, e, f]) => t.removeEventListener(e, f)); scene = null; }
    };
  }

  const ICONS = {
    // d z2 orbital: two lobes and the ring
    che: '<path d="M12 11.2C8.6 8.8 8.4 2.6 12 2.6s3.4 6.2 0 8.6zM12 12.8c-3.4 2.4-3.6 8.6 0 8.6s3.4-6.2 0-8.6z"/><path d="M9.2 10.2C5.600 10.500 3 11.200 3 12c0 1.100 4 2 9 2s9-.900 9-2c0-.800-2.600-1.500-6.200-1.800"/>',
    // two sources, crossing wavefronts
    phy: '<circle cx="5.500" cy="19" r="1.300" fill="currentColor" stroke="none"/><circle cx="18.500" cy="19" r="1.300" fill="currentColor" stroke="none"/><path d="M1.700 14.600a5.800 5.800 0 0 1 9.600 4.400M12.700 19a5.800 5.800 0 0 1 9.600-4.400M2.300 9.200A10.300 10.300 0 0 1 15.800 19M8.200 19A10.300 10.300 0 0 1 21.700 9.200M4.500 4.300A14.700 14.700 0 0 1 12 5.800a14.700 14.700 0 0 1 7.500-1.500"/>',
    // grains meeting at triple points
    mat: '<path d="M3 4.500h18v15H3z"/><path d="M9 4.500l1.600 5L7 14l-4-1.400M10.600 9.500l5.900 1L21 7.600M16.500 10.500l-1.700 5.200L7 14M14.800 15.700l1.400 3.800M7 14l-.600 5.500"/>',
    // three plies, isometric
    com: '<path d="M12 3l9 4.500-9 4.500-9-4.500z"/><path d="M3 12l9 4.500 9-4.500M3 16.500L12 21l9-4.500"/><path d="M7.500 5.250l9 4.500M9.700 4.150l9 4.500M5.300 6.350l9 4.500" stroke-width="1"/>'
  };
  const icon = d => '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[d] || ICONS.mat) + "</svg>";

  window.Art = { mount, icon, _test: { radialR, sampler, ORB, rng } };
})();
