// "One Bag, Three Patients" scenes. Every object is the thing the narrator names, and each action lands on its word (wt()).
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, Origin, P3, clamp, eo, eio, prog, iso, back } from "../../blueprint/lib";
import { IsoBox } from "../../blueprint/iso";
import { PartTag, Callout } from "../../blueprint/ui";
import { BLOOD, SECTIONS, wt, wend } from "./timing";
import { BloodBag, Bed, Check, Cooler, Cyl, Dial, DonorChair, Hospital, SourceTag, Snowflake, Tube, Van, ring } from "./geo";
import { pts } from "../../blueprint/lib";

const SRC = "NHS Blood and Transplant";
const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};
const fadeOf = (t: number, dur: number, first = false) => Math.min(first ? 1 : eo(prog(t, 0, 0.25)), 1 - eo(prog(t, dur - 0.25, 0.25)));
const tgt = (o: Origin, p: P3): [number, number] => iso(o, p);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const mix = (h1: string, h2: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = p(h1), b = p(h2);
  return "#" + a.map((v, i) => Math.round(lerp(v, b[i], clamp(k))).toString(16).padStart(2, "0")).join("");
};

// ---------------- scene boundaries (from section times) ----------------
const S = SECTIONS;
const PAD = 0.25;
export const SCENES: [number, number][] = [
  [0, S.s3[0] - PAD],
  [S.s3[0] - PAD, S.s4[0] - PAD],
  [S.s4[0] - PAD, S.s5[0] - PAD],
  [S.s5[0] - PAD, S.s6[0] - PAD],
  [S.s6[0] - PAD, S.s7[0] - PAD],
  [S.s7[0] - PAD, S.s8[0] - PAD],
  [S.s8[0] - PAD, S.s8[1] + 1.8],
];
export const TOTAL_SECONDS = SCENES[SCENES.length - 1][1];
const dur = (i: number) => SCENES[i][1] - SCENES[i][0];

// ---------------- journey bar (top): COLLECT > TEST > SPLIT > STORE > DELIVER ----------------
const STATIONS = ["COLLECT", "TEST", "SPLIT", "STORE", "DELIVER"];
export const JourneyBar: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = f / fps;
  if (g < SCENES[1][0]) return null;
  const active = SCENES.findIndex(([a, b]) => g >= a && g < b) - 1; // scene 2 -> station 0
  const a = eo(prog(g, SCENES[1][0], 0.5));
  const xs = STATIONS.map((_, i) => 130 + i * 205);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: a }}>
      <rect x={40} y={40} width={1000} height={112} fill={C.tag} stroke={C.navy} strokeWidth={3.5} />
      <line x1={xs[0]} y1={78} x2={xs[4]} y2={78} stroke={C.navy} strokeWidth={4} strokeDasharray="10 8" />
      {STATIONS.map((s, i) => {
        const on = active >= i || active >= 5;
        const cur = active === i;
        return (
          <g key={s}>
            <circle cx={xs[i]} cy={78} r={cur ? 20 : 16} fill={on ? (cur ? C.orange : C.navy) : C.tag} stroke={C.navy} strokeWidth={3.5} />
            <text x={xs[i]} y={134} textAnchor="middle" fontFamily={FONT} fontWeight={cur ? 800 : 600} fontSize={26} fill={on ? C.navy : C.mid} letterSpacing={1}>{s}</text>
          </g>
        );
      })}
    </svg>
  );
};

