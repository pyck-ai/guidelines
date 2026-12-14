// REPO=<checkout> bun capture/run.ts [id ...]: public/screens/<id>.png (the phone, 2x, cropped)
import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync, readFileSync, rmSync } from "fs";
import { dirname, join } from "path";
import { STATES } from "./states";

const REPO = process.env.REPO;
if (!REPO) throw new Error("set REPO to the checkout that holds the workflows/*/mobile/*.rfwtxt screens");
const PYCK = process.env.PYCK ?? "pyck"; // a pyck CLI that has `pyck ui preview`
const only = process.argv.slice(2);
mkdirSync("public/screens", { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
let port = 4300;
for (const s of STATES.filter((x) => !only.length || only.includes(x.id))) {
  const dir = `/tmp/cap/${s.id}`;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(join(dir, dirname(s.file)), { recursive: true });
  // `pyck ui preview` can lag behind the mobile app (Dialog, some NumberInput props). Strip
  // what never shows on a still, so the screen renders; drop a line once the preview has it.
  const src = readFileSync(join(REPO, s.file), "utf8")
    .replace(/^\s*decimals: .*,\n/gm, "")
    .replace(/^\s*autofocus: true,\n/gm, "")
    .replace(/FocusTraversalGroup\(\s*policy: "widget",/, "SizedBox(")
    .replace(/^\s*textInputAction: "\w+",\n/gm, "")
    .replace(/^\s*(?:textInputAction|autofocus): switch [\s\S]*?\n\s*\},\n/gm, "")
    .replace(/Dialog\([\s\S]*?trigger: (Button\(.*?)\),\n\s*actions: \[[\s\S]*?\n {8}\],\n {6}\)/g, '$1, onPressed: event "next" { })');
  writeFileSync(join(dir, s.file), src);
  writeFileSync(join(dir, s.file.replace(/\.rfwtxt$/, ".sample.json")), JSON.stringify({ [s.widget]: s.data }));
  const p = port++;
  const srv = Bun.spawn([PYCK, "ui", "preview", "--port", String(p)], { cwd: dir, stdout: "ignore", stderr: "pipe" });
  await Bun.sleep(1200);
  const page = await b.newPage({ viewport: { width: 460, height: 1000 }, deviceScaleFactor: 2 });
  await page.goto(`http://127.0.0.1:${p}/`);
  await page.waitForTimeout(6500);
  if (s.scroll) {
    await page.mouse.move(230, 500);
    await page.mouse.wheel(0, s.scroll);
    await page.waitForTimeout(800);
  }
  await page.screenshot({ path: `public/screens/${s.id}.png`, clip: { x: 25, y: 102, width: 412, height: 860 } });
  await page.close();
  srv.kill();
  console.log("ok", s.id);
}
await b.close();
