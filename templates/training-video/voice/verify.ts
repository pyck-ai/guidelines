// Speech check: sends every chunk the voice spoke (voice/cache/<hash>.mp3) to ElevenLabs
// speech to text and prints where the heard words differ from the sent text. A skipped,
// doubled or garbled word shows up here. Results are cached as <hash>.stt.json.
// Usage: bun voice/verify.ts
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";

const KEY = readFileSync(`${homedir()}/.config/elevenlabs/api_key`, "utf8").trim();
const cache = new URL("./cache/", import.meta.url).pathname;
const words = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);

let differences = 0;
for (const f of readdirSync(cache).filter((f) => f.endsWith(".mp3"))) {
  const hash = f.replace(".mp3", "");
  const sttFile = cache + hash + ".stt.json";
  if (!existsSync(sttFile)) {
    const form = new FormData();
    form.append("model_id", "scribe_v1");
    form.append("file", new Blob([readFileSync(cache + f)]), f);
    const r = await fetch("https://api.elevenlabs.io/v1/speech-to-text", { method: "POST", headers: { "xi-api-key": KEY }, body: form });
    if (!r.ok) throw new Error(`speech to text ${r.status}: ${await r.text()}`);
    writeFileSync(sttFile, JSON.stringify(await r.json()));
  }
  const sent = words(JSON.parse(readFileSync(cache + hash + ".json", "utf8")).characters.join(""));
  const heard = words(JSON.parse(readFileSync(sttFile, "utf8")).text ?? "");
  // longest common subsequence, then print the gaps
  const n = sent.length;
  const m = heard.length;
  const L = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = sent[i] === heard[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const gaps: string[] = [];
  let i = 0;
  let j = 0;
  let a: string[] = [];
  let b: string[] = [];
  const flush = () => {
    if (a.length || b.length) gaps.push(`  sent "${a.join(" ")}"  heard "${b.join(" ")}"`);
    a = [];
    b = [];
  };
  while (i < n || j < m) {
    if (i < n && j < m && sent[i] === heard[j]) {
      flush();
      i++;
      j++;
    } else if (j >= m || (i < n && L[i + 1][j] >= L[i][j + 1])) a.push(sent[i++]);
    else b.push(heard[j++]);
  }
  flush();
  console.log(`${hash}: ${n} words, ${gaps.length} differences`);
  for (const g of gaps) console.log(g);
  differences += gaps.length;
}
console.log(`${differences} differences; read each one, a respelling in SAY explains some`);