// ======================= Scene 1: hook + bridge =======================
// "Where does your blood actually go after you donate?" / "Here's the trip that bag takes, and why it splits."
export const Scene1: React.FC = () => {
  const t = useT();
  const st = SCENES[0][0];
  const L = (w: string, n = 1) => wt(w, n) - st;
  const fade = fadeOf(t, dur(0), true);
  const oBag = { x: 430, y: 800, s: 3.2 };
  const route = eo(prog(t, L("go"), 1.0)); // dashed route leaves the bag on "go"
  const q = back(prog(t, L("go") + 0.5, 0.5));
  const trip = prog(t, L("trip"), 1.6); // stations appear along the route on "trip"
  const fork = eo(prog(t, L("splits"), 0.8)); // route forks in three on "splits"
  const sway = Math.sin(t * 2.2) * 2;
  const x0 = 540, y0 = 860, y1 = 1440;
  const ys = [960, 1060, 1160, 1260, 1360];
  const forkEnd: [number, number, string][] = [[360, 1580, BLOOD.red], [540, 1600, BLOOD.platelets], [720, 1580, BLOOD.plasma]];
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* the bag: fully visible at frame 0 (hook subject), gentle sway */}
        <BloodBag o={oBag} at={[0, 0, 0]} t={1} level={0.86} id="hook" tilt={sway} />
        {/* route out of the bag */}
        <line x1={x0} y1={y0} x2={x0} y2={lerp(y0, y1, route)} stroke={C.navy} strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" />
        {ys.map((y, i) => {
          const a = eo(prog(trip, i * 0.16, 0.25));
          return a > 0 ? <circle key={i} cx={x0} cy={y} r={14 * a + 4} fill={C.tag} stroke={C.navy} strokeWidth={3.5} opacity={a} /> : null;
        })}
        {forkEnd.map(([x, y, col], i) => (
          <g key={i} opacity={fork}>
            <line x1={x0} y1={y1} x2={lerp(x0, x, fork)} y2={lerp(y1, y, fork)} stroke={C.navy} strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" />
            <circle cx={lerp(x0, x, fork)} cy={lerp(y1, y, fork)} r={22} fill={col} stroke={C.navy} strokeWidth={4} />
          </g>
        ))}
      </svg>
      {/* the question tag rides the route */}
      {q > 0 && (
        <div style={{ position: "absolute", left: 600, top: lerp(y0, 1020, eo(clamp(route))) - 40, transform: `scale(${q})`, transformOrigin: "left center", background: C.tag, border: `3.5px solid ${C.navy}`, boxShadow: `6px 6px 0 ${C.navy}33`, fontFamily: FONT, fontWeight: 800, fontSize: 64, color: C.navy, padding: "2px 26px", opacity: 1 - eo(clamp(trip * 4)) }}>
          ?
        </div>
      )}
      {STATIONS.map((s, i) => {
        const a = eo(prog(trip, i * 0.16 + 0.05, 0.25));
        return (
          <div key={s} style={{ position: "absolute", left: 590, top: ys[i] - 22, opacity: a * (1 - fork * 0.6), fontFamily: FONT, fontWeight: 700, fontSize: 34, color: C.navy, letterSpacing: 1 }}>
            {i + 1} {s}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ======================= Scene 2: collect =======================
// "It starts in the donor chair. The bag fills, gets sealed, and rides to the blood centre in a cold box."
export const Scene2: React.FC = () => {
  const t = useT();
  const st = SCENES[1][0];
  const L = (w: string, n = 1) => wt(w, n, st) - st;
  const fade = fadeOf(t, dur(1));
  const o = { x: 330, y: 760, s: 1.55 };
  const chairT = prog(t, L("donor") - 0.6, 1.3);
  const scaleT = prog(t, L("bag") - 0.4, 0.8);
  const fill = eio(prog(t, L("fills"), Math.max(0.6, L("sealed") - L("fills"))));
  const seal = back(prog(t, L("sealed"), 0.35));
  const ride = eio(prog(t, L("rides"), 0.9)); // bag lifts into the cooler
  const coolT = prog(t, L("rides") - 0.6, 0.8);
  const vanIn = prog(t, L("blood") - 0.8, 0.9);
  const drive = eio(prog(t, L("box") + 0.1, 1.4));
  const bagAt: P3 = [lerp(110, 380, ride), lerp(175, 205, ride), lerp(40, 120, ride) - 60 * eo(prog(t, L("rides") + 0.6, 0.4))];
  const bagGone = 1 - clamp((t - (L("rides") + 0.85)) / 0.15);
  const oV = { x: 520 + 520 * drive, y: 1230 + 260 * drive, s: 1.1 };
  const armTip = tgt(o, [40, 123, 114]);
  const bagTop = tgt(o, [110 + 20, 175, 40 + 125]);
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <DonorChair o={o} t={chairT} />
        {/* mixer scale beside the arm rest */}
        <IsoBox o={o} w={110} d={70} h={40} at={[90, 160, 0]} t={scaleT} />
        {/* tube from the arm to the bag, with a clamp that snaps on "sealed" */}
        {scaleT > 0.6 && ride < 0.05 && (
          <path d={`M ${armTip[0]} ${armTip[1]} C ${armTip[0] + 40} ${armTip[1] + 120}, ${bagTop[0] - 30} ${bagTop[1] - 140}, ${bagTop[0]} ${bagTop[1]}`} fill="none" stroke={BLOOD.whole} strokeWidth={6} opacity={eo(prog(t, L("bag") - 0.2, 0.4))} />
        )}
        {seal > 0 && ride < 0.05 && (
          <rect x={(armTip[0] + bagTop[0]) / 2 - 20} y={(armTip[1] + bagTop[1]) / 2 - 10} width={40 * seal} height={20} fill={C.navy} rx={4} />
        )}
        <Cooler o={o} at={[330, 170, 0]} t={coolT} />
        {bagGone > 0 && <BloodBag o={o} at={bagAt} t={clamp(scaleT * 1.4)} level={fill} id="collect" w={70} h={100} />}
        <Van o={oV} at={[0, 0, 0]} t={vanIn} label="COLD CHAIN" />
        {drive > 0.02 && <Cooler o={{ ...oV, s: oV.s * 0.8 }} at={[60, 20, 125]} t={1} />}
      </svg>
      <PartTag target={tgt(o, [150, 55, 70])} x={560} y={250} w={440} index="1" title="DONOR CHAIR" role={["bag fills, then sealed"]} t={prog(t, L("donor") + 0.2, 1.0)} />
    </AbsoluteFill>
  );
};

// ======================= Scene 3: test =======================
// "First, small tubes break away for the lab. Every donation is tested before anyone can use it."
export const Scene3: React.FC = () => {
  const t = useT();
  const st = SCENES[2][0];
  const L = (w: string, n = 1) => wt(w, n, st) - st;
  const fade = fadeOf(t, dur(2));
  const oBag = { x: 170, y: 760, s: 2.0 };
  const o = { x: 470, y: 1090, s: 1.45 };
  const benchT = prog(t, 0.0, 1.1);
  const rackT = prog(t, 0.5, 0.9);
  const brk = (i: number) => eio(prog(t, L("break") + i * 0.18, 1.1));
  const starts: P3[] = [[-210, -150, 300], [-180, -150, 300], [-150, -150, 300]];
  const ends: P3[] = [[40, 50, 80], [90, 50, 80], [140, 50, 80]];
  const tested = L("tested");
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <BloodBag o={oBag} at={[0, 0, 0]} t={1} level={0.86} id="test" />
        {/* bench, rack and analyser */}
        <IsoBox o={o} w={300} d={120} h={60} at={[0, 0, 0]} t={benchT} />
        <IsoBox o={o} w={170} d={40} h={20} at={[20, 40, 60]} t={rackT} />
        <IsoBox o={o} w={80} d={90} h={110} at={[210, 10, 60]} t={prog(t, 0.8, 1.0)} />
        {t > 1.6 && <polygon points={pts(o, [[290, 25, 100], [290, 85, 100], [290, 85, 150], [290, 25, 150]])} fill={C.navy} opacity={0.85 * eo(prog(t, 1.6, 0.4))} />}
        {[0, 1, 2].map((i) => {
          const k = brk(i);
          const p: P3 = [lerp(starts[i][0], ends[i][0], k), lerp(starts[i][1], ends[i][1], k), lerp(starts[i][2], ends[i][2], k)];
          return <Tube key={i} o={o} at={p} t={clamp(t / 0.4)} />;
        })}
        {[0, 1, 2].map((i) => {
          const [x, y] = iso(o, [ends[i][0], ends[i][1], ends[i][2] + 120]);
          return <Check key={i} x={x} y={y} t={prog(t, tested + i * 0.25, 0.4)} />;
        })}
      </svg>
      <PartTag target={tgt(o, [300, 60, 30])} x={560} y={330} w={440} index="2" title="TEST LAB" role={["every donation", "is tested"]} t={prog(t, L("lab") - 0.1, 1.0)} />
      <SourceTag x={560} y={590} t={prog(t, L("Every") , 0.5)} text={SRC} />
    </AbsoluteFill>
  );
};

// ======================= Scene 4: split (hero) =======================
// "Then a centrifuge spins the bag hard. Heavy red cells sink. Golden plasma rises to the top. Platelets settle in a thin band between."
export const Scene4: React.FC = () => {
  const t = useT();
  const st = SCENES[3][0];
  const L = (w: string, n = 1) => wt(w, n, st) - st;
  const fade = fadeOf(t, dur(3));
  const o = { x: 400, y: 1130, s: 1.45 };
  const cT = prog(t, L("centrifuge") - 0.7, 1.1);
  const s0 = L("spins") - 0.1, s1 = L("hard") + 1.3;
  // rotor angle: ease in/out spin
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
  const drum: P3 = [0, 0, 70];
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <IsoBox o={o} w={280} d={280} h={70} at={[-140, -140, 0]} t={cT} />
        <Cyl o={o} at={drum} r={118} h={70} t={clamp((cT - 0.25) / 0.75)} />
        {/* rotor with four buckets */}
        {cT > 0.8 &&
          [0, 90, 180, 270].map((a) => {
            const r = ((a + angle) * Math.PI) / 180;
            const p: P3 = [Math.cos(r) * 78, Math.sin(r) * 78, 140];
            const [x1, y1] = iso(o, [0, 0, 140]);
            const [x2, y2] = iso(o, p);
            return (
              <g key={a}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.navy} strokeWidth={6} />
                <ellipse cx={x2} cy={y2} rx={20} ry={12} fill={BLOOD.whole} stroke={C.navy} strokeWidth={3} />
              </g>
            );
          })}
        {/* motion arcs while spinning fast */}
        {speed > 0.2 &&
          [0, 120, 240].map((a) => (
            <polyline key={a} points={pts(o, ring(o, [0, 0, 150], 150, a + angle * 0.5, a + angle * 0.5 + 70, 16))} fill="none" stroke={C.navy} strokeWidth={5} strokeLinecap="round" opacity={speed} />
          ))}
        {/* close-up of the separated bag */}
        {bagIn > 0 && <BloodBag o={oBag} at={[0, 0, 0]} t={bagIn} id="split" layers={layers} plasmaColor={plasmaCol} />}
      </svg>
      <PartTag target={tgt(o, [0, 118, 100])} x={560} y={1400} w={420} index="3" title="CENTRIFUGE" role={["spins the bag hard"]} t={prog(t, L("centrifuge"), 1.0)} />
      {/* component labels with leader lines to their layers */}
      <PartTag target={[700, 700]} x={110} y={250} w={360} index="A" title="PLASMA" role={["rises to the top"]} t={prog(t, L("plasma"), 0.9)} titleSize={34} />
      <PartTag target={[720, 795]} x={110} y={440} w={360} index="B" title="PLATELETS" role={["thin middle band"]} t={prog(t, L("Platelets"), 0.9)} titleSize={34} />
      <PartTag target={[740, 900]} x={110} y={630} w={360} index="C" title="RED CELLS" role={["sink to the bottom"]} t={prog(t, L("red"), 0.9)} titleSize={34} />
    </AbsoluteFill>
  );
};

