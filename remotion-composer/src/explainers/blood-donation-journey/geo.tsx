// Topic objects for the blood-donation episode, drawn in the blueprint style:
// navy outlines draw on first, fills follow, parts snap with a short overshoot. All colours come from C / BLOOD.
import React from "react";
import { C, FONT, Origin, P3, iso, pts, clamp, eo, back } from "../../blueprint/lib";
import { IsoBox } from "../../blueprint/iso";
import { BLOOD } from "./timing";

const SW = 3.5;
const dash = (draw: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - draw }) as const;
const COS30 = Math.cos(Math.PI / 6);

// points of a horizontal circle (iso ellipse) at height z
export const ring = (o: Origin, c: P3, r: number, a0 = 0, a1 = 360, n = 40): P3[] => {
  const out: P3[] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    out.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2]]);
  }
  return out;
};

// SVG transform that maps a local 2D drawing (u right, v UP) onto the iso plane facing front-right (the x-z plane).
export const planeX = (o: Origin, at: P3) => {
  const [ex, ey] = iso(o, at);
  return `matrix(${COS30 * o.s} ${0.5 * o.s} 0 ${-o.s} ${ex} ${ey})`;
};
// text on the front-right plane (u right, v DOWN, so glyphs are not mirrored)
export const planeXText = (o: Origin, at: P3) => {
  const [ex, ey] = iso(o, at);
  return `matrix(${COS30} 0.5 0 1 ${ex} ${ey})`;
};
// ...and onto the front-left plane (the y-z plane); u runs toward the viewer's left.
export const planeY = (o: Origin, at: P3) => {
  const [ex, ey] = iso(o, at);
  return `matrix(${-COS30 * o.s} ${0.5 * o.s} 0 ${-o.s} ${ex} ${ey})`;
};

// Vertical cylinder: bottom centre `at`, radius r, height h. t = build progress 0..1.
export const Cyl: React.FC<{ o: Origin; at: P3; r: number; h: number; t: number; side?: string; top?: string; ghost?: boolean }> = ({ o, at, r, h, t, side = C.faceRight, top = C.tag, ghost }) => {
  if (t <= 0 && !ghost) return null;
  const draw = clamp(t / 0.55);
  const fill = clamp((t - 0.4) / 0.5);
  const dy = (1 - back(clamp((t - 0.35) / 0.45))) * -40;
  const oo = { ...o, y: o.y + dy };
  const [cx, cy, z] = at;
  const front = [...ring(oo, [cx, cy, z], r, -45, 135), ...ring(oo, [cx, cy, z + h], r, 135, -45)];
  const topR = ring(oo, [cx, cy, z + h], r, 0, 360);
  if (t <= 0) return <polygon points={pts(o, front)} fill="none" stroke={C.navy} strokeWidth={3} strokeDasharray="12 10" opacity={0.4} />;
  return (
    <g>
      <polygon points={pts(oo, front)} fill={side} fillOpacity={fill} stroke={C.navy} strokeWidth={SW} strokeLinejoin="round" {...dash(draw)} />
      <polygon points={pts(oo, topR)} fill={top} fillOpacity={fill} stroke={C.navy} strokeWidth={SW} strokeLinejoin="round" {...dash(draw)} />
    </g>
  );
};

