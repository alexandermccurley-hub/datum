/* Datum: state, sync, routing and every screen except Reference (ref-ui.js).
   Any data file may be missing. Only the part that needs it is hidden. */
(() => {
"use strict";

/* ---------- small helpers ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const attempt = (f, or) => { try { const v = f(); return v === undefined ? or : v; } catch (e) { return or; } };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + "s"}`;
const list = v => Array.isArray(v) ? v : [];
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

const DOM = { che: "Chemistry", phy: "Physics", mat: "Materials", com: "Composites" };
const DK = Object.keys(DOM);
const LEVEL = { 1: "Basics", 2: "Core", 3: "Advanced" };
const P = {
  check: "m5 12.5 4.5 4.5L19 7.5", x: "M6.5 6.5l11 11M17.5 6.5l-11 11", chev: "m6 9.5 6 6 6-6", left: "m14.5 5.5-7 6.5 7 6.5",
  save: "M6.5 4h11v16L12 15.5 6.5 20z", star: "m12 3.8 2.5 5.3 5.8.7-4.3 4 1.150 5.7L12 16.7l-5.150 2.8L8 13.8l-4.3-4 5.8-.7z"
};
const ic = (n, cls = "") => `<svg viewBox="0 0 24 24" class="i ${cls}" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const domIcon = d => attempt(() => window.Art.icon(d), "") || "";

/* ---------- local dates, never UTC ---------- */
const DAY0 = Math.round(Date.UTC(2026, 11, 29) / 864e5);
const dayNum = (dt = new Date()) => Math.round(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()) / 864e5);
const numDate = n => { const u = new Date(n * 864e5); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()); };
const dayKey = n => { const d = numDate(n), p = x => String(x).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const dayName = (n, o = { weekday: "long", month: "long", day: "numeric" }) => numDate(n).toLocaleDateString("en-US", o);

/* ---------- content ---------- */
const QS = [], EQ = [], LS = [], FX = [];
function loadContent() {
  for (const d of DK) {
    const src = window.QSRC && window.QSRC[d];
    if (typeof src !== "string") continue;
    for (const line of src.split("\n")) {
      const f = line.trim().split("|");
      if (f.length !== 12) continue;
      QS.push({ id: f[0].trim(), d, l: +f[1] || 1, s: f[2].trim(), q: f[3], o: f.slice(4, 8), w: f.slice(8, 12) });
    }
  }
  for (const e of list(window.EQS)) if (e && e.id && DOM[e.d] && e.tex) { if (e.calc && Array.isArray(e.calc.out)) e.calc.out[1] = unitOf(e.calc.out[1]); EQ.push(e); }
  for (const l of list(window.LESSONS)) if (l && l.id && DOM[l.d] && Array.isArray(l.b)) LS.push(l);
  for (const f of list(window.FACTS)) if (Array.isArray(f) && f.length >= 4) FX.push({ id: f[0], d: DOM[f[1]] ? f[1] : "mat", h: f[2], b: f[3] });
}
let qById, eqById, lsById, fxById;

/* Everything that can be scheduled: q concept question, r equation recall, n number problem */
const ITEMS = new Map();
function indexContent() {
  const by = a => new Map(a.map(x => [x.id, x]));
  qById = by(QS); eqById = by(EQ); lsById = by(LS); fxById = by(FX);
  for (const q of QS) ITEMS.set(q.id, { key: q.id, kind: "q", d: q.d, s: q.s, l: q.l, ref: q });
  for (const e of EQ) {
    ITEMS.set("r-" + e.id, { key: "r-" + e.id, kind: "r", d: e.d, s: e.s, l: e.l || 1, ref: e });
    if (calcWorks(e)) ITEMS.set("n-" + e.id, { key: "n-" + e.id, kind: "n", d: e.d, s: e.s, l: e.l || 1, ref: e });
  }
}

/* ---------- state ----------
   Each record carries t (ms). Two devices merge record by record, latest t wins. days is a union. */
const LSK = "datum-v1", SESK = "datum-session", PREFK = "datum-prefs", LASTK = "datum-last";
const INT = [0, 1, 3, 7, 16, 35];
const MAPS = ["items", "seen", "saved", "eq", "lessons"];
let storageOk = true;
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const blank = () => ({ v: 1, items: {}, seen: {}, saved: {}, eq: {}, lessons: {}, days: {} });
const isObj = o => o && typeof o === "object" && !Array.isArray(o);
function merge(a, b) {
  const out = blank();
  for (const m of MAPS) for (const src of [a, b]) {
    if (!isObj(src) || !isObj(src[m])) continue;
    for (const k of Object.keys(src[m])) {
      const r = src[m][k];
      if (isObj(r) && (!out[m][k] || (r.t || 0) > (out[m][k].t || 0))) out[m][k] = { ...r };
    }
  }
  for (const src of [a, b]) if (isObj(src) && isObj(src.days)) for (const k of Object.keys(src.days)) if (/^\d{4}-\d\d-\d\d$/.test(k)) out.days[k] = 1;
  return out;
}
const stable = o => isObj(o) ? "{" + Object.keys(o).sort().map(k => JSON.stringify(k) + ":" + stable(o[k])).join() + "}" : JSON.stringify(o);
let S = blank();
const stamp = (map, k, v) => { S[map][k] = { ...v, t: Math.max(Date.now(), ((S[map][k] || {}).t || 0) + 1) }; save(); };
function save() { storageOk = store.set(LSK, S); Sync.push(); }

const today = () => dayNum();
const isDue = r => r && r.d + INT[r.b] <= today();
const dueKeys = () => Object.keys(S.items).filter(k => ITEMS.has(k) && isDue(S.items[k])).sort((a, b) => { const x = S.items[a], y = S.items[b]; return (x.d + INT[x.b]) - (y.d + INT[y.b]) || x.b - y.b; });
/* A miss goes to box 0. A right answer moves up one box, but only when the item is new or due:
   repeating something five times in one evening should not count as remembering it for a month. */
function grade(key, ok, hinted) {
  const r = S.items[key], n = today(), from = r ? r.b : -1;
  let b = r ? r.b : 0, d = r ? r.d : n;
  if (!ok) { b = 0; d = n; }
  else if (hinted) { if (!r || isDue(r)) d = n; }
  else if (!r || isDue(r)) { b = Math.min(b + 1, 5); d = n; }
  S.days[dayKey(n)] = 1;
  stamp("items", key, { b, d, n: (r ? r.n || 0 : 0) + 1, c: (r ? r.c || 0 : 0) + (ok ? 1 : 0) });
  return { from, to: b, wait: Math.max(0, d + INT[b] - n) };
}
function streak() {
  let n = today(), c = 0;
  if (!S.days[dayKey(n)]) n--;
  while (S.days[dayKey(n)]) { c++; n--; }
  return c;
}

/* ---------- sync with the artifact's private document ---------- */
const Sync = (() => {
  let ref = null, busy = false, dirty = false, timer = 0, fails = 0, lastPull = 0, status = "local";
  const say = s => { status = s; const el = $("syncLine"); if (el) el.textContent = line(); };
  const line = () => status === "synced" ? "Progress is saved to your account and follows you between devices."
    : status === "syncing" ? "Saving progress to your account."
    : storageOk ? "Progress is saved on this device." : "This browser is blocking storage, so progress lasts until you close the page.";
  const later = ms => { clearTimeout(timer); timer = setTimeout(cycle, ms); };
  const limit = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("timeout")), ms))]);
  /* Always read the server copy, merge it in, and only then write the whole document. */
  async function cycle() {
    if (!ref || busy) return;
    busy = true; dirty = false;
    try {
      const snap = await limit(ref.get(), 30000);
      const remote = snap.exists ? snap.data() : null;
      const before = stable(S);
      S = merge(S, remote);
      if (stable(S) !== before) { storageOk = store.set(LSK, S); onMerged(); }
      if (snap.metadata && snap.metadata.fromCache) throw new Error("cached copy");
      lastPull = Date.now();
      if (!remote || stable(merge(remote, null)) !== stable(S)) {
        say("syncing");
        await limit(ref.set(JSON.parse(JSON.stringify(S))), 30000);
      }
      fails = 0;
      if (!dirty) say("synced");
    } catch (e) { fails++; dirty = true; say("local"); }
    busy = false;
    if (dirty) later(fails ? Math.min(3000 * 2 ** fails, 120000) : 3000);
  }
  return {
    line,
    push() { dirty = true; if (ref && !busy && !fails) later(3000); },
    async start() {
      try {
        const use = window.claude && window.claude.use;
        if (typeof use !== "function") return;
        const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
        if (!db || !user) return;
        const id = await user.id();
        if (!id) return;
        ref = db.collection("data/users/" + id).doc("progress");
        cycle();
        document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - lastPull > 60000) cycle(); });
      } catch (e) { /* the page works from this device */ }
    }
  };
})();
function onMerged() { if (route.name === "today") renderTodayRest(); else if (["learn", "progress", "facts"].includes(route.name)) show(true); }

