// Blueprint-isometric explainer kit for HyperFrames: a line-by-line port of remotion-composer/src/blueprint/
// (lib.ts, iso.tsx, ui.tsx). Every component is a pure function of time that returns markup, so a frame is
// fully determined by its time (HyperFrames seek contract). Components keep the React prop names.
// Plain script (no modules): defines window.BP.
(function () {
  // ---------- tiny JSX-like markup builder ----------
  const UNITLESS = new Set(["opacity", "fontWeight", "lineHeight", "zIndex", "flex", "flexGrow", "flexShrink", "order"]);
  const KEEP = new Set(["viewBox", "pathLength", "patternUnits", "baseFrequency", "numOctaves", "preserveAspectRatio", "clipPathUnits"]);
  const kebab = (s) => s.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  class Raw { constructor(h) { this.h = h; } toString() { return this.h; } }
  const css = (st) =>
    Object.entries(st)
      .filter(([, v]) => v !== null && v !== undefined && v !== false)
      .map(([k, v]) => `${kebab(k)}:${typeof v === "number" && !UNITLESS.has(k) && v !== 0 ? v + "px" : v}`)
      .join(";");
  const kids = (cs) => {
    let out = "";
    for (const c of cs) {
      if (c === null || c === undefined || c === false || c === true) continue;
      if (Array.isArray(c)) out += kids(c);
      else if (c instanceof Raw) out += c.h;
      else out += esc(c);
    }
    return out;
  };
  const h = (tag, attrs, ...children) => {
    let a = "";
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "key" || v === null || v === undefined || v === false) continue;
      if (k === "style") { const s = css(v); if (s) a += ` style="${esc(s)}"`; continue; }
      const name = k === "className" ? "class" : KEEP.has(k) || k.startsWith("data-") ? k : kebab(k);
      a += ` ${name}="${esc(v === true ? "" : v)}"`;
    }
    return new Raw(`<${tag}${a}>${kids(children)}</${tag}>`);
  };
  const F = (...children) => new Raw(kids(children)); // fragment
  const AbsoluteFill = (style, ...children) =>
    h("div", { style: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", ...style } }, ...children);

  // ---------- lib.ts ----------
  const C = { paper: "#8FB8E0", navy: "#0B2A4A", mid: "#14508C", tag: "#DCEBF7", white: "#FFFFFF", orange: "#FF7A1A", faceLeft: "#F4F9FD", faceRight: "#B6D2EC" };
  const FONT = "Space Grotesk, system-ui, sans-serif";
  const FPS = 30;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const prog = (t, start, dur) => clamp((t - start) / dur);
  const eo = (x) => 1 - Math.pow(1 - x, 3);
  const eio = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const back = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const COS30 = Math.cos(Math.PI / 6);
  const iso = (o, p) => [o.x + (p[0] - p[1]) * COS30 * o.s, o.y + ((p[0] + p[1]) * 0.5 - p[2]) * o.s];
  const pts = (o, ps) => ps.map((p) => iso(o, p).join(",")).join(" ");
  const applyPalette = (p) => { if (p) Object.assign(C, p); };

  // word-synced beats (template timing.ts wt/wend)
  const makeWordTime = (WORDS) => {
    const norm = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
    const find = (word, n, from) => {
      let k = 0;
      for (const w of WORDS) {
        if (w.startMs / 1000 < from - 0.6) continue;
        if (norm(w.word) === norm(word) && ++k === n) return w;
      }
      throw new Error(`word not found in WORDS: ${word} #${n}`);
    };
    return { wt: (word, n = 1, from = 0) => find(word, n, from).startMs / 1000, wend: (word, n = 1, from = 0) => find(word, n, from).endMs / 1000 };
  };

  // ---------- iso.tsx ----------
  const line = (o, a, b, stroke = C.mid, sw = 2.5, op = 0.8) => {
    const [x1, y1] = iso(o, a), [x2, y2] = iso(o, b);
    return h("line", { x1, y1, x2, y2, stroke, strokeWidth: sw, opacity: op, strokeLinecap: "round" });
  };
  const dashAttrs = (draw) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - draw });

  const IsoBox = ({ o, w, d, h: H, t, kind = "plain", at = [0, 0, 0], dim = 0, ghost = false }) => {
    const [ax, ay, az] = at;
    const draw = clamp(t / 0.55);
    const fill = clamp((t - 0.4) / 0.5) * (1 - dim * 0.85);
    const snap = clamp((t - 0.35) / 0.45);
    const dy = (1 - back(snap)) * -46;
    const oo = { x: o.x, y: o.y + dy, s: o.s };
    const W = (x, y, z) => [ax + x, ay + y, az + z];
    const top = pts(oo, [W(0, 0, H), W(w, 0, H), W(w, d, H), W(0, d, H)]);
    const left = pts(oo, [W(0, d, 0), W(w, d, 0), W(w, d, H), W(0, d, H)]);
    const right = pts(oo, [W(w, d, 0), W(w, 0, 0), W(w, 0, H), W(w, d, H)]);
    const sw = 3.5;
    const dash = dashAttrs(draw);
    const details = [];
    const dOp = clamp((t - 0.7) / 0.3);
    if (kind === "cloud") {
      for (let k = 1; k <= 3; k++) details.push(line(oo, W(w, d, (H * k) / 4), W(w, 0, (H * k) / 4)));
      for (let k = 1; k <= 4; k++) details.push(line(oo, W((w * k) / 5, d, 10), W((w * k) / 5, d, H - 10), C.mid, 2, 0.5));
    } else if (kind === "rack") {
      for (let k = 1; k <= 5; k++) details.push(line(oo, W((w * k) / 6, d, 8), W((w * k) / 6, d, H - 8)));
      for (let k = 1; k <= 3; k++) details.push(line(oo, W(w, d - (d * k) / 4, 8), W(w, d - (d * k) / 4, H - 8), C.mid, 2, 0.5));
    } else if (kind === "chip") {
      for (let k = 1; k <= 7; k++) {
        details.push(line(oo, W((w * k) / 8, d, 0), W((w * k) / 8, d, H)));
        details.push(line(oo, W(w, d - (d * k) / 8, 0), W(w, d - (d * k) / 8, H)));
      }
      for (let k = 1; k <= 3; k++) {
        details.push(line(oo, W((w * k) / 4, 0, H), W((w * k) / 4, d, H), C.mid, 2, 0.45));
        details.push(line(oo, W(0, (d * k) / 4, H), W(w, (d * k) / 4, H), C.mid, 2, 0.45));
      }
    } else if (kind === "phone") {
      const inset = 10;
      details.push(h("polygon", { points: pts(oo, [W(inset, d, inset + 6), W(w - inset, d, inset + 6), W(w - inset, d, H - inset), W(inset, d, H - inset)]), fill: C.navy, opacity: 0.9 }));
    }
    const ghostOp = ghost ? 0.4 * (1 - clamp(t / 0.3)) : 0;
    const ghostEl = ghostOp > 0
      ? h("g", { opacity: ghostOp }, [left, right, top].map((pp) => h("polygon", { points: pp, fill: "none", stroke: C.navy, strokeWidth: 3, strokeDasharray: "12 10", strokeLinejoin: "round" })))
      : null;
    if (t <= 0) return h("g", {}, ghostEl);
    let cloudIcon = null;
    if (kind === "cloud") {
      const [cx, cy] = iso(oo, [ax + w / 2, ay + d / 2, az + H]);
      cloudIcon = h("g", { opacity: clamp((t - 0.7) / 0.3), transform: `translate(${cx} ${cy - 46})` },
        h("path", { d: "M -46 18 a 24 24 0 0 1 4 -46 a 32 32 0 0 1 58 -8 a 26 26 0 0 1 28 54 z", fill: C.white, stroke: C.navy, strokeWidth: 4, strokeLinejoin: "round" }));
    }
    return h("g", {},
      ghostEl,
      h("polygon", { points: left, fill: C.faceLeft, fillOpacity: fill, stroke: C.navy, strokeWidth: sw, strokeLinejoin: "round", ...dash }),
      h("polygon", { points: right, fill: C.faceRight, fillOpacity: fill, stroke: C.navy, strokeWidth: sw, strokeLinejoin: "round", ...dash }),
      h("polygon", { points: top, fill: C.tag, fillOpacity: fill, stroke: C.navy, strokeWidth: sw, strokeLinejoin: "round", ...dash }),
      h("g", { opacity: dOp * (1 - dim * 0.7) }, details),
      kind === "fab" && IsoBox({ o: { x: o.x, y: o.y + dy, s: o.s }, w: w * 0.5, d: d * 0.5, h: 22, at: [ax + w * 0.25, ay + d * 0.25, az + H], t: clamp((t - 0.55) / 0.45), kind: "chip" }),
      cloudIcon,
      kind === "lab" && Dome({ o: oo, cx: ax + w / 2, cy: ay + d / 2, z: az + H, r: Math.min(w, d) * 0.36, t: clamp((t - 0.6) / 0.4) }),
    );
  };

  const Dome = ({ o, cx, cy, z, r, t }) => {
    const [x, y] = iso(o, [cx, cy, z]);
    const rx = r * o.s * 1.2, ry = rx * 0.5;
    return h("g", { opacity: t },
      h("ellipse", { cx: x, cy: y, rx, ry, fill: C.white, stroke: C.navy, strokeWidth: 3 }),
      h("path", { d: `M ${x - rx} ${y} A ${rx} ${rx * 0.95} 0 0 1 ${x + rx} ${y}`, fill: C.tag, stroke: C.navy, strokeWidth: 3, transform: "translate(0 -4)" }),
      h("circle", { cx: x, cy: y - rx * 0.45, r: rx * 0.16, fill: C.orange, stroke: C.navy, strokeWidth: 2.5 }));
  };

  const FlowArrow = ({ from, to, t, time, color, token, count = 1, w = 6 }) => {
    if (t <= 0) return null;
    const [x1, y1] = from, [x2, y2] = to;
    const a = Math.atan2(y2 - y1, x2 - x1);
    const head = 18, draw = eo(t);
    const ex = x1 + (x2 - x1) * draw, ey = y1 + (y2 - y1) * draw;
    const tokens = [];
    if (t >= 1) {
      for (let i = 0; i < count; i++) {
        const ph = (time * 0.45 + i / count) % 1;
        const px = x1 + (x2 - x1) * ph, py = y1 + (y2 - y1) * ph, op = Math.sin(ph * Math.PI);
        tokens.push(token === "coin"
          ? h("g", { opacity: op }, h("circle", { cx: px, cy: py, r: 20, fill: C.orange, stroke: C.navy, strokeWidth: 3 }),
              h("text", { x: px, y: py + 8, textAnchor: "middle", fontFamily: "Space Grotesk, sans-serif", fontWeight: 800, fontSize: 24, fill: C.navy }, "$"))
          : h("g", { opacity: op }, h("rect", { x: px - 16, y: py - 16, width: 32, height: 32, rx: 3, fill: C.white, stroke: C.navy, strokeWidth: 3 }),
              h("rect", { x: px - 7, y: py - 7, width: 14, height: 14, fill: "none", stroke: C.mid, strokeWidth: 2 })));
      }
    }
    return h("g", {},
      h("line", { x1, y1, x2: ex, y2: ey, stroke: C.navy, strokeWidth: w + 4, strokeLinecap: "round" }),
      h("line", { x1, y1, x2: ex, y2: ey, stroke: color, strokeWidth: w, strokeLinecap: "round" }),
      t > 0.85 && h("g", {}, h("polygon", {
        points: `${x2},${y2} ${x2 - head * Math.cos(a - 0.45)},${y2 - head * Math.sin(a - 0.45)} ${x2 - head * Math.cos(a + 0.45)},${y2 - head * Math.sin(a + 0.45)}`,
        fill: color, stroke: C.navy, strokeWidth: 3, strokeLinejoin: "round" })),
      tokens);
  };

  // ---------- ui.tsx ----------
  const svgFull = (style, ...children) => h("svg", { width: 1080, height: 1920, style: { position: "absolute", inset: 0, ...style } }, ...children);

  const Sheet = ({ title = "AI COMPUTE CHAIN", sheet = "SHEET 1/1  REV A" } = {}) =>
    AbsoluteFill({ backgroundColor: C.paper },
      h("svg", { width: 1080, height: 1920, style: { position: "absolute", inset: 0 } },
        h("defs", {},
          h("pattern", { id: "grid", width: "60", height: "60", patternUnits: "userSpaceOnUse" },
            h("path", { d: "M 60 0 L 0 0 0 60", fill: "none", stroke: C.white, strokeWidth: "1.5", opacity: "0.28" })),
          h("pattern", { id: "grid5", width: "300", height: "300", patternUnits: "userSpaceOnUse" },
            h("path", { d: "M 300 0 L 0 0 0 300", fill: "none", stroke: C.white, strokeWidth: "2.5", opacity: "0.32" })),
          h("filter", { id: "grain", x: "0", y: "0", width: "100%", height: "100%" },
            h("feTurbulence", { type: "fractalNoise", baseFrequency: "0.9", numOctaves: "2", seed: "4" }),
            h("feColorMatrix", { type: "matrix", values: "0 0 0 0 0.04  0 0 0 0 0.16  0 0 0 0 0.29  0 0 0 0.5 0" }))),
        h("rect", { width: 1080, height: 1920, fill: "url(#grid)" }),
        h("rect", { width: 1080, height: 1920, fill: "url(#grid5)" }),
        h("rect", { width: 1080, height: 1920, filter: "url(#grain)", opacity: 0.07 }),
        h("rect", { x: 22, y: 22, width: 1036, height: 1876, fill: "none", stroke: C.navy, strokeWidth: 4 }),
        h("rect", { x: 36, y: 36, width: 1008, height: 1848, fill: "none", stroke: C.white, strokeWidth: 2 }),
        h("g", { transform: "translate(676 1812)" },
          h("rect", { width: 368, height: 72, fill: C.tag, stroke: C.navy, strokeWidth: 3 }),
          h("line", { x1: 0, y1: 36, x2: 368, y2: 36, stroke: C.navy, strokeWidth: 2 }),
          h("text", { x: 14, y: 27, fontFamily: FONT, fontWeight: 700, fontSize: 22, fill: C.navy, letterSpacing: 2 }, title),
          h("text", { x: 14, y: 61, fontFamily: FONT, fontWeight: 500, fontSize: 22, fill: C.mid, letterSpacing: 2 }, sheet))));

  const tagHeight = (names, role, chip) => 18 + 52 + (names ? names.length : 0) * 46 + (role ? role.length : 0) * 42 + (chip ? 70 : 0) + 14;

  const PartTag = ({ target, x, y, w, index, title, names, role, t, chip, collapsed = 0, leader = true, titleSize = 38 }) => {
    const H = tagHeight(names, role, !!chip);
    const lead = eo(prog(t, 0, 0.5));
    const box = eo(prog(t, 0.45, 0.5));
    const midY = y + 38, elbowX = x - 36, full = 1 - collapsed;
    const total = Math.hypot(elbowX - target[0], midY - target[1]) + 36;
    const shown = total * lead;
    const seg1 = Math.hypot(elbowX - target[0], midY - target[1]);
    const p1 = Math.min(shown, seg1) / seg1;
    const lx = target[0] + (elbowX - target[0]) * p1, ly = target[1] + (midY - target[1]) * p1;
    const p2 = Math.max(0, shown - seg1) / 36;
    return F(
      h("svg", { width: 1080, height: 1920, style: { position: "absolute", inset: 0, overflow: "visible", opacity: leader ? 1 - 0.7 * collapsed : 0 } },
        h("polyline", { points: `${target[0]},${target[1]} ${lx},${ly}`, fill: "none", stroke: C.navy, strokeWidth: 4, strokeLinecap: "round" }),
        p2 > 0 && h("line", { x1: elbowX, y1: midY, x2: elbowX + 36 * p2, y2: midY, stroke: C.navy, strokeWidth: 4, strokeLinecap: "round" }),
        h("circle", { cx: target[0], cy: target[1], r: 9 * lead, fill: C.orange, stroke: C.navy, strokeWidth: 3 })),
      h("div", { style: {
          position: "absolute", left: x, top: y,
          width: collapsed > 0 ? w * (0.8 + 0.2 * full) : w,
          height: collapsed > 0 ? 72 + (H - 72) * full : H,
          opacity: box, transform: `translateX(${(1 - box) * 30}px)`,
          background: C.tag, border: `3.5px solid ${C.navy}`, boxShadow: `6px 6px 0 ${C.navy}33`,
          fontFamily: FONT, color: C.navy, overflow: "hidden", boxSizing: "border-box" } },
        h("div", { style: { display: "flex", alignItems: "center", gap: 14, padding: "14px 16px 0" } },
          h("div", { style: { width: 44, height: 44, borderRadius: 22, background: C.navy, color: C.white, fontWeight: 800, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" } }, index),
          h("div", { style: { fontWeight: 800, fontSize: titleSize, letterSpacing: 1, whiteSpace: "nowrap" } }, title)),
        full > 0.35 && h("div", { style: { padding: "6px 16px 0 16px", opacity: full } },
          (names || []).map((n) => h("div", { style: { fontSize: 36, fontWeight: 600, lineHeight: "46px", whiteSpace: "nowrap" } }, n)),
          (role || []).map((r) => h("div", { style: { fontSize: 34, fontWeight: 500, lineHeight: "42px", color: C.mid, whiteSpace: "nowrap" } }, r)),
          chip && h("div", { style: { marginTop: 10, background: C.orange, border: `3px solid ${C.navy}`, color: C.navy, fontWeight: 800, fontSize: 34, padding: "6px 12px", display: "inline-block" } }, chip.text))));
  };

  const StepRail = ({ time, ys, lit, labels, fadeIn = 0, closed = 0 }) => {
    const op = eo(clamp(fadeIn));
    return svgFull({ opacity: op },
      h("line", { x1: 92, y1: ys[0], x2: 92, y2: ys[ys.length - 1], stroke: C.navy, strokeWidth: 4, strokeDasharray: "4 12", strokeLinecap: "round" }),
      ys.map((y, i) => {
        const on = time >= lit[i];
        const active = on && (i === lit.length - 1 || time < lit[i + 1]);
        const fill = active || closed > 0 ? C.orange : on ? C.navy : C.tag;
        const txt = on && !(active || closed > 0) ? C.white : C.navy;
        return h("g", {},
          h("circle", { cx: 92, cy: y, r: 34, fill, stroke: C.navy, strokeWidth: 4 }),
          h("text", { x: 92, y: y + 12, textAnchor: "middle", fontFamily: FONT, fontWeight: 800, fontSize: 34, fill: txt }, i + 1),
          h("text", { transform: `translate(${92 + 34} ${y + 56}) rotate(-90)`, textAnchor: "end", fontFamily: FONT, fontWeight: 700, fontSize: 34, letterSpacing: 2, fill: C.navy, opacity: on ? 1 : 0.55 }, labels[i]));
      }));
  };

  const Callout = ({ x, y, w, t, big, small, foot, bigSize = 84, footSize = 28 }) => {
    const a = eo(prog(t, 0, 0.5)), u = eo(prog(t, 0.4, 0.5));
    return h("div", { style: { position: "absolute", left: x, top: y, width: w, opacity: a, transform: `translateY(${(1 - a) * 24}px)`, background: C.tag, border: `3.5px solid ${C.navy}`, boxShadow: `6px 6px 0 ${C.navy}33`, padding: "14px 20px 16px", fontFamily: FONT, color: C.navy, boxSizing: "border-box" } },
      big && h("div", { style: { fontWeight: 800, fontSize: bigSize, lineHeight: 1.05, letterSpacing: -1 } }, big),
      h("div", { style: { height: 8, background: C.orange, width: `${u * 100}%`, margin: "6px 0 8px", borderBottom: `2px solid ${C.navy}` } }),
      small.map((s) => h("div", { style: { fontSize: 36, fontWeight: 600, lineHeight: "44px" } }, s)),
      foot && h("div", { style: { fontSize: footSize, fontWeight: 500, color: C.mid, marginTop: 6 } }, foot));
  };

  const Legend = ({ x, y, t }) =>
    svgFull({ opacity: eo(clamp(t)) },
      h("g", { transform: `translate(${x} ${y})` },
        h("rect", { x: -14, y: -14, width: 420, height: 124, fill: C.tag, stroke: C.navy, strokeWidth: 3 }),
        h("line", { x1: 0, y1: 22, x2: 70, y2: 22, stroke: C.navy, strokeWidth: 14, strokeLinecap: "round" }),
        h("line", { x1: 0, y1: 22, x2: 70, y2: 22, stroke: C.white, strokeWidth: 8, strokeLinecap: "round" }),
        h("text", { x: 92, y: 34, fontFamily: FONT, fontWeight: 600, fontSize: 34, fill: C.navy }, "chips flow down"),
        h("line", { x1: 0, y1: 78, x2: 70, y2: 78, stroke: C.navy, strokeWidth: 14, strokeLinecap: "round" }),
        h("line", { x1: 0, y1: 78, x2: 70, y2: 78, stroke: C.orange, strokeWidth: 8, strokeLinecap: "round" }),
        h("text", { x: 92, y: 90, fontFamily: FONT, fontWeight: 600, fontSize: 34, fill: C.navy }, "money flows up")));

  const buildPages = (words) => {
    const pages = [];
    let cur = [], chars = 0;
    for (const w of words) {
      const len = w.word.length + 1;
      const last = cur[cur.length - 1];
      const sentenceEnd = /[.!?]$/.test(last ? last.word : "");
      if (cur.length && (cur.length >= 3 || chars + len > 19 || sentenceEnd)) { pages.push(cur); cur = []; chars = 0; }
      cur.push(w); chars += len;
    }
    if (cur.length) pages.push(cur);
    return pages;
  };

  // pages: buildPages(words), built once by the caller. time in seconds.
  const Captions = ({ time, pages, bottom = 108 }) => {
    const ms = time * 1000;
    let idx = -1;
    for (let i = 0; i < pages.length; i++) {
      const start = pages[i][0].startMs;
      const next = pages[i + 1] ? pages[i + 1][0].startMs : Infinity;
      const end = Math.min(next, pages[i][pages[i].length - 1].endMs + 500);
      if (ms >= start && ms < end) idx = i;
    }
    if (idx < 0) return null;
    const page = pages[idx];
    const age = clamp((ms - page[0].startMs) / 160);
    return AbsoluteFill({ justifyContent: "flex-end", alignItems: "center", paddingBottom: bottom },
      h("div", { style: { background: C.tag, border: `3.5px solid ${C.navy}`, boxShadow: `6px 6px 0 ${C.navy}33`, padding: "12px 22px", display: "flex", gap: 14, alignItems: "center", opacity: eo(age), transform: `translateY(${(1 - eo(age)) * 16}px)`, maxWidth: 980 } },
        page.map((w) => {
          const active = ms >= w.startMs && ms < w.endMs;
          return h("span", { style: { fontFamily: FONT, fontWeight: 700, fontSize: 64, lineHeight: "76px", padding: "0 14px", background: active ? C.navy : "transparent", color: active ? C.white : C.navy, whiteSpace: "nowrap" } }, w.word);
        })));
  };

  window.BP = { h, F, Raw, AbsoluteFill, svgFull, C, FONT, FPS, clamp, prog, eo, eio, back, iso, pts, COS30, applyPalette, makeWordTime,
    IsoBox, Dome, FlowArrow, Sheet, tagHeight, PartTag, StepRail, Callout, Legend, buildPages, Captions };
})();
