// The frame clock of the video. Every picture is a pure function of the
// frame number: HyperFrames asks for a time, src/main.tsx turns it into a frame and renders
// the scenes for it (a HyperFrames frame source). Audio is not played here: hf/build.tsx
// collects every <Audio> and writes it into index.html as a timed <audio> element.
import React, { createContext, useContext } from "react";

export const FPS = 30;

const FrameCtx = createContext(0);
/** Frames from the start of the video to the frame 0 of the current Sequence. */
const OffsetCtx = createContext(0);

export type AudioClip = { src: string; at: number; volume: number };
/** Set by hf/build.tsx: every <Audio> rendered inside reports itself here. */
export const AudioCollector = createContext<((clip: AudioClip) => void) | null>(null);

export const FrameProvider: React.FC<{ frame: number; offset?: number; children: React.ReactNode }> = ({ frame, offset = 0, children }) => (
  <OffsetCtx.Provider value={offset}>
    <FrameCtx.Provider value={frame}>{children}</FrameCtx.Provider>
  </OffsetCtx.Provider>
);

export const useCurrentFrame = () => useContext(FrameCtx);
export const useVideoConfig = () => ({ fps: FPS, width: 1920, height: 1080 });

/** Its children see frames counted from `from`; outside [from, from + durationInFrames) they are not rendered. */
export const Sequence: React.FC<{ from?: number; durationInFrames?: number; layout?: "none" | "absolute-fill"; children: React.ReactNode }> = ({ from = 0, durationInFrames = Infinity, layout, children }) => {
  const frame = useCurrentFrame();
  const offset = useContext(OffsetCtx);
  const collecting = useContext(AudioCollector) !== null;
  if (!collecting && (frame < from || frame >= from + durationInFrames)) return null;
  const inner = layout === "none" ? children : <AbsoluteFill>{children}</AbsoluteFill>;
  return (
    <FrameProvider frame={frame - from} offset={offset + from}>
      {inner}
    </FrameProvider>
  );
};

export const AbsoluteFill: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", ...style }}>{children}</div>
);

/** A sound from frame 0 of the current Sequence. */
export const Audio: React.FC<{ src: string; volume?: number }> = ({ src, volume = 1 }) => {
  const collect = useContext(AudioCollector);
  const offset = useContext(OffsetCtx);
  if (collect) collect({ src, at: offset, volume });
  return null;
};

export const Img: React.FC<React.ImgHTMLAttributes<HTMLImageElement>> = (props) => <img {...props} />;

/** A file of public/, which is the HyperFrames project folder. */
export const staticFile = (path: string) => path.replace(/^\/+/, "");

// ---------- easing and interpolation ----------

type Ease = (t: number) => number;
const bezier = (x1: number, y1: number, x2: number, y2: number): Ease => {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const x = (t: number) => ((ax * t + bx) * t + cx) * t;
  const y = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (v) => {
    let t = v;
    for (let i = 0; i < 8; i++) {
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= (x(t) - v) / d;
    }
    return y(Math.min(1, Math.max(0, t)));
  };
};

export const Easing = {
  linear: ((t) => t) as Ease,
  cubic: ((t) => t * t * t) as Ease,
  back: (s = 1.70158): Ease => (t) => t * t * ((s + 1) * t - s),
  bezier,
  out: (e: Ease): Ease => (t) => 1 - e(1 - t),
  inOut: (e: Ease): Ease => (t) => (t < 0.5 ? e(t * 2) / 2 : 1 - e((1 - t) * 2) / 2),
};

type Extrapolate = "clamp" | "extend" | "identity";
export const interpolate = (
  input: number,
  inputRange: number[],
  outputRange: number[],
  options: { easing?: Ease; extrapolateLeft?: Extrapolate; extrapolateRight?: Extrapolate } = {},
) => {
  const { easing = Easing.linear, extrapolateLeft = "extend", extrapolateRight = "extend" } = options;
  let i = 1;
  while (i < inputRange.length - 1 && input > inputRange[i]) i++;
  const a = inputRange[i - 1], b = inputRange[i];
  const c = outputRange[i - 1], d = outputRange[i];
  let x = input;
  if (x < a) {
    if (extrapolateLeft === "clamp") x = a;
    else if (extrapolateLeft === "identity") return input;
  }
  if (x > b) {
    if (extrapolateRight === "clamp") x = b;
    else if (extrapolateRight === "identity") return input;
  }
  const t = b === a ? 0 : (x - a) / (b - a);
  return c + (d - c) * easing(t);
};

/** A spring settled within `durationInFrames`: critically damped, from 0 to 1. */
export const spring = ({ frame, durationInFrames = 30 }: { frame: number; fps?: number; config?: { damping?: number }; durationInFrames?: number }) => {
  if (frame <= 0) return 0;
  if (frame >= durationInFrames) return 1;
  const t = (frame / durationInFrames) * 7; // e^-7: settled at the end
  return 1 - (1 + t) * Math.exp(-t);
};