// ======================= Scene 5: three clocks =======================
// "Now three clocks start. Red cells keep about five weeks in a fridge. Platelets last just seven days. Frozen plasma keeps up to three years."
export const Scene5: React.FC = () => {
  const t = useT();
  const st = SCENES[4][0];
  const L = (w: string, n = 1) => wt(w, n, st) - st;
  const fade = fadeOf(t, dur(4));
  const clocks = L("clocks");
  const xs = [230, 540, 850];
  const items = [
    { name: "RED CELLS", col: BLOOD.red, at: L("Red"), label: "35 DAYS", end: 0.78, speed: 6 },
    { name: "PLATELETS", col: BLOOD.platelets, at: L("Platelets"), label: "7 DAYS", end: 0, speed: 1.6 },
    { name: "PLASMA", col: BLOOD.plasma, at: L("Frozen"), label: "3 YEARS", end: 0.98, speed: 8 },
  ];
  const oU = (i: number) => ({ x: xs[i] - 20, y: 1250, s: 1.0 });
  const rock = Math.sin(t * 5) * 6;
  const plateletEnd = items[1].at + items[1].speed;
  const warn = prog(t, plateletEnd, 0.6);
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* fridge */}
        <IsoBox o={oU(0)} w={100} d={80} h={210} at={[-50, -40, 0]} t={prog(t, items[0].at - 0.5, 1.0)} />
        {prog(t, items[0].at, 0.4) > 0 && <polyline points={pts(oU(0), [[50, 40, 20], [50, 40, 200]].map((p) => p as P3))} stroke={C.navy} strokeWidth={3} fill="none" />}
        {/* platelet shaker: base + rocking tray */}
        <IsoBox o={oU(1)} w={150} d={100} h={60} at={[-75, -50, 0]} t={prog(t, items[1].at - 0.5, 1.0)} />
        <IsoBox o={{ ...oU(1), x: oU(1).x + rock }} w={150} d={100} h={14} at={[-75, -50, 70]} t={prog(t, items[1].at - 0.2, 0.8)} />
        {/* freezer chest with frost */}
        <IsoBox o={oU(2)} w={160} d={100} h={110} at={[-80, -50, 0]} t={prog(t, items[2].at - 0.5, 1.0)} />
        {[[-40, 0], [10, -20], [50, 10]].map(([a, b], i) => {
          const [x, y] = iso(oU(2), [a, b, 110]);
          return <Snowflake key={i} x={x} y={y} r={12} op={eo(prog(t, items[2].at + 0.3 + i * 0.15, 0.3))} />;
        })}
        {/* a bag of each component drops into its unit */}
        {items.map((it, i) => {
          const k = eio(prog(t, it.at - 0.1, 0.7));
          const z = i === 1 ? 90 : i === 0 ? 225 : 125;
          return k < 1 ? <BloodBag key={i} o={{ ...oU(i), s: 0.55 }} at={[-30 / 0.55, 0, (z + 160 * (1 - k)) / 0.55]} t={1} fillColor={it.col} id={`store${i}`} w={70} h={100} /> : null;
        })}
        {/* three clocks */}
        {items.map((it, i) => {
          const appear = prog(t, Math.min(clocks + i * 0.2, it.at), 0.5);
          const run = eio(prog(t, it.at + 0.2, it.speed));
          return <Dial key={i} x={xs[i]} y={640} r={105} t={appear} remaining={lerp(1, it.end, run)} warn={i === 1 ? warn : 0} label={prog(t, it.at, 0.3) > 0 ? it.label : ""} />;
        })}
      </svg>
      {items.map((it, i) => (
        <div key={i} style={{ position: "absolute", left: xs[i] - 140, width: 280, top: 400, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 34, color: C.navy, opacity: eo(prog(t, it.at, 0.4)) }}>
          {it.name}
        </div>
      ))}
      <SourceTag x={180} y={1500} t={prog(t, items[0].at + 0.4, 0.5)} text={`${SRC} (UK)`} />
    </AbsoluteFill>
  );
};