// ---------------- Blood bag (flat pouch on the front-right plane) ----------------
// level 0..1 = fill; layers (bottom->top fractions) replace the fill once separated.
export const BloodBag: React.FC<{
  o: Origin; at: P3; w?: number; h?: number; t: number; level?: number; id: string;
  layers?: { red: number; platelets: number; plasma: number }; plasmaColor?: string; fillColor?: string; ghost?: boolean; tilt?: number;
}> = ({ o, at, w = 90, h = 130, t, level = 1, id, layers, plasmaColor = BLOOD.plasma, fillColor = BLOOD.whole, ghost = false, tilt = 0 }) => {
  if (t <= 0) return null;
  const draw = clamp(t / 0.5);
  const op = clamp((t - 0.35) / 0.4);
  const body = `M 8 0 H ${w - 8} Q ${w} 0 ${w} 8 V ${h - 22} Q ${w} ${h - 14} ${w - 10} ${h - 12} H 10 Q 0 ${h - 14} 0 ${h - 22} V 8 Q 0 0 8 0 Z`;
  const inner = h - 22; // usable height for fluid (v from 0 to inner)
  const ns = "non-scaling-stroke" as const;
  return (
    <g transform={planeX(o, at)}>
      <g transform={`rotate(${tilt} ${w / 2} ${h / 2})`}>
        <defs>
          <clipPath id={`bag-${id}`}>
            <path d={body} />
          </clipPath>
        </defs>
        {/* hanging tab + ports (top, v up => larger v) */}
        <rect x={w / 2 - 12} y={h - 12} width={24} height={14} rx={4} fill={C.white} fillOpacity={op} stroke={C.navy} strokeWidth={3} vectorEffect={ns} {...dash(draw)} />
        <line x1={w * 0.25} y1={h - 12} x2={w * 0.25} y2={h + 4} stroke={C.navy} strokeWidth={3} vectorEffect={ns} opacity={op} />
        <line x1={w * 0.75} y1={h - 12} x2={w * 0.75} y2={h + 4} stroke={C.navy} strokeWidth={3} vectorEffect={ns} opacity={op} />
        <path d={body} fill={C.white} fillOpacity={ghost ? 0 : 0.85 * op} stroke={C.navy} strokeWidth={SW} vectorEffect={ns} {...(ghost ? { strokeDasharray: "10 8" } : dash(draw))} />
        {!ghost && (
          <g clipPath={`url(#bag-${id})`} opacity={op}>
            {layers ? (
              <>
                <rect x={0} y={0} width={w} height={inner * layers.red} fill={BLOOD.red} />
                <rect x={0} y={inner * layers.red} width={w} height={inner * layers.platelets} fill={BLOOD.platelets} />
                <rect x={0} y={inner * (layers.red + layers.platelets)} width={w} height={inner * layers.plasma} fill={plasmaColor} />
              </>
            ) : (
              <rect x={0} y={0} width={w} height={inner * clamp(level)} fill={fillColor} />
            )}
          </g>
        )}
        {/* label panel */}
        {!ghost && <rect x={w * 0.2} y={inner * 0.55} width={w * 0.6} height={inner * 0.28} fill={C.tag} fillOpacity={op * 0.9} stroke={C.navy} strokeWidth={2} vectorEffect={ns} opacity={op} />}
        {!ghost && [0.62, 0.7].map((f, i) => <line key={i} x1={w * 0.28} y1={inner * f} x2={w * 0.72} y2={inner * f} stroke={C.mid} strokeWidth={2} vectorEffect={ns} opacity={op} />)}
      </g>
    </g>
  );
};

