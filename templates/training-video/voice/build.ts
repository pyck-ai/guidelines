// Speaks the narration (src/video/script.ts) with ElevenLabs (src/video/config.ts) and
// times it. Every chunk of scenes is one request, so the sentences flow; the audio is brought
// to -16 LUFS, cut between sentences, and written as one WAV per scene
// (public/voice/<scene>-<hash>.wav). src/video/timing.json gets every scene's length and
// every line's start and ^ cue frames.
// Usage: bun voice/build.ts
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { CHUNKS, SAY, SCRIPT } from "../src/video/script";
import { VOICE as V, VOICE_SETTINGS } from "../src/video/config";
import { OVERLAP } from "../src/brand";

const VOICE = V.id;
const MODEL = V.model;
const SETTINGS = VOICE_SETTINGS;
const FPS = 30;
const SR = 44100;
const SPF = SR / FPS; // samples per frame
const LEAD = 10; // frames of silence before the first word of the video
const CHUNK_GAP = 8; // extra frames of silence between two chunks

const root = new URL("../", import.meta.url).pathname;
const cache = root + "voice/cache/";
const pub = root + "public/voice/";
mkdirSync(cache, { recursive: true });
mkdirSync(pub, { recursive: true });

const say = (text: string) => {
  let s = text;
  for (const [w, p] of Object.entries(SAY)) s = s.split(w).join(p);
  return s;
};
const sha = (s: string) => createHash("sha1").update(s).digest("hex").slice(0, 16);
const sh = (cmd: string[]) => {
  const p = Bun.spawnSync(cmd, { stderr: "pipe", stdout: "pipe" });
  if (p.exitCode !== 0) throw new Error(`${cmd.join(" ")}\n${p.stderr.toString()}`);
  return p.stderr.toString();
};

// ---- 1. the text of every chunk, with the character range of every line and cue
type LinePos = { scene: string; k: string; text: string; pause: number; start: number; end: number; cues: number[] };
type Chunk = { text: string; hash: string; lines: LinePos[] };
const chunks: Chunk[] = CHUNKS.map((ids) => {
  let text = "";
  const lines: LinePos[] = [];
  ids.forEach((id, si) => {
    const sc = SCRIPT.find((s) => s.id === id);
    if (!sc) throw new Error(`no scene ${id}`);
    if (si > 0) text += "\n\n";
    sc.lines.forEach((l, li) => {
      if (li > 0) text += " ";
      const raw = say(l.text);
      const cues: number[] = [];
      const start = text.length;
      for (const ch of raw) {
        if (ch === "^") {
          cues.push(text.length);
          continue;
        }
        text += ch;
      }
      lines.push({ scene: id, k: l.k, text: l.text.replace(/\^/g, ""), pause: l.pause ?? 0, start, end: text.length, cues });
    });
  });
  return { text, lines, hash: sha(`${VOICE}|${MODEL}|${JSON.stringify(SETTINGS)}|${text}`) };
});

// ---- 2. speak what is not cached
const jobs = chunks.filter((c) => !existsSync(cache + c.hash + ".json")).map((c) => ({ hash: c.hash, say: c.text }));
if (jobs.length) {
  console.log(`speaking ${jobs.length} chunks (${jobs.reduce((a, j) => a + j.say.length, 0)} characters) …`);
  const p = Bun.spawnSync(["python3", root + "voice/tts.py"], {
    stdin: new TextEncoder().encode(JSON.stringify({ voice: VOICE, model: MODEL, language: V.language, settings: SETTINGS, out: cache, jobs })),
    stderr: "inherit",
  });
  if (p.exitCode !== 0) throw new Error("tts failed");
}