// ======================= Scene 6: deliver =======================
// "Most of it is ready for hospitals in about three days. Drivers run day and night."
export const Scene6: React.FC = () => {
  const t = useT();
  const st = SCENES[5][0];
  const L = (w: string, n = 1) => wt(w, n, st) - st;
  const fade = fadeOf(t, dur(5));
  const o = { x: 260, y: 760, s: 1.0 };
  const hosp = prog(t, L("hospitals") - 0.6, 1.0);
  const drive = eio(prog(t, L("Drivers") - 0.2, Math.max(1.2, dur(5) - L("Drivers") - 0.2)));
  const days = Math.min(3, 1 + Math.floor(prog(t, L("about"), 1.2) * 2.99));
  const night = prog(t, L("night"), 0.5);
  const road: P3[] = [[-40, 120, 0], [760, 120, 0], [760, 250, 0], [-40, 250, 0]];
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <polygon points={pts(o, road)} fill={C.faceRight} opacity={0.55 * eo(prog(t, 0, 0.6))} stroke={C.navy} strokeWidth={3} />
        <polyline points={pts(o, [[-40, 185, 0], [760, 185, 0]])} stroke={C.white} strokeWidth={5} strokeDasharray="22 18" />
        <IsoBox o={o} w={150} d={110} h={110} at={[-20, -20, 0]} t={prog(t, 0, 0.9)} />
        <Hospital o={o} at={[560, -100, 0]} t={hosp} />
        <Van o={o} at={[lerp(0, 380, drive), 140, 0]} t={prog(t, 0.2, 0.8)} label="BLOOD" />
        {/* day / night icon */}
        <g transform="translate(880 330)">
          <circle r={46} fill={mix(BLOOD.plasma, C.navy, night)} stroke={C.navy} strokeWidth={4} opacity={eo(prog(t, L("Drivers"), 0.4))} />
          {night > 0 && <circle cx={18} cy={-12} r={40 * night} fill={C.paper} />}
        </g>
      </svg>
      <PartTag target={tgt(o, [20, 90, 110])} x={80} y={250} w={420} index="4" title="BLOOD CENTRE" role={["tested and stored"]} t={prog(t, 0.3, 1.0)} titleSize={34} />
      <PartTag target={tgt(o, [660, 60, 180])} x={560} y={1330} w={420} index="5" title="HOSPITAL" role={["ready in about", "3 days"]} t={prog(t, L("hospitals"), 1.0)} />
      <Callout x={80} y={1180} w={420} t={prog(t, L("about"), 0.6)} big={`DAY ${days}`} bigSize={72} small={["most parts ready"]} foot={SRC} footSize={30} />
    </AbsoluteFill>
  );
};