// ---------------- Donor chair (reclined, with an arm rest) ----------------
export const DonorChair: React.FC<{ o: Origin; t: number }> = ({ o, t }) => {
  const a = clamp(t / 0.6), b = clamp((t - 0.25) / 0.6), c = clamp((t - 0.45) / 0.55);
  const draw = clamp((t - 0.3) / 0.5);
  const fill = clamp((t - 0.55) / 0.4);
  const back3: P3[] = [[0, 0, 70], [0, 110, 70], [-60, 110, 190], [-60, 0, 190]];
  const leg3: P3[] = [[150, 0, 70], [150, 110, 70], [210, 110, 30], [210, 0, 30]];
  return (
    <g>
      <IsoBox o={o} w={60} d={60} h={50} at={[50, 25, 0]} t={a} />
      <IsoBox o={o} w={150} d={110} h={20} at={[0, 0, 50]} t={b} />
      {t > 0.3 && (
        <>
          <polygon points={pts(o, back3)} fill={C.faceLeft} fillOpacity={fill} stroke={C.navy} strokeWidth={SW} strokeLinejoin="round" {...dash(draw)} />
          <polygon points={pts(o, leg3)} fill={C.faceLeft} fillOpacity={fill} stroke={C.navy} strokeWidth={SW} strokeLinejoin="round" {...dash(draw)} />
          {/* headrest pillow */}
          <polygon points={pts(o, [[-48, 20, 175], [-48, 90, 175], [-62, 90, 200], [-62, 20, 200]])} fill={C.white} fillOpacity={fill} stroke={C.navy} strokeWidth={3} strokeLinejoin="round" {...dash(draw)} />
        </>
      )}
      {/* arm rest on the near side */}
      <IsoBox o={o} w={120} d={22} h={14} at={[20, 112, 100]} t={c} />
      <IsoBox o={o} w={14} d={14} h={30} at={[70, 116, 70]} t={c} />
    </g>
  );
};

// ---------------- Cooler box with a snowflake ----------------
export const Snowflake: React.FC<{ x: number; y: number; r: number; op: number }> = ({ x, y, r, op }) => (
  <g opacity={op} stroke={C.navy} strokeWidth={3} strokeLinecap="round">
    {[0, 60, 120].map((a) => {
      const rad = (a * Math.PI) / 180;
      return <line key={a} x1={x - r * Math.cos(rad)} y1={y - r * Math.sin(rad)} x2={x + r * Math.cos(rad)} y2={y + r * Math.sin(rad)} />;
    })}
  </g>
);
export const Cooler: React.FC<{ o: Origin; at?: P3; t: number }> = ({ o, at = [0, 0, 0], t }) => {
  const [sx, sy] = iso(o, [at[0] + 100, at[1] + 30, at[2] + 40]);
  return (
    <g>
      <IsoBox o={o} w={100} d={70} h={70} at={at} t={t} />
      <IsoBox o={o} w={104} d={74} h={12} at={[at[0] - 2, at[1] - 2, at[2] + 70]} t={clamp((t - 0.3) / 0.7)} />
      <Snowflake x={sx + 8} y={sy - 2} r={16 * o.s} op={clamp((t - 0.75) / 0.25)} />
    </g>
  );
};

// ---------------- Van (cargo box + cab + wheels), drives along +x ----------------
export const Van: React.FC<{ o: Origin; at: P3; t: number; label?: string }> = ({ o, at, t, label }) => {
  const [x, y, z] = at;
  const wheel = (p: P3, k: string) => {
    const [cx, cy] = iso(o, p);
    return <ellipse key={k} cx={cx} cy={cy} rx={18 * o.s} ry={20 * o.s} transform={`rotate(-30 ${cx} ${cy})`} fill={C.navy} opacity={clamp((t - 0.5) / 0.3)} />;
  };
  return (
    <g>
      {wheel([x + 40, y + 90, z + 10], "w1")}
      {wheel([x + 150, y + 90, z + 10], "w2")}
      <IsoBox o={o} w={160} d={90} h={90} at={[x, y, z + 10]} t={t} />
      <IsoBox o={o} w={55} d={90} h={60} at={[x + 160, y, z + 10]} t={clamp((t - 0.2) / 0.8)} />
      {/* windscreen on the cab's front face */}
      {t > 0.6 && <polygon points={pts(o, [[x + 215, y + 12, z + 40], [x + 215, y + 78, z + 40], [x + 215, y + 78, z + 64], [x + 215, y + 12, z + 64]])} fill={C.mid} opacity={0.6 * clamp((t - 0.6) / 0.3)} />}
      {wheel([x + 40, y + 90, z + 10], "w3")}
      {label && t > 0.7 && (
        <text transform={planeXText(o, [x + 22, y + 90, z + 62])} fontFamily={FONT} fontWeight={800} fontSize={26 * o.s} fill={C.navy} opacity={clamp((t - 0.7) / 0.3)}>
          {label}
        </text>
      )}
    </g>
  );
};