/* ---------- equations in KaTeX, with a readable fallback ---------- */
const KV = "katex/";
const waiting = new Set();
const GREEK = { alpha: "α", beta: "β", gamma: "γ", delta: "δ", Delta: "Δ", epsilon: "ε", varepsilon: "ε", eta: "η", theta: "θ", Theta: "Θ", kappa: "κ", lambda: "λ", Lambda: "Λ", mu: "μ", nu: "ν", pi: "π", Pi: "Π", rho: "ρ", sigma: "σ", Sigma: "Σ", tau: "τ", phi: "φ", varphi: "φ", Phi: "Φ", psi: "ψ", Psi: "Ψ", omega: "ω", Omega: "Ω", xi: "ξ", zeta: "ζ", cdot: "·", times: "×", approx: "≈", propto: "∝", infty: "∞", pm: "±", leq: "≤", le: "≤", geq: "≥", ge: "≥", neq: "≠", rightarrow: "→", to: "→", rightleftharpoons: "⇌", sum: "Σ", int: "∫", partial: "∂", nabla: "∇", circ: "°", hbar: "ħ", ell: "ℓ", quad: "  ", ln: "ln ", log: "log ", sin: "sin ", cos: "cos ", tan: "tan ", exp: "exp " };
function plainTex(s) {
  s = s.replace(/\\(left|right|displaystyle|,|;|!|:)/g, "").replace(/\\(text|mathrm|mathbf|bar|vec|hat|operatorname)\{([^{}]*)\}/g, "$2");
  for (let i = 0; i < 6; i++) s = s.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)").replace(/\\sqrt\{([^{}]*)\}/g, "√($1)").replace(/([_^])\{([^{}\\]{1,3})\}/g, "$1$2");
  return s.replace(/\\([A-Za-z]+)/g, (m, w) => GREEK[w] || w + " ").replace(/\\%/g, "%").replace(/[{}\\]/g, "").trim();
}
function tex(el, str, display) {
  el.dataset.tex = str; el.dataset.dm = display ? "1" : "";
  if (window.katex) {
    try { window.katex.render(str, el, { displayMode: !!display, throwOnError: true, strict: false }); el.classList.remove("tex-raw"); fit(el); return; } catch (e) { /* show it raw */ }
  } else waiting.add(el);
  el.textContent = plainTex(String(str)); el.classList.add("tex-raw");
}
/* Break "a, \quad b" into parts at the top level, so a pair of equations can stack on a phone. */
function parts(s) {
  const out = []; let d = 0, env = 0, from = 0;
  for (let i = 0; i < s.length; i++) {
    if (s.startsWith("\\begin", i)) env++; else if (s.startsWith("\\end", i)) env--; else if (s.startsWith("\\left", i) && !/[a-z]/i.test(s[i + 5])) d++; else if (s.startsWith("\\right", i) && !/[a-z]/i.test(s[i + 6])) d--;
    else if (s[i] === "{") d++; else if (s[i] === "}") d--;
    else if (!d && !env) { const m = s.slice(i).match(/^\\q?quad(?![a-z])/); if (m) { out.push(s.slice(from, i)); i += m[0].length - 1; from = i + 1; } }
  }
  out.push(s.slice(from));
  return out.map(x => x.trim()).filter(Boolean);
}
/* Break one long equation at the =, + or − nearest its middle, never inside brackets. */
function halve(s) {
  if (s.includes("\\begin")) return [s];
  let d = 0, best = -1;
  const mid = s.length * .5;
  for (let i = 1; i < s.length; i++) {
    if (s.startsWith("\\left", i) && !/[a-z]/i.test(s[i + 5])) { d++; i += 5; if (s[i] === "\\") i++; continue; }
    if (s.startsWith("\\right", i) && !/[a-z]/i.test(s[i + 6])) { d--; i += 6; if (s[i] === "\\") i++; continue; }
    if ("{([".includes(s[i])) d++; else if ("})]".includes(s[i])) d--;
    else if (!d && (s[i] === "=" || ("+-".includes(s[i]) && s[i - 1] === " " && s[i + 1] === " ")) && Math.abs(i - mid) < Math.abs(best - mid)) best = i;
  }
  return best > 0 && best > s.length * .12 ? [s.slice(0, best), "{}" + s.slice(best)] : [s];
}
/* A wide equation first stacks, then shrinks to its box, then scrolls. */
function fit(el) {
  const box = el.closest("[data-fit]"); if (!box || !window.katex || !el.querySelector(".katex")) return;
  const put = t => window.katex.render(t, el, { displayMode: el.dataset.dm === "1", throwOnError: true, strict: false });
  const scale = () => {
    el.style.fontSize = "";
    const cs = getComputedStyle(box), room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const w = [...el.querySelectorAll(".katex-html>.base")].reduce((a, x) => a + x.getBoundingClientRect().width, 0);
    return room > 0 && w > room ? room / w * .97 : 1;
  };
  const hero = el.closest(".eqhero .in"); if (hero) hero.classList.remove("long");
  if (el.dataset.st) { put(el.dataset.tex); el.dataset.st = ""; }
  let k = scale();
  if (k < .8 && el.dataset.dm === "1") {
    const p = parts(el.dataset.tex);
    if (p.length > 1) { put("\\begin{gathered}" + p.join("\\\\[.5em]") + "\\end{gathered}"); el.dataset.st = "1"; k = scale(); }
  }
  if (k < .62 && el.dataset.dm === "1") {
    const p = parts(el.dataset.tex).flatMap(x => x.length > 40 ? halve(x) : [x]);
    if (p.length > 1) attempt(() => { put("\\begin{gathered}" + p.join("\\\\[.5em]") + "\\end{gathered}"); el.dataset.st = "1"; k = scale(); });
  }
  if (k < .8 && hero) { hero.classList.add("long"); k = scale(); }
  if (k < 1) el.style.fontSize = Math.max(.4, k) + "em";
}
const lazy = "IntersectionObserver" in window ? new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { lazy.unobserve(e.target); tex(e.target, e.target.dataset.tx, e.target.dataset.d === "1"); } }, { rootMargin: "500px" }) : null;
const T = (s, display) => `<span class="tx" data-tx="${esc(s)}" data-d="${display ? 1 : 0}"></span>`;
function hydrate(root) { root.querySelectorAll(".tx[data-tx]").forEach(el => { if (el.dataset.tex != null) return; lazy ? lazy.observe(el) : tex(el, el.dataset.tx, el.dataset.d === "1"); }); }
function loadKatex() {
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = KV + "katex.min.css"; document.head.append(l);
  const s = document.createElement("script"); s.src = KV + "katex.min.js"; s.async = true;
  s.onload = () => { for (const el of waiting) if (el.isConnected) tex(el, el.dataset.tex, el.dataset.dm === "1"); waiting.clear(); };
  document.head.append(s);
}
if (document.fonts) attempt(() => document.fonts.addEventListener("loadingdone", () => document.querySelectorAll("[data-fit] .tx").forEach(fit)));
addEventListener("resize", () => { clearTimeout(fit.t); fit.t = setTimeout(() => document.querySelectorAll("[data-fit] .tx").forEach(fit), 150); });

/* ---------- numbers ---------- */
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const sig = (x, n) => Number(x.toPrecision(n));
function fmt(x, n = 4) {
  if (!Number.isFinite(x)) return "–";
  if (x === 0) return "0";
  const a = Math.abs(x);
  let s;
  if (a >= 1e6 || a < 1e-3) {
    let [m, e] = x.toExponential(n - 1).split("e");
    m = String(Number(m)); e = String(Number(e));
    s = m + " × 10" + [...e].map(c => SUP[c]).join("");
  } else {
    const v = a >= 10 ** (n - 1) ? Math.round(x) : sig(x, n);
    s = v.toLocaleString("en-US", { maximumFractionDigits: 10 });
  }
  return s.replace(/-/g, "−");
}
/* A unit such as 10⁻⁶/K needs a times sign after the number. */
const withU = (x, u) => fmt(x) + (u ? (/^10[⁻⁰-⁹¹²³]/.test(u) ? " × " : " ") + u : "");
/* Accepts 1.2e5, 1,200, −3, 1.2 × 10^5, 1.2×10⁵, spaces, and the unit typed after the number. */
function parseNum(raw, unit) {
  let s = String(raw).replace(/[\s\u00a0\u2009\u202f]+/g, "").replace(/[\u2212\u2012\u2013\u2014\uFE63\uFF0D]/g, "-");
  s = s.replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m, at) => /10$/.test(s.slice(0, at)) ? "^" + [...m].map(c => Object.keys(SUP).find(k => SUP[k] === c)).join("") : m);
  s = s.replace(/(?:[×x*·])10\^?\(?([+-]?\d+)\)?/i, "e$1").replace(/^([+-]?)10\^\(?([+-]?\d+)\)?/, "$11e$2");
  if (/^[+-]?\d{1,3}(,\d{3})+(?!\d)/.test(s)) s = s.replace(/,(?=\d{3})/g, "");
  else if (/^[+-]?\d*,\d+/.test(s) && !/^[+-]?\d*,\d+[.,]/.test(s)) return NaN;
  const m = s.match(/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i);
  if (!m) return NaN;
  const rest = s.slice(m[0].length), norm = u => String(u || "").replace(/[\s\u00a0]/g, "").toLowerCase();
  if (rest && norm(rest) !== norm(unit)) return NaN;
  return Number(m[0]);
}
const close2 = (a, b) => b === 0 ? Math.abs(a) < 1e-9 : Math.abs(a - b) <= Math.abs(b) * .02 * (1 + 1e-9);

/* ---------- equation calculators ---------- */
const unitOf = u => (u && !/^(\(none\)|none|-|–)$/i.test(String(u).trim())) ? String(u) : "";
const inputsOf = e => list(e.calc && e.calc.in).map(([k, t, u, def, lo, hi, name]) => ({ k, t, name: name || "", u: unitOf(u), def: +def, lo: +lo, hi: +hi }));
const run = (e, v) => { const y = attempt(() => e.calc.f(v), NaN); return typeof y === "number" ? y : NaN; };
function calcWorks(e) {
  if (!e.calc || typeof e.calc.f !== "function" || !Array.isArray(e.calc.out) || !list(e.calc.in).length) return false;
  return Number.isFinite(run(e, Object.fromEntries(inputsOf(e).map(i => [i.k, i.def]))));
}
const isLog = i => i.lo > 0 && i.hi / i.lo >= 50;
function nice(i) {
  const whole = [i.def, i.lo, i.hi].every(Number.isInteger);
  if (whole && i.hi - i.lo <= 12) return i.lo + Math.floor(Math.random() * (i.hi - i.lo + 1));
  let x = isLog(i) ? i.lo * (i.hi / i.lo) ** Math.random() : i.lo + (i.hi - i.lo) * Math.random();
  const narrow = Math.abs(i.hi - i.lo) < .15 * Math.max(Math.abs(i.hi), Math.abs(i.lo));
  x = sig(x, narrow ? 4 : 2);
  if (whole && i.lo >= 1 && Math.abs(x) < 100) x = Math.round(x);
  return Math.min(i.hi, Math.max(i.lo, x));
}
function randomInputs(e) {
  const ins = inputsOf(e);
  /* An answer that can cross zero may land so near it that 2% is meaningless. Ask for something larger. */
  const y0 = run(e, Object.fromEntries(ins.map(i => [i.k, i.def])));
  let crosses = false;
  for (let k = 0; k < 600 && !crosses; k++) crosses = run(e, Object.fromEntries(ins.map(i => [i.k, nice(i)]))) * y0 < 0;
  const least = crosses ? Math.abs(y0) * .05 : 1e-30;
  for (let k = 0; k < 80; k++) {
    const v = Object.fromEntries(ins.map(i => [i.k, nice(i)])), y = run(e, v);
    if (Number.isFinite(y) && Math.abs(y) > least && Math.abs(y) < 1e40) return v;
  }
  return Object.fromEntries(ins.map(i => [i.k, i.def]));
}
const fill = (s, v) => String(s || "").replace(/\{(\w+)\}/g, (m, k) => k in v ? fmt(v[k], 6) : m);
const askText = (e, v) => e.calc.ask ? fill(e.calc.ask, v)
  : `Find ${outName(e).toLowerCase()} given ` + inputsOf(e).map(i => `${(nameOf(e, i)).toLowerCase()} = ${fmt(v[i.k], 6)} ${i.u}`).join(", ") + ".";
const meaning = (e, t) => { const r = list(e.v).find(x => x[0] === t); return r ? r[1] : ""; };

/* Plain names for inputs and the result. nameOf is always readable text: the symbol stands in when there is no name. */
const inLabel = (e, i) => i.name || meaning(e, i.t);
const nameOf = (e, i) => inLabel(e, i) || plainTex(i.t);
const outName = e => e.calc.out[2] || meaning(e, e.calc.out[0]) || e.n;

