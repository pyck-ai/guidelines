// Stills: takes frames of out/video.mp4 at every cue of every scene (just before and a
// little after), at the first words of every line and at the end of every scene, and puts
// them on contact sheets in out/stills/<scene>-<n>.png, nine frames each. Look at all of them.
// Needs ffmpeg and ImageMagick's montage. Usage: bun check/stills.ts [scene ...]
import { mkdirSync, rmSync } from "node:fs";
import { SCENES } from "../src/Root";
import { OVERLAP } from "../src/brand";
import { T } from "../src/video/engine";

const only = process.argv.slice(2);
const out = new URL("../out/stills/", import.meta.url).pathname;
rmSync(out, { recursive: true, force: true });
mkdirSync(out + "frames", { recursive: true });
const run = (cmd: string[]) => {
  const p = Bun.spawnSync(cmd, { stderr: "pipe" });
  if (p.exitCode !== 0) throw new Error(`${cmd[0]}: ${p.stderr.toString()}`);
};
let start = 0;
for (const s of SCENES) {
  const lines = Object.values(T[s.key].lines);
  if (!only.length || only.includes(s.id)) {
    const frames = new Set<number>([Math.floor(s.dur / 2), s.dur - OVERLAP - 6]);
    for (const l of lines) {
      frames.add(l.from + 20);
      for (const c of l.cues) [c - 4, c + 14].forEach((f) => frames.add(f));
    }
    const files: string[] = [];
    for (const f of [...frames].filter((f) => f >= 0 && f < s.dur).sort((a, b) => a - b)) {
      const file = `${out}frames/${s.id}-${String(f).padStart(4, "0")}.png`;
      run(["ffmpeg", "-y", "-loglevel", "error", "-ss", ((start + f) / 30).toFixed(3), "-i", "out/video.mp4", "-frames:v", "1", "-vf", "scale=640:-1", file]);
      files.push(file);
    }
    for (let k = 0; k < files.length; k += 9) run(["montage", ...files.slice(k, k + 9), "-label", "%t", "-pointsize", "16", "-tile", "3x", "-geometry", "+4+4", `${out}${s.id}-${k / 9}.png`]);
    console.log(`${s.id}: ${files.length} frames`);
  }
  start += s.dur - OVERLAP;
}
