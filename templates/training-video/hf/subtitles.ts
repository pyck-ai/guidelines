// Subtitles as a track of their own: writes out/<name>.srt and .vtt from timing.json (one cue
// per spoken sentence) and muxes the SRT into the MP4 as a soft subtitle track (mov_text),
// on by default and switchable in the player. Usage: bun hf/subtitles.ts out/<name>.mp4
import { renameSync, writeFileSync } from "node:fs";
import { FPS } from "../src/frame";
import { SCENES } from "../src/Root";
import { T } from "../src/video/engine";

const video = process.argv[2];
if (!video) throw new Error("usage: bun hf/subtitles.ts out/<name>.mp4");
const HOLD = 18; // frames a sentence stays after its last word

type Cue = { a: number; b: number; text: string };
const cues: Cue[] = [];
for (const s of SCENES) for (const l of Object.values(T[s.key].lines)) cues.push({ a: s.start + l.from, b: s.start + l.from + l.len + HOLD, text: l.text });
cues.sort((x, y) => x.a - y.a);
for (let i = 0; i < cues.length - 1; i++) cues[i].b = Math.min(cues[i].b, cues[i + 1].a - 1);

const ts = (f: number, sep: string) => {
  const ms = Math.round((f / FPS) * 1000);
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${sep}${p(ms % 1000, 3)}`;
};
const base = video.replace(/\.mp4$/, "");
writeFileSync(`${base}.srt`, cues.map((c, i) => `${i + 1}\n${ts(c.a, ",")} --> ${ts(c.b, ",")}\n${c.text}\n`).join("\n"));
writeFileSync(`${base}.vtt`, "WEBVTT\n\n" + cues.map((c) => `${ts(c.a, ".")} --> ${ts(c.b, ".")}\n${c.text}\n`).join("\n"));

const tmp = `${base}.tmp.mp4`;
const p = Bun.spawnSync(["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-i", `${base}.srt`, "-map", "0:v", "-map", "0:a", "-map", "1:0", "-c", "copy", "-c:s", "mov_text", "-metadata:s:s:0", "language=deu", "-metadata:s:s:0", "title=Deutsch", "-disposition:s:0", "default", tmp], { stderr: "pipe" });
if (p.exitCode !== 0) throw new Error(p.stderr.toString());
renameSync(tmp, video);
console.log(`${video}: ${cues.length} subtitles as a track of their own; also ${base}.srt and ${base}.vtt`);