/* ---------- mastery ---------- */
const keysIn = (d, s) => [...ITEMS.values()].filter(i => i.d === d && (s == null || i.s === s));
const subsOf = d => { const m = new Map(); for (const i of ITEMS.values()) if (i.d === d) m.set(i.s, 1); for (const l of LS) if (l.d === d) m.set(l.s, 1); return [...m.keys()]; };
function stats(items) {
  let seen = 0, solid = 0, n = 0, c = 0;
  for (const i of items) { const r = S.items[i.key]; if (r) { seen++; n += r.n || 0; c += r.c || 0; if (r.b >= 3) solid++; } }
  return { all: items.length, seen, solid, n, c };
}
/* One cell per item, denser as the item climbs through the review boxes. */
const TONE = [.34, .46, .6, .74, .88, 1];
function cells(items, ratio) {
  const n = Math.max(items.length, 1), cols = Math.max(10, Math.ceil(Math.sqrt(n * ratio))), rows = Math.ceil(n / cols), u = 10;
  return `<svg class="cells" viewBox="0 0 ${cols * u - 2} ${rows * u - 2}" aria-hidden="true">` + items.map((it, k) => {
    const r = S.items[it.key];
    return `<rect x="${k % cols * u}" y="${Math.floor(k / cols) * u}" width="8" height="8" fill="currentColor" opacity="${r ? TONE[r.b] : .15}"/>`;
  }).join("") + "</svg>";
}
function suggestion() {
  const rows = [];
  for (const d of DK) for (const s of subsOf(d)) { const it = keysIn(d, s); if (it.length) rows.push({ d, s, ...stats(it) }); }
  const weak = rows.filter(r => r.n >= 3 && r.c / r.n < .8).sort((a, b) => a.c / a.n - b.c / b.n)[0];
  if (weak) return { ...weak, why: `Your weakest topic so far: ${weak.c} of ${weak.n} answers right.` };
  const open = rows.filter(r => r.seen < r.all);
  if (!open.length) return null;
  const started = open.filter(r => r.seen).sort((a, b) => a.seen / a.all - b.seen / b.all)[0];
  const r = started || open[today() % open.length];
  return { ...r, why: r.seen ? `You have seen ${r.seen} of ${r.all} items here.` : `${plural(r.all, "item")} you have not seen yet.` };
}

