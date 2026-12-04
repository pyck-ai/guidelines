// Builds the HyperFrames project in public/: bundles src/main.tsx into public/app.js, finds
// every sound of the video (the voice track of each scene and every scan beep) and writes
// public/index.html with them as timed <audio> elements. Then: cd public && npx hyperframes render.
// Usage: bun hf/build.tsx
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { VOICE } from "../src/video/config";
import { AudioCollector, FPS, FrameProvider, type AudioClip } from "../src/frame";
import { SCENES, TOTAL } from "../src/Root";

const pub = new URL("../public/", import.meta.url).pathname;

const built = await Bun.build({ entrypoints: [new URL("../src/main.tsx", import.meta.url).pathname], outdir: pub, naming: "app.js", format: "iife", minify: true, target: "browser" });
if (!built.success) throw new AggregateError(built.logs, "bundle failed");

// every <Audio>: render each scene every 3 frames with a collector
const clips = new Map<string, AudioClip>();
const collect = (c: AudioClip) => clips.set(`${c.src}@${c.at}`, c);
for (const s of SCENES)
  for (let f = 0; f < s.dur; f += 3)
    renderToStaticMarkup(
      <AudioCollector.Provider value={collect}>
        <FrameProvider frame={f} offset={s.start}>
          <s.C />
        </FrameProvider>
      </AudioCollector.Provider>,
    );
const audio = [...clips.values()].sort((a, b) => a.at - b.at);

const sec = (f: number) => (f / FPS).toFixed(4);
// length of a 16-bit mono WAV: the HyperFrames audio mixer needs it, else a clip runs to the end
const length = (src: string) => {
  const b = readFileSync(pub + src);
  return ((b.length - 44) / 2 / b.readUInt32LE(24)).toFixed(4);
};
const preload = (existsSync(pub + "screens") ? readdirSync(pub + "screens") : []).filter((f) => f.endsWith(".png")).map((f) => `screens/${f}`);
const html = `<!doctype html>
<html lang="${VOICE.language}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <style>
      @font-face { font-family: "Geist"; src: url("fonts/Geist-Variable.woff2") format("woff2"); font-weight: 100 900; }
      @font-face { font-family: "Geist Mono"; src: url("fonts/GeistMono-Variable.woff2") format("woff2"); font-weight: 100 900; }
      body { margin: 0; }
      #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; background: #fafbfc; }
      #scene { position: absolute; inset: 0; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${sec(TOTAL)}" data-width="1920" data-height="1080" data-no-timeline>
      <div id="scene" class="clip" data-composition-id="scene" data-start="0" data-duration="${sec(TOTAL)}" data-track-index="1" data-no-timeline></div>
${audio.map((a, i) => `      <audio id="audio-${i}" src="${a.src}" data-start="${sec(a.at)}" data-duration="${length(a.src)}" data-volume="${a.volume}" data-track-index="${a.src.startsWith("sfx/") ? 3 : 2}"></audio>`).join("\n")}
    </div>
    <script>window.__PRELOAD = ${JSON.stringify(preload)};</script>
    <script src="app.js"></script>
  </body>
</html>
`;
writeFileSync(pub + "index.html", html);
console.log(`public/index.html: ${(TOTAL / FPS).toFixed(1)} s, ${audio.length} sounds (${audio.filter((a) => a.src.startsWith("voice/")).length} voice tracks)`);
