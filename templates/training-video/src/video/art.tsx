// Drawings and building blocks for the floor video: cartons, pallet, cart, rack, label roll,
// paper sheets, and the scan beam. Flat, Pyck colours, big and simple.
import React from "react";
import { Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "../frame";
import { BODY, C, MONO } from "../brand";
import { Icon } from "../ui";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0..1 over `d` frames from frame `f` of the scene. */
export const usePr = (f: number, d = 14) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
};

/** Fades and lifts its children in at frame `at` (and out at `out`). */
export const In: React.FC<{ at: number; dy?: number; dx?: number; d?: number; out?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, dy = 24, dx = 0, d = 14, out, style, children }) => {
  const frame = useCurrentFrame();
  const p = usePr(at, d);
  const o = out === undefined ? 1 : interpolate(frame, [out, out + 10], [1, 0], clamp);
  if (p <= 0 || o <= 0) return null;
  return <div style={{ opacity: p * o, transform: `translate(${(1 - p) * dx}px, ${(1 - p) * dy}px)`, ...style }}>{children}</div>;
};

/** Absolute box in the body. */
export const At: React.FC<{ x: number; y: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...style }}>{children}</div>
);

// ---------- barcode ----------

export const Barcode: React.FC<{ w: number; h: number; seed: string; color?: string }> = ({ w, h, seed, color = C.ink }) => {
  let x = 0;
  let s = 7;
  for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) % 9973;
  const bars: React.ReactNode[] = [];
  const unit = w / 95;
  let i = 0;
  while (x < w - unit * 2) {
    s = (s * 1103 + 12345) % 9973;
    const bw = (1 + (s % 3)) * unit;
    if (i % 2 === 0) bars.push(<rect key={i} x={x} y={0} width={bw} height={h} fill={color} />);
    x += bw;
    i++;
  }
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      {bars}
    </svg>
  );
};

// ---------- carton ----------

export const Carton: React.FC<{ w: number; tone?: "kraft" | "red"; style?: React.CSSProperties }> = ({ w, tone = "kraft", style }) => {
  const f = tone === "red" ? ["#e9a3a5", "#f2c2c3", "#d98486"] : ["#d9b27c", "#ebcfa2", "#c19a63"];
  return (
    <svg width={w} height={(w * 100) / 110} viewBox="0 0 110 100" style={style}>
      <polygon points="0,30 30,5 110,5 80,30" fill={f[1]} />
      <polygon points="80,30 110,5 110,75 80,100" fill={f[2]} />
      <rect x="0" y="30" width="80" height="70" fill={f[0]} />
      <rect x="32" y="30" width="16" height="70" fill="#ffffff30" />
      <path d="M0 30V100h80V30zM80 30l30-25M80 100l30-25" fill="none" stroke="#00000022" strokeWidth="1" />
    </svg>
  );
};

// ---------- pallet ----------

