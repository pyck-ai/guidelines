import React from "react";
import { OVERLAP } from "./brand";
import { FrameProvider, interpolate } from "./frame";
import { T } from "./video/engine";
import { Intro, Rules, ScanStarts, Table } from "./video/scenes";

// The video: one scene per entry of src/video/script.ts, timed by src/video/timing.json.
// Two scenes cross-fade for OVERLAP frames; every scene's length already includes them
// (voice/build.ts), so the voice runs on without a gap.
const LIST: [string, string, React.FC][] = [
  ["Intro", "intro", Intro],
  ["Scan", "scan", ScanStarts],
  ["Table", "table", Table],
  ["Rules", "rules", Rules],
];

export type SceneEntry = { id: string; key: string; C: React.FC; dur: number; start: number };
export const SCENES: SceneEntry[] = [];
let at = 0;
for (const [id, key, C] of LIST) {
  SCENES.push({ id, key, C, dur: T[key].dur, start: at });
  at += T[key].dur - OVERLAP;
}
export const TOTAL = at + OVERLAP;

/** The whole video at one frame: the scenes on screen, the entering one fading in over the leaving one. */
export const Video: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    {SCENES.map((s, i) => {
      const local = frame - s.start;
      if (local < 0 || local >= s.dur) return null;
      const opacity = i === 0 ? 1 : interpolate(local, [0, OVERLAP], [0, 1], { extrapolateRight: "clamp" });
      return (
        <div key={s.id} style={{ position: "absolute", inset: 0, opacity }}>
          <FrameProvider frame={local} offset={s.start}>
            <s.C />
          </FrameProvider>
        </div>
      );
    })}
  </>
);
