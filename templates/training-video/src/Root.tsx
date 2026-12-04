import React from "react";
import { Composition } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { FPS, H, OVERLAP, W } from "./brand";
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

export const SCENES: { id: string; key: string; C: React.FC<{ dur: number }>; dur: number }[] = LIST.map(([id, key, S]) => ({ id, key, C: () => <S />, dur: T[key].dur }));

export const TOTAL = SCENES.reduce((a, s) => a + s.dur, 0) - OVERLAP * (SCENES.length - 1);

const Video: React.FC = () => (
  <TransitionSeries>
    {SCENES.flatMap(({ id, C, dur }, i) => [
      ...(i > 0 ? [<TransitionSeries.Transition key={`t${id}`} presentation={fade()} timing={linearTiming({ durationInFrames: OVERLAP })} />] : []),
      <TransitionSeries.Sequence key={id} durationInFrames={dur}>
        <C dur={dur} />
      </TransitionSeries.Sequence>,
    ])}
  </TransitionSeries>
);

export const Root: React.FC = () => (
  <>
    <Composition id="Video" component={Video} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    {SCENES.map(({ id, C, dur }, i) => (
      <Composition key={id} id={`S${String(i).padStart(2, "0")}-${id}`} component={() => <C dur={dur} />} durationInFrames={dur} fps={FPS} width={W} height={H} />
    ))}
  </>
);