export const Pallet: React.FC<{ w?: number; boxes?: number; label?: string; labelAt?: number; tone?: "kraft" | "red"; style?: React.CSSProperties }> = ({ w = 460, boxes = 6, label, labelAt = 0, tone = "kraft", style }) => {
  const cw = w * 0.34;
  const ch = (cw * 100) / 110;
  const frame = useCurrentFrame();
  const lp = label ? interpolate(frame, [labelAt, labelAt + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) }) : 0;
  const rows = Math.ceil(boxes / 3);
  const baseH = w * 0.11;
  const total = rows * ch * 0.72 + baseH + ch * 0.36;
  return (
    <div style={{ position: "relative", width: w, height: total, ...style }}>
      {Array.from({ length: boxes }).map((_, i) => {
        const r = Math.floor(i / 3);
        const c = i % 3;
        return (
          <div key={i} style={{ position: "absolute", left: w * 0.04 + c * cw * 0.9, top: total - baseH - ch * 0.95 - r * ch * 0.7, zIndex: 10 + r * 3 + c }}>
            <Carton w={cw} tone={tone} />
          </div>
        );
      })}
      <svg width={w} height={baseH} viewBox="0 0 400 44" style={{ position: "absolute", left: 0, bottom: 0, zIndex: 5 }}>
        <rect x="0" y="0" width="400" height="12" fill="#b88a55" />
        <rect x="0" y="12" width="400" height="4" fill="#00000022" />
        {[0, 160, 330].map((x) => (
          <rect key={x} x={x} y="16" width="70" height="24" fill="#a67845" />
        ))}
        <rect x="0" y="38" width="400" height="6" fill="#8d6636" />
      </svg>
      {label ? (
        <div
          style={{
            position: "absolute",
            left: w * 0.1,
            bottom: baseH + 4,
            zIndex: 40,
            background: "#fff",
            border: `3px solid ${C.ink}`,
            borderRadius: 6,
            padding: "8px 12px 6px",
            opacity: lp,
            transform: `scale(${0.6 + 0.4 * lp}) rotate(${(1 - lp) * -8}deg)`,
            boxShadow: "0 6px 16px rgba(0,0,0,.25)",
          }}
        >
          <Barcode w={150} h={46} seed={label} />
          <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 19, textAlign: "center", color: C.ink, marginTop: 4 }}>{label}</div>
        </div>
      ) : null}
    </div>
  );
};

// ---------- label roll ----------

export const LabelRoll: React.FC<{ w?: number; empty?: boolean }> = ({ w = 260, empty }) => (
  <svg width={w} height={w * 0.75} viewBox="0 0 260 195">
    <rect x="30" y="150" width="200" height="30" rx="4" fill="#e9edf1" stroke={C.lineStrong} strokeWidth="2" />
    {!empty && (
      <>
        <rect x="42" y="156" width="40" height="18" fill="#fff" stroke={C.lineStrong} />
        <rect x="90" y="156" width="40" height="18" fill="#fff" stroke={C.lineStrong} />
        <rect x="138" y="156" width="40" height="18" fill="#fff" stroke={C.lineStrong} />
      </>
    )}
    <circle cx="90" cy="82" r="70" fill="#fff" stroke={C.ink} strokeWidth="4" />
    <circle cx="90" cy="82" r="54" fill="#f4f6f8" stroke={C.lineStrong} strokeWidth="2" />
    <circle cx="90" cy="82" r="26" fill="#d9b27c" stroke={C.ink} strokeWidth="3" />
    <circle cx="90" cy="82" r="12" fill="#fff" stroke={C.ink} strokeWidth="3" />
    {empty && <path d="M40 32l100 100M140 32L40 132" stroke={C.red} strokeWidth="9" strokeLinecap="round" />}
  </svg>
);

// ---------- handheld (MDE) ----------

export const Handheld: React.FC<{ w?: number }> = ({ w = 150 }) => (
  <svg width={w} height={w * 2} viewBox="0 0 150 300">
    <rect x="30" y="0" width="90" height="36" rx="10" fill="#2a2f36" />
    <rect x="52" y="8" width="46" height="9" rx="4" fill="#ff5a5a" />
    <rect x="8" y="22" width="134" height="270" rx="26" fill="#1b1f24" />
    <rect x="22" y="50" width="106" height="130" rx="10" fill="#f4f6f8" />
    <rect x="32" y="62" width="60" height="10" rx="4" fill={C.blueDark} />
    <rect x="32" y="82" width="86" height="8" rx="4" fill="#cfd6dd" />
    <rect x="32" y="98" width="70" height="8" rx="4" fill="#cfd6dd" />
    <rect x="32" y="146" width="86" height="22" rx="6" fill="#12a591" />
    {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={36 + c * 30} y={196 + r * 24} width="22" height="16" rx="5" fill="#3a414a" />))}
  </svg>
);

// ---------- cart ----------

