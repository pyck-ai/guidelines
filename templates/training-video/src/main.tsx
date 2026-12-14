// The browser side of the render: HyperFrames asks for a time, this renders the video at that
// frame (a HyperFrames frame source, see hf/build.tsx) and waits until fonts and images are in.
import React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { FPS } from "./frame";
import { TOTAL, Video } from "./Root";

declare global {
  interface Window {
    __hyperframes: { registerFrameSource: (s: { element: Element; ready?: Promise<unknown>; render: (t: number) => Promise<void> | void }) => () => void };
    __PRELOAD: string[];
  }
}

const host = document.getElementById("scene")!;
const root = createRoot(host);

const ready = (async () => {
  for (const w of [400, 500, 600, 700]) {
    await document.fonts.load(`${w} 40px Geist`);
    await document.fonts.load(`${w} 40px "Geist Mono"`);
  }
  await Promise.all(
    window.__PRELOAD.map((src) => {
      const i = new Image();
      i.src = src;
      return i.decode().catch(() => undefined);
    }),
  );
  await document.fonts.ready;
})();

const settle = () =>
  Promise.all(
    Array.from(host.querySelectorAll("img")).map((i) =>
      i.complete ? i.decode().catch(() => undefined) : new Promise((r) => i.addEventListener("load", r, { once: true })),
    ),
  );

window.__hyperframes.registerFrameSource({
  element: host,
  ready,
  render: async (t) => {
    const frame = Math.min(TOTAL - 1, Math.max(0, Math.round(t * FPS)));
    flushSync(() => root.render(<Video frame={frame} />));
    await settle();
  },
});
