// Layout check harness: renders one scene at one frame, full size, for check/run.ts.
import React from "react";
import { createRoot } from "react-dom/client";
import { Thumbnail } from "@remotion/player";
import { SCENES } from "../src/Root";
import { FPS, H, W } from "../src/brand";

const q = new URLSearchParams(location.search);
const scene = SCENES.find((s) => s.id === q.get("id"))!;
const frame = Number(q.get("frame") ?? 0);
const Comp: React.FC = () => <scene.C dur={scene.dur} />;
document.body.style.margin = "0";
createRoot(document.getElementById("root")!).render(
  <Thumbnail component={Comp} compositionWidth={W} compositionHeight={H} durationInFrames={scene.dur} fps={FPS} frameToDisplay={frame} style={{ width: W, height: H }} />,
);