// ======================= Scene 7: payoff =======================
// "One bag. Three patients. And with platelets gone in a week, there's always room for the next bag. Send this to a friend who's never given."
export const Scene7: React.FC = () => {
  const t = useT();
  const st = SCENES[6][0];
  const L = (w: string, n = 1) => wt(w, n, st) - st;
  const fade = fadeOf(t, dur(6));
  const beds = [
    { o: { x: 380, y: 700, s: 1.45 }, col: BLOOD.red },
    { o: { x: 380, y: 1010, s: 1.45 }, col: BLOOD.platelets },
    { o: { x: 380, y: 1320, s: 1.45 }, col: BLOOD.plasma },
  ];
  const three = L("Three");
  const next = L("next");
  const plateletFade = 1 - 0.55 * eo(prog(t, L("gone"), 0.5)) + 0.55 * eo(prog(t, next + 0.4, 0.6));
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {beds.map((b, i) => (
          <g key={i} opacity={i === 1 ? plateletFade : 1}>
            <Bed o={b.o} at={[0, 0, 0]} t={prog(t, i * 0.15, 0.9)} lit={prog(t, three + i * 0.3, 0.5)} bag={b.col} id={`b${i}`} />
          </g>
        ))}
        {/* the next bag: an empty dashed bag appears, then fills on "next bag" */}
        <BloodBag o={{ x: 820, y: 640, s: 1.6 }} at={[0, 0, 0]} t={prog(t, next - 0.4, 0.4)} ghost={prog(t, next + 0.3, 0.2) <= 0} level={eo(prog(t, next + 0.3, 1.0))} id="next" w={80} h={110} />
      </svg>
      <PartTag target={[850, 690]} x={600} y={1020} w={400} index="+" title="NEXT BAG" role={["platelets: 7 days"]} t={prog(t, next, 0.9)} titleSize={34} />
      <Callout x={80} y={250} w={520} t={prog(t, L("One") - 0.1, 0.7)} big="up to 3" small={["patients from one donation"]} foot={SRC} footSize={30} />
    </AbsoluteFill>
  );
};

export const SCENE_COMPONENTS: React.FC[] = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7];
void wend;