// ---------------- Sample tube (small cylinder with red fill + cap) ----------------
export const Tube: React.FC<{ o: Origin; at: P3; t: number; color?: string }> = ({ o, at, t, color = BLOOD.whole }) => (
  <g>
    <Cyl o={o} at={at} r={9} h={56} t={t} side={color} top={C.navy} />
    <Cyl o={o} at={[at[0], at[1], at[2] + 56]} r={10} h={10} t={clamp((t - 0.4) / 0.6)} side={C.white} top={C.white} />
  </g>
);

// check mark (screen space)
export const Check: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  if (t <= 0) return null;
  const p = eo(clamp(t));
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (0.6 + 0.4 * back(clamp(t)))})`}>
      <circle r={22} fill={C.tag} stroke={C.navy} strokeWidth={3.5} opacity={p} />
      <path d="M -10 1 L -3 9 L 11 -8" fill="none" stroke={C.navy} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" {...dash(p)} />
    </g>
  );
};

// ---------------- Dial clock (screen space): remaining = 1..0 ----------------
export const Dial: React.FC<{ x: number; y: number; r: number; t: number; remaining: number; warn?: number; label: string }> = ({ x, y, r, t, remaining, warn = 0, label }) => {
  if (t <= 0) return null;
  const a = eo(clamp(t));
  const rem = clamp(remaining);
  const end = -90 + 360 * rem;
  const large = rem > 0.5 ? 1 : 0;
  const ex = x + r * 0.78 * Math.cos((end * Math.PI) / 180);
  const ey = y + r * 0.78 * Math.sin((end * Math.PI) / 180);
  const shake = warn > 0 ? Math.sin(warn * 40) * 5 * (1 - warn) : 0;
  return (
    <g opacity={a} transform={`translate(${shake} 0)`}>
      <circle cx={x} cy={y} r={r} fill={C.tag} stroke={C.navy} strokeWidth={5} />
      {warn > 0 && <circle cx={x} cy={y} r={r * 0.8} fill={C.orange} opacity={0.35 * Math.min(1, warn * 2)} />}
      {rem >= 0.999 && <circle cx={x} cy={y} r={r * 0.78} fill={C.faceRight} stroke={C.navy} strokeWidth={2.5} />}
      {rem > 0.002 && rem < 0.999 && (
        <path d={`M ${x} ${y} L ${x} ${y - r * 0.78} A ${r * 0.78} ${r * 0.78} 0 ${large} 1 ${ex} ${ey} Z`} fill={C.faceRight} stroke={C.navy} strokeWidth={2.5} />
      )}
      {Array.from({ length: 12 }).map((_, i) => {
        const g = (i * 30 * Math.PI) / 180;
        return <line key={i} x1={x + Math.sin(g) * r * 0.84} y1={y - Math.cos(g) * r * 0.84} x2={x + Math.sin(g) * r * 0.96} y2={y - Math.cos(g) * r * 0.96} stroke={C.navy} strokeWidth={i % 3 === 0 ? 5 : 2.5} />;
      })}
      <line x1={x} y1={y} x2={ex} y2={ey} stroke={C.navy} strokeWidth={6} strokeLinecap="round" />
      <circle cx={x} cy={y} r={8} fill={C.navy} />
      <text x={x} y={y + r + 46} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill={C.navy}>{label}</text>
    </g>
  );
};

// ---------------- Hospital building with an "H" sign ----------------
export const Hospital: React.FC<{ o: Origin; at?: P3; t: number }> = ({ o, at = [0, 0, 0], t }) => {
  const [x, y, z] = at;
  const op = clamp((t - 0.6) / 0.4);
  const wins: React.ReactNode[] = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++)
      wins.push(<polygon key={`w${r}${c}`} points={pts(o, [[x + 25 + c * 48, y + 160, z + 30 + r * 50], [x + 55 + c * 48, y + 160, z + 30 + r * 50], [x + 55 + c * 48, y + 160, z + 60 + r * 50], [x + 25 + c * 48, y + 160, z + 60 + r * 50]])} fill={C.faceRight} stroke={C.navy} strokeWidth={2.5} opacity={op} />);
  return (
    <g>
      <IsoBox o={o} w={220} d={160} h={180} at={at} t={t} />
      {wins}
      <g transform={planeY(o, [x + 220, y + 120, z + 120])} opacity={op}>
        <rect x={0} y={0} width={80} height={80} fill={C.white} stroke={C.navy} strokeWidth={3} vectorEffect="non-scaling-stroke" />
      </g>
      {(() => {
        const [hx, hy] = iso(o, [x + 220, y + 80, z + 160]);
        return <text x={hx} y={hy + 6} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={58 * o.s} fill={C.navy} opacity={op}>H</text>;
      })()}
    </g>
  );
};

// ---------------- Hospital bed with a patient (dashed until 'lit') ----------------
export const Bed: React.FC<{ o: Origin; at: P3; t: number; lit: number; bag: string; id: string }> = ({ o, at, t, lit, bag, id }) => {
  const [x, y, z] = at;
  const l = clamp(lit);
  const [hx, hy] = iso(o, [x + 18, y + 35, z + 62]);
  const body: P3[] = [[x + 40, y + 12, z + 48], [x + 150, y + 12, z + 48], [x + 150, y + 58, z + 48], [x + 40, y + 58, z + 48]];
  return (
    <g>
      <IsoBox o={o} w={170} d={70} h={34} at={at} t={t} />
      <IsoBox o={o} w={170} d={70} h={12} at={[x, y, z + 34]} t={clamp((t - 0.3) / 0.7)} />
      <IsoBox o={o} w={10} d={70} h={50} at={[x - 10, y, z]} t={clamp((t - 0.4) / 0.6)} />
      {t > 0.6 && (
        <g>
          {/* patient: blanket hump + head, dashed outline until lit */}
          <polygon points={pts(o, body)} fill={l > 0 ? C.tag : "none"} fillOpacity={l} stroke={C.navy} strokeWidth={3} strokeDasharray={l > 0.5 ? undefined : "10 8"} />
          <circle cx={hx} cy={hy} r={20 * o.s} fill={l > 0 ? C.white : "none"} fillOpacity={l} stroke={C.navy} strokeWidth={3} strokeDasharray={l > 0.5 ? undefined : "8 6"} />
          {/* IV pole + the component bag */}
          <line {...(() => { const [a1, b1] = iso(o, [x + 30, y - 10, z]); const [a2, b2] = iso(o, [x + 30, y - 10, z + 190]); return { x1: a1, y1: b1, x2: a2, y2: b2 }; })()} stroke={C.navy} strokeWidth={4} />
          <BloodBag o={{ ...o, s: o.s * 0.5 }} at={[(x + 6) / 0.5 - 0, (y - 10) / 0.5, (z + 110) / 0.5]} t={clamp(l * 2)} id={`bed-${id}`} fillColor={bag} w={70} h={100} />
        </g>
      )}
    </g>
  );
};

// ---------------- Source tag (30 px minimum, rule 9) ----------------
export const SourceTag: React.FC<{ x: number; y: number; t: number; text: string }> = ({ x, y, t, text }) => {
  const a = eo(clamp(t));
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: a, transform: `translateY(${(1 - a) * 12}px)`, fontFamily: FONT, fontSize: 30, fontWeight: 600, color: C.mid, background: C.tag, border: `2.5px solid ${C.navy}`, padding: "4px 12px", whiteSpace: "nowrap" }}>
      Source: {text}
    </div>
  );
};