export const Cart: React.FC<{ w?: number; name?: string; items?: { shelf: number; at: number; out?: number }[]; style?: React.CSSProperties }> = ({ w = 360, name = "WAGEN-03", items = [], style }) => {
  const frame = useCurrentFrame();
  const h = w * 1.15;
  const sx = w / 360;
  return (
    <div style={{ position: "relative", width: w, height: h, ...style }}>
      <svg width={w} height={h} viewBox="0 0 360 414" style={{ position: "absolute", inset: 0 }}>
        <path d="M30 20h300M30 20v330M330 20v330" stroke="#6b7480" strokeWidth="10" strokeLinecap="round" fill="none" />
        {[130, 240, 350].map((y) => (
          <rect key={y} x="22" y={y} width="316" height="12" rx="3" fill="#8a94a1" />
        ))}
        <path d="M30 20L8 40" stroke="#6b7480" strokeWidth="10" strokeLinecap="round" />
        {[50, 310].map((x) => (
          <g key={x}>
            <path d={`M${x} 362v22`} stroke="#6b7480" strokeWidth="8" />
            <circle cx={x} cy="392" r="18" fill="#2a2f36" />
            <circle cx={x} cy="392" r="7" fill="#aab2bd" />
          </g>
        ))}
      </svg>
      {items.map((it, i) => {
        const p = interpolate(frame, [it.at, it.at + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        const o = it.out === undefined ? 1 : interpolate(frame, [it.out, it.out + 12], [1, 0], clamp);
        if (p <= 0 || o <= 0) return null;
        const n = items.slice(0, i).filter((x) => x.shelf === it.shelf).length;
        const top = ([130, 240, 350][it.shelf] - 76) * sx;
        return (
          <div key={i} style={{ position: "absolute", left: (40 + n * 88) * sx, top: top - (1 - p) * 90, opacity: p * o, zIndex: 3 }}>
            <Carton w={84 * sx} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 80 * sx, top: -40, background: C.ink, color: "#fff", fontFamily: MONO, fontWeight: 600, fontSize: 26, padding: "4px 14px", borderRadius: 6, zIndex: 4 }}>{name}</div>
    </div>
  );
};

// ---------- rack with compartments ----------

export const Rack: React.FC<{ rows: string[][]; w?: number; rh?: number; hot?: string; hotAt?: number; tone?: "green" | "red"; fill?: Record<string, number>; mute?: string[] }> = ({ rows, w = 700, rh = 130, hot, hotAt = 0, tone = "green", fill = {}, mute = [] }) => {
  const frame = useCurrentFrame();
  const colsN = rows[0].length;
  const cw = (w - 24) / colsN;
  const col = tone === "green" ? C.green : C.red;
  const soft = tone === "green" ? C.greenSoft : C.redSoft;
  return (
    <div style={{ position: "relative", width: w, height: rows.length * rh + 24, background: "#dfe4ea", borderRadius: 12 }}>
      {rows.map((row, r) =>
        row.map((name, c) => {
          const hp = hot === name ? interpolate(frame, [hotAt, hotAt + 12], [0, 1], clamp) : 0;
          const f = fill[name] !== undefined ? interpolate(frame, [fill[name], fill[name] + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
          return (
            <div
              key={name}
              style={{
                position: "absolute",
                left: 12 + c * cw,
                top: 12 + r * rh,
                width: cw - 8,
                height: rh - 8,
                background: hp > 0.1 ? soft : mute.includes(name) ? "#eef1f4" : "#fff",
                border: `3px solid ${hp > 0.1 ? col : C.lineStrong}`,
                borderRadius: 6,
                boxShadow: `0 0 0 ${hp * 7}px ${col}33`,
                overflow: "hidden",
              }}
            >
              <div style={{ position: "absolute", left: 8, bottom: 4, fontFamily: MONO, fontWeight: 600, fontSize: Math.min(21, cw / 7), color: hp > 0.1 ? col : C.muted }}>{name}</div>
              {f > 0 ? (
                <div style={{ position: "absolute", left: "50%", top: 8 - (1 - f) * 60, opacity: f, transform: "translateX(-50%)" }}>
                  <Carton w={Math.min(cw * 0.5, 84)} />
                </div>
              ) : null}
            </div>
          );
        }),
      )}
    </div>
  );
};

// ---------- paper sheet ----------

export const Sheet: React.FC<{ title: string; sub: string; w?: number; tone?: string; style?: React.CSSProperties }> = ({ title, sub, w = 250, tone = C.blueDark, style }) => (
  <div style={{ width: w, height: w * 1.35, background: "#fff", border: `2px solid ${C.lineStrong}`, borderRadius: 6, boxShadow: "0 10px 26px rgba(17,20,24,.18)", padding: w * 0.08, boxSizing: "border-box", ...style }}>
    <div style={{ fontWeight: 700, fontSize: w * 0.1, lineHeight: 1.25, color: tone }}>{title}</div>
    <div style={{ fontSize: w * 0.065, lineHeight: 1.3, marginTop: 12, color: C.muted, marginBottom: w * 0.06 }}>{sub}</div>
    {[0.9, 0.7, 0.8, 0.5, 0.85, 0.6, 0.75, 0.4].map((l, i) => (
      <div key={i} style={{ height: w * 0.035, width: `${l * 100}%`, background: i % 4 === 0 ? "#c9d1da" : "#e6ebf0", borderRadius: 3, marginBottom: w * 0.05 }} />
    ))}
    <div style={{ marginTop: w * 0.06, width: "45%", height: w * 0.18, border: `2px solid ${C.lineStrong}`, borderRadius: 4 }} />
  </div>
);

/** A white flash and a blue frame: a photo is taken at frame `at`. */
export const Flash: React.FC<{ at: number; w: number; h: number; style?: React.CSSProperties }> = ({ at, w, h, style }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 3, at + 14], [0, 0.95, 0], clamp);
  const fr = interpolate(frame, [at - 8, at, at + 22], [0, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, pointerEvents: "none", zIndex: 20, ...style }}>
      <div style={{ position: "absolute", inset: -10, border: `5px solid ${C.blue}`, borderRadius: 12, opacity: fr }} />
      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: o, borderRadius: 6 }} />
    </div>
  );
};

// ---------- scan: beam, ok, beep ----------

export const Beep: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={20} layout="none">
    <Audio src={staticFile("sfx/beep.wav")} volume={0.4} />
  </Sequence>
);