// ---- 3. loudness: every chunk to -16 LUFS (two-pass loudnorm, linear), as raw 16-bit mono
const pcmOf = (hash: string) => {
  const raw = cache + hash + ".s16";
  if (!existsSync(raw)) {
    const src = cache + hash + ".mp3";
    const log = sh(["ffmpeg", "-hide_banner", "-i", src, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]);
    const m = JSON.parse(log.slice(log.lastIndexOf("{"), log.lastIndexOf("}") + 1));
    const af = `loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
    sh(["ffmpeg", "-hide_banner", "-y", "-i", src, "-af", af, "-ar", String(SR), "-ac", "1", "-f", "s16le", raw]);
  }
  const b = readFileSync(raw);
  return new Int16Array(b.buffer, b.byteOffset, b.byteLength / 2);
};

const wav = (pcm: Int16Array) => {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + pcm.byteLength, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(pcm.byteLength, 40);
  return Buffer.concat([h, Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength)]);
};

// ---- 4. cut between the sentences, build one track per scene, time every line and cue
type Al = { characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[] };
type SceneOut = { dur: number; file: string; lines: Record<string, { from: number; len: number; text: string; cues: number[] }> };
const timing: Record<string, SceneOut> = {};
const order = CHUNKS.flat();
for (const [ci, c] of chunks.entries()) {
  const al: Al = JSON.parse(readFileSync(cache + c.hash + ".json", "utf8"));
  if (al.characters.join("") !== c.text) throw new Error(`alignment does not match the text of chunk ${ci}`);
  const pcm = pcmOf(c.hash);
  const S = al.character_start_times_seconds;
  const E = al.character_end_times_seconds;
  const firstChar = (a: number, b: number) => {
    for (let i = a; i < b; i++) if (c.text[i].trim()) return S[i];
    return S[a];
  };
  const lastChar = (a: number, b: number) => {
    for (let i = b - 1; i >= a; i--) if (c.text[i].trim()) return E[i];
    return E[b - 1];
  };
  const wordStart = (i: number) => {
    while (i < c.text.length && !/[\p{L}\p{N}]/u.test(c.text[i])) i++;
    return S[i];
  };
  const starts = c.lines.map((l) => firstChar(l.start, l.end));
  const ends = c.lines.map((l) => lastChar(l.start, l.end));
  const total = pcm.length / SR;
  // cut points: the middle of the silence before each line. The alignment stretches a line's
  // last character over the pause that follows, so the middle between two aligned lines lands
  // on the next line's first syllable; a pause inserted there splits the word. Search the
  // audio instead: the longest run of 10 ms below -50 dBFS in the 0.9 s before the line starts
  // (never before the previous line starts).
  const quiet = (t: number) => {
    const a = Math.max(0, Math.round(t * SR));
    const b = Math.min(pcm.length, a + Math.round(SR / 100));
    let s = 0;
    for (let i = a; i < b; i++) s += pcm[i] * pcm[i];
    return Math.sqrt(s / Math.max(1, b - a)) < 32768 * 10 ** (-50 / 20);
  };
  const silenceBefore = (start: number, prevStart: number, fallback: number) => {
    let run = 0, best = 0, bestEnd = 0;
    for (let t = Math.max(start - 0.9, prevStart); t <= start; t += 0.01) {
      run = quiet(t) ? run + 1 : 0;
      if (run > best) [best, bestEnd] = [run, t + 0.01];
    }
    return best ? bestEnd - best * 0.005 : fallback;
  };
  const cuts = c.lines.map((_, i) => (i === 0 ? Math.max(0, starts[0] - 0.12) : silenceBefore(starts[i], starts[i - 1], (ends[i - 1] + starts[i]) / 2)));
  cuts.push(Math.min(total, ends[ends.length - 1] + 0.3));

  const scenes = [...new Set(c.lines.map((l) => l.scene))];
  for (const id of scenes) {
    const parts: Int16Array[] = [];
    let at = 0; // samples so far in this scene's track
    const silence = (frames: number) => {
      const z = new Int16Array(Math.round(frames * SPF));
      parts.push(z);
      at += z.length;
    };
    if (id === order[0]) silence(LEAD);
    const lines: SceneOut["lines"] = {};
    c.lines.forEach((l, i) => {
      if (l.scene !== id) return;
      const a = Math.round(cuts[i] * SR);
      const b = Math.round(cuts[i + 1] * SR);
      const toFrame = (t: number) => Math.round((at + (t * SR - a)) / SPF);
      lines[l.k] = { from: toFrame(starts[i]), len: Math.ceil((ends[i] - starts[i]) * FPS), text: l.text, cues: l.cues.map((p) => toFrame(wordStart(p))) };
      parts.push(pcm.subarray(a, b));
      at += b - a;
      if (l.pause) silence(l.pause);
    });
    const lastOfChunk = id === scenes[scenes.length - 1];
    if (lastOfChunk && ci < chunks.length - 1) silence(CHUNK_GAP);
    const frames = Math.ceil(at / SPF);
    silence(frames - at / SPF);
    const track = new Int16Array(at);
    let o = 0;
    for (const p of parts) {
      track.set(p, o);
      o += p.length;
    }
    const file = `${id}-${sha(c.hash + id + JSON.stringify(lines))}.wav`;
    writeFileSync(pub + file, wav(track));
    const isLast = id === order[order.length - 1];
    timing[id] = { dur: frames + (isLast ? 0 : OVERLAP), file: `voice/${file}`, lines };
  }
}

// keep only the tracks in use
const used = new Set(Object.values(timing).map((t) => t.file.replace("voice/", "")));
for (const f of readdirSync(pub)) if (!used.has(f)) rmSync(pub + f);

const sorted = Object.fromEntries(order.map((id) => [id, timing[id]]));
writeFileSync(root + "src/video/timing.json", JSON.stringify(sorted, null, 1) + "\n");
const total = order.reduce((a, id) => a + timing[id].dur, 0) - OVERLAP * (order.length - 1);
console.log(order.map((id) => `${id.padEnd(10)} ${(timing[id].dur / FPS).toFixed(1)}s`).join("\n"));
console.log(`total ${Math.floor(total / FPS / 60)}:${String(Math.round(total / FPS) % 60).padStart(2, "0")}`);
