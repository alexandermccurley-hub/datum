/* Datum Reference screen: constants, periodic table, materials, molar mass, unit converter.
   window.RefUI.mount(root, {tex, hash}) builds it, RefUI.unmount() removes it.
   All user text reaches the page through textContent. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  /* ---------- small helpers ---------- */
  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    for (const k in props || {}) {
      const v = props[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") n.className = v; else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? "" : v);
    }
    add(n, kids); return n;
  }
  function add(n, kids) { for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false) n.append(k); return n; }
  function svg(tag, attrs, ...kids) { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); kids.forEach(k => n.append(k)); return n; }
  const fill = (n, ...kids) => { n.replaceChildren(); return add(n, kids); };

  // 6 significant figures, plain where readable, otherwise powers of ten. Returns [text, exponent|null].
  function split(x, sig) {
    sig = sig || 6;
    if (!isFinite(x)) return ["out of range", null];
    if (x === 0) return ["0", null];
    const a = Math.abs(x);
    if (a >= 1e-3 && a < 1e7) {
      let s = Number(x.toPrecision(sig));
      s = Math.abs(s) >= 1e-6 ? s.toLocaleString("en-US", { maximumFractionDigits: 12, useGrouping: Math.abs(s) >= 1e4 }) : String(s);
      return [s.replace("-", "−"), null];
    }
    const [m, e] = x.toExponential(sig - 1).split("e");
    return [String(Number(m)).replace("-", "−"), Number(e)];
  }
  function num(x, sig) {                    // DOM version with a real superscript
    const [m, e] = split(x, sig), s = el("span", { class: "rf-num" }, m);
    if (e !== null) s.append(" × 10", el("sup", { text: String(e).replace("-", "−") }));
    return s;
  }
  function readNumber(s) {                  // "1,200", "−3.5", "2e-4", "2 × 10^-4"
    s = String(s).trim().replace(/[−–]/g, "-").replace(/[\s,]/g, "").replace(/[×x*]10\^?/i, "e");
    return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s) ? Number(s) : NaN;
  }
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };

  /* ---------- electron configurations ---------- */
  const ORDER = [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0], [3, 2], [4, 1], [5, 0], [4, 2], [5, 1], [6, 0], [4, 3], [5, 2], [6, 1], [7, 0], [5, 3], [6, 2], [7, 1]];
  const CORE = [[86, "Rn"], [54, "Xe"], [36, "Kr"], [18, "Ar"], [10, "Ne"], [2, "He"]];
  // Observed ground states that break the simple filling order: outer subshells beyond the noble-gas core.
  const ODD = {
    24: "3d5 4s1", 29: "3d10 4s1", 41: "4d4 5s1", 42: "4d5 5s1", 44: "4d7 5s1", 45: "4d8 5s1", 46: "4d10", 47: "4d10 5s1",
    57: "5d1 6s2", 58: "4f1 5d1 6s2", 64: "4f7 5d1 6s2", 78: "4f14 5d9 6s1", 79: "4f14 5d10 6s1",
    89: "6d1 7s2", 90: "6d2 7s2", 91: "5f2 6d1 7s2", 92: "5f3 6d1 7s2", 93: "5f4 6d1 7s2", 96: "5f7 6d1 7s2", 103: "5f14 7s2 7p1"
  };
  function aufbau(Z) {
    const m = {}; let left = Z;
    for (const [n, l] of ORDER) { if (!left) break; const k = Math.min(left, 4 * l + 2); m[n + "spdf"[l]] = k; left -= k; }
    return m;
  }
  function config(Z) {
    const core = CORE.find(c => c[0] < Z), odd = !!ODD[Z];
    let full = aufbau(Z);
    if (odd) { full = aufbau(core[0]); ODD[Z].split(" ").forEach(t => { full[t.slice(0, 2)] = +t.slice(2); }); }
    const by = (a, b) => a[0] - b[0] || "spdf".indexOf(a[1]) - "spdf".indexOf(b[1]);
    const inner = core ? aufbau(core[0]) : {};
    const outer = Object.keys(full).filter(k => !inner[k]).sort(by).map(k => [k, full[k]]);
    const shells = []; Object.keys(full).forEach(k => { shells[k[0] - 1] = (shells[k[0] - 1] || 0) + full[k]; });
    const simple = Object.entries(aufbau(Z)).filter(([k]) => !inner[k]).sort((a, b) => by(a[0], b[0]));
    return { core: core ? core[1] : "", outer, shells: shells.map(s => s || 0), odd, simple, text: (core ? "[" + core[1] + "] " : "") + outer.map(([k, n]) => k + n).join(" ") };
  }
  const block = Z => { if (Z === 2) return "s"; const e = E.byZ[Z]; if (!e) return ""; const g = e[4]; if ((Z >= 57 && Z <= 70) || (Z >= 89 && Z <= 102)) return "f"; if (Z === 71 || Z === 103) return "d"; return g <= 2 ? "s" : g >= 13 ? "p" : "d"; };

  const E = { byZ: {}, bySym: {}, ready: false };
  function loadElements() { if (E.ready) return; (window.ELEMENTS || []).forEach(e => { E.byZ[e[0]] = e; E.bySym[e[1]] = e; }); E.ready = !!(window.ELEMENTS || []).length; }
  // Elements with no standard atomic weight: the table carries a mass number instead.
  const noWeight = Z => Z === 43 || Z === 61 || (Z >= 84 && Z <= 89) || Z >= 93;

  /* ---------- formula parser ---------- */
  const SUB = "₀₁₂₃₄₅₆₇₈₉", SUP = { "⁰": 0, "¹": 1, "²": 2, "³": 3, "⁴": 4, "⁵": 5, "⁶": 6, "⁷": 7, "⁸": 8, "⁹": 9 };
  class FormulaError extends Error { constructor(m, at) { super(m); this.at = at; } }
  function parseFormula(text) {
    loadElements();
    let s = String(text).trim().replace(/[₀-₉]/g, c => SUB.indexOf(c)).replace(/[−–]/g, "-");
    if (!s) throw new FormulaError("Type a formula, for example Ca(OH)2.");
    s = s.replace(/\s*\((aq|s|l|g)\)\s*$/i, "").replace(/\s+/g, "");
    // A trailing charge changes the mass by a few electrons, which is far below the precision here.
    let charge = "";
    s = s.replace(/(\^\{?\d*[+-]\d*\}?|[⁰¹²³⁴-⁹]*[⁺⁻]|\^\{?[+-]?\d+[+-]?\}?|[+-])$/, m => { charge = m.replace(/[\^{}]/g, "").replace(/[⁰¹²³⁴-⁹]/g, c => SUP[c]).replace("⁺", "+").replace("⁻", "-"); return ""; });
    if (/[+\-=→>]/.test(s)) throw new FormulaError("Enter one formula at a time, not a sum or a reaction.");
    // A dot is a hydrate dot unless it is clearly a decimal count, as in La0.7Sr0.3MnO3.
    s = s.replace(/[*•∙⋅]/g, "·").replace(/\./g, (m, i, all) => {
      const before = all.slice(0, i).match(/(^|[^\d])(\d+)$/), after = all.slice(i + 1).match(/^(\d+)(.*)$/);
      if (!after || !before) return "·";
      if (before[2] === "0") return ".";
      if (/^\d*\.?\d*(H2O|D2O|NH3)/.test(all.slice(i + 1))) return "·";
      return ".";
    });
    const parts = s.split("·"), total = {}, read = [];
    const plus = (t, sym, n) => { t[sym] = (t[sym] || 0) + n; };
    parts.forEach((p, pi) => {
      if (!p) throw new FormulaError(pi ? "Nothing follows the hydrate dot." : "Nothing comes before the hydrate dot.");
      const c = p.match(/^(\d+\.?\d*|\.\d+)?(.*)$/), k = c[1] ? Number(c[1]) : 1, body = c[2];
      if (!body) throw new FormulaError("“" + p + "” is only a number. Add an element after it.");
      if (!k) throw new FormulaError("The multiplier cannot be zero.");
      let i = 0;
      const count = () => { const m = body.slice(i).match(/^\d+\.?\d*|^\.\d+/); if (!m) return 1; i += m[0].length; const v = Number(m[0]); if (!v) throw new FormulaError("A count of zero does not make sense after “" + body.slice(0, i - m[0].length) + "”."); return v; };
      const pair = { "(": ")", "[": "]", "{": "}" };
      function group(close, open) {
        const t = {}; let any = false;
        while (i < body.length) {
          const ch = body[i];
          if (pair[ch]) { i++; const g = group(pair[ch], ch), n = count(); for (const q in g) plus(t, q, g[q] * n); any = true; }
          else if (ch === ")" || ch === "]" || ch === "}") {
            if (!close) throw new FormulaError("There is a “" + ch + "” with no opening bracket before it.");
            if (ch !== close) throw new FormulaError("“" + open + "” is closed by “" + ch + "”. Use matching brackets.");
            if (!any) throw new FormulaError("The brackets are empty.");
            i++; return t;
          } else if (/[A-Z]/.test(ch)) {
            const two = body.slice(i, i + 2), one = ch;
            if (/^[A-Z][a-z]$/.test(two)) {
              if (!E.bySym[two]) {
                const hint = E.bySym[one] && E.bySym[two[1].toUpperCase()] ? " If you meant " + E.bySym[one][2].toLowerCase() + " and " + E.bySym[two[1].toUpperCase()][2].toLowerCase() + ", write " + one + two[1].toUpperCase() + "." : "";
                throw new FormulaError("“" + two + "” is not an element symbol." + hint);
              }
              i += 2; plus(t, two, count());
            } else { if (!E.bySym[one] && one !== "D" && one !== "T") throw new FormulaError("“" + one + "” is not an element symbol."); i++; plus(t, one, count()); }
            any = true;
          } else if (/[a-z]/.test(ch)) throw new FormulaError("Element symbols start with a capital letter. Check the “" + ch + "”" + (i ? " after “" + body.slice(0, i) + "”" : "") + ".");
          else throw new FormulaError("“" + ch + "” does not belong in a formula.");
        }
        if (close) throw new FormulaError("The “" + open + "” is never closed. Add a “" + close + "”.");
        return t;
      }
      const t = group(null, ""); for (const q in t) plus(total, q, t[q] * k);
      read.push([k, body]);
    });
    return { counts: total, read, charge };
  }
  const ISO = { D: ["Deuterium", 2.01410177812], T: ["Tritium", 3.01604928] };
  function molar(text) {
    const p = parseFormula(text); let M = 0, rough = [];
    const rows = Object.keys(p.counts).map(s => {
      const e = E.bySym[s], w = e ? e[3] : ISO[s][1]; if (e && noWeight(e[0])) rough.push(s);
      M += w * p.counts[s]; return { sym: s, name: e ? e[2] : ISO[s][0], n: p.counts[s], w, m: w * p.counts[s] };
    });
    rows.forEach(r => { r.pct = r.m / M * 100; });
    return { M, rows: rows.sort((a, b) => b.m - a.m), read: p.read, charge: p.charge, rough };
  }

  /* ---------- units: value in SI = number × factor (+ offset for temperature) ---------- */
  const IN = 0.0254, FT = 0.3048, LB = 0.45359237, G0 = 9.80665, LBF = LB * G0, OZ = LB / 16, PSI = LBF / (IN * IN), BTU = 1055.05585262, F = 5 / 9;
  const UNITS = {
    pressure: ["Pressure and stress", [["Pa", 1], ["kPa", 1e3], ["MPa", 1e6], ["GPa", 1e9], ["psi", PSI], ["ksi", PSI * 1e3], ["Msi", PSI * 1e6], ["bar", 1e5], ["atm", 101325], ["torr", 101325 / 760], ["inHg", 3386.389], ["kgf/mm²", G0 * 1e6]], "ksi", "MPa", 100],
    length: ["Length", [["m", 1], ["cm", .01], ["mm", 1e-3], ["µm", 1e-6], ["nm", 1e-9], ["Å", 1e-10], ["km", 1e3], ["in", IN], ["mil", IN / 1e3], ["ft", FT], ["yd", .9144], ["mi", 1609.344]], "mil", "mm", 5],
    area: ["Area", [["m²", 1], ["cm²", 1e-4], ["mm²", 1e-6], ["in²", IN * IN], ["ft²", FT * FT], ["yd²", .9144 * .9144], ["acre", 4046.8564224], ["ha", 1e4]], "in²", "cm²", 1],
    mass: ["Mass", [["kg", 1], ["g", 1e-3], ["mg", 1e-6], ["µg", 1e-9], ["t (tonne)", 1e3], ["lb", LB], ["oz", OZ], ["slug", LBF / FT], ["ton (US)", 2000 * LB], ["u", 1.66053906892e-27]], "lb", "kg", 1],
    density: ["Density", [["kg/m³", 1], ["g/cm³", 1e3], ["lb/in³", LB / IN ** 3], ["lb/ft³", LB / FT ** 3], ["slug/ft³", LBF / FT / FT ** 3]], "g/cm³", "lb/in³", 1.6],
    force: ["Force", [["N", 1], ["kN", 1e3], ["MN", 1e6], ["lbf", LBF], ["kip", LBF * 1e3], ["kgf", G0], ["dyn", 1e-5]], "lbf", "N", 1],
    energy: ["Energy", [["J", 1], ["kJ", 1e3], ["MJ", 1e6], ["eV", 1.602176634e-19], ["cal", 4.184], ["kcal", 4184], ["BTU", BTU], ["kWh", 3.6e6], ["ft·lbf", FT * LBF], ["in·lbf", IN * LBF], ["erg", 1e-7]], "ft·lbf", "J", 1],
    power: ["Power", [["W", 1], ["kW", 1e3], ["MW", 1e6], ["hp", 550 * FT * LBF], ["BTU/h", BTU / 3600], ["ft·lbf/s", FT * LBF], ["cal/s", 4.184]], "hp", "kW", 1],
    temp: ["Temperature", [["°C", 1, 273.15], ["°F", F, 459.67 * F], ["K", 1, 0], ["°R", F, 0]], "°F", "°C", 350],
    dtemp: ["Temperature difference", [["Δ°C", 1], ["Δ°F", F], ["ΔK", 1], ["Δ°R", F]], "Δ°F", "Δ°C", 10],
    visc: ["Viscosity, dynamic", [["Pa·s", 1], ["mPa·s", 1e-3], ["cP", 1e-3], ["P", .1], ["lb/(ft·s)", LB / FT], ["lbf·s/ft²", LBF / FT ** 2], ["lbf·s/in²", PSI]], "cP", "Pa·s", 100],
    kvisc: ["Viscosity, kinematic", [["m²/s", 1], ["cSt", 1e-6], ["St", 1e-4], ["ft²/s", FT * FT]], "cSt", "m²/s", 1],
    cond: ["Thermal conductivity", [["W/(m·K)", 1], ["W/(cm·K)", 100], ["BTU/(h·ft·°F)", BTU / 3600 / FT / F], ["BTU·in/(h·ft²·°F)", BTU / 3600 * IN / FT ** 2 / F], ["cal/(s·cm·°C)", 418.4]], "BTU/(h·ft·°F)", "W/(m·K)", 1],
    cte: ["Thermal expansion (CTE)", [["ppm/°C", 1e-6], ["µm/(m·K)", 1e-6], ["ppm/°F", 1e-6 / F], ["µin/(in·°F)", 1e-6 / F], ["1/K", 1], ["1/°F", 1 / F]], "ppm/°F", "ppm/°C", 13],
    areal: ["Areal weight", [["g/m²", 1e-3], ["oz/yd²", OZ / .9144 ** 2], ["kg/m²", 1], ["oz/ft²", OZ / FT ** 2], ["lb/ft²", LB / FT ** 2]], "oz/yd²", "g/m²", 5.6],
    perm: ["Permeability", [["m²", 1], ["darcy", 9.869233e-13], ["mD", 9.869233e-16], ["cm²", 1e-4], ["µm²", 1e-12], ["in²", IN * IN]], "darcy", "m²", 10],
    kic: ["Fracture toughness, K", [["MPa√m", 1e6], ["ksi√in", PSI * 1e3 * Math.sqrt(IN)], ["N/mm^1.5", 1e6 * Math.sqrt(1e-3)], ["psi√in", PSI * Math.sqrt(IN)], ["Pa√m", 1]], "ksi√in", "MPa√m", 30],
    gic: ["Energy release rate, G", [["J/m²", 1], ["kJ/m²", 1e3], ["in·lb/in²", LBF / IN], ["ft·lb/in²", LBF * FT / IN ** 2], ["N/mm", 1e3], ["N/m", 1]], "in·lb/in²", "J/m²", 1.5]
  };
  function convert(q, v, from, to) {
    const list = UNITS[q][1], a = list.find(u => u[0] === from), b = list.find(u => u[0] === to);
    if (from === to) return v;
    return (v * a[1] + (a[2] || 0) - (b[2] || 0)) / b[1];
  }

  /* ================= screen ================= */
  const TABS = [["constants", "Constants"], ["elements", "Elements"], ["materials", "Materials"], ["mass", "Molar mass"], ["units", "Units"]];
  let S = null;                             // everything belonging to the mounted screen
  const keep = { tab: null, z: 6, cat: null, formula: "CuSO4·5H2O", cq: "", ck: "all", q: "pressure", u: {}, mat: "IM7/8552 quasi-isotropic", mx: "rho", my: "E", off: {}, mq: "", sort: ["n", 1], idx: "0", open: null };

  function tabFromHash() {
    const h = location.hash.replace("#", ""), m = h.match(/^ref-([a-z]+)(?:-([A-Za-z]{1,2}))?$/);
    if (!m) return null;
    if (m[2] && E.bySym[m[2]]) keep.z = E.bySym[m[2]][0];
    return TABS.some(t => t[0] === m[1]) ? m[1] : null;
  }
  function mount(root, opt) {
    unmount(); loadElements();
    S = { root, opt: opt || {}, off: [], clean: null };
    const nav = el("div", { class: "rf-nav seg", role: "tablist", "aria-label": "Reference sections" }), box = el("div", { class: "rf-body", role: "tabpanel", id: "rf-panel" });
    const btn = {};
    TABS.forEach(([k, n], i) => {
      btn[k] = el("button", { type: "button", role: "tab", id: "rf-t-" + k, "aria-controls": "rf-panel", "aria-label": n, onclick: () => pick(k, true),
        onkeydown: e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const t = TABS[(i + d + TABS.length) % TABS.length][0]; pick(t, true); btn[t].focus(); } }, k === "mass" ? ["Molar", el("span", { class: "rf-wide", text: " mass" })] : n);
      nav.append(btn[k]);
    });
    root.classList.add("rf"); fill(root, el("div", { class: "wrap" }, nav, box));
    function pick(k, user) {
      if (S.clean) { S.clean(); S.clean = null; }
      keep.tab = S.tab = k; store.set("datum-ref-tab", k);
      TABS.forEach(([t]) => { btn[t].setAttribute("aria-selected", t === k); btn[t].tabIndex = t === k ? 0 : -1; });
      box.setAttribute("aria-labelledby", "rf-t-" + k); box.className = "rf-body rf-is-" + k;
      nav.scrollTo && nav.scrollTo({ left: btn[k].offsetLeft - 60 });
      box.replaceChildren();
      try { S.clean = PANELS[k](box) || null; } catch (e) { console.warn("Reference panel failed", e); fill(box, el("p", { class: "rf-empty", text: "This table could not be shown." })); }
      if (user && S.opt.hash) S.opt.hash("ref-" + k);
    }
    const onHash = () => { const t = tabFromHash(); if (t && S && t !== S.tab) pick(t, false); };
    addEventListener("hashchange", onHash); S.off.push(() => removeEventListener("hashchange", onHash));
    const saved = store.get("datum-ref-tab");
    pick(tabFromHash() || keep.tab || (TABS.some(t => t[0] === saved) ? saved : "constants"), false);
  }
  function unmount() { if (!S) return; if (S.clean) S.clean(); S.off.forEach(f => f()); S.root.replaceChildren(); S.root.classList.remove("rf"); S = null; }
  function tex(node, t) { if (S.opt.tex) S.opt.tex(node, t, false); else node.textContent = t; return node; }
  const empty = t => el("p", { class: "rf-empty", text: t });

  const PANELS = { constants: constantsPanel, elements: elementsPanel, materials: materialsPanel, mass: massPanel, units: unitsPanel };

  /* ---------- constants ---------- */
  function constantsPanel(box) {
    const all = window.CONSTANTS || [];
    if (!all.length) { box.append(empty("The constants did not load.")); return; }
    const list = el("ul", { class: "rf-consts" });
    const input = el("input", { class: "field", type: "search", placeholder: "Find a constant", "aria-label": "Find a constant", value: keep.cq, autocomplete: "off", oninput: () => { keep.cq = input.value; draw(); } });
    const kinds = [["all", "All"], ["exact", "Exact"], ["meas", "Measured"]].map(([k, n]) => el("button", { type: "button", "data-k": k, text: n, onclick: () => { keep.ck = k; draw(); } }));
    const rows = all.map(c => {
      const m = String(c[2]).match(/^(-?[\d.]+)(?:e([+-]?\d+))?$/), v = el("span", { class: "rf-num" });
      if (m) { const [a, b] = m[1].replace("-", "−").split("."); v.append(a.length > 4 ? a.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f") : a, b ? "." + b.replace(/(\d{3})(?=\d)/g, "$1\u202f") : ""); if (m[2]) v.append(" × 10", el("sup", { text: String(+m[2]).replace("-", "−") })); }
      else v.textContent = c[2];
      const unit = /^\(?none\)?$/.test(c[3]) ? "no unit" : c[3];
      const li = el("li", {}, el("div", { class: "rf-sym" }), el("div", {}, el("h3", { text: c[0] }), el("p", { class: "rf-val" }, v, " ", el("span", { class: "rf-unit", text: unit })), el("p", { class: "rf-note", text: c[4] })));
      tex(li.firstChild, c[1]);
      return { li, key: (c[0] + " " + c[1] + " " + c[3] + " " + c[4]).toLowerCase(), exact: /^(Exact|h\/2|h\/e)/.test(c[4]) || /\bExact\b/.test(c[4]) };
    });
    function draw() {
      const q = keep.cq.trim().toLowerCase();
      kinds.forEach(b => b.setAttribute("aria-pressed", b.dataset.k === keep.ck));
      const show = rows.filter(r => (!q || r.key.includes(q)) && (keep.ck === "all" || r.exact === (keep.ck === "exact")));
      fill(list, show.map(r => r.li)); none.hidden = show.length > 0;
    }
    const none = empty("No constant matches. Try a shorter word.");
    add(box, [el("div", { class: "rf-bar" }, input, el("div", { class: "seg", role: "group", "aria-label": "Show" }, kinds)), list, none]);
    draw();
  }

  /* ---------- periodic table ---------- */
  const CATS = { alkali: "Alkali metal", alkaline: "Alkaline earth", transition: "Transition metal", post: "Post-transition metal", metalloid: "Metalloid", nonmetal: "Reactive nonmetal", halogen: "Halogen", noble: "Noble gas", lanthanide: "Lanthanide", actinide: "Actinide", unknown: "Unknown chemistry" };
  function place(e) {                       // grid column, row
    const Z = e[0];
    if (Z >= 57 && Z <= 70) return [Z - 57 + 3, 9]; if (Z >= 89 && Z <= 102) return [Z - 89 + 3, 10];
    if (Z === 71 || Z === 103) return [17, Z === 71 ? 9 : 10];
    return [e[4], e[5]];
  }
  const weight = e => noWeight(e[0]) ? "[" + e[3] + "]" : String(e[3]);
  function elementsPanel(box) {
    const all = window.ELEMENTS || [];
    if (!all.length) { box.append(empty("The element table did not load.")); return; }
    const grid = el("div", { class: "rf-pt", role: "group", "aria-label": "Periodic table. Arrow keys move, Enter selects." }), cells = {}, at = {};
    all.forEach(e => {
      const [c, r] = place(e);
      const b = el("button", { type: "button", class: "rf-el c-" + e[6], style: `grid-column:${c};grid-row:${r}`, tabindex: -1, "aria-label": `${e[2]}, ${e[1]}, atomic number ${e[0]}, ${CATS[e[6]]}`, onclick: () => select(e[0]) },
        el("span", { class: "z", text: e[0] }), el("span", { class: "s", text: e[1] }), el("span", { class: "w", text: noWeight(e[0]) ? "[" + e[3] + "]" : (e[3] * (1 + 1e-9)).toPrecision(4) }));
      cells[e[0]] = b; at[c + "," + r] = e[0]; b.dataset.c = c; b.dataset.r = r; grid.append(b);
    });
    for (const [r, t] of [[6, "57–71"], [7, "89–103"]]) grid.append(el("span", { class: "rf-gap", style: `grid-column:3;grid-row:${r}`, text: t }));
    grid.addEventListener("keydown", ev => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key], b = ev.target.closest(".rf-el"); if (!d || !b) return;
      ev.preventDefault(); let c = +b.dataset.c + d[0], r = +b.dataset.r + d[1];
      while (c > 0 && c < 19 && r > 0 && r < 11) { if (at[c + "," + r]) { const n = cells[at[c + "," + r]]; b.tabIndex = -1; n.tabIndex = 0; n.focus(); return; } c += d[0]; r += d[1]; }
    });
    const info = el("div", { class: "rf-info", "aria-live": "polite" });
    const legend = el("div", { class: "rf-legend", role: "group", "aria-label": "Highlight a category" }, Object.keys(CATS).map(k => el("button", { type: "button", "data-k": k, onclick: () => { keep.cat = keep.cat === k ? null : k; mark(); } }, el("i", { class: "c-" + k }), CATS[k])));
    function mark() {
      all.forEach(e => cells[e[0]].classList.toggle("dim", !!keep.cat && e[6] !== keep.cat));
      legend.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === keep.cat));
    }
    const sup = list => list.map(([k, n], i) => [i ? " " : "", k, el("sup", { text: n })]).flat();
    function select(Z, quiet) {
      const e = E.byZ[Z] || all[0], c = config(e[0]); keep.z = e[0];
      Object.values(cells).forEach(b => { b.removeAttribute("aria-current"); b.tabIndex = -1; });
      cells[e[0]].setAttribute("aria-current", "true"); cells[e[0]].tabIndex = 0;
      const row = (t, ...v) => [el("dt", { text: t }), el("dd", {}, ...v)];
      const f = block(e[0]) === "f";
      fill(info, el("div", { class: "rf-tile c-" + e[6] }, el("span", { class: "z", text: e[0] }), el("span", { class: "s", text: e[1] }), el("span", { class: "n", text: e[2] })),
        el("dl", {}, row("Atomic weight", el("b", { text: weight(e) }), noWeight(e[0]) ? " mass number of the longest-lived isotope" : " g/mol"),
          row("Category", CATS[e[6]]), row("Position", f || !e[4] ? `Period ${e[5]}, ${block(e[0])}-block` : `Group ${e[4]}, period ${e[5]}, ${block(e[0])}-block`),
          row("Electrons", el("span", { class: "rf-conf" }, c.core ? "[" + c.core + "] " : "", sup(c.outer))), row("Per shell", c.shells.join(", "))),
        c.odd ? el("p", { class: "rf-note" }, "Exception: simple filling order would give ", c.core ? "[" + c.core + "] " : "", sup(c.simple), ". The subshells are so close in energy that this arrangement is lower.") : null,
        e[0] >= 104 ? el("p", { class: "rf-note", text: "This configuration is predicted, not measured." }) : null);
      if (!quiet && innerWidth < 900) { const r = info.getBoundingClientRect(); if (r.bottom > innerHeight - 70) info.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
    }
    const scroller = el("div", { class: "scroll rf-ptbox", tabindex: -1 }, grid);
    add(box, [info, scroller, legend]);
    select(keep.z, true); mark();
    const b = cells[keep.z]; scroller.scrollLeft = b.offsetLeft - scroller.clientWidth / 2;
  }

  /* ---------- materials ---------- */
  const CLASS = { metal: "Metals", ceramic: "Ceramics and glass", polymer: "Polymers", fiber: "Fibers", composite: "Composites", core: "Cores" };
  const PROP = {
    rho: ["Density", "g/cm³", "ρ"], E: ["Young's modulus", "GPa", "E"], S: ["Tensile strength", "MPa", "Strength"], cte: ["Thermal expansion", "ppm/°C", "CTE"], k: ["Thermal conductivity", "W/(m·K)", "k"],
    Er: ["Specific stiffness, E/ρ", "GPa/(g/cm³)", "E/ρ"], Sr: ["Specific strength", "MPa/(g/cm³)", "S/ρ"]
  };
  const COLS = ["rho", "E", "S", "cte", "k", "Er", "Sr"];
  // Ashby merit indices for minimum mass; slope on log-log axes of y against density is 1/p.
  const INDEX = {
    E: [["E/ρ", 1, "tension member"], ["E^½/ρ", 1 / 2, "beam in bending"], ["E^⅓/ρ", 1 / 3, "panel in bending"]],
    S: [["S/ρ", 1, "tension member"], ["S^⅔/ρ", 2 / 3, "beam in bending"], ["S^½/ρ", 1 / 2, "panel in bending"]]
  };
  function glyph(c, x, y, r) {              // each class has its own shape as well as its own color
    const p = {
      metal: () => svg("circle", { cx: x, cy: y, r }),
      ceramic: () => svg("path", { d: `M${x - r * .9} ${y - r * .9}h${r * 1.8}v${r * 1.8}h${-r * 1.8}z` }),
      polymer: () => svg("path", { d: `M${x} ${y - r * 1.2}L${x + r * 1.15} ${y + r * .85}H${x - r * 1.15}z` }),
      fiber: () => svg("path", { d: `M${x} ${y - r * 1.3}L${x + r * 1.3} ${y}L${x} ${y + r * 1.3}L${x - r * 1.3} ${y}z` }),
      composite: () => svg("path", { d: `M${x} ${y + r * 1.2}L${x + r * 1.15} ${y - r * .85}H${x - r * 1.15}z` }),
      core: () => { let d = ""; for (let i = 0; i < 6; i++) d += (i ? "L" : "M") + (x + r * 1.15 * Math.cos(i * Math.PI / 3)).toFixed(1) + " " + (y + r * 1.15 * Math.sin(i * Math.PI / 3)).toFixed(1); return svg("path", { d: d + "z" }); }
    }[c]();
    p.setAttribute("class", "m-" + c); return p;
  }
  const inside = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  function hull(pts) {
    pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (pts.length < 3) return pts;
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = l => { const h = []; for (const p of l) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
    return half(pts).concat(half(pts.slice().reverse()));
  }
  function materialsPanel(box) {
    const data = (window.MATERIALS || []).map(m => Object.assign({}, m, { Er: m.E && m.rho ? m.E / m.rho : null, Sr: m.S && m.rho ? m.S / m.rho : null, short: m.n.split(",")[0].replace(/ (carbon|aramid|glass|HM|pitch carbon|honeycomb|foam).*$/, "") }));
    if (!data.length) { box.append(empty("The material table did not load.")); return; }
    // UD plies lose their angle when shortened, so keep it
    data.forEach(m => { const a = m.n.match(/, (\d+°)$/); if (a && / UD/.test(m.n)) m.short = m.n.replace(" UD,", ""); });
    const has = m => !keep.off[m.c];
    const shape = c => { const s = svg("svg", { viewBox: "0 0 18 18", width: 18, height: 18, "aria-hidden": "true" }); s.append(glyph(c, 9, 9, 5.6)); return s; };
    const chips = Object.keys(CLASS).map(c => el("button", { type: "button", class: "chip", "data-c": c, onclick: () => {
      const on = Object.keys(CLASS).filter(k => !keep.off[k]);
      if (on.length === Object.keys(CLASS).length) Object.keys(CLASS).forEach(k => { keep.off[k] = k !== c; });   // first tap isolates a class
      else { keep.off[c] = !keep.off[c]; if (Object.keys(CLASS).every(k => keep.off[k])) keep.off = {}; }
      refresh();
    } }, shape(c), CLASS[c]));
    const allBtn = el("button", { type: "button", class: "chip", text: "All", onclick: () => { keep.off = {}; refresh(); } });
    const sel = (label, key, opts, cb) => { const s = el("select", { class: "field", "aria-label": label, onchange: () => { keep[key] = s.value; cb(); } }); opts.forEach(([v, t]) => s.append(el("option", { value: v, text: t }))); s.value = keep[key]; return el("label", { class: "rf-lab" }, el("span", { text: label }), s); };
    const props = [["rho", "Density"], ["E", "Modulus, E"], ["S", "Strength"], ["cte", "Expansion"], ["k", "Conductivity"], ["Er", "E/ρ"], ["Sr", "Strength/ρ"]];
    const xSel = sel("Horizontal axis", "mx", props, axes), ySel = sel("Vertical axis", "my", props, axes), idxBox = el("div", { class: "rf-idx" });
    const plot = el("div", { class: "rf-plot" }), say = el("p", { class: "rf-note rf-say" }), card = el("div", { class: "rf-card", "aria-live": "polite" });
    function axes() { keep.idx = "0"; drawIndex(); drawPlot(); }
    const idxOn = () => keep.mx === "rho" && INDEX[keep.my];
    function drawIndex() {
      idxBox.replaceChildren(); if (!idxOn()) return;
      idxBox.append(sel("Merit line", "idx", [["0", "None"]].concat(INDEX[keep.my].map((d, i) => [String(i + 1), `${d[0].replace("^", "")}, light ${d[2]}`])), drawPlot));
    }

    /* the chart */
    let pts = [], hover = null, W = 0, H = 0, tipLayer = null;
    function scale(key, vals, a, b) {
      if (key === "cte") {                  // some fibers shrink on heating, so this axis stays linear
        let lo = Math.min(0, ...vals), hi = Math.max(...vals, 1); const st = [1, 2, 5, 10, 20, 50].find(s => (hi - lo) / s <= 7) || 50; lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st;
        const t = []; for (let v = lo; v <= hi + 1e-9; v += st) t.push([v, true]);
        return { f: v => a + (v - lo) / (hi - lo) * (b - a), ticks: t };
      }
      const l0 = Math.log10(Math.min(...vals)), l1 = Math.log10(Math.max(...vals)), pad = Math.max(.06, (l1 - l0) * .06), lo = l0 - pad, hi = l1 + pad, t = [];
      for (let d = Math.floor(lo); d <= Math.ceil(hi); d++) for (let m = 1; m < 10; m++) { const L = d + Math.log10(m); if (L >= lo && L <= hi) t.push([m * Math.pow(10, d), m === 1 || (hi - lo < 2.6 && (m === 2 || m === 5))]); }
      return { f: v => a + (Math.log10(v) - lo) / (hi - lo) * (b - a), ticks: t, inv: p => Math.pow(10, lo + (p - a) / (b - a) * (hi - lo)) };
    }
    const tick = v => { const s = Number(v.toPrecision(3)); return (s >= 1e4 ? s.toLocaleString("en-US") : String(s)).replace("-", "−"); };
    function drawPlot() {
      W = plot.clientWidth; if (!W) return; H = Math.round(Math.min(620, Math.max(400, W * .6)));
      const kx = keep.mx, ky = keep.my, ok = m => has(m) && m[kx] !== null && m[ky] !== null && (kx === "cte" || m[kx] > 0) && (ky === "cte" || m[ky] > 0);
      const show = data.filter(ok), missing = data.filter(has).length - show.length, L = 58, R = W - 12, T = 12, B = H - 50;
      const s = svg("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `${PROP[ky][0]} against ${PROP[kx][0]} for ${show.length} materials. The same values are in the table below.` });
      hover = null; pts = [];
      if (show.length < 2) { fill(plot, empty("Too few materials have both of these values. Choose another property or show more classes.")); say.textContent = ""; return; }
      const X = scale(kx, show.map(m => m[kx]), L, R), Y = scale(ky, show.map(m => m[ky]), B, T);
      const grid = svg("g", { class: "rf-grid" }), txt = svg("g", { class: "rf-ax" });
      let last = -99;
      X.ticks.forEach(([v, lab]) => { const x = X.f(v); grid.append(svg("path", { d: `M${x} ${T}V${B}`, class: lab ? "" : "minor" })); if (lab && x - last > 34) { last = x; const t = svg("text", { x, y: B + 19, "text-anchor": "middle" }); t.textContent = tick(v); txt.append(t); } });
      last = H + 99;
      Y.ticks.forEach(([v, lab]) => { const y = Y.f(v); grid.append(svg("path", { d: `M${L} ${y}H${R}`, class: lab ? "" : "minor" })); if (lab && last - y > 20) { last = y; const t = svg("text", { x: L - 8, y: y + 4.5, "text-anchor": "end" }); t.textContent = tick(v); txt.append(t); } });
      const xt = svg("text", { x: (L + R) / 2, y: H - 8, "text-anchor": "middle", class: "ttl" }); xt.textContent = `${PROP[kx][0]}, ${PROP[kx][1]}`;
      const yt = svg("text", { x: 0, y: 0, transform: `translate(14 ${(T + B) / 2}) rotate(-90)`, "text-anchor": "middle", class: "ttl" }); yt.textContent = `${PROP[ky][0]}, ${PROP[ky][1]}`;
      txt.append(xt, yt); s.append(grid);
      pts = show.map(m => ({ m, x: X.f(m[kx]), y: Y.f(m[ky]) }));
      const me = pts.find(p => p.m.n === keep.mat);

      // Class envelopes, in the manner of Ashby's charts
      const hulls = svg("g", {}), hb = [];
      Object.keys(CLASS).forEach(c => {
        const own = pts.filter(p => p.m.c === c); if (!own.length) return;
        const ring = []; own.forEach(p => { for (let i = 0; i < 14; i++) ring.push([Math.min(R, Math.max(L, p.x + 14 * Math.cos(i / 14 * 6.2832))), Math.min(B, Math.max(T, p.y + 14 * Math.sin(i / 14 * 6.2832)))]); });
        const h = hull(ring); hulls.append(svg("path", { d: "M" + h.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z", class: "rf-hull m-" + c }));
        const xs = h.map(p => p[0]), ys = h.map(p => p[1]); hb.push([c, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), h]);
      });
      s.append(hulls);

      // Merit index line through the chosen material
      const idx = idxOn() && +keep.idx ? INDEX[ky][+keep.idx - 1] : null, lineBoxes = []; let beat = null; say.textContent = "";
      if (idx && !me) say.textContent = "Tap a material to draw the guide line through it.";
      if (idx && me) {
        const p = idx[1], val = m => Math.pow(m[ky], p) / m.rho, C = val(me.m), yy = x => Y.f(Math.pow(C * X.inv(x), 1 / p));
        // clip the straight line to the plot box
        let a = [L, yy(L)], b = [R, yy(R)]; const g = (b[1] - a[1]) / (b[0] - a[0]);
        const cut = q => q[1] > B ? [q[0] + (B - q[1]) / g, B] : q[1] < T ? [q[0] + (T - q[1]) / g, T] : q; a = cut(a); b = cut(b);
        s.append(svg("path", { d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, class: "rf-line" }));
        for (let i = 0; i <= 60; i++) { const x = a[0] + (b[0] - a[0]) * i / 60, y = a[1] + (b[1] - a[1]) * i / 60; lineBoxes.push([x - 4, y - 6, x + 4, y + 6]); }
        beat = new Set(show.filter(m => val(m) > C * 1.0001)); const top = show.slice().sort((q, r) => val(r) - val(q))[0];
        say.textContent = beat.size ? `Everything above the line makes a lighter ${idx[2]} of equal ${ky === "E" ? "stiffness" : "strength"} than ${me.m.n}: ${beat.size} of ${show.length} shown. Best here: ${top.n}.` : `Nothing shown makes a lighter ${idx[2]} of equal ${ky === "E" ? "stiffness" : "strength"} than ${me.m.n}.`;
      }
      const marks = svg("g", { class: "rf-marks" });
      pts.forEach(p => { const g = glyph(p.m.c, p.x, p.y, 5); if (beat && !beat.has(p.m) && p !== me) g.setAttribute("class", g.getAttribute("class") + " dim"); marks.append(g); });
      s.append(marks, txt);

      // Labels: greedy placement against points and labels already placed; what does not fit waits for a tap
      const taken = pts.map(p => [p.x - 6, p.y - 6, p.x + 6, p.y + 6]).concat(lineBoxes), lab = svg("g", { class: "rf-labs" });
      const free = b => b[0] >= L + 2 && b[2] <= R && b[1] >= T && b[3] <= B - 2 && !taken.some(t => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]);
      const cv = drawPlot.cv || (drawPlot.cv = document.createElement("canvas").getContext("2d"));
      const fam = getComputedStyle(plot).fontFamily, wide = (t, px, wt) => { cv.font = `${wt} ${px}px ${fam}`; return cv.measureText(t).width + 4; };
      function put(t, tries, px, wt, cls, mark) {
        const pad = mark ? 15 : 0, w = wide(t, px, wt) + pad, h = px + 3;
        for (const [x, y, an] of tries) {
          const x0 = an === "start" ? x : an === "end" ? x - w : x - w / 2, b = [x0, y - h / 2, x0 + w, y + h / 2];
          if (free(b)) { taken.push(b); const n = svg("text", { x: x0 + 2 + pad, y: y + px * .35, class: cls, "font-size": px, "font-weight": wt }); n.textContent = t; if (mark) lab.append(glyph(mark, x0 + 7, y, 4.6)); lab.append(n); return true; }
        }
        return false;
      }
      const around = (p, d) => [[p.x + d, p.y, "start"], [p.x - d, p.y, "end"], [p.x, p.y - d - 3, "middle"], [p.x, p.y + d + 3, "middle"], [p.x + d - 3, p.y - d + 1, "start"], [p.x + d - 3, p.y + d - 1, "start"], [p.x - d + 3, p.y - d + 1, "end"], [p.x - d + 3, p.y + d - 1, "end"]];
      if (me) { s.append(svg("circle", { cx: me.x, cy: me.y, r: 11, class: "rf-ring" })); put(me.m.n, around(me, 15), 14, 600, "on") || put(me.m.short, around(me, 15).concat(around(me, 24)), 14, 600, "on"); }
      hb.forEach(([c, x0, y0, x1, y1, h]) => {
        const tries = [], cx = (x0 + x1) / 2, top = h.reduce((a, b) => b[1] < a[1] ? b : a), bot = h.reduce((a, b) => b[1] > a[1] ? b : a);
        tries.push([top[0], y0 - 11, "middle"], [bot[0], y1 + 11, "middle"], [x1 + 5, (y0 + y1) / 2, "start"], [x0 - 5, (y0 + y1) / 2, "end"]);
        for (let i = 0; i < 36; i++) { const q = h[Math.floor(i / 36 * h.length)], dx = q[0] - cx, dy = q[1] - (y0 + y1) / 2, l = Math.hypot(dx, dy) || 1; tries.push([q[0] + dx / l * 12, q[1] + dy / l * 14, Math.abs(dx) < Math.abs(dy) * .6 ? "middle" : dx > 0 ? "start" : "end"]); }
        // Prefer a spot outside every other envelope, so the name cannot be read as belonging to a neighbor
        const others = hb.filter(o => o[0] !== c).map(o => o[5]), t = c === "ceramic" ? "Ceramics, glass" : CLASS[c], half = wide(t, 15, 600) / 2 + 8;
        const clear = q => { const mx = q[2] === "start" ? q[0] + half : q[2] === "end" ? q[0] - half : q[0]; return !others.some(o => [-half, -half / 2, 0, half / 2, half].some(d => inside(o, mx + d, q[1] - 5) || inside(o, mx + d, q[1] + 5))); };
        const good = tries.filter(clear);
        put(t, good, 15, 600, "cls", c) || put(t, tries, 15, 600, "cls", c);
      });
      // Isolated points read best, so label those first
      const crowd = p => pts.reduce((n, q) => n + (Math.hypot(q.x - p.x, q.y - p.y) < 46 ? 1 : 0), 0);
      let left = Math.round(W / 62) + 3; const seen = new Set(me ? [me.m.short] : []);
      pts.slice().sort((a, b) => crowd(a) - crowd(b)).forEach(p => { if (left && p !== me && !seen.has(p.m.short) && (!beat || beat.has(p.m)) && put(p.m.short, around(p, 9).slice(0, 4), 12.5, 500, "")) { left--; seen.add(p.m.short); } });
      s.append(lab); tipLayer = svg("g", { class: "rf-tip" }); s.append(tipLayer);
      fill(plot, s);
      plot.dataset.labels = JSON.stringify(taken.slice(pts.length + lineBoxes.length).map(b => b.map(Math.round)));
      gap.textContent = (missing ? `${missing} ${missing === 1 ? "material has" : "materials have"} no value for one of these axes. ` : "") + (kx === "cte" || ky === "cte" ? "The expansion axis is linear because some fibers shrink on heating. " : "Axes are logarithmic. ") + "Fiber and 0° values are along the fibers.";
    }
    const gap = el("p", { class: "rf-note" });
    const near = e => { const r = plot.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let b = null, d = 30; pts.forEach(p => { const q = Math.hypot(p.x - x, p.y - y); if (q < d) { d = q; b = p; } }); return b; };
    plot.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return; const p = near(e); if (p === hover) return; hover = p; plot.style.cursor = p ? "pointer" : ""; if (!tipLayer) return; tipLayer.replaceChildren(); if (!p) return;
      const t = `${p.m.n}: ${tick(p.m[keep.mx])}, ${tick(p.m[keep.my])}`, n = svg("text", { "font-size": 14, "font-weight": 600 }); n.textContent = t; tipLayer.append(n);
      const w = n.getComputedTextLength() + 16, x = Math.min(Math.max(4, p.x - w / 2), W - w - 4), y = p.y > 50 ? p.y - 42 : p.y + 16;
      n.setAttribute("x", x + 8); n.setAttribute("y", y + 19); tipLayer.prepend(svg("rect", { x, y, width: w, height: 28, rx: 3 })); tipLayer.append(svg("circle", { cx: p.x, cy: p.y, r: 9, class: "rf-ring" }));
    });
    plot.addEventListener("pointerleave", () => { hover = null; if (tipLayer) tipLayer.replaceChildren(); });
    plot.addEventListener("click", e => { const p = near(e); if (p) choose(p.m.n); });

    /* chosen material */
    const cell = (m, k) => m[k] === null || m[k] === undefined ? "–" : split(m[k], k === "Er" || k === "Sr" ? 3 : 4)[0];
    function choose(n) { keep.mat = n; drawCard(); drawPlot(); drawTable(); }
    function drawCard() {
      const m = data.find(d => d.n === keep.mat); if (!m) { card.replaceChildren(); return; }
      fill(card, el("h3", {}, shape(m.c), m.n), el("p", { text: [m.note, m.T ? m.T.replace(/\.?$/, ".") : ""].filter(Boolean).join(" ") }),
        el("dl", {}, COLS.map(k => el("div", {}, el("dt", { text: PROP[k][2] }), el("dd", {}, el("b", { text: cell(m, k) }), m[k] === null ? "" : " " + PROP[k][1])))));
    }

    /* table */
    const search = el("input", { class: "field", type: "search", placeholder: "Find a material", "aria-label": "Find a material", value: keep.mq, autocomplete: "off", oninput: () => { keep.mq = search.value; drawTable(); } });
    const thead = el("tr"), tbody = el("tbody"), none = empty("No material matches. Clear the search or show all classes.");
    ["n"].concat(COLS).forEach(k => thead.append(el("th", { scope: "col", "data-k": k }, el("button", { type: "button", onclick: () => { keep.sort = keep.sort[0] === k ? [k, -keep.sort[1]] : [k, k === "n" ? 1 : -1]; drawTable(); } },
      k === "n" ? "Material" : el("span", {}, PROP[k][2], el("small", { text: PROP[k][1] })), el("i", { "aria-hidden": "true" })))));
    function drawTable() {
      const [k, d] = keep.sort, q = keep.mq.trim().toLowerCase();
      thead.querySelectorAll("th").forEach(t => t.dataset.k === k ? t.setAttribute("aria-sort", d > 0 ? "ascending" : "descending") : t.removeAttribute("aria-sort"));
      const list = data.filter(m => has(m) && (!q || (m.n + " " + CLASS[m.c] + " " + (m.note || "")).toLowerCase().includes(q)));
      list.sort((a, b) => { const x = a[k], y = b[k]; if (x === null || y === null) return (x === null) - (y === null); return d * (k === "n" ? x.localeCompare(y, "en", { numeric: true }) : x - y); });   // blanks always last
      fill(tbody, list.map(m => el("tr", { class: m.n === keep.mat ? "on" : null, onclick: () => choose(m.n) }, el("th", { scope: "row" }, el("button", { type: "button", "aria-pressed": m.n === keep.mat }, shape(m.c), el("span", { text: m.n }))), COLS.map(c => el("td", { text: cell(m, c) })))));
      none.hidden = list.length > 0;
    }
    function refresh() {
      const any = Object.values(keep.off).some(Boolean); allBtn.setAttribute("aria-pressed", !any);
      chips.forEach(b => b.setAttribute("aria-pressed", any && !keep.off[b.dataset.c])); drawPlot(); drawTable();
    }
    add(box, [el("div", { class: "chips scroll", role: "group", "aria-label": "Material classes" }, allBtn, chips),
      el("div", { class: "rf-axes" }, ySel, xSel, idxBox), el("div", { class: "rf-chart" }, el("div", {}, plot, say, gap), card),
      el("div", { class: "rf-bar one" }, el("h2", { text: "All values" }), search),
      el("div", { class: "scroll rf-tbox" }, el("table", { class: "rf-table" }, el("thead", {}, thead), tbody)), none,
      el("p", { class: "rf-note", text: "Typical room-temperature values for study and comparison, not design allowables. Tap a row to find it on the chart." })]);
    drawIndex(); drawCard(); refresh();
    const ro = new ResizeObserver(() => { if (Math.abs(plot.clientWidth - W) > 1) drawPlot(); }); ro.observe(plot);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (plot.isConnected) drawPlot(); });
    return () => ro.disconnect();
  }

  /* ---------- molar mass ---------- */
  function massPanel(box) {
    const input = el("input", { class: "field rf-big", type: "text", value: keep.formula, "aria-label": "Chemical formula", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", "aria-describedby": "rf-merr", oninput: () => { keep.formula = input.value; draw(); } });
    const out = el("div", { class: "rf-out", "aria-live": "polite" }), err = el("p", { class: "rf-err", id: "rf-merr", role: "status" }), tbl = el("div");
    const ex = ["Ca(OH)2", "CuSO4·5H2O", "Al2O3", "C15H16O2", "YBa2Cu3O7", "KAl(SO4)2·12H2O"].map(f => el("button", { type: "button", class: "chip", onclick: () => { input.value = keep.formula = f; draw(); } }, pretty([[1, f]])));
    function pretty(read) {                 // counts as subscripts, leading multipliers on the line
      const s = el("span", { class: "rf-form" });
      read.forEach(([k, b], i) => { if (i) s.append(" · "); if (k !== 1) s.append(String(k)); b.split(/(·\d*)|((?<=[A-Za-z)\]}])\d+\.?\d*)/).filter(Boolean).forEach(t => s.append(/^\d/.test(t) ? el("sub", { text: t }) : t)); });
      return s;
    }
    let M = 0;
    const g = el("input", { class: "field", inputmode: "decimal", "aria-label": "Mass in grams", value: "10", oninput: () => { side = "g"; link(); } }), mol = el("input", { class: "field", inputmode: "decimal", "aria-label": "Amount in moles", oninput: () => { side = "mol"; link(); } });
    let side = "g";
    const plain = x => isFinite(x) ? String(Number(x.toPrecision(5))) : "";
    function link() { const a = side === "g" ? g : mol, b = side === "g" ? mol : g, v = readNumber(a.value); a.setAttribute("aria-invalid", a.value.trim() !== "" && !(v >= 0)); b.value = M && v >= 0 ? plain(side === "g" ? v / M : v * M) : ""; }
    const amounts = el("div", { class: "rf-pair" }, el("label", { class: "rf-lab" }, el("span", { text: "Mass, g" }), g), el("span", { class: "rf-eq", text: "=" }), el("label", { class: "rf-lab" }, el("span", { text: "Amount, mol" }), mol));
    function draw() {
      let r;
      try { r = molar(input.value); } catch (e) {
        if (!(e instanceof FormulaError)) throw e;
        err.textContent = e.message; input.setAttribute("aria-invalid", input.value.trim() !== ""); out.replaceChildren(); tbl.replaceChildren(); amounts.hidden = true; M = 0; return;
      }
      err.textContent = ""; input.setAttribute("aria-invalid", "false"); amounts.hidden = false; M = r.M; link();
      fill(out, el("p", { class: "rf-read" }, pretty(r.read), r.charge ? el("sup", { text: r.charge.replace("-", "−") }) : null), el("p", { class: "rf-res" }, el("b", { text: r.M.toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 }) }), " g/mol"));
      fill(tbl, el("table", { class: "rf-comp" }, el("caption", { class: "vh", text: "Percent composition by mass" }), el("thead", {}, el("tr", {}, ["Element", "Count", "Weight", "Mass %"].map(t => el("th", { scope: "col", text: t })))),
        el("tbody", {}, r.rows.map(q => el("tr", {}, el("th", { scope: "row" }, el("b", { text: q.sym }), " ", el("span", { text: q.name })), el("td", { text: split(q.n, 6)[0] }), el("td", { text: split(q.w, 6)[0] }), el("td", { class: "p" }, el("span", { text: q.pct.toFixed(2) + "%" }), el("i", { style: `width:${q.pct.toFixed(2)}%` })))))),
        r.rough.length ? el("p", { class: "rf-note", text: `${r.rough.join(", ")} has no standard atomic weight, so the mass number of the longest-lived isotope is used.` }) : null,
        r.charge ? el("p", { class: "rf-note", text: "The charge is ignored. Gaining or losing an electron changes the mass by only 0.00055 g/mol." }) : null);
    }
    add(box, [el("div", { class: "rf-two" }, el("div", {}, el("label", { class: "rf-lab" }, el("span", { text: "Formula" }), input), err, el("div", { class: "chips rf-ex", role: "group", "aria-label": "Examples" }, ex), out, amounts), tbl),
      el("p", { class: "rf-note", text: "Brackets can nest. Write a hydrate with ·, * or a period. Counts such as La0.7Sr0.3MnO3 work too." })]);
    draw();
  }

  /* ---------- unit converter ---------- */
  function unitsPanel(box) {
    const pick = el("select", { class: "field", "aria-label": "Quantity", onchange: () => { keep.q = pick.value; build(); } });
    Object.keys(UNITS).forEach(k => pick.append(el("option", { value: k, text: UNITS[k][0] }))); pick.value = keep.q;
    const body = el("div"); let st, val, from, to, out, tb;
    function build() {
      const u = UNITS[keep.q]; st = keep.u[keep.q] || (keep.u[keep.q] = { v: String(u[4]), a: u[2], b: u[3] });
      const mk = (lab, key) => { const s = el("select", { class: "field", "aria-label": lab, onchange: () => { st[key] = s.value; draw(); } }); u[1].forEach(x => s.append(el("option", { value: x[0], text: x[0] }))); s.value = st[key]; return s; };
      val = el("input", { class: "field rf-big", inputmode: "text", "aria-label": "Value", value: st.v, autocomplete: "off", oninput: () => { st.v = val.value; draw(); } });
      from = mk("From", "a"); to = mk("To", "b"); out = el("div", { class: "rf-out", "aria-live": "polite" }); tb = el("div", { class: "rf-units" });
      const swap = el("button", { type: "button", class: "btn", text: "Swap", onclick: () => { [st.a, st.b] = [st.b, st.a]; from.value = st.a; to.value = st.b; draw(); } });
      fill(body, el("div", { class: "rf-two" }, el("div", {}, el("label", { class: "rf-lab" }, el("span", { text: "Value" }), val), el("div", { class: "rf-ft" }, el("label", { class: "rf-lab" }, el("span", { text: "From" }), from), swap, el("label", { class: "rf-lab" }, el("span", { text: "To" }), to)), out), tb));
      draw();
    }
    function draw() {
      const u = UNITS[keep.q], v = readNumber(st.v), bad = !isFinite(v);
      val.setAttribute("aria-invalid", bad && st.v.trim() !== "");
      if (bad) { fill(out, el("p", { class: "rf-err", text: st.v.trim() ? "That is not a number. Try 1200, 1.2e3 or −40." : "Type a value to convert." })); tb.replaceChildren(); return; }
      const cold = keep.q === "temp" && convert("temp", v, st.a, "K") < 0;
      if (cold) { fill(out, el("p", { class: "rf-err", text: "That is below absolute zero." })); tb.replaceChildren(); return; }
      const line = keep.q === "temp" ? (st.a === st.b ? "" : { "°C": "K − 273.15", "K": "°C + 273.15", "°F": "°C × 9/5 + 32, or K × 9/5 − 459.67", "°R": "K × 9/5" }[st.b]) : null;
      fill(out, el("p", { class: "rf-res" }, el("b", {}, num(convert(keep.q, v, st.a, st.b))), " " + st.b),
        el("p", { class: "rf-note" }, keep.q === "temp" ? (line ? st.b + " = " + line : "") : ["1 " + st.a + " = ", num(convert(keep.q, 1, st.a, st.b), 7), " " + st.b]));
      fill(tb, el("ul", { "aria-label": "The same value in every unit" }, u[1].map(x => el("li", {}, el("button", { type: "button", "aria-pressed": x[0] === st.b, "aria-label": "Convert to " + x[0], onclick: () => { st.b = x[0]; to.value = x[0]; draw(); } }, el("span", {}, num(convert(keep.q, v, st.a, x[0]))), el("span", { class: "u", text: x[0] }))))));
    }
    add(box, [el("label", { class: "rf-lab rf-q" }, el("span", { text: "Quantity" }), pick), body]); build();
  }

  window.RefUI = { mount, unmount, _test: { parseFormula, molar, convert, config, UNITS, readNumber, split } };
})();
