// The frame of every floor scene: header, subtitles and voice from timing.json, the body
// (BODY of brand.ts), and the phone that shows the real MDE screens with scans and taps.
import React from "react";
import { Audio, Img, interpolate, staticFile, useCurrentFrame } from "../frame";
import { BODY, C, FONT, GRID } from "../brand";
import { Icon, PyckMark, Scene } from "../ui";
import timing from "./timing.json";

type Line = { from: number; len: number; text: string; cues: number[] };
export const T = timing as Record<string, { dur: number; file: string; lines: Record<string, Line> }>;

/** The frame of the nth cue (0-based) of a line; the line's start when it has no cue. */
export const cue = (scene: string, key: string, n = 0) => {
  const l = T[scene].lines[key];
  if (!l) throw new Error(`no line ${scene}/${key}`);
  return l.cues[n] ?? l.from;
};
export const lineAt = (scene: string, key: string) => T[scene].lines[key].from;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const HScene: React.FC<{ id: string; kicker: string; title: string; chapter?: number; children: React.ReactNode }> = ({ id, kicker, title, chapter, children }) => {
  return (
    <Scene kicker={kicker} title={title} chapter={chapter}>
      <div style={{ position: "relative", width: BODY.w, height: BODY.h }}>{children}</div>
      <Audio src={staticFile(T[id].file)} />
    </Scene>
  );
};

// ---------- the phone ----------

/** The phone fills the body's height and sits centred in the column right of the golden split. */
const PHONE_S = (BODY.h - 26) / 860;
const PHONE_W = Math.round(412 * PHONE_S + 26);
export const PHONE = { x: Math.round(GRID.split - BODY.x + (BODY.w - (GRID.split - BODY.x) - PHONE_W) / 2), w: PHONE_W, h: BODY.h, s: PHONE_S };
/** Where the laser leaves the phone, in body coordinates. */
export const BEAM_FROM: [number, number] = [PHONE.x + 40, 8];

export type Shot = { at: number; src: string };
export type Tap = { at: number; x: number; y: number };
export type Hl = { at: number; out: number; x: number; y: number; w: number; h: number };

const IdleScreen: React.FC = () => (
  <div style={{ width: 412, height: 860, background: C.canvas, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26, fontFamily: FONT }}>
    <PyckMark height={70} />
    <div style={{ fontSize: 34, fontWeight: 600, color: C.ink }}>Bereit</div>
    <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 24, color: C.muted }}>
      <Icon name="scan" size={30} color={C.blueDark} />
      Etikett scannen
    </div>
  </div>
);

/** The MDE with the real screens. Positions of taps and highlights are fractions of the screen. */
export const PhoneShots: React.FC<{ shots: Shot[]; taps?: Tap[]; hls?: Hl[]; at?: number; x?: number; shadow?: boolean }> = ({ shots, taps = [], hls = [], at = 0, x = PHONE.x }) => {
  const frame = useCurrentFrame();
  const slide = interpolate(frame, [at, at + 16], [0, 1], clamp);
  const W = 412 * PHONE.s;
  const H = 860 * PHONE.s;
  if (slide <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: 0, width: PHONE.w, height: PHONE.h, background: "#1b1f24", borderRadius: 46, padding: 13, boxSizing: "border-box", boxShadow: "0 24px 60px rgba(17,20,24,.28)", opacity: slide, transform: `translateX(${(1 - slide) * 60}px)`, zIndex: 30 }}>
      <div style={{ position: "relative", width: W, height: H, borderRadius: 34, overflow: "hidden", background: C.canvas }}>
        {shots.map((s, i) => {
          const end = shots[i + 1]?.at ?? 1e9;
          const o = interpolate(frame, [s.at, s.at + 5, end, end + 5], [0, 1, 1, 0], clamp);
          const last = i === shots.length - 1;
          if (o <= 0 && !(last && frame >= s.at)) return null;
          return (
            <div key={i} style={{ position: "absolute", inset: 0, opacity: last ? Math.min(1, interpolate(frame, [s.at, s.at + 5], [0, 1], clamp)) : o }}>
              {s.src === "idle" ? (
                <div style={{ transform: `scale(${PHONE.s})`, transformOrigin: "0 0" }}>
                  <IdleScreen />
                </div>
              ) : (
                <Img src={staticFile(`screens/${s.src}.png`)} style={{ width: W, height: H, display: "block" }} />
              )}
            </div>
          );
        })}
        {hls.map((h, i) => {
          const o = interpolate(frame, [h.at, h.at + 8, h.out, h.out + 8], [0, 1, 1, 0], clamp);
          if (o <= 0) return null;
          return <div key={i} style={{ position: "absolute", left: h.x * W, top: h.y * H, width: h.w * W, height: h.h * H, border: `5px solid ${C.blue}`, borderRadius: 14, boxShadow: `0 0 0 6px ${C.blue}44`, opacity: o }} />;
        })}
        {taps.map((t, i) => {
          const a = interpolate(frame, [t.at - 14, t.at - 4, t.at + 14], [0, 1, 0], clamp);
          const press = interpolate(frame, [t.at - 2, t.at + 1, t.at + 12], [0, 1, 0], clamp);
          if (a <= 0) return null;
          const dy = interpolate(frame, [t.at - 14, t.at - 2], [46, 0], { ...clamp });
          return (
            <div key={i} style={{ position: "absolute", left: t.x * W, top: t.y * H, zIndex: 5 }}>
              <div style={{ position: "absolute", left: -50, top: -50, width: 100, height: 100, borderRadius: 100, background: `${C.blue}55`, border: `4px solid ${C.blue}`, transform: `scale(${0.5 + press * 0.7})`, opacity: a }} />
              <div style={{ position: "absolute", left: -13, top: -13 + dy, width: 26, height: 26, borderRadius: 26, background: C.ink, border: "4px solid #fff", opacity: a, boxShadow: "0 4px 10px rgba(0,0,0,.35)", transform: `scale(${1 - press * 0.25})` }} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** A label on the stage that points at the phone's screen. */
export const PointerNote: React.FC<{ at: number; out?: number; y: number; children: React.ReactNode }> = ({ at, out, y, children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 12], [0, 1], clamp);
  const o = out === undefined ? 1 : interpolate(frame, [out, out + 10], [1, 0], clamp);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: "absolute", right: BODY.w - PHONE.x + 10, top: y, display: "flex", alignItems: "center", gap: 10, opacity: p * o, transform: `translateX(${(1 - p) * 30}px)`, zIndex: 40 }}>
      {children}
      <Icon name="arrow" size={40} color={C.blueDark} />
    </div>
  );
};