/** A red laser line from the phone (from) to the code (to) at frame `at`, with a beep. Body coordinates. */
export const Beam: React.FC<{ at: number; from: [number, number]; to: [number, number] }> = ({ at, from, to }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at - 8, at - 2, at + 6, at + 12], [0, 1, 1, 0], clamp);
  const ring = interpolate(frame, [at, at + 22], [0, 1], clamp);
  return (
    <>
      <Beep at={at} />
      {frame > at - 9 && frame < at + 24 ? (
        <svg style={{ position: "absolute", left: 0, top: 0, width: BODY.w, height: BODY.h, pointerEvents: "none", zIndex: 60 }}>
          <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="#ff2b2b" strokeWidth="16" strokeLinecap="round" opacity={p * 0.2} />
          <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="#ff2b2b" strokeWidth="5" strokeLinecap="round" opacity={p} />
          <circle cx={to[0]} cy={to[1]} r={10 + ring * 46} fill="none" stroke={C.green} strokeWidth="6" opacity={frame >= at ? 1 - ring : 0} />
          <circle cx={to[0]} cy={to[1]} r="9" fill="#ff2b2b" opacity={p} />
        </svg>
      ) : null}
    </>
  );
};

/** A green check pop at a place, at frame `at`. */
export const Ok: React.FC<{ at: number; x: number; y: number; size?: number }> = ({ at, x, y, size = 64 }) => {
  const p = interpolate(useCurrentFrame(), [at, at + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size, background: C.green, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, zIndex: 70, boxShadow: "0 6px 18px rgba(47,158,91,.5)" }}>
      <Icon name="check" size={size * 0.6} color="#fff" />
    </div>
  );
};

// ---------- text pieces ----------