/* ---------- routing: plain #name only ---------- */
let route = { name: "", arg: "" }, scrolls = {}, refUp = false;
const PAGES = ["today", "practice", "session", "results", "equations", "learn", "facts"];
function parse(h) {
  h = String(h || "").replace(/^#/, "");
  if (PAGES.includes(h)) return { name: h, arg: "" };
  let m;
  if ((m = h.match(/^eq-(.+)$/)) && eqById.has(m[1])) return { name: "eq", arg: m[1] };
  if ((m = h.match(/^lesson-(.+)$/)) && lsById.has(m[1])) return { name: "lesson", arg: m[1] };
  if ((m = h.match(/^progress-(.+)$/)) && DOM[m[1]]) return { name: "progress", arg: m[1] };
  if (/^ref/.test(h) || refHashes.has(h)) return { name: "reference", arg: h };
  return { name: "today", arg: "" };
}
const refHashes = new Set();
const go = name => { if (location.hash === "#" + name) show(); else location.hash = name; };
const TABOF = { today: 0, facts: 0, progress: 0, practice: 1, session: 1, results: 1, equations: 2, eq: 2, learn: 3, lesson: 3, reference: 4 };
const TITLES = { today: "Today", practice: "Practice", session: "Practice", results: "Results", equations: "Equations", learn: "Learn", facts: "Facts", reference: "Reference" };
function show(quiet) {
  const prev = route, id = r => r.name + (r.name === "reference" ? "" : "/" + r.arg);
  const next = parse(location.hash), same = id(prev) === id(next);
  if (next.name === "reference" && same && refUp) { route = next; return; }
  if (next.name === "session" && !ses) { location.replace("#practice"); return; }
  if (next.name === "results" && !last) { location.replace("#practice"); return; }
  if (!same) scrolls[id(prev)] = scrollY;
  route = next;
  document.body.dataset.r = next.name;
  if (refUp && next.name !== "reference") { attempt(() => window.RefUI.unmount()); refUp = false; }
  Hero.stop(); miniArt();
  const T0 = next.name === "today", view = $("view");
  $("today").hidden = !T0; view.hidden = T0;
  document.querySelectorAll("#tabs a").forEach((a, i) => i === TABOF[next.name] ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  $("tabs").style.setProperty("--i", TABOF[next.name]);
  $("top").className = "top" + (next.name === "eq" ? " d-" + eqById.get(next.arg).d : "");
  document.title = T0 ? "Datum" : (next.name === "eq" ? eqById.get(next.arg).n : next.name === "lesson" ? lsById.get(next.arg).t : next.name === "progress" ? DOM[next.arg] : TITLES[next.name]) + " | Datum";
  if (T0) { view.textContent = ""; renderToday(); }
  else if (next.name === "reference") {
    view.innerHTML = `<div class="page"><div class="wrap"><h1 tabindex="-1">Reference</h1></div><div id="refRoot"></div></div>`;
    if (window.RefUI) try { refUp = true; window.RefUI.mount($("refRoot"), { tex, hash: n => { refHashes.add(n); location.hash = n; } }); }
    catch (e) { console.warn("Reference screen failed", e); $("refRoot").innerHTML = `<div class="wrap"><div class="empty">The reference tables could not be shown. The rest of the app still works.</div></div>`; }
    else $("refRoot").innerHTML = `<div class="wrap"><div class="empty">The reference tables did not load. Reload the page to try again.</div></div>`;
  } else {
    view.innerHTML = SCREENS[next.name](next.arg);
    hydrate(view);
    attempt(() => AFTER[next.name] && AFTER[next.name](next.arg));
  }
  if (!same) {
    const back = scrolls[id(next)];
    scrollTo(0, navBack && back ? back : 0);
    if (!quiet && prev.name) { const h = (T0 ? $("today") : view).querySelector("h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  }
  navBack = false;
}
let navBack = false;
addEventListener("popstate", () => { navBack = !clicked; clicked = false; });
let clicked = false;
addEventListener("hashchange", () => show());

/* ---------- today ---------- */
const factOf = n => FX[((n - DAY0) % FX.length + FX.length) % FX.length];
let shown = null; /* {f, n} n = day number, or null for an extra fact */
const Hero = {
  h: null,
  start(d, seed) {
    if (!window.Art || !window.Art.mount) return;
    try {
      if (this.h && this.h.set) this.h.set({ domain: d, seed });
      else this.h = window.Art.mount($("art"), { domain: d, seed, still: calm() });
      const c = this.h && this.h.caption; $("artCap").textContent = c || ""; $("artCap").hidden = !c;
    } catch (e) { console.warn("Art failed", e); }
  },
  stop() { if (this.h) attempt(() => this.h.destroy()); this.h = null; }
};
const SHARE_IC = '<svg viewBox="0 0 24 24" class="i" aria-hidden="true"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 12.5V20h14v-7.5"/></svg>';
function shareBtn(t, id, cls = "") { return `<button class="${cls}" data-act="share" data-t="${t}" data-id="${esc(id)}" aria-label="Share this fact">${SHARE_IC}${cls.includes("sq") ? "" : "<span>Share this fact</span>"}</button>`; }
/* The installed app opens the phone's share sheet. Inside Claude that is not available, so the text is copied. */
async function shareFact(b) {
  const q = b.dataset.t === "q" && ITEMS.get(b.dataset.id), f = !q && FX.find(f => f.id === b.dataset.id);
  if (!q && !f) return;
  const text = q ? `${q.ref.q}\n\n${q.ref.o[0]}. ${q.ref.w[0]}` : `${f.h}\n\n${f.b}`;
  const url = /github\.io$/.test(location.hostname) ? location.href.split("#")[0] : "";
  if (navigator.share && url) { try { await navigator.share({ text, url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  let ok = false; try { await navigator.clipboard.writeText(text + (url ? "\n\n" + url : "")); ok = true; } catch (e) {}
  let t = $("toast"); if (!t) { t = document.createElement("p"); t.id = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
  t.textContent = ok ? "Copied. Paste it anywhere." : "Copying is blocked here."; t.hidden = false;
  clearTimeout(shareFact.t); shareFact.t = setTimeout(() => t.hidden = true, 2200);
}
function saveBtn(id, cls = "") { const on = S.saved[id] && S.saved[id].on; return `<button class="${cls} star" data-act="saveFact" data-id="${esc(id)}" aria-pressed="${!!on}" aria-label="Save this fact">${ic("save")}</button>`; }
function renderPoster(anim) {
  const box = $("poster");
  if (!FX.length) { box.hidden = true; return; }
  if (!shown || (shown.n && shown.n !== today())) shown = { f: factOf(today()), n: today() };
  const { f, n } = shown;
  box.className = "poster d-" + f.d;
  $("factDate").textContent = n ? dayName(n) : "Another fact";
  $("factHead").textContent = f.h; $("factBody").textContent = f.b;
  $("factActs").innerHTML = `<button class="btn primary" data-act="another" aria-label="Another fact">Another</button><a class="btn" href="#facts">Past facts</a>${shareBtn("f", f.id, "btn sq")}${saveBtn(f.id, "btn sq")}`;
  if (!S.seen[f.id]) stamp("seen", f.id, {});
  if (anim) for (const id of ["factHead", "factBody"]) { const e = $(id); e.classList.remove("swap"); void e.offsetWidth; e.classList.add("swap"); }
  Hero.start(f.d, n ? n : hash(f.id));
}
const eqOfDay = () => EQ.length ? EQ[hash("eq" + dayKey(today())) % EQ.length] : null;
function renderToday() { renderPoster(); renderTodayRest(); }
function renderTodayRest() {
  const due = dueKeys().length, any = Object.keys(S.items).length, st = streak(), n = today(), sug = suggestion(), e = eqOfDay();
  const wd = numDate(n).getDay(), week = Array.from({ length: 7 }, (_, i) => n - wd + i);
  let h = `<div class="wrap">`;
  if (!FX.length) h += `<div class="page"><h1>Today</h1></div>`;
  h += `<div class="duo">`;
  if (ses && ses.log.length) h += `<div class="next"><h2>Session in progress</h2><p>${ses.log.length} of ${ses.q.length} answered.${due ? ` ${due} more due for review.` : ""}</p><button class="btn primary" data-act="resume">Resume</button></div>`;
  else if (due) h += `<div class="next"><h2>Due for review: ${due}</h2><p>${due > 20 ? "The 20 oldest come first." : due === 1 ? "Clear it before it fades." : "Clear these before they fade."}</p><button class="btn primary" data-act="review">Start review</button></div>`;
  else if (ITEMS.size) h += `<div class="next"><h2>${any ? "Nothing due today" : "Start your first session"}</h2><p>${any ? "Add something new to the schedule." : "Ten mixed questions. Each one comes back on a widening schedule."}</p><button class="btn primary" data-act="fresh">${any ? "Learn 10 new" : "Start 10"}</button></div>`;
  h += `<div class="week"><div class="n"><b>${st}</b><span>day<br>streak</span></div><ol aria-label="Days studied this week">${week.map((k, i) => { const on = S.days[dayKey(k)]; return `<li class="${on ? "on" : ""} ${k === n ? "now" : ""}" aria-label="${dayName(k, { weekday: "long" })}${on ? ", studied" : ""}">${"SMTWTFS"[i]}</li>`; }).join("")}</ol></div></div>`;
  if (sug && any) h += `<div class="next d-${sug.d}"><h2>Work on next: ${esc(sug.s)}</h2><p>${esc(sug.why)}</p><button class="btn" data-act="topic" data-d="${sug.d}" data-s="${esc(sug.s)}">Practice</button></div>`;
  if (e) h += `<section class="sec"><h2>Equation of the day</h2><div class="eqday d-${e.d}"><a class="big" data-fit href="#eq-${esc(e.id)}" aria-label="Open ${esc(e.n)}">${T(e.tex, true)}</a><div class="txt"><h3>${esc(e.n)}</h3><p>${esc(e.what)}</p><a class="btn" href="#eq-${esc(e.id)}">Open equation</a></div></div></section>`;
  const tiles = DK.filter(d => keysIn(d).length);
  if (tiles.length) h += `<section class="sec"><h2>Your library</h2><div class="tiles">${tiles.map(d => {
    const it = keysIn(d), x = stats(it);
    return `<a class="tile d-${d}" href="#progress-${d}"><span class="hd"><h3>${DOM[d]}</h3>${domIcon(d)}</span><span>${cells(it, 1.9)}<span class="st">${x.seen} of ${x.all} seen<br>${x.solid} solid</span></span></a>`;
  }).join("")}</div>${KEY}</section>`;
  h += `<p class="foot" id="syncLine">${esc(Sync.line())}</p></div>`;
  $("todayRest").innerHTML = h;
  hydrate($("todayRest"));
}
const KEY = `<p class="key"><svg viewBox="0 0 106 14" aria-hidden="true">${[.15, ...TONE].map((o, i) => `<rect x="${i * 15}" width="13" height="14" fill="currentColor" opacity="${o}"/>`).join("")}</svg>One cell per item, unseen to solid</p>`;

/* ---------- screens ---------- */
const page = (title, body, extra = "") => `<div class="page">${extra}<div class="wrap"><h1 tabindex="-1">${esc(title)}</h1>${body}</div></div>`;
const SCREENS = {}, AFTER = {};
let factTab = "days";
SCREENS.facts = () => {
  const n = today(), rows = [];
  if (FX.length) {
    if (factTab === "days") for (let k = n; k > n - 7 && k >= Math.min(DAY0, n); k--) rows.push([factOf(k), k === n ? "Today" : k === n - 1 ? "Yesterday" : dayName(k)]);
    else if (factTab === "saved") for (const [id] of Object.entries(S.saved).filter(x => x[1].on).sort((a, b) => b[1].t - a[1].t)) { if (fxById.has(id)) rows.push([fxById.get(id), ""]); }
    else for (const [id] of Object.entries(S.seen).sort((a, b) => b[1].t - a[1].t)) if (fxById.has(id)) rows.push([fxById.get(id), ""]);
  }
  const seen = Object.keys(S.seen).filter(i => fxById.has(i)).length;
  const tabs = [["days", "Last 7 days"], ["saved", "Saved"], ["all", "All seen"]];
  return page("Facts", `<p class="mute" style="margin-bottom:16px">${seen} of ${FX.length} collected.</p>
    <div class="seg" role="group" aria-label="Which facts">${tabs.map(([k, t]) => `<button data-act="factTab" data-k="${k}" aria-pressed="${factTab === k}">${t}</button>`).join("")}</div>
    ${rows.length ? `<div class="factlist">${rows.map(([f, w]) => `<article class="fact fld d-${f.d}">${w ? `<p class="when">${esc(w)}</p>` : ""}<h3>${esc(f.h)}</h3><p>${esc(f.b)}</p>${saveBtn(f.id, "iconbtn")}</article>`).join("")}</div>`
      : `<div class="empty" style="margin-top:18px"><h3>No saved facts yet</h3><p>Tap the bookmark on any fact and it is kept here.</p><a class="btn" href="#today">Go to today's fact</a></div>`}`, BACK("today", "Today"));
};
const BACK = (h, t) => `<div class="wrap"><a class="back" href="#${h}">${ic("left")}${t}</a></div>`;
SCREENS.progress = d => {
  const it = keysIn(d), x = stats(it);
  return page(DOM[d], `<p class="mute">${x.seen} of ${x.all} seen, ${x.solid} solid. An item is solid once you get it right after a gap of 3 days.</p>${KEY}
    <div class="ls d-${d}" style="margin-top:14px">${subsOf(d).map(s => {
      const a = keysIn(d, s), y = stats(a), ln = LS.filter(l => l.d === d && l.s === s);
      return a.length ? `<div class="prow"><div><b>${esc(s)}</b><small>${y.seen} of ${y.all} seen${y.n ? `, ${Math.round(100 * y.c / y.n)}% right` : ""}${ln.length ? `, ${plural(ln.length, "lesson")}` : ""}</small></div><button class="btn" data-act="topic" data-d="${d}" data-s="${esc(s)}" aria-label="Practice ${esc(s)}">Practice</button>${cells(a, 14)}</div>` : "";
    }).join("")}</div>`, BACK("today", "Today"));
};

/* ---------- practice setup ---------- */
const PREF0 = { d: DK.slice(), s: [], l: 0, k: ["w", "f", "q", "r", "n"], n: 10 };
let pref = { ...PREF0 };
/* Quick facts and Cool facts are ordinary questions under their own subtopics, each with its own switch. */
const kindOf = i => i.s === "Quick facts" ? "f" : i.s === "Cool facts" ? "w" : i.kind === "q" && isSum(i.ref) ? "n" : i.kind;
/* a four-choice question that is really a calculation: numeric answer, and at least two numbers given */
function isSum(q) { return /^[−-]?\d/.test(q.o[0]) && (q.q.match(/\d+(\.\d+)?/g) || []).length >= 2; }
const KINDS = [["w", "Cool facts", "Surprising things worth sharing. Each answer has a Share button."], ["f", "Quick facts", "Short general knowledge: names, numbers, records and discoveries."], ["q", "Concept questions", "Four choices, with the reason each one is right or wrong."], ["r", "Equation recall", "See the name, write the equation from memory, grade yourself."], ["n", "Number problems", "Calculations. Most use fresh numbers each time and take a typed answer, within 2%."]];
const subKey = i => i.d + ":" + i.s;
const pool = () => [...ITEMS.values()].filter(i => pref.d.includes(i.d) && pref.k.includes(kindOf(i)) && (!pref.l || i.l === pref.l) && (!pref.s.some(x => x.startsWith(i.d + ":")) || pref.s.includes(subKey(i))));
SCREENS.practice = () => {
  const have = new Set([...ITEMS.values()].map(kindOf)), doms = DK.filter(d => keysIn(d).length);
  if (!ITEMS.size) return page("Practice", `<div class="empty"><h3>The questions did not load</h3><p>Reload the page to try again. Your progress is safe.</p></div>`);
  return page("Practice", `
  ${ses && ses.log.length ? `<div class="resume"><div><h3>Session in progress</h3><p class="mute">${ses.log.length} of ${ses.q.length} answered. Finished answers are already saved.</p></div><div><button class="btn primary" data-act="resume">Resume</button><button class="btn" data-act="discard">Discard</button></div></div>` : ""}
  <div class="setup"><div class="setgrid">
    <section><h2 class="vh">Subjects</h2><div class="pick">${doms.map(d => `<button class="d-${d}" data-act="pickD" data-d="${d}" aria-pressed="${pref.d.includes(d)}"><span class="r">${domIcon(d) || "<span></span>"}${ic("check", "ck")}</span>${DOM[d]}</button>`).join("")}</div>
      <details class="topics" id="topics" style="margin-top:14px"><summary>Topics <span id="topicSum"></span></summary><div id="topicList"></div></details></section>
    <section style="display:grid;gap:26px"><div><h2>Level</h2><div class="seg" role="group" aria-label="Level">${[[0, "All"], [1, "Basics"], [2, "Core"], [3, "Advanced"]].map(([v, t]) => `<button data-act="pickL" data-v="${v}" aria-pressed="${pref.l === v}">${t}</button>`).join("")}</div></div>
      <div><h2>Length</h2><div class="seg" role="group" aria-label="Number of questions">${[5, 10, 20].map(v => `<button data-act="pickN" data-v="${v}" aria-pressed="${pref.n === v}">${v}</button>`).join("")}</div></div></section>
    <section><h2>Kinds</h2><div class="kinds">${KINDS.filter(k => have.has(k[0])).map(([k, t, s]) => `<button role="checkbox" data-act="pickK" data-k="${k}" aria-checked="${pref.k.includes(k)}"><span class="bx">${ic("check")}</span><b>${t}</b><small>${s}</small></button>`).join("")}</div></section>
  </div></div>
  <div class="go"><p id="poolLine" aria-live="polite"></p><button class="btn primary wide" id="goBtn" data-act="start"></button></div>`);
};
AFTER.practice = () => { topicChips(); poolLine(); };
function topicChips() {
  $("topicList").innerHTML = DK.filter(d => pref.d.includes(d) && keysIn(d).length).map(d => `<div class="d-${d}"><h3>${DOM[d]}</h3><div class="chips">${subsOf(d).filter(s => keysIn(d, s).length).map(s => `<button class="chip d-${d}" data-act="pickS" data-s="${esc(d + ":" + s)}" aria-pressed="${pref.s.includes(d + ":" + s)}">${esc(s)}</button>`).join("")}</div></div>`).join("") || `<p class="mute">Choose a subject first.</p>`;
}
function poolLine() {
  const p = pool(), due = p.filter(i => isDue(S.items[i.key])).length, fresh = p.filter(i => !S.items[i.key]).length, n = Math.min(pref.n, p.length);
  const names = pref.s.map(x => x.split(":").slice(1).join(":"));
  $("topicSum").textContent = names.length ? (names.length > 2 ? names.length + " chosen" : names.join(", ")) : "All";
  $("poolLine").textContent = p.length ? `${p.length} match: ${due} due, ${fresh} new` : "Nothing matches. Turn on another subject, level or kind.";
  const b = $("goBtn"); b.disabled = !n; b.textContent = n ? `Start ${plural(n, "question")}` : "Start";
  store.set(PREFK, { ...pref, v: 3 });
}

/* ---------- building a session: due first, then unseen, then the rest ---------- */
let ses = null, last = null;
/* Facts lead: when several kinds are on, a session is about 30% cool facts, 40% quick facts, 20% concepts, 10% equations and numbers. */
const MIX = { w: 3, f: 4, q: 2, r: .5, n: .5 };
function build(items, n) {
  const by = {};
  for (const i of items) (by[kindOf(i)] ||= []).push(i);
  const kinds = Object.keys(by), sum = kinds.reduce((t, k) => t + MIX[k], 0);
  const share = kinds.map(k => ({ k, want: n * MIX[k] / sum, x: Math.random() / 100 }));
  share.forEach(q => { by[q.k] = rank(by[q.k]); q.got = Math.min(Math.floor(q.want + 1e-9), by[q.k].length); });
  let left = Math.min(n, items.length) - share.reduce((t, q) => t + q.got, 0);
  while (left > 0) { const q = share.filter(q => q.got < by[q.k].length).sort((a, b) => (b.want - b.got + b.x) - (a.want - a.got + a.x))[0]; if (!q) break; q.got++; left--; }
  return shuffle(share.flatMap(q => by[q.k].slice(0, q.got)));
}
/* due first, then unseen, then the rest */
function rank(items) {
  const due = [], fresh = [], rest = [];
  for (const i of shuffle(items)) { const r = S.items[i.key]; (!r ? fresh : isDue(r) ? due : rest).push(i); }
  const at = i => S.items[i.key].d + INT[S.items[i.key].b];
  due.sort((a, b) => at(a) - at(b)); rest.sort((a, b) => at(a) - at(b));
  /* do not quiz recall and numbers of one equation in the same short session unless there is nothing else */
  const out = [], used = new Set(), spare = [];
  for (const i of [...due, ...fresh, ...rest]) { const id = i.kind === "q" ? i.key : i.ref.id; if (used.has(id)) spare.push(i); else { used.add(id); out.push(i); } }
  return out.concat(spare);
}
function entry(i) {
  if (i.kind === "q") return { k: i.key, p: shuffle([0, 1, 2, 3]) };
  if (i.kind === "n") return { k: i.key, v: randomInputs(i.ref) };
  return { k: i.key };
}
function begin(items, title) {
  if (!items.length) return;
  ses = { q: items.map(entry), i: 0, log: [], cur: null, title };
  keep(); go("session");
}
const keep = () => store.set(SESK, ses);
function validSession(s) { return isObj(s) && Array.isArray(s.q) && Array.isArray(s.log) && s.q.length > 0 && s.i >= 0 && s.i < s.q.length && s.q.every(e => e && ITEMS.has(e.k)) ? s : null; }

/* ---------- session ---------- */
SCREENS.session = () => {
  const en = ses.q[ses.i], it = ITEMS.get(en.k), e = it.ref;
  const kind = { q: `${esc(it.s)}, ${LEVEL[it.l] ? LEVEL[it.l].toLowerCase() : "core"}`, r: "Recall the equation", n: `${esc(it.s)}, number problem` }[it.kind];
  const ask = it.kind === "q" ? e.q : it.kind === "r" ? e.n : askText(e, en.v);
  const long = ask.length > 95;
  let work;
  if (it.kind === "q") work = `<div class="opts" id="opts">${en.p.map((o, k) => `<div class="opt" data-o="${o}"><button data-act="opt" data-k="${k}"><span class="k">${k + 1}</span><span>${esc(e.o[o])}</span>${ic("chev", "chev")}</button><div class="why" id="why${k}"><div><p><b></b><span></span></p></div></div></div>`).join("")}</div>`;
  else if (it.kind === "r") work = `<div class="pad" id="work"><p class="mute">Say it or write it down first. Name every symbol, then check yourself.</p></div>`;
  else work = `<div class="pad" id="work"><form id="numForm"><label for="numIn" class="vh">Your answer${e.calc.out[1] ? " in " + esc(e.calc.out[1]) : ""}</label><div class="numrow"><input class="field" id="numIn" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="Answer" enterkeyhint="done" aria-describedby="numErr"><span class="u">${esc(e.calc.out[1])}</span></div>
      <div class="helpers"><button type="button" class="btn" data-act="neg">+/−</button><button type="button" class="btn" data-act="exp">× 10ⁿ</button><button type="button" class="btn" data-act="hint" id="hintBtn">Show the equation</button></div><p class="err" id="numErr" role="alert"></p></form><div id="hintBox"></div></div>`;
  return `<div class="ses d-${it.d}"><div class="ask fld"><div class="bar"><button class="iconbtn" data-act="leave" aria-label="Leave the session. It is kept so you can resume.">${ic("x")}</button><div class="ticks" aria-hidden="true">${ses.q.map((_, k) => `<i class="${ses.log[k] ? (ses.log[k].ok ? "ok" : "no") : k === ses.i ? "now" : ""}"></i>`).join("")}</div><span class="cnt">${ses.i + 1} of ${ses.q.length}</span></div>
    <p class="sub">${kind}</p><h1 tabindex="-1" class="${long ? "long" : ""}">${esc(ask)}</h1>${it.kind === "r" ? `<p class="use">${esc(e.what)}</p>` : ""}</div>
    <div class="ans">${work}<div class="dock" id="dock" ${it.kind === "q" ? "hidden" : ""}>${it.kind === "r" ? `<button class="btn primary wide" data-act="reveal" id="revealBtn">Show the equation</button>` : it.kind === "n" ? `<button class="btn primary wide" data-act="check" id="checkBtn">Check answer</button>` : ""}</div></div></div>`;
};
/* A reload in the middle of an answered question puts the answer back. */
AFTER.session = () => {
  const c = ses.cur; if (!c) return;
  if (c.kind === "q") paintQ(c); else if (c.kind === "r") paintR(c); else if (c.kind === "n") c.done ? paintN(c) : (c.hint && paintHint(), $("numIn").value = c.raw || "");
};
function record(key, ok, more, hinted) {
  const g = grade(key, ok, hinted);
  ses.log.push({ k: key, ok, ...more });
  ses.cur = { ...ses.cur, ...more, ok, g, hinted: !!hinted, done: true };
  const t = document.querySelectorAll(".ticks i")[ses.i]; if (t) t.className = ok ? "ok" : "no";
  keep();
  return ses.cur;
}
function whenText(c) {
  const w = c.g.wait;
  if (!c.ok) return "It comes back today.";
  if (c.hinted) return "Solved with the equation shown, so it stays in its box.";
  const when = w === 0 ? "today" : w === 1 ? "tomorrow" : `in ${w} days`;
  return c.g.to === c.g.from && c.g.to < 5 ? `Not due yet. Next review ${when}.` : `Next review ${when}.`;
}
function dock(c) {
  const { from, to } = c.g, lastOne = ses.i === ses.q.length - 1;
  $("dock").hidden = false;
  $("dock").innerHTML = `<div class="verdict" role="status"><div><b class="${c.ok ? "ok" : "no"}">${c.ok ? "Right" : c.kind === "r" ? "Missed" : "Not quite"}</b>${whenText(c)}</div><span class="boxes" role="img" aria-label="Review box ${to} of 5">${[1, 2, 3, 4, 5].map(b => `<i class="${b <= to ? (b === to && to > from ? "new" : "on") : ""}"></i>`).join("")}</span></div><button class="btn primary wide" id="nextBtn" data-act="next">${lastOne ? "See results" : "Next"}</button>`;
  $("nextBtn").focus({ preventScroll: true });
}
/* concept question */
function pickOpt(k) {
  if (ses.cur && ses.cur.done) return toggleWhy(k);
  const en = ses.q[ses.i], o = en.p[k];
  if (o == null) return;
  ses.cur = { kind: "q", pick: k };
  paintQ(record(en.k, o === 0, { pick: k }));
}
function paintQ(c) {
  const q = ITEMS.get(ses.q[ses.i].k).ref, box = $("opts");
  box.classList.add("done");
  [...box.children].forEach((el, k) => {
    const o = +el.dataset.o, right = o === 0, mine = k === c.pick, b = el.firstElementChild, kEl = el.querySelector(".k");
    el.classList.add(right ? "right" : mine ? "wrong" : "other");
    if (right) kEl.innerHTML = ic("check"); else if (mine) kEl.innerHTML = ic("x");
    el.querySelector("b").textContent = right ? "Why this is right" : "Why not this one";
    el.querySelector(".why span").textContent = q.w[o];
    b.setAttribute("aria-controls", "why" + k); b.setAttribute("aria-expanded", right || mine);
    el.classList.toggle("open", right || mine);
  });
  box.insertAdjacentHTML("beforeend", `<p class="tip">Tap another answer to see why it is wrong.</p>`);
  if (q.s === "Cool facts") box.querySelector(".right .why > div").insertAdjacentHTML("beforeend", shareBtn("q", q.id, "btn share"));
  dock(c);
  bringUp(box.querySelector(c.ok ? ".right" : ".wrong"));
}
function bringUp(el) { if (el) setTimeout(() => { const r = el.getBoundingClientRect(), d = $("dock"), lim = (d && d.getBoundingClientRect().top) || innerHeight; if (r.bottom > lim - 8) el.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" }); }, 200); }
function toggleWhy(k) {
  const el = $("opts") && $("opts").children[k]; if (!el || !el.dataset.o) return;
  const open = el.classList.toggle("open"); el.firstElementChild.setAttribute("aria-expanded", open);
  if (open) bringUp(el);
}
/* equation recall */
const symTable = e => list(e.v).length ? `<table class="sym"><tbody>${e.v.map(([t, m, u]) => `<tr><td>${T(t)}</td><td>${esc(m)}</td><td>${esc(unitOf(u))}</td></tr>`).join("")}</tbody></table>` : "";
function paintR(c) {
  const e = ITEMS.get(ses.q[ses.i].k).ref;
  $("work").innerHTML = `<div class="reveal" id="answer" tabindex="-1" aria-label="The equation"><div class="bigeq" data-fit>${T(e.tex, true)}</div>${symTable(e)}${e.use ? `<p style="margin-top:16px" class="small">${esc(e.use)}</p>` : ""}</div>`;
  hydrate($("work"));
  if (c.done) return dock(c);
  $("dock").innerHTML = `<div class="two"><button class="btn" data-act="self" data-ok="0"><kbd>1</kbd>Missed</button><button class="btn primary" data-act="self" data-ok="1" id="gotBtn"><kbd>2</kbd>Got it</button></div>`;
  $("answer").focus({ preventScroll: true });
}
/* number problem */
function paintHint() {
  const e = ITEMS.get(ses.q[ses.i].k).ref;
  if ($("hintBox").firstChild) return;
  $("hintBox").innerHTML = `<div class="hint reveal"><b>${esc(e.n)}</b><div class="bigeq" data-fit>${T(e.tex, true)}</div>${symTable(e)}</div>`;
  hydrate($("hintBox")); $("hintBtn").disabled = true;
}
function checkNum() {
  const en = ses.q[ses.i], e = ITEMS.get(en.k).ref, raw = $("numIn").value, x = parseNum(raw, e.calc.out[1]);
  if (!Number.isFinite(x)) { $("numErr").textContent = raw.trim() ? `Enter a number${e.calc.out[1] ? " in " + e.calc.out[1] : ""}, such as 1250 or 1.25e3.` : "Type an answer first."; $("numIn").focus(); return; }
  const y = run(e, en.v), hint = !!(ses.cur && ses.cur.hint);
  ses.cur = { kind: "n", hint, raw };
  paintN(record(en.k, close2(x, y), { x, y }, hint));
}
function paintN(c) {
  const en = ses.q[ses.i], e = ITEMS.get(en.k).ref, u = e.calc.out[1];
  const off = c.y ? c.x / c.y : 0, p10 = Math.log10(Math.abs(off)), ten = !c.ok && off && Math.abs(p10 - Math.round(p10)) < .009 && Math.round(p10) !== 0;
  const tip = c.ok ? "" : ten ? `You are ${p10 > 0 ? "high" : "low"} by a factor of 10${Math.abs(Math.round(p10)) > 1 ? [...String(Math.abs(Math.round(p10)))].map(ch => SUP[ch]).join("") : ""}. Check the unit conversion.` : off < 0 && close2(-c.x, c.y) ? "The size is right. The sign is not." : "";
  $("work").innerHTML = `<div class="work reveal"><p class="mute">${c.ok ? "Answer" : `You entered ${fmt(c.x)}. The answer is`}</p><p class="res">${esc(withU(c.y, u))}</p>${tip ? `<p>${tip}</p>` : ""}
    <h2>Worked step</h2><div class="line">${esc(fill(e.calc.sol, en.v))}${e.calc.sol ? `<br>= ${esc(withU(c.y, u))}` : ""}</div>
    <h2>${esc(e.n)}</h2><div class="bigeq" data-fit>${T(e.tex, true)}</div>${symTable(e)}${e.use ? `<p style="margin-top:16px" class="small">${esc(e.use)}</p>` : ""}</div>`;
  hydrate($("work")); dock(c);
}
function next() {
  if (!ses || !ses.cur || !ses.cur.done) return;
  if (ses.i >= ses.q.length - 1) { last = ses; ses = null; store.set(SESK, null); store.set(LASTK, last); location.replace("#results"); return; }
  ses.i++; ses.cur = null; keep();
  show(); scrollTo(0, 0);
  const n = $("numIn"); if (n && matchMedia("(hover:hover)").matches) n.focus(); else $("view").querySelector("h1").focus({ preventScroll: true });
}

/* ---------- results ---------- */
SCREENS.results = () => {
  const log = last.log, ok = log.filter(x => x.ok).length, miss = new Set(log.filter(x => !x.ok).map(x => x.k)).size, by = new Map();
  for (const x of log) { const i = ITEMS.get(x.k), k = subKey(i); if (!by.has(k)) by.set(k, { i, a: [] }); by.get(k).a.push(x.ok); }
  const line = !miss ? "Every one of these moves to a longer gap before you see it again." : `The ${miss === 1 ? "one you missed comes" : miss + " you missed come"} back today.${miss < last.q.length ? " The rest wait longer." : ""}`;
  const rows = [...by.values()].sort((a, b) => a.a.filter(Boolean).length / a.a.length - b.a.filter(Boolean).length / b.a.length);
  return `<div class="score"><div class="wrap"><h1 tabindex="-1">${ok} of ${log.length} right</h1><div class="run" aria-hidden="true">${log.map(x => `<i class="d-${ITEMS.get(x.k).d} ${x.ok ? "" : "no"}"></i>`).join("")}</div><p>${line}</p>
    <div class="acts">${miss ? `<button class="btn primary" data-act="retry">Retry ${miss} missed</button>` : ""}<button class="btn ${miss ? "" : "primary"}" data-act="again">Another ${last.q.length}</button><a class="btn" href="#today">Done</a></div></div></div>
  <div class="wrap pair"><section class="sec"><h2>By topic</h2><ul class="bysub">${rows.map(r => `<li class="d-${r.i.d}"><b>${esc(r.i.s)}</b><span class="pips" aria-hidden="true">${r.a.map(o => `<i class="${o ? "" : "no"}"></i>`).join("")}</span><span class="fr">${r.a.filter(Boolean).length} of ${r.a.length}</span></li>`).join("")}</ul></section>
  <section class="sec log"><h2>Review</h2>${log.map((x, k) => reviewRow(x, last.q[k])).join("")}</section></div>`;
};
function reviewRow(x, en) {
  const i = ITEMS.get(x.k), e = i.ref;
  let head, body;
  if (i.kind === "q") { const o = en.p[x.pick]; head = e.q; body = `<p><b>${esc(e.o[0])}.</b> ${esc(e.w[0])}</p>${x.ok ? "" : `<p><b>Why not ${esc(e.o[o])}?</b> ${esc(e.w[o])}</p>`}`; }
  else if (i.kind === "r") { head = "Recall: " + e.n; body = `<div class="bigeq" data-fit>${T(e.tex, true)}</div><a href="#eq-${esc(e.id)}">Open equation</a>`; }
  else { head = askText(e, en.v); body = `<p><b>${esc(withU(x.y, e.calc.out[1]))}.</b> ${x.ok ? "" : `You entered ${fmt(x.x)}.`}</p><p>${esc(fill(e.calc.sol, en.v))}</p><p><a href="#eq-${esc(e.id)}">Open equation</a></p>`; }
  return `<details><summary><span class="m ${x.ok ? "" : "no"}" role="img" aria-label="${x.ok ? "Right" : "Missed"}">${ic(x.ok ? "check" : "x")}</span><span>${esc(head)}</span>${ic("chev", "chev")}</summary><div class="in">${body}</div></details>`;
}

/* ---------- equations ---------- */
const flt = { d: "", s: "", q: "", star: false };
const starBtn = (e, cls) => `<button class="${cls} star" data-act="star" data-id="${esc(e.id)}" aria-pressed="${!!(S.eq[e.id] && S.eq[e.id].star)}" aria-label="Star ${esc(e.n)}">${ic("star")}</button>`;
const words = q => q.toLowerCase().split(/\s+/).filter(Boolean);
const hits = (q, ...f) => { const t = f.join(" ").toLowerCase(); return words(q).every(w => t.includes(w)); };
SCREENS.equations = () => EQ.length ? page("Equations", `<div class="tools"><input class="field" type="search" id="eqQ" placeholder="Search ${EQ.length} equations" aria-label="Search equations" autocomplete="off" value="${esc(flt.q)}"><select class="field" id="eqS" aria-label="Topic"></select>
   <div class="chips scroll" role="group" aria-label="Subject">${[["", "All"], ...DK.filter(d => EQ.some(e => e.d === d)).map(d => [d, DOM[d]])].map(([d, t]) => `<button class="chip ${d ? "d-" + d : ""}" data-act="eqD" data-d="${d}" aria-pressed="${flt.d === d && !flt.star}">${t}</button>`).join("")}<button class="chip" data-act="eqStar" aria-pressed="${flt.star}">Starred</button></div></div><div id="eqList" aria-live="off"></div>`)
  : page("Equations", `<div class="empty"><h3>The equations did not load</h3><p>Reload the page to try again.</p></div>`);
AFTER.equations = () => {
  if (!EQ.length) return;
  $("eqQ").addEventListener("input", ev => { flt.q = ev.target.value; eqList(); });
  $("eqS").addEventListener("change", ev => { flt.s = ev.target.value; eqList(); });
  eqList();
};
function eqList() {
  const base = EQ.filter(e => (!flt.d || e.d === flt.d) && (!flt.star || (S.eq[e.id] && S.eq[e.id].star)));
  const subs = [...new Map(base.map(e => [e.d + ":" + e.s, e])).values()];
  if (flt.s && !subs.some(e => e.d + ":" + e.s === flt.s)) flt.s = "";
  $("eqS").innerHTML = `<option value="">All topics</option>` + subs.map(e => { const v = e.d + ":" + e.s; return `<option value="${esc(v)}" ${v === flt.s ? "selected" : ""}>${esc(e.s)}</option>`; }).join("");
  const show = base.filter(e => (!flt.s || e.d + ":" + e.s === flt.s) && hits(flt.q, e.n, e.s, DOM[e.d], e.what, list(e.v).map(v => v[1]).join(" ")));
  const g = new Map(); for (const e of [...show].sort((a, b) => DK.indexOf(a.d) - DK.indexOf(b.d))) { const k = e.d + ":" + e.s; if (!g.has(k)) g.set(k, []); g.get(k).push(e); }
  $("eqList").innerHTML = [...g.values()].map(a => `<section class="group d-${a[0].d}"><h2>${esc(a[0].s)}<small>${DOM[a[0].d]}</small></h2><div class="eqs">${a.map(e => `<div class="eqrow"><a href="#eq-${esc(e.id)}"><b>${esc(e.n)}</b><span class="t" data-fit>${T(e.tex)}</span></a>${starBtn(e, "iconbtn")}</div>`).join("")}</div></section>`).join("")
    || `<div class="empty" style="margin-top:24px"><h3>${flt.star && !flt.q ? "No starred equations" : "No match"}</h3><p>${flt.star && !flt.q ? "Tap the star beside an equation to keep it here." : "Try a symbol name, such as stress or viscosity, or clear the filters."}</p><button class="btn" data-act="eqClear">Show all equations</button></div>`;
  hydrate($("eqList"));
}
const calcV = {}, calcAxis = {};
SCREENS.eq = id => {
  const e = eqById.get(id), ins = calcWorks(e) ? inputsOf(e) : [];
  const rel = LS.filter(l => list(l.eq).includes(id)), sibs = EQ.filter(x => x.d === e.d && x.s === e.s && x.id !== id).slice(0, 5);
  if (ins.length && !calcV[id]) calcV[id] = Object.fromEntries(ins.map(i => [i.k, i.def]));
  return `<div class="d-${e.d}"><div class="eqhero fld"><div class="in"><div><a class="back" href="#equations">${ic("left")}Equations</a><h1 tabindex="-1">${esc(e.n)}</h1><p class="sub">${esc(e.s)}</p></div><div class="eq" data-fit>${T(e.tex, true)}</div><div class="acts"><button class="btn primary" data-act="practiceEq" data-id="${esc(id)}">Practice this</button>${starBtn(e, "btn sq")}</div></div></div>
  <div class="wrap detail"><div class="col">${e.what ? `<section><h2>What it says</h2><p>${esc(e.what)}</p></section>` : ""}${e.use ? `<section><h2>When to trust it</h2><p>${esc(e.use)}</p></section>` : ""}${list(e.v).length ? `<section><h2>Symbols</h2>${symTable(e)}</section>` : ""}</div>
  <div class="col">${ins.length ? `<section class="calc"><h2 style="margin:0">Calculator</h2><div class="out" aria-live="polite"><span>${esc(outName(e))}</span><b id="calcOut"></b><span id="calcNote"></span></div>
    <div style="display:grid;gap:10px">${ins.map(i => `<div class="inp"><label for="ci-${esc(i.k)}">${esc(inLabel(e, i))} ${T(i.t)}</label><input class="field" id="ci-${esc(i.k)}" data-ci="${esc(i.k)}" inputmode="decimal" autocomplete="off"><span class="u">${esc(i.u)}</span><input type="range" min="0" max="1000" data-cr="${esc(i.k)}" aria-label="${esc(nameOf(e, i))} slider"></div>`).join("")}</div>
    <figure class="plot"><figcaption>${ins.length > 1 ? `Plot against ${ins.map(i => `<button class="chip" data-act="axis" data-k="${esc(i.k)}" aria-label="${esc(nameOf(e, i))}">${T(i.t)}</button>`).join("")}` : ""}</figcaption><div id="plot"></div></figure><div><button class="btn" data-act="calcReset">Reset values</button></div></section>` : ""}
    ${rel.length ? `<section><h2>Lessons that use it</h2>${rel.map(lessonRow).join("")}</section>` : ""}
    ${sibs.length ? `<section><h2>More in ${esc(e.s)}</h2>${sibs.map(x => `<a class="hit" href="#eq-${esc(x.id)}"><b>${esc(x.n)}</b></a>`).join("")}</section>` : ""}</div></div></div>`;
};
const toR = (i, x) => 1000 * (isLog(i) ? Math.log(Math.max(x, i.lo) / i.lo) / Math.log(i.hi / i.lo) : (x - i.lo) / (i.hi - i.lo));
const fromR = (i, r) => { const s = i.hi - i.lo, x = isLog(i) ? i.lo * (i.hi / i.lo) ** (r / 1000) : i.lo + s * r / 1000; const whole = [i.def, i.lo, i.hi].every(Number.isInteger) && s <= 12; return whole ? Math.round(x) : Math.abs(x) < s * 1e-6 ? 0 : sig(x, 3); };
const raw = x => Math.abs(x) >= 1e6 || (x !== 0 && Math.abs(x) < 1e-3) ? x.toExponential().replace("e+", "e") : String(x);
AFTER.eq = id => {
  const e = eqById.get(id); if (!calcWorks(e)) return;
  const ins = inputsOf(e), v = calcV[id];
  if (!calcAxis[id]) calcAxis[id] = ins[0].k;
  const paint = skip => {
    for (const i of ins) {
      const a = document.querySelector(`[data-ci="${i.k}"]`), r = document.querySelector(`[data-cr="${i.k}"]`);
      if (a !== skip) a.value = raw(v[i.k]);
      if (r !== skip) r.value = Math.min(1000, Math.max(0, toR(i, v[i.k])));
      r.setAttribute("aria-valuetext", fmt(v[i.k]) + " " + i.u);
    }
    const y = run(e, v), out = ins.filter(i => v[i.k] < i.lo || v[i.k] > i.hi);
    $("calcOut").classList.remove("stale");
    $("calcOut").textContent = Number.isFinite(y) ? withU(y, e.calc.out[1]) : "No result";
    $("calcNote").textContent = !Number.isFinite(y) ? "These values do not give a real answer." : out.length ? `${nameOf(e, out[0])} is outside the usual range of ${fmt(out[0].lo)} to ${fmt(out[0].hi)}.` : "";
    plot(e, ins, v, y);
  };
  $("view").querySelectorAll("[data-ci]").forEach(a => {
    a.addEventListener("input", () => { const i = ins.find(z => z.k === a.dataset.ci), x = parseNum(a.value, i.u); if (Number.isFinite(x)) { v[i.k] = x; a.removeAttribute("aria-invalid"); paint(a); } else { a.setAttribute("aria-invalid", "true"); $("calcOut").classList.add("stale"); $("calcNote").textContent = `Enter a number for ${nameOf(e, i)}.`; } });
    a.addEventListener("change", () => { a.removeAttribute("aria-invalid"); paint(); });
  });
  $("view").querySelectorAll("[data-cr]").forEach(r => r.addEventListener("input", () => { const i = ins.find(z => z.k === r.dataset.cr); v[i.k] = fromR(i, +r.value); paint(r); }));
  AFTER.eq.paint = paint; paint();
};
function plot(e, ins, v, y) {
  const i = ins.find(z => z.k === calcAxis[e.id]) || ins[0], box = $("plot");
  document.querySelectorAll("[data-act=axis]").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === i.k));
  /* Straight axes by default, so a proportional law looks straight. Log axes only for ranges of many decades. */
  const W = Math.max(280, Math.min(560, box.clientWidth || 340)), H = 210, L = 4, R = 4, Tp = 24, B = 26, pts = [], lx = i.lo > 0 && i.hi / i.lo >= 2000;
  const at = x => lx ? Math.log(x / i.lo) / Math.log(i.hi / i.lo) : (x - i.lo) / (i.hi - i.lo);
  for (let k = 0; k <= 100; k++) { const x = lx ? i.lo * (i.hi / i.lo) ** (k / 100) : i.lo + (i.hi - i.lo) * k / 100, z = run(e, { ...v, [i.k]: x }); if (Number.isFinite(z)) pts.push([k / 100, z]); }
  if (pts.length < 2) { box.textContent = ""; return; }
  let lo = Math.min(...pts.map(p => p[1])), hi = Math.max(...pts.map(p => p[1]));
  const ly = lo > 0 && hi / lo >= (lx ? 100 : 1e5);
  if (!ly) { if (lo > 0 && lo < hi * .6) lo = 0; if (hi < 0 && hi > lo * .6) hi = 0; }
  if (hi - lo <= Math.abs(hi) * 1e-9) { const m = Math.abs(hi) * .5 || 1; lo -= m; hi += m; }
  const X = f => L + f * (W - L - R), Y = z => H - B - (ly ? Math.log(z / lo) / Math.log(hi / lo) : (z - lo) / (hi - lo)) * (H - B - Tp);
  const f0 = at(v[i.k]), on = f0 >= 0 && f0 <= 1 && Number.isFinite(y) && y >= lo && y <= hi, u = e.calc.out[1] || "";
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(e.n)}: ${esc(u)} against ${esc(nameOf(e, i))}, from ${fmt(i.lo)} to ${fmt(i.hi)} ${esc(i.u)}"><path class="ax" d="M${L} ${H - B}H${W - R}"/><path class="ax" d="M${L} ${Tp}H${W - R}" stroke-dasharray="2 5"/><path class="ln" d="M${pts.map(p => X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join("L")}"/>${on ? `<circle class="dt" cx="${X(f0).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="7"/>` : ""}
    <text x="${L}" y="${Tp - 8}">${fmt(hi, 3)} ${esc(u)}${ly ? ", log scale" : ""}</text><text x="${L}" y="${H - 6}">${fmt(i.lo, 3)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${fmt(i.hi, 3)} ${esc(i.u)}${lx ? ", log scale" : ""}</text>${lo ? `<text x="${L}" y="${H - B - 8}">${fmt(lo, 3)}</text>` : ""}</svg>`;
}

/* ---------- learn ---------- */
let learnD = "";
const isRead = l => !!(S.lessons[l.id] && S.lessons[l.id].read);
const lessonRow = l => `<a class="lrow d-${l.d}" href="#lesson-${esc(l.id)}"><span class="rd ${isRead(l) ? "on" : ""}" ${isRead(l) ? 'role="img" aria-label="Read"' : ""}>${ic("check")}</span><span><b>${esc(l.t)}</b><small>${LEVEL[l.l] || "Core"}</small></span></a>`;
SCREENS.learn = () => {
  if (!LS.length) return page("Learn", `<div class="empty"><h3>The lessons did not load</h3><p>Reload the page to try again.</p></div>`);
  const ls = LS.filter(l => !learnD || l.d === learnD), g = new Map();
  for (const l of [...ls].sort((a, b) => DK.indexOf(a.d) - DK.indexOf(b.d))) { const k = l.d + ":" + l.s; if (!g.has(k)) g.set(k, []); g.get(k).push(l); }
  const read = LS.filter(isRead).length;
  return page("Learn", `<p class="mute" style="margin-bottom:14px">${read} of ${LS.length} lessons read. Each takes about two minutes.</p><div class="chips scroll" role="group" aria-label="Subject">${[["", "All"], ...DK.filter(d => LS.some(l => l.d === d)).map(d => [d, DOM[d]])].map(([d, t]) => `<button class="chip ${d ? "d-" + d : ""}" data-act="learnD" data-d="${d}" aria-pressed="${learnD === d}">${t}</button>`).join("")}</div>
  <div class="lgroups">${[...g.values()].map(a => `<section class="group"><h2>${esc(a[0].s)}<small>${DOM[a[0].d]}</small></h2><div>${a.map(lessonRow).join("")}</div></section>`).join("")}</div>`);
};
SCREENS.lesson = id => {
  const l = lsById.get(id), eqs = list(l.eq).map(x => eqById.get(x)).filter(Boolean), nx = LS[(LS.indexOf(l) + 1) % LS.length], n = keysIn(l.d, l.s).length;
  return `<div class="d-${l.d}"><div class="lhero fld"><div class="art"><canvas id="lart" aria-hidden="true"></canvas></div><div class="tx"><a class="back" href="#learn">${ic("left")}Learn</a><h1 tabindex="-1">${esc(l.t)}</h1><p class="sub">${esc(l.s)}, ${(LEVEL[l.l] || "Core").toLowerCase()}</p></div></div>
  <div class="wrap read"><div class="prose">${l.b.map(p => `<p>${esc(p)}</p>`).join("")}</div><aside>${l.key ? `<div class="keyp fld"><h2>Takeaway</h2><p>${esc(l.key)}</p></div>` : ""}
  ${eqs.length ? `<section><h2>Equations</h2>${eqs.map(e => `<div class="eqrow"><a href="#eq-${esc(e.id)}"><b>${esc(e.n)}</b><span class="t" data-fit>${T(e.tex)}</span></a>${starBtn(e, "iconbtn")}</div>`).join("")}</section>` : ""}
  <div class="lend"><button class="btn ${isRead(l) ? "" : "primary"}" data-act="read" data-id="${esc(id)}" aria-pressed="${isRead(l)}">${isRead(l) ? ic("check") + "Read" : "Mark as read"}</button>${n ? `<button class="btn" data-act="quiz" data-id="${esc(id)}">Quiz me on this</button>` : ""}</div>
  ${nx && nx !== l ? `<section class="sec"><h2>Next lesson</h2>${lessonRow(nx)}</section>` : ""}</aside></div></div>`;
};
let mini = null;
function miniArt(d, seed) {
  if (mini) attempt(() => mini.destroy()); mini = null;
  const c = d && $("lart"); if (!c) return;
  if (window.Art && window.Art.mount) mini = attempt(() => window.Art.mount(c, { domain: d, seed, still: true }), null);
  if (!mini) c.closest(".art").style.visibility = "hidden";
}
AFTER.lesson = id => miniArt(lsById.get(id).d, hash(id));

/* ---------- search ---------- */
function openSearch() { const d = $("search"); if (d.open) return; d.showModal ? d.showModal() : d.setAttribute("open", ""); $("searchIn").value = ""; runSearch(); $("searchIn").focus(); }
const closeSearch = () => { const d = $("search"); d.close ? d.close() : d.removeAttribute("open"); };
function runSearch() {
  const q = $("searchIn").value.trim(), out = $("searchOut");
  if (q.length < 2) { out.innerHTML = `<p class="mute" style="padding:18px 0">Type at least two letters. Try “modulus”, “diffusion” or “pH”.</p>`; return; }
  const rank = (arr, name) => arr.sort((a, b) => hits(q, name(b)) - hits(q, name(a)));
  const eqs = rank(EQ.filter(e => hits(q, e.n, e.s, e.what, list(e.v).map(v => v[1]).join(" "))), e => e.n).slice(0, 12);
  const ls = rank(LS.filter(l => hits(q, l.t, l.s, l.key, l.b.join(" "))), l => l.t).slice(0, 10);
  const fs = FX.filter(f => S.seen[f.id] && hits(q, f.h, f.b)).slice(0, 10);
  const refs = window.RefUI ? [
    ...list(window.ELEMENTS).filter(e => hits(q, e[2]) || e[1].toLowerCase() === q.toLowerCase()).slice(0, 6).map(e => ["ref-elements-" + e[1], e[2], `Element ${e[0]}, ${e[1]}, ${e[3]} g/mol`]),
    ...list(window.CONSTANTS).filter(c => hits(q, c[0])).slice(0, 6).map(c => ["ref-constants", c[0], `${c[2]} ${c[3]}`]),
    ...list(window.MATERIALS).filter(m => hits(q, m.n)).slice(0, 6).map(m => ["ref-materials", m.n, [m.rho != null && `${m.rho} g/cc`, m.E != null && `E ${m.E} GPa`, m.S != null && `strength ${m.S} MPa`].filter(Boolean).join(", ")])] : [];
  const sec = (t, a, f) => a.length ? `<h2>${t}</h2>${a.map(f).join("")}` : "";
  out.innerHTML = sec("Equations", eqs, e => `<a class="hit d-${e.d}" href="#eq-${esc(e.id)}"><b>${esc(e.n)}</b><span>${esc(e.what)}</span></a>`) + sec("Lessons", ls, l => `<a class="hit" href="#lesson-${esc(l.id)}"><b>${esc(l.t)}</b><span>${esc(l.key)}</span></a>`) + sec("Reference", refs, r => `<a class="hit" href="#${esc(r[0])}"><b>${esc(r[1])}</b><span>${esc(r[2])}</span></a>`) + sec("Facts you have seen", fs, f => `<button class="hit" style="width:100%;text-align:left;border-width:0 0 1px;background:none" data-act="openFact" data-id="${esc(f.id)}"><b>${esc(f.h)}</b><span>${esc(f.b)}</span></button>`)
    || `<p style="padding:18px 0">Nothing found for “${esc(q)}”. Try a shorter word.</p>`;
}

/* ---------- actions ---------- */
const flip = (a, x) => a.includes(x) ? a.filter(y => y !== x) : [...a, x];
const press = (b, on) => b.setAttribute("aria-pressed", on);
let lastItems = null;
const ACT = {
  skip(b, ev) { ev.preventDefault(); $("main").focus(); },
  search: openSearch, closeSearch,
  another() { const left = FX.filter(f => !S.seen[f.id]), from = left.length ? left : FX.filter(f => f !== shown.f); if (!from.length) return; shown = { f: from[Math.floor(Math.random() * from.length)], n: null }; renderPoster(true); const b = document.querySelector("[data-act=another]"); b && b.focus({ preventScroll: true }); },
  openFact(b) { const f = fxById.get(b.dataset.id); closeSearch(); shown = { f, n: null }; if (route.name === "today") { renderPoster(true); scrollTo(0, 0); } else go("today"); },
  share(b) { shareFact(b); },
  saveFact(b) { const id = b.dataset.id, on = !(S.saved[id] && S.saved[id].on); stamp("saved", id, { on }); press(b, on); },
  factTab(b) { factTab = b.dataset.k; show(true); const e = document.querySelector(`[data-k="${factTab}"]`); e && e.focus(); },
  review() { begin(dueKeys().slice(0, 20).map(k => ITEMS.get(k)), "Review"); },
  fresh() { begin(build([...ITEMS.values()].filter(i => !S.items[i.key]).filter((i, _, a) => a.length < 60 || Object.keys(S.items).length > 40 || i.l < 3), 10)); },
  topic(b) { begin(build(keysIn(b.dataset.d, b.dataset.s), 10)); },
  resume() { go("session"); },
  discard() { ses = null; store.set(SESK, null); show(true); },
  pickD(b) { pref.d = flip(pref.d, b.dataset.d); press(b, pref.d.includes(b.dataset.d)); pref.s = pref.s.filter(s => pref.d.includes(s.split(":")[0])); topicChips(); poolLine(); },
  pickS(b) { pref.s = flip(pref.s, b.dataset.s); press(b, pref.s.includes(b.dataset.s)); poolLine(); },
  pickL(b) { pref.l = +b.dataset.v; [...b.parentNode.children].forEach(x => press(x, x === b)); poolLine(); },
  pickN(b) { pref.n = +b.dataset.v; [...b.parentNode.children].forEach(x => press(x, x === b)); poolLine(); },
  pickK(b) { pref.k = flip(pref.k, b.dataset.k); b.setAttribute("aria-checked", pref.k.includes(b.dataset.k)); poolLine(); },
  start() { begin(build(pool(), pref.n)); },
  leave() { if (!ses.log.length) { ses = null; store.set(SESK, null); } go("practice"); },
  opt(b) { pickOpt(+b.dataset.k); },
  reveal() { ses.cur = { kind: "r" }; keep(); paintR(ses.cur); },
  self(b) { const ok = b.dataset.ok === "1"; if (ses.cur && !ses.cur.done) dock(record(ses.q[ses.i].k, ok, {})); },
  hint() { ses.cur = { kind: "n", hint: true, raw: $("numIn").value }; keep(); paintHint(); },
  neg() { const n = $("numIn"); n.value = /^\s*[-−]/.test(n.value) ? n.value.replace(/^\s*[-−]/, "") : "−" + n.value.trimStart(); n.focus(); },
  exp() { const n = $("numIn"); if (!/e/i.test(n.value)) n.value = (n.value.trim() || "1") + "e"; n.focus(); },
  check: checkNum, next,
  retry() { const k = new Set(last.log.filter(x => !x.ok).map(x => x.k)); begin([...k].map(x => ITEMS.get(x))); },
  again() { const d = new Set(last.q.map(x => subKey(ITEMS.get(x.k)))), ks = new Set(last.q.map(x => ITEMS.get(x.k).kind)); begin(build([...ITEMS.values()].filter(i => d.has(subKey(i)) && ks.has(i.kind)), Math.max(5, last.q.length))); },
  eqD(b) { flt.d = b.dataset.d; flt.star = false; flt.s = ""; [...b.parentNode.children].forEach(x => press(x, x === b)); eqList(); },
  eqStar(b) { flt.star = !flt.star; flt.d = ""; flt.s = ""; [...b.parentNode.children].forEach(x => press(x, flt.star ? x === b : x.dataset.d === "")); eqList(); },
  eqClear() { Object.assign(flt, { d: "", s: "", q: "", star: false }); show(true); },
  star(b) { const id = b.dataset.id, on = !(S.eq[id] && S.eq[id].star); stamp("eq", id, { star: on }); press(b, on); },
  practiceEq(b) { const id = b.dataset.id, n = ITEMS.get("n-" + id); begin([ITEMS.get("r-" + id), ...(n ? [n, n, n] : [])]); },
  axis(b) { calcAxis[route.arg] = b.dataset.k; AFTER.eq.paint(); },
  calcReset() { const e = eqById.get(route.arg); for (const i of inputsOf(e)) calcV[e.id][i.k] = i.def; AFTER.eq.paint(); },
  learnD(b) { learnD = b.dataset.d; const x = b.parentNode.scrollLeft; show(true); const n = document.querySelector(`[data-act=learnD][data-d="${learnD}"]`); if (n) { n.parentNode.scrollLeft = x; n.focus({ preventScroll: true }); } },
  read(b) { const id = b.dataset.id, on = !isRead(lsById.get(id)); if (on) S.days[dayKey(today())] = 1; stamp("lessons", id, { read: on }); press(b, on); b.classList.toggle("primary", !on); b.innerHTML = on ? ic("check") + "Read" : "Mark as read"; },
  quiz(b) { const l = lsById.get(b.dataset.id); if (!isRead(l)) stamp("lessons", l.id, { read: true }); begin(build(keysIn(l.d, l.s), 5)); }
};
document.addEventListener("click", ev => {
  if (ev.target.closest("a[href^='#']")) { clicked = true; setTimeout(() => clicked = false, 80); if ($("search").open) closeSearch(); }
  const b = ev.target.closest("[data-act]"); if (!b || b.disabled) return;
  clicked = true; setTimeout(() => clicked = false, 80);
  const f = ACT[b.dataset.act]; if (f) f(b, ev);
});
document.addEventListener("submit", ev => { ev.preventDefault(); if (ev.target.id === "numForm") checkNum(); else if (ev.target.id === "searchForm") { const a = $("searchOut").querySelector(".hit"); if (a) a.click(); } });
$("searchIn").addEventListener("input", runSearch);
$("searchIn").addEventListener("keydown", ev => { if (ev.key === "Escape") { ev.preventDefault(); closeSearch(); } });
$("search").addEventListener("click", ev => { if (ev.target === $("search")) closeSearch(); });
document.addEventListener("input", ev => { if (ev.target.id === "numIn" && ses) { $("numErr").textContent = ""; ses.cur = { ...(ses.cur || {}), kind: "n", raw: ev.target.value }; } });
document.addEventListener("keydown", ev => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  const typing = ev.target.closest && ev.target.closest("input,select,textarea");
  if (ev.key === "/" && !typing && route.name !== "session" && !$("search").open) { ev.preventDefault(); openSearch(); return; }
  if (route.name !== "session" || !ses || typing || $("search").open) return;
  const it = ITEMS.get(ses.q[ses.i].k), done = ses.cur && ses.cur.done, onBtn = ev.target.closest && ev.target.closest("button");
  if (it.kind === "q" && /^[1-4]$/.test(ev.key)) { ev.preventDefault(); pickOpt(+ev.key - 1); }
  else if (it.kind === "r" && ses.cur && !done && /^[12]$/.test(ev.key)) { ev.preventDefault(); document.querySelector(`[data-ok="${ev.key - 1}"]`).click(); }
  else if (ev.key === "Enter" && !onBtn && !ev.repeat) { if (done) { ev.preventDefault(); next(); } else if (it.kind === "r" && !ses.cur) { ev.preventDefault(); ACT.reveal(); } }
});
addEventListener("storage", ev => { if (ev.key === LSK && ev.newValue) { S = merge(S, attempt(() => JSON.parse(ev.newValue), null)); onMerged(); } });
document.addEventListener("visibilitychange", () => { if (document.hidden) { if (ses) keep(); } else if (route.name === "today" && drawn !== today()) { drawn = today(); show(true); } });
let drawn = today();

/* ---------- start ---------- */
loadContent();
indexContent();
S = merge(store.get(LSK), null);
storageOk = store.set(LSK, S);
const p = store.get(PREFK);
if (isObj(p)) pref = { d: list(p.d).filter(d => DOM[d]), s: list(p.s).filter(s => typeof s === "string" && [...ITEMS.values()].some(i => subKey(i) === s)), l: [0, 1, 2, 3].includes(p.l) ? p.l : 0, k: list(p.k).filter(k => "wfqrn".includes(k)), n: [5, 10, 20].includes(p.n) ? p.n : 10 };
/* turn on kinds that did not exist when these choices were saved */
if (isObj(p)) for (const [k, since] of [["f", 2], ["w", 3]]) if ((p.v || 0) < since && !pref.k.includes(k)) pref.k.unshift(k);
ses = validSession(store.get(SESK));
last = validSession(store.get(LASTK));
if (last && last.log.length !== last.q.length) last = null;
loadKatex();
show();
Sync.start();
/* a new version of the page reloads it: carry the open session over even when storage is blocked */
const hot = window.claude && window.claude.hot;
if (hot) attempt(() => {
  hot.snapshot(() => ({ ses, S: storageOk ? null : S }));
  hot.ready(d => { if (!d) return; if (d.S) S = merge(S, d.S); if (!ses && d.ses) ses = validSession(d.ses); if (location.hash === "#session" || route.name === "today") show(true); });
});

/* small surface for tests */
window.Datum = { parseNum, fmt, merge, grade, build, randomInputs, items: ITEMS, state: () => S, session: () => ses };
})();
