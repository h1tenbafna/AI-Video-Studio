// Topic objects for the blood-donation episode: line-by-line port of
// remotion-composer/src/explainers/blood-donation-journey/geo.tsx. Needs window.BP and window.EP (data.js).
(function () {
  const { h, F, C, FONT, iso, pts, clamp, eo, back, COS30, IsoBox } = window.BP;
  const BLOOD = window.EP.BLOOD;
  const SW = 3.5;
  const dash = (draw) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - draw });

  const ring = (o, c, r, a0 = 0, a1 = 360, n = 40) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
      out.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2]]);
    }
    return out;
  };
  const planeX = (o, at) => { const [ex, ey] = iso(o, at); return `matrix(${COS30 * o.s} ${0.5 * o.s} 0 ${-o.s} ${ex} ${ey})`; };
  const planeXText = (o, at) => { const [ex, ey] = iso(o, at); return `matrix(${COS30} 0.5 0 1 ${ex} ${ey})`; };
  const planeY = (o, at) => { const [ex, ey] = iso(o, at); return `matrix(${-COS30 * o.s} ${0.5 * o.s} 0 ${-o.s} ${ex} ${ey})`; };

  const Cyl = ({ o, at, r, h: H, t, side = C.faceRight, top = C.tag, ghost }) => {
    if (t <= 0 && !ghost) return null;
    const draw = clamp(t / 0.55), fill = clamp((t - 0.4) / 0.5);
    const dy = (1 - back(clamp((t - 0.35) / 0.45))) * -40;
    const oo = { ...o, y: o.y + dy };
    const [cx, cy, z] = at;
    const front = [...ring(oo, [cx, cy, z], r, -45, 135), ...ring(oo, [cx, cy, z + H], r, 135, -45)];
    const topR = ring(oo, [cx, cy, z + H], r, 0, 360);
    if (t <= 0) return h("polygon", { points: pts(o, front), fill: "none", stroke: C.navy, strokeWidth: 3, strokeDasharray: "12 10", opacity: 0.4 });
    return h("g", {},
      h("polygon", { points: pts(oo, front), fill: side, fillOpacity: fill, stroke: C.navy, strokeWidth: SW, strokeLinejoin: "round", ...dash(draw) }),
      h("polygon", { points: pts(oo, topR), fill: top, fillOpacity: fill, stroke: C.navy, strokeWidth: SW, strokeLinejoin: "round", ...dash(draw) }));
  };

  const BloodBag = ({ o, at, w = 90, h: H = 130, t, level = 1, id, layers, plasmaColor = BLOOD.plasma, fillColor = BLOOD.whole, ghost = false, tilt = 0 }) => {
    if (t <= 0) return null;
    const draw = clamp(t / 0.5), op = clamp((t - 0.35) / 0.4);
    const body = `M 8 0 H ${w - 8} Q ${w} 0 ${w} 8 V ${H - 22} Q ${w} ${H - 14} ${w - 10} ${H - 12} H 10 Q 0 ${H - 14} 0 ${H - 22} V 8 Q 0 0 8 0 Z`;
    const inner = H - 22;
    const ns = "non-scaling-stroke";
    return h("g", { transform: planeX(o, at) },
      h("g", { transform: `rotate(${tilt} ${w / 2} ${H / 2})` },
        h("defs", {}, h("clipPath", { id: `bag-${id}` }, h("path", { d: body }))),
        h("rect", { x: w / 2 - 12, y: H - 12, width: 24, height: 14, rx: 4, fill: C.white, fillOpacity: op, stroke: C.navy, strokeWidth: 3, vectorEffect: ns, ...dash(draw) }),
        h("line", { x1: w * 0.25, y1: H - 12, x2: w * 0.25, y2: H + 4, stroke: C.navy, strokeWidth: 3, vectorEffect: ns, opacity: op }),
        h("line", { x1: w * 0.75, y1: H - 12, x2: w * 0.75, y2: H + 4, stroke: C.navy, strokeWidth: 3, vectorEffect: ns, opacity: op }),
        h("path", { d: body, fill: C.white, fillOpacity: ghost ? 0 : 0.85 * op, stroke: C.navy, strokeWidth: SW, vectorEffect: ns, ...(ghost ? { strokeDasharray: "10 8" } : dash(draw)) }),
        !ghost && h("g", { clipPath: `url(#bag-${id})`, opacity: op },
          layers
            ? F(
                h("rect", { x: 0, y: 0, width: w, height: inner * layers.red, fill: BLOOD.red }),
                h("rect", { x: 0, y: inner * layers.red, width: w, height: inner * layers.platelets, fill: BLOOD.platelets }),
                h("rect", { x: 0, y: inner * (layers.red + layers.platelets), width: w, height: inner * layers.plasma, fill: plasmaColor }))
            : h("rect", { x: 0, y: 0, width: w, height: inner * clamp(level), fill: fillColor })),
        !ghost && h("rect", { x: w * 0.2, y: inner * 0.55, width: w * 0.6, height: inner * 0.28, fill: C.tag, fillOpacity: op * 0.9, stroke: C.navy, strokeWidth: 2, vectorEffect: ns, opacity: op }),
        !ghost && [0.62, 0.7].map((f) => h("line", { x1: w * 0.28, y1: inner * f, x2: w * 0.72, y2: inner * f, stroke: C.mid, strokeWidth: 2, vectorEffect: ns, opacity: op }))));
  };

  const DonorChair = ({ o, t }) => {
    const a = clamp(t / 0.6), b = clamp((t - 0.25) / 0.6), c = clamp((t - 0.45) / 0.55);
    const draw = clamp((t - 0.3) / 0.5), fill = clamp((t - 0.55) / 0.4);
    const back3 = [[0, 0, 70], [0, 110, 70], [-60, 110, 190], [-60, 0, 190]];
    const leg3 = [[150, 0, 70], [150, 110, 70], [210, 110, 30], [210, 0, 30]];
    return h("g", {},
      IsoBox({ o, w: 60, d: 60, h: 50, at: [50, 25, 0], t: a }),
      IsoBox({ o, w: 150, d: 110, h: 20, at: [0, 0, 50], t: b }),
      t > 0.3 && F(
        h("polygon", { points: pts(o, back3), fill: C.faceLeft, fillOpacity: fill, stroke: C.navy, strokeWidth: SW, strokeLinejoin: "round", ...dash(draw) }),
        h("polygon", { points: pts(o, leg3), fill: C.faceLeft, fillOpacity: fill, stroke: C.navy, strokeWidth: SW, strokeLinejoin: "round", ...dash(draw) }),
        h("polygon", { points: pts(o, [[-48, 20, 175], [-48, 90, 175], [-62, 90, 200], [-62, 20, 200]]), fill: C.white, fillOpacity: fill, stroke: C.navy, strokeWidth: 3, strokeLinejoin: "round", ...dash(draw) })),
      IsoBox({ o, w: 120, d: 22, h: 14, at: [20, 112, 100], t: c }),
      IsoBox({ o, w: 14, d: 14, h: 30, at: [70, 116, 70], t: c }));
  };

  const Snowflake = ({ x, y, r, op }) =>
    h("g", { opacity: op, stroke: C.navy, strokeWidth: 3, strokeLinecap: "round" },
      [0, 60, 120].map((a) => {
        const rad = (a * Math.PI) / 180;
        return h("line", { x1: x - r * Math.cos(rad), y1: y - r * Math.sin(rad), x2: x + r * Math.cos(rad), y2: y + r * Math.sin(rad) });
      }));

  const Cooler = ({ o, at = [0, 0, 0], t }) => {
    const [sx, sy] = iso(o, [at[0] + 100, at[1] + 30, at[2] + 40]);
    return h("g", {},
      IsoBox({ o, w: 100, d: 70, h: 70, at, t }),
      IsoBox({ o, w: 104, d: 74, h: 12, at: [at[0] - 2, at[1] - 2, at[2] + 70], t: clamp((t - 0.3) / 0.7) }),
      Snowflake({ x: sx + 8, y: sy - 2, r: 16 * o.s, op: clamp((t - 0.75) / 0.25) }));
  };

  const Van = ({ o, at, t, label }) => {
    const [x, y, z] = at;
    const wheel = (p) => {
      const [cx, cy] = iso(o, p);
      return h("ellipse", { cx, cy, rx: 18 * o.s, ry: 20 * o.s, transform: `rotate(-30 ${cx} ${cy})`, fill: C.navy, opacity: clamp((t - 0.5) / 0.3) });
    };
    return h("g", {},
      wheel([x + 40, y + 90, z + 10]),
      wheel([x + 150, y + 90, z + 10]),
      IsoBox({ o, w: 160, d: 90, h: 90, at: [x, y, z + 10], t }),
      IsoBox({ o, w: 55, d: 90, h: 60, at: [x + 160, y, z + 10], t: clamp((t - 0.2) / 0.8) }),
      t > 0.6 && h("polygon", { points: pts(o, [[x + 215, y + 12, z + 40], [x + 215, y + 78, z + 40], [x + 215, y + 78, z + 64], [x + 215, y + 12, z + 64]]), fill: C.mid, opacity: 0.6 * clamp((t - 0.6) / 0.3) }),
      wheel([x + 40, y + 90, z + 10]),
      label && t > 0.7 && h("text", { transform: planeXText(o, [x + 22, y + 90, z + 62]), fontFamily: FONT, fontWeight: 800, fontSize: 26 * o.s, fill: C.navy, opacity: clamp((t - 0.7) / 0.3) }, label));
  };

  const Tube = ({ o, at, t, color = BLOOD.whole }) =>
    h("g", {},
      Cyl({ o, at, r: 9, h: 56, t, side: color, top: C.navy }),
      Cyl({ o, at: [at[0], at[1], at[2] + 56], r: 10, h: 10, t: clamp((t - 0.4) / 0.6), side: C.white, top: C.white }));

  const Check = ({ x, y, t, s = 1 }) => {
    if (t <= 0) return null;
    const p = eo(clamp(t));
    return h("g", { transform: `translate(${x} ${y}) scale(${s * (0.6 + 0.4 * back(clamp(t)))})` },
      h("circle", { r: 22, fill: C.tag, stroke: C.navy, strokeWidth: 3.5, opacity: p }),
      h("path", { d: "M -10 1 L -3 9 L 11 -8", fill: "none", stroke: C.navy, strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round", ...dash(p) }));
  };

  const Dial = ({ x, y, r, t, remaining, warn = 0, label }) => {
    if (t <= 0) return null;
    const a = eo(clamp(t)), rem = clamp(remaining);
    const end = -90 + 360 * rem, large = rem > 0.5 ? 1 : 0;
    const ex = x + r * 0.78 * Math.cos((end * Math.PI) / 180), ey = y + r * 0.78 * Math.sin((end * Math.PI) / 180);
    const shake = warn > 0 ? Math.sin(warn * 40) * 5 * (1 - warn) : 0;
    const ticks = [];
    for (let i = 0; i < 12; i++) {
      const g = (i * 30 * Math.PI) / 180;
      ticks.push(h("line", { x1: x + Math.sin(g) * r * 0.84, y1: y - Math.cos(g) * r * 0.84, x2: x + Math.sin(g) * r * 0.96, y2: y - Math.cos(g) * r * 0.96, stroke: C.navy, strokeWidth: i % 3 === 0 ? 5 : 2.5 }));
    }
    return h("g", { opacity: a, transform: `translate(${shake} 0)` },
      h("circle", { cx: x, cy: y, r, fill: C.tag, stroke: C.navy, strokeWidth: 5 }),
      warn > 0 && h("circle", { cx: x, cy: y, r: r * 0.8, fill: C.orange, opacity: 0.35 * Math.min(1, warn * 2) }),
      rem >= 0.999 && h("circle", { cx: x, cy: y, r: r * 0.78, fill: C.faceRight, stroke: C.navy, strokeWidth: 2.5 }),
      rem > 0.002 && rem < 0.999 && h("path", { d: `M ${x} ${y} L ${x} ${y - r * 0.78} A ${r * 0.78} ${r * 0.78} 0 ${large} 1 ${ex} ${ey} Z`, fill: C.faceRight, stroke: C.navy, strokeWidth: 2.5 }),
      ticks,
      h("line", { x1: x, y1: y, x2: ex, y2: ey, stroke: C.navy, strokeWidth: 6, strokeLinecap: "round" }),
      h("circle", { cx: x, cy: y, r: 8, fill: C.navy }),
      h("text", { x, y: y + r + 46, textAnchor: "middle", fontFamily: FONT, fontWeight: 800, fontSize: 36, fill: C.navy }, label));
  };

  const Hospital = ({ o, at = [0, 0, 0], t }) => {
    const [x, y, z] = at;
    const op = clamp((t - 0.6) / 0.4);
    const wins = [];
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 4; c++)
        wins.push(h("polygon", { points: pts(o, [[x + 25 + c * 48, y + 160, z + 30 + r * 50], [x + 55 + c * 48, y + 160, z + 30 + r * 50], [x + 55 + c * 48, y + 160, z + 60 + r * 50], [x + 25 + c * 48, y + 160, z + 60 + r * 50]]), fill: C.faceRight, stroke: C.navy, strokeWidth: 2.5, opacity: op }));
    const [hx, hy] = iso(o, [x + 220, y + 80, z + 160]);
    return h("g", {},
      IsoBox({ o, w: 220, d: 160, h: 180, at, t }),
      wins,
      h("g", { transform: planeY(o, [x + 220, y + 120, z + 120]), opacity: op },
        h("rect", { x: 0, y: 0, width: 80, height: 80, fill: C.white, stroke: C.navy, strokeWidth: 3, vectorEffect: "non-scaling-stroke" })),
      h("text", { x: hx, y: hy + 6, textAnchor: "middle", fontFamily: FONT, fontWeight: 800, fontSize: 58 * o.s, fill: C.navy, opacity: op }, "H"));
  };

  const Bed = ({ o, at, t, lit, bag, id }) => {
    const [x, y, z] = at;
    const l = clamp(lit);
    const [hx, hy] = iso(o, [x + 18, y + 35, z + 62]);
    const body = [[x + 40, y + 12, z + 48], [x + 150, y + 12, z + 48], [x + 150, y + 58, z + 48], [x + 40, y + 58, z + 48]];
    const [a1, b1] = iso(o, [x + 30, y - 10, z]), [a2, b2] = iso(o, [x + 30, y - 10, z + 190]);
    return h("g", {},
      IsoBox({ o, w: 170, d: 70, h: 34, at, t }),
      IsoBox({ o, w: 170, d: 70, h: 12, at: [x, y, z + 34], t: clamp((t - 0.3) / 0.7) }),
      IsoBox({ o, w: 10, d: 70, h: 50, at: [x - 10, y, z], t: clamp((t - 0.4) / 0.6) }),
      t > 0.6 && h("g", {},
        h("polygon", { points: pts(o, body), fill: l > 0 ? C.tag : "none", fillOpacity: l, stroke: C.navy, strokeWidth: 3, strokeDasharray: l > 0.5 ? undefined : "10 8" }),
        h("circle", { cx: hx, cy: hy, r: 20 * o.s, fill: l > 0 ? C.white : "none", fillOpacity: l, stroke: C.navy, strokeWidth: 3, strokeDasharray: l > 0.5 ? undefined : "8 6" }),
        h("line", { x1: a1, y1: b1, x2: a2, y2: b2, stroke: C.navy, strokeWidth: 4 }),
        BloodBag({ o: { ...o, s: o.s * 0.5 }, at: [(x + 6) / 0.5 - 0, (y - 10) / 0.5, (z + 110) / 0.5], t: clamp(l * 2), id: `bed-${id}`, fillColor: bag, w: 70, h: 100 })));
  };

  const SourceTag = ({ x, y, t, text }) => {
    const a = eo(clamp(t));
    return h("div", { style: { position: "absolute", left: x, top: y, opacity: a, transform: `translateY(${(1 - a) * 12}px)`, fontFamily: FONT, fontSize: 30, fontWeight: 600, color: C.mid, background: C.tag, border: `2.5px solid ${C.navy}`, padding: "4px 12px", whiteSpace: "nowrap" } }, `Source: ${text}`);
  };

  window.GEO = { ring, planeX, planeXText, planeY, Cyl, BloodBag, DonorChair, Snowflake, Cooler, Van, Tube, Check, Dial, Hospital, Bed, SourceTag };
})();
