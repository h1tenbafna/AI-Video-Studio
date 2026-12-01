// "One Bag, Three Patients" scenes: line-by-line port of
// remotion-composer/src/explainers/blood-donation-journey/scenes.tsx. Each scene is (t local seconds) => markup.
(function () {
  const { h, AbsoluteFill, svgFull, C, FONT, clamp, eo, eio, prog, iso, back, pts, IsoBox, PartTag, Callout } = window.BP;
  const { BloodBag, Bed, Check, Cooler, Cyl, Dial, DonorChair, Hospital, SourceTag, Snowflake, Tube, Van, ring } = window.GEO;
  const { BLOOD, SECTIONS } = window.EP;
  const { wt } = window.BP.makeWordTime(window.EP.WORDS);

  const SRC = "NHS Blood and Transplant";
  const fadeOf = (t, dur, first = false) => Math.min(first ? 1 : eo(prog(t, 0, 0.25)), 1 - eo(prog(t, dur - 0.25, 0.25)));
  const tgt = (o, p) => iso(o, p);
  const lerp = (a, b, k) => a + (b - a) * k;
  const mix = (h1, h2, k) => {
    const p = (hx) => [1, 3, 5].map((i) => parseInt(hx.slice(i, i + 2), 16));
    const a = p(h1), b = p(h2);
    return "#" + a.map((v, i) => Math.round(lerp(v, b[i], clamp(k))).toString(16).padStart(2, "0")).join("");
  };
  const fill = (op, ...children) => AbsoluteFill({ opacity: op }, ...children);

  // ---------------- scene boundaries ----------------
  const S = SECTIONS, PAD = 0.25;
  const SCENES = [
    [0, S.s3[0] - PAD],
    [S.s3[0] - PAD, S.s4[0] - PAD],
    [S.s4[0] - PAD, S.s5[0] - PAD],
    [S.s5[0] - PAD, S.s6[0] - PAD],
    [S.s6[0] - PAD, S.s7[0] - PAD],
    [S.s7[0] - PAD, S.s8[0] - PAD],
    [S.s8[0] - PAD, S.s8[1] + 1.8],
  ];
  const TOTAL_SECONDS = SCENES[SCENES.length - 1][1];
  const dur = (i) => SCENES[i][1] - SCENES[i][0];

  // ---------------- journey bar ----------------
  const STATIONS = ["COLLECT", "TEST", "SPLIT", "STORE", "DELIVER"];
  const JourneyBar = (g) => {
    if (g < SCENES[1][0]) return null;
    const active = SCENES.findIndex(([a, b]) => g >= a && g < b) - 1;
    const a = eo(prog(g, SCENES[1][0], 0.5));
    const xs = STATIONS.map((_, i) => 130 + i * 205);
    return svgFull({ opacity: a },
      h("rect", { x: 40, y: 40, width: 1000, height: 112, fill: C.tag, stroke: C.navy, strokeWidth: 3.5 }),
      h("line", { x1: xs[0], y1: 78, x2: xs[4], y2: 78, stroke: C.navy, strokeWidth: 4, strokeDasharray: "10 8" }),
      STATIONS.map((s, i) => {
        const on = active >= i || active >= 5;
        const cur = active === i;
        return h("g", {},
          h("circle", { cx: xs[i], cy: 78, r: cur ? 20 : 16, fill: on ? (cur ? C.orange : C.navy) : C.tag, stroke: C.navy, strokeWidth: 3.5 }),
          h("text", { x: xs[i], y: 134, textAnchor: "middle", fontFamily: FONT, fontWeight: cur ? 800 : 600, fontSize: 26, fill: on ? C.navy : C.mid, letterSpacing: 1 }, s));
      }));
  };

  // ======================= Scene 1: hook + bridge =======================
  const Scene1 = (t) => {
    const st = SCENES[0][0];
    const L = (w, n = 1) => wt(w, n) - st;
    const fade = fadeOf(t, dur(0), true);
    const oBag = { x: 430, y: 800, s: 3.2 };
    const route = eo(prog(t, L("go"), 1.0));
    const q = back(prog(t, L("go") + 0.5, 0.5));
    const trip = prog(t, L("trip"), 1.6);
    const fork = eo(prog(t, L("splits"), 0.8));
    const sway = Math.sin(t * 2.2) * 2;
    const x0 = 540, y0 = 860, y1 = 1440;
    const ys = [960, 1060, 1160, 1260, 1360];
    const forkEnd = [[360, 1580, BLOOD.red], [540, 1600, BLOOD.platelets], [720, 1580, BLOOD.plasma]];
    return fill(fade,
      svgFull({},
        BloodBag({ o: oBag, at: [0, 0, 0], t: 1, level: 0.86, id: "hook", tilt: sway }),
        h("line", { x1: x0, y1: y0, x2: x0, y2: lerp(y0, y1, route), stroke: C.navy, strokeWidth: 6, strokeDasharray: "16 12", strokeLinecap: "round" }),
        ys.map((y, i) => {
          const a = eo(prog(trip, i * 0.16, 0.25));
          return a > 0 ? h("circle", { cx: x0, cy: y, r: 14 * a + 4, fill: C.tag, stroke: C.navy, strokeWidth: 3.5, opacity: a }) : null;
        }),
        forkEnd.map(([x, y, col]) =>
          h("g", { opacity: fork },
            h("line", { x1: x0, y1: y1, x2: lerp(x0, x, fork), y2: lerp(y1, y, fork), stroke: C.navy, strokeWidth: 6, strokeDasharray: "16 12", strokeLinecap: "round" }),
            h("circle", { cx: lerp(x0, x, fork), cy: lerp(y1, y, fork), r: 22, fill: col, stroke: C.navy, strokeWidth: 4 })))),
      q > 0 && h("div", { style: { position: "absolute", left: 600, top: lerp(y0, 1020, eo(clamp(route))) - 40, transform: `scale(${q})`, transformOrigin: "left center", background: C.tag, border: `3.5px solid ${C.navy}`, boxShadow: `6px 6px 0 ${C.navy}33`, fontFamily: FONT, fontWeight: 800, fontSize: 64, color: C.navy, padding: "2px 26px", opacity: 1 - eo(clamp(trip * 4)) } }, "?"),
      STATIONS.map((s, i) => {
        const a = eo(prog(trip, i * 0.16 + 0.05, 0.25));
        return h("div", { style: { position: "absolute", left: 590, top: ys[i] - 22, opacity: a * (1 - fork * 0.6), fontFamily: FONT, fontWeight: 700, fontSize: 34, color: C.navy, letterSpacing: 1 } }, `${i + 1} ${s}`);
      }));
  };

  // ======================= Scene 2: collect =======================
  const Scene2 = (t) => {
    const st = SCENES[1][0];
    const L = (w, n = 1) => wt(w, n, st) - st;
    const fade = fadeOf(t, dur(1));
    const o = { x: 330, y: 760, s: 1.55 };
    const chairT = prog(t, L("donor") - 0.6, 1.3);
    const scaleT = prog(t, L("bag") - 0.4, 0.8);
    const fillK = eio(prog(t, L("fills"), Math.max(0.6, L("sealed") - L("fills"))));
    const seal = back(prog(t, L("sealed"), 0.35));
    const ride = eio(prog(t, L("rides"), 0.9));
    const coolT = prog(t, L("rides") - 0.6, 0.8);
    const vanIn = prog(t, L("blood") - 0.8, 0.9);
    const drive = eio(prog(t, L("box") + 0.1, 1.4));
    const bagAt = [lerp(110, 380, ride), lerp(175, 205, ride), lerp(40, 120, ride) - 60 * eo(prog(t, L("rides") + 0.6, 0.4))];
    const bagGone = 1 - clamp((t - (L("rides") + 0.85)) / 0.15);
    const oV = { x: 520 + 520 * drive, y: 1230 + 260 * drive, s: 1.1 };
    const armTip = tgt(o, [40, 123, 114]);
    const bagTop = tgt(o, [110 + 20, 175, 40 + 125]);
    return fill(fade,
      svgFull({},
        DonorChair({ o, t: chairT }),
        IsoBox({ o, w: 110, d: 70, h: 40, at: [90, 160, 0], t: scaleT }),
        scaleT > 0.6 && ride < 0.05 && h("path", { d: `M ${armTip[0]} ${armTip[1]} C ${armTip[0] + 40} ${armTip[1] + 120}, ${bagTop[0] - 30} ${bagTop[1] - 140}, ${bagTop[0]} ${bagTop[1]}`, fill: "none", stroke: BLOOD.whole, strokeWidth: 6, opacity: eo(prog(t, L("bag") - 0.2, 0.4)) }),
        seal > 0 && ride < 0.05 && h("rect", { x: (armTip[0] + bagTop[0]) / 2 - 20, y: (armTip[1] + bagTop[1]) / 2 - 10, width: 40 * seal, height: 20, fill: C.navy, rx: 4 }),
        Cooler({ o, at: [330, 170, 0], t: coolT }),
        bagGone > 0 && BloodBag({ o, at: bagAt, t: clamp(scaleT * 1.4), level: fillK, id: "collect", w: 70, h: 100 }),
        Van({ o: oV, at: [0, 0, 0], t: vanIn, label: "COLD CHAIN" }),
        drive > 0.02 && Cooler({ o: { ...oV, s: oV.s * 0.8 }, at: [60, 20, 125], t: 1 })),
      PartTag({ target: tgt(o, [150, 55, 70]), x: 560, y: 250, w: 440, index: "1", title: "DONOR CHAIR", role: ["bag fills, then sealed"], t: prog(t, L("donor") + 0.2, 1.0) }));
  };

  // ======================= Scene 3: test =======================
  const Scene3 = (t) => {
    const st = SCENES[2][0];
    const L = (w, n = 1) => wt(w, n, st) - st;
    const fade = fadeOf(t, dur(2));
    const oBag = { x: 170, y: 760, s: 2.0 };
    const o = { x: 470, y: 1090, s: 1.45 };
    const benchT = prog(t, 0.0, 1.1);
    const rackT = prog(t, 0.5, 0.9);
    const brk = (i) => eio(prog(t, L("break") + i * 0.18, 1.1));
    const starts = [[-210, -150, 300], [-180, -150, 300], [-150, -150, 300]];
    const ends = [[40, 50, 80], [90, 50, 80], [140, 50, 80]];
    const tested = L("tested");
    return fill(fade,
      svgFull({},
        BloodBag({ o: oBag, at: [0, 0, 0], t: 1, level: 0.86, id: "test" }),
        IsoBox({ o, w: 300, d: 120, h: 60, at: [0, 0, 0], t: benchT }),
        IsoBox({ o, w: 170, d: 40, h: 20, at: [20, 40, 60], t: rackT }),
        IsoBox({ o, w: 80, d: 90, h: 110, at: [210, 10, 60], t: prog(t, 0.8, 1.0) }),
        t > 1.6 && h("polygon", { points: pts(o, [[290, 25, 100], [290, 85, 100], [290, 85, 150], [290, 25, 150]]), fill: C.navy, opacity: 0.85 * eo(prog(t, 1.6, 0.4)) }),
        [0, 1, 2].map((i) => {
          const k = brk(i);
          const p = [lerp(starts[i][0], ends[i][0], k), lerp(starts[i][1], ends[i][1], k), lerp(starts[i][2], ends[i][2], k)];
          return Tube({ o, at: p, t: clamp(t / 0.4) });
        }),
        [0, 1, 2].map((i) => {
          const [x, y] = iso(o, [ends[i][0], ends[i][1], ends[i][2] + 120]);
          return Check({ x, y, t: prog(t, tested + i * 0.25, 0.4) });
        })),
      PartTag({ target: tgt(o, [300, 60, 30]), x: 560, y: 330, w: 440, index: "2", title: "TEST LAB", role: ["every donation", "is tested"], t: prog(t, L("lab") - 0.1, 1.0) }),
      SourceTag({ x: 560, y: 590, t: prog(t, L("Every"), 0.5), text: SRC }));
  };

  // ======================= Scene 4: split (hero) =======================
  const Scene4 = (t) => {
    const st = SCENES[3][0];
    const L = (w, n = 1) => wt(w, n, st) - st;
    const fade = fadeOf(t, dur(3));
    const o = { x: 400, y: 1130, s: 1.45 };
    const cT = prog(t, L("centrifuge") - 0.7, 1.1);
    const s0 = L("spins") - 0.1, s1 = L("hard") + 1.3;
    const sp = clamp((t - s0) / (s1 - s0));
    const speed = Math.sin(Math.PI * sp);
    const angle = sp <= 0 ? 0 : 900 * (sp - Math.sin(2 * Math.PI * sp) / (2 * Math.PI));
    const red = eio(prog(t, L("sink"), 0.8));
    const gold = eio(prog(t, L("rises"), 0.8));
    const band = eio(prog(t, L("Platelets"), 0.7));
    const layers = { red: lerp(1, 0.44, red), platelets: 0.06 * band, plasma: lerp(0, 0.56, red) - 0.06 * band };
    const plasmaCol = mix("#C9707A", BLOOD.plasma, gold);
    const oBag = { x: 650, y: 820, s: 2.5 };
    const bagIn = eo(prog(t, L("Heavy") - 0.6, 0.6));
    const drum = [0, 0, 70];
    return fill(fade,
      svgFull({},
        IsoBox({ o, w: 280, d: 280, h: 70, at: [-140, -140, 0], t: cT }),
        Cyl({ o, at: drum, r: 118, h: 70, t: clamp((cT - 0.25) / 0.75) }),
        cT > 0.8 && [0, 90, 180, 270].map((a) => {
          const r = ((a + angle) * Math.PI) / 180;
          const p = [Math.cos(r) * 78, Math.sin(r) * 78, 140];
          const [x1, y1] = iso(o, [0, 0, 140]);
          const [x2, y2] = iso(o, p);
          return h("g", {},
            h("line", { x1, y1, x2, y2, stroke: C.navy, strokeWidth: 6 }),
            h("ellipse", { cx: x2, cy: y2, rx: 20, ry: 12, fill: BLOOD.whole, stroke: C.navy, strokeWidth: 3 }));
        }),
        speed > 0.2 && [0, 120, 240].map((a) =>
          h("polyline", { points: pts(o, ring(o, [0, 0, 150], 150, a + angle * 0.5, a + angle * 0.5 + 70, 16)), fill: "none", stroke: C.navy, strokeWidth: 5, strokeLinecap: "round", opacity: speed })),
        bagIn > 0 && BloodBag({ o: oBag, at: [0, 0, 0], t: bagIn, id: "split", layers, plasmaColor: plasmaCol })),
      PartTag({ target: tgt(o, [0, 118, 100]), x: 560, y: 1400, w: 420, index: "3", title: "CENTRIFUGE", role: ["spins the bag hard"], t: prog(t, L("centrifuge"), 1.0) }),
      PartTag({ target: [700, 700], x: 110, y: 250, w: 360, index: "A", title: "PLASMA", role: ["rises to the top"], t: prog(t, L("plasma"), 0.9), titleSize: 34 }),
      PartTag({ target: [720, 795], x: 110, y: 440, w: 360, index: "B", title: "PLATELETS", role: ["thin middle band"], t: prog(t, L("Platelets"), 0.9), titleSize: 34 }),
      PartTag({ target: [740, 900], x: 110, y: 630, w: 360, index: "C", title: "RED CELLS", role: ["sink to the bottom"], t: prog(t, L("red"), 0.9), titleSize: 34 }));
  };

  // ======================= Scene 5: three clocks =======================
  const Scene5 = (t) => {
    const st = SCENES[4][0];
    const L = (w, n = 1) => wt(w, n, st) - st;
    const fade = fadeOf(t, dur(4));
    const clocks = L("clocks");
    const xs = [230, 540, 850];
    const items = [
      { name: "RED CELLS", col: BLOOD.red, at: L("Red"), label: "35 DAYS", end: 0.78, speed: 6 },
      { name: "PLATELETS", col: BLOOD.platelets, at: L("Platelets"), label: "7 DAYS", end: 0, speed: 1.6 },
      { name: "PLASMA", col: BLOOD.plasma, at: L("Frozen"), label: "3 YEARS", end: 0.98, speed: 8 },
    ];
    const oU = (i) => ({ x: xs[i] - 20, y: 1250, s: 1.0 });
    const rock = Math.sin(t * 5) * 6;
    const plateletEnd = items[1].at + items[1].speed;
    const warn = prog(t, plateletEnd, 0.6);
    return fill(fade,
      svgFull({},
        IsoBox({ o: oU(0), w: 100, d: 80, h: 210, at: [-50, -40, 0], t: prog(t, items[0].at - 0.5, 1.0) }),
        prog(t, items[0].at, 0.4) > 0 && h("polyline", { points: pts(oU(0), [[50, 40, 20], [50, 40, 200]]), stroke: C.navy, strokeWidth: 3, fill: "none" }),
        IsoBox({ o: oU(1), w: 150, d: 100, h: 60, at: [-75, -50, 0], t: prog(t, items[1].at - 0.5, 1.0) }),
        IsoBox({ o: { ...oU(1), x: oU(1).x + rock }, w: 150, d: 100, h: 14, at: [-75, -50, 70], t: prog(t, items[1].at - 0.2, 0.8) }),
        IsoBox({ o: oU(2), w: 160, d: 100, h: 110, at: [-80, -50, 0], t: prog(t, items[2].at - 0.5, 1.0) }),
        [[-40, 0], [10, -20], [50, 10]].map(([a, b], i) => {
          const [x, y] = iso(oU(2), [a, b, 110]);
          return Snowflake({ x, y, r: 12, op: eo(prog(t, items[2].at + 0.3 + i * 0.15, 0.3)) });
        }),
        items.map((it, i) => {
          const k = eio(prog(t, it.at - 0.1, 0.7));
          const z = i === 1 ? 90 : i === 0 ? 225 : 125;
          return k < 1 ? BloodBag({ o: { ...oU(i), s: 0.55 }, at: [-30 / 0.55, 0, (z + 160 * (1 - k)) / 0.55], t: 1, fillColor: it.col, id: `store${i}`, w: 70, h: 100 }) : null;
        }),
        items.map((it, i) => {
          const appear = prog(t, Math.min(clocks + i * 0.2, it.at), 0.5);
          const run = eio(prog(t, it.at + 0.2, it.speed));
          return Dial({ x: xs[i], y: 640, r: 105, t: appear, remaining: lerp(1, it.end, run), warn: i === 1 ? warn : 0, label: prog(t, it.at, 0.3) > 0 ? it.label : "" });
        })),
      items.map((it, i) => h("div", { style: { position: "absolute", left: xs[i] - 140, width: 280, top: 400, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 34, color: C.navy, opacity: eo(prog(t, it.at, 0.4)) } }, it.name)),
      SourceTag({ x: 180, y: 1500, t: prog(t, items[0].at + 0.4, 0.5), text: `${SRC} (UK)` }));
  };

  // ======================= Scene 6: deliver =======================
  const Scene6 = (t) => {
    const st = SCENES[5][0];
    const L = (w, n = 1) => wt(w, n, st) - st;
    const fade = fadeOf(t, dur(5));
    const o = { x: 260, y: 760, s: 1.0 };
    const hosp = prog(t, L("hospitals") - 0.6, 1.0);
    const drive = eio(prog(t, L("Drivers") - 0.2, Math.max(1.2, dur(5) - L("Drivers") - 0.2)));
    const days = Math.min(3, 1 + Math.floor(prog(t, L("about"), 1.2) * 2.99));
    const night = prog(t, L("night"), 0.5);
    const road = [[-40, 120, 0], [760, 120, 0], [760, 250, 0], [-40, 250, 0]];
    return fill(fade,
      svgFull({},
        h("polygon", { points: pts(o, road), fill: C.faceRight, opacity: 0.55 * eo(prog(t, 0, 0.6)), stroke: C.navy, strokeWidth: 3 }),
        h("polyline", { points: pts(o, [[-40, 185, 0], [760, 185, 0]]), stroke: C.white, strokeWidth: 5, strokeDasharray: "22 18" }),
        IsoBox({ o, w: 150, d: 110, h: 110, at: [-20, -20, 0], t: prog(t, 0, 0.9) }),
        Hospital({ o, at: [560, -100, 0], t: hosp }),
        Van({ o, at: [lerp(0, 380, drive), 140, 0], t: prog(t, 0.2, 0.8), label: "BLOOD" }),
        h("g", { transform: "translate(880 330)" },
          h("circle", { r: 46, fill: mix(BLOOD.plasma, C.navy, night), stroke: C.navy, strokeWidth: 4, opacity: eo(prog(t, L("Drivers"), 0.4)) }),
          night > 0 && h("circle", { cx: 18, cy: -12, r: 40 * night, fill: C.paper }))),
      PartTag({ target: tgt(o, [20, 90, 110]), x: 80, y: 250, w: 420, index: "4", title: "BLOOD CENTRE", role: ["tested and stored"], t: prog(t, 0.3, 1.0), titleSize: 34 }),
      PartTag({ target: tgt(o, [660, 60, 180]), x: 560, y: 1330, w: 420, index: "5", title: "HOSPITAL", role: ["ready in about", "3 days"], t: prog(t, L("hospitals"), 1.0) }),
      Callout({ x: 80, y: 1180, w: 420, t: prog(t, L("about"), 0.6), big: `DAY ${days}`, bigSize: 72, small: ["most parts ready"], foot: SRC, footSize: 30 }));
  };

  // ======================= Scene 7: payoff =======================
  const Scene7 = (t) => {
    const st = SCENES[6][0];
    const L = (w, n = 1) => wt(w, n, st) - st;
    const fade = fadeOf(t, dur(6));
    const beds = [
      { o: { x: 380, y: 700, s: 1.45 }, col: BLOOD.red },
      { o: { x: 380, y: 1010, s: 1.45 }, col: BLOOD.platelets },
      { o: { x: 380, y: 1320, s: 1.45 }, col: BLOOD.plasma },
    ];
    const three = L("Three");
    const next = L("next");
    const plateletFade = 1 - 0.55 * eo(prog(t, L("gone"), 0.5)) + 0.55 * eo(prog(t, next + 0.4, 0.6));
    return fill(fade,
      svgFull({},
        beds.map((b, i) => h("g", { opacity: i === 1 ? plateletFade : 1 },
          Bed({ o: b.o, at: [0, 0, 0], t: prog(t, i * 0.15, 0.9), lit: prog(t, three + i * 0.3, 0.5), bag: b.col, id: `b${i}` }))),
        BloodBag({ o: { x: 820, y: 640, s: 1.6 }, at: [0, 0, 0], t: prog(t, next - 0.4, 0.4), ghost: prog(t, next + 0.3, 0.2) <= 0, level: eo(prog(t, next + 0.3, 1.0)), id: "next", w: 80, h: 110 })),
      PartTag({ target: [850, 690], x: 600, y: 1020, w: 400, index: "+", title: "NEXT BAG", role: ["platelets: 7 days"], t: prog(t, next, 0.9), titleSize: 34 }),
      Callout({ x: 80, y: 250, w: 520, t: prog(t, L("One") - 0.1, 0.7), big: "up to 3", small: ["patients from one donation"], foot: SRC, footSize: 30 }));
  };

  window.EPISODE = { SCENES, TOTAL_SECONDS, JourneyBar, SCENE_FNS: [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7] };
})();
