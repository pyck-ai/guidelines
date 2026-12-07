// Layout check harness: renders one scene at one frame, full size, for check/run.ts.
import React from "react";
import { createRoot } from "react-dom/client";
import { FrameProvider } from "../src/frame";
import { SCENES } from "../src/Root";

const q = new URLSearchParams(location.search);
const scene = SCENES.find((s) => s.id === q.get("id"))!;
const frame = Number(q.get("frame") ?? 0);
document.body.style.margin = "0";
const style = document.createElement("style");
style.textContent = `@font-face { font-family: "Geist"; src: url("fonts/Geist-Variable.woff2") format("woff2"); font-weight: 100 900; }
@font-face { font-family: "Geist Mono"; src: url("fonts/GeistMono-Variable.woff2") format("woff2"); font-weight: 100 900; }`;
document.head.appendChild(style);
createRoot(document.getElementById("root")!).render(
  <div style={{ position: "relative", width: 1920, height: 1080, overflow: "hidden" }}>
    <FrameProvider frame={frame} offset={scene.start}>
      <scene.C />
    </FrameProvider>
  </div>,
);