/** The name of a button as it is on the screen: big, in the colour of the real one. */
export const BigBtn: React.FC<{ children: React.ReactNode; tone?: "green" | "red" | "white"; size?: number; icon?: string; pressAt?: number; style?: React.CSSProperties }> = ({ children, tone = "green", size = 40, icon, pressAt, style }) => {
  const frame = useCurrentFrame();
  const press = pressAt === undefined ? 0 : interpolate(frame, [pressAt - 2, pressAt + 2, pressAt + 10], [0, 1, 0], clamp);
  const bg = tone === "green" ? "#12a591" : tone === "red" ? "#e04848" : "#fff";
  const fg = tone === "white" ? C.ink : "#fff";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: size * 0.3,
        background: bg,
        color: fg,
        border: tone === "white" ? `3px solid ${C.lineStrong}` : "3px solid transparent",
        borderRadius: size * 0.28,
        padding: `${size * 0.32}px ${size * 0.7}px`,
        fontSize: size,
        fontWeight: 600,
        whiteSpace: "nowrap",
        transform: `scale(${1 - press * 0.07})`,
        boxShadow: `0 6px 18px rgba(17,20,24,.18), 0 0 0 ${press * 10}px ${C.blue}66`,
        ...style,
      }}
    >
      {icon ? <Icon name={icon} size={size * 0.9} color={fg} /> : null}
      {children}
    </span>
  );
};

export const Chip: React.FC<{ children: React.ReactNode; color: string; soft: string; size?: number; icon?: string; style?: React.CSSProperties }> = ({ children, color, soft, size = 32, icon, style }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: size * 0.3, background: soft, color, borderRadius: 999, padding: `${size * 0.26}px ${size * 0.8}px`, fontSize: size, fontWeight: 600, whiteSpace: "nowrap", ...style }}>
    {icon ? <Icon name={icon} size={size * 1.05} /> : null}
    {children}
  </span>
);

/** A sign: the thing the worker scans. */
export const Sign: React.FC<{ title: string; code: string; w?: number; tone?: string; style?: React.CSSProperties }> = ({ title, code, w = 420, tone = C.ink, style }) => (
  <div style={{ width: w, background: "#fff", border: `5px solid ${tone}`, borderRadius: 18, padding: "22px 26px", boxSizing: "border-box", boxShadow: "0 14px 34px rgba(17,20,24,.16)", ...style }}>
    <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: w * 0.12, color: tone, textAlign: "center", marginBottom: 12 }}>{title}</div>
    <div style={{ display: "flex", justifyContent: "center" }}>
      <Barcode w={w * 0.7} h={w * 0.2} seed={code} />
    </div>
  </div>
);

/** What the scan does: an arrow and a result pill. */
export const Result: React.FC<{ at: number; children: React.ReactNode; color?: string; soft?: string; size?: number }> = ({ at, children, color = C.floor, soft = C.floorSoft, size = 34 }) => (
  <In at={at} dy={16}>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <Icon name="arrow" size={44} color={color} style={{ transform: "rotate(90deg)" }} />
      <Chip color={color} soft={soft} size={size}>
        {children}
      </Chip>
    </div>
  </In>
);

/** One article: a small backpack. */
export const Pack: React.FC<{ w?: number; color?: string; broken?: boolean; style?: React.CSSProperties }> = ({ w = 120, color = "#4fa3df", broken, style }) => (
  <svg width={w} height={w * 1.25} viewBox="0 0 120 150" style={style}>
    <path d="M30 22c0-14 10-20 30-20s30 6 30 20" fill="none" stroke="#2a2f36" strokeWidth="7" strokeLinecap="round" />
    <rect x="10" y="20" width="100" height="126" rx="30" fill={color} />
    <rect x="28" y="78" width="64" height="48" rx="14" fill="#00000026" />
    <path d="M28 90h64" stroke="#ffffff66" strokeWidth="4" />
    <circle cx="60" cy="46" r="11" fill="#ffffff88" />
    {broken ? <path d="M70 20l-14 30 16 8-12 34" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" /> : null}
  </svg>
);
