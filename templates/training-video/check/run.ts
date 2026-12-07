// Layout check: text that overlaps other text, leaves the frame, or runs out of the body
// into the caption and footer. Usage: bun check/run.ts [sceneId ...]
import { chromium } from "playwright-core";
import { SCENES } from "../src/Root";

const root = new URL("./dist/", import.meta.url).pathname;
const built = await Bun.build({ entrypoints: [new URL("./harness.tsx", import.meta.url).pathname], outdir: root, target: "browser" });
if (!built.success) throw new AggregateError(built.logs, "harness build failed");
await Bun.write(root + "index.html", Bun.file(new URL("./index.html", import.meta.url).pathname));
const pub = new URL("../public/", import.meta.url).pathname;
const server = Bun.serve({
  port: 0,
  async fetch(req) {
    const p = new URL(req.url).pathname;
    for (const base of [root, pub]) {
      const f = Bun.file(base + (p === "/" ? "index.html" : p.slice(1)));
      if (await f.exists()) return new Response(f);
    }
    return new Response("nf", { status: 404 });
  },
});

const only = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

let total = 0;
for (const s of SCENES) {
  if (only.length && !only.includes(s.id)) continue;
  const step = Number(process.env.STEP ?? 0);
  const frames = step ? Array.from({ length: Math.floor(s.dur / step) }, (_, i) => i * step + step / 2) : [0.25, 0.45, 0.65, 0.85, 0.95].map((f) => Math.round(s.dur * f));
  for (const frame of frames) {
    await page.goto(`http://localhost:${server.port}/?id=${s.id}&frame=${frame}`);
    await page.waitForTimeout(350);
    const issues: string[] = await page.evaluate((debug) => {
      const out: string[] = [];
      const opacity = (el: Element | null) => {
        let o = 1;
        for (let e = el; e && e !== document.body; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
        return o;
      };
      const R = (name: string) => document.querySelector(`[data-region="${name}"]`)?.getBoundingClientRect();
      const body = R("body");
      const cap = R("caption");
      const capInner = document.querySelector('[data-region="caption"] > div')?.getBoundingClientRect();
      const foot = R("footer");
      type T = { t: string; r: DOMRect; region: string; node: Text };
      const texts: T[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const t = (n.textContent ?? "").trim();
        if (!t) continue;
        const el = n.parentElement!;
        if (opacity(el) < 0.15) continue;
        const region = el.closest("[data-region]")?.getAttribute("data-region") ?? "none";
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const r of Array.from(range.getClientRects())) if (r.width > 1 && r.height > 1) texts.push({ t, r, region, node: n as Text });
      }
      const short = (t: string) => JSON.stringify(t.length > 40 ? t.slice(0, 40) + "…" : t);
      for (const x of texts) {
        for (let e = x.node.parentElement; e && e !== document.body; e = e.parentElement) {
          const cs = getComputedStyle(e);
          if (cs.overflow === "visible") continue;
          const b = e.getBoundingClientRect();
          if (x.r.right > b.right + 2 || x.r.bottom > b.bottom + 2 || x.r.left < b.left - 2 || x.r.top < b.top - 2) {
            out.push(`clipped ${short(x.t)} by <${e.tagName.toLowerCase()} ${Math.round(b.width)}×${Math.round(b.height)}>`);
            break;
          }
        }
        if (x.r.left < 0 || x.r.top < 0 || x.r.right > 1920 + 0.5 || x.r.bottom > 1080 + 0.5) out.push(`off-frame ${short(x.t)} ${Math.round(x.r.left)},${Math.round(x.r.top)} to ${Math.round(x.r.right)},${Math.round(x.r.bottom)}`);
        if (x.region === "body" && body) {
          if (x.r.bottom > body.bottom + 6) out.push(`below body ${short(x.t)} bottom=${Math.round(x.r.bottom)} (body ${Math.round(body.bottom)})`);
          if (x.r.right > body.right + 6) out.push(`right of body ${short(x.t)} right=${Math.round(x.r.right)}`);
          if (x.r.top < body.top - 6) out.push(`above body ${short(x.t)} top=${Math.round(x.r.top)}`);
        }
      }
      const inter = (a: DOMRect, b: DOMRect) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3;
      for (let i = 0; i < texts.length; i++)
        for (let j = i + 1; j < texts.length; j++) {
          const a = texts[i], b = texts[j];
          if (a.node === b.node) continue;
          if (inter(a.r, b.r)) out.push(`overlap ${short(a.t)} × ${short(b.t)} [${a.region}/${b.region}]`);
        }
      // boxes (not text) of the body running into the caption bubble or the footer
      if (body) {
        for (const el of Array.from(document.querySelectorAll('[data-region="body"] *'))) {
          const cs = getComputedStyle(el);
          const visible = cs.backgroundColor !== "rgba(0, 0, 0, 0)" || cs.borderTopWidth !== "0px";
          if (!visible || opacity(el) < 0.15) continue;
          const r = el.getBoundingClientRect();
          if (r.width < 2 || r.height < 2) continue;
          for (const [name, z] of [["caption", capInner], ["footer", foot]] as const)
            if (z && inter(r, z)) out.push(`box hits ${name}: <${el.tagName.toLowerCase()}> ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}×${Math.round(r.height)} text=${short((el.textContent ?? "").trim())}`);
        }
      }
      void cap;
      if (debug) out.push(`#texts ${texts.length}, in phone/browser: ${texts.filter((x) => { for (let e = x.node.parentElement; e; e = e.parentElement) if (getComputedStyle(e).overflow !== "visible") return true; return false; }).length}`);
      return Array.from(new Set(out));
    }, !!process.env.DEBUG);
    if (issues.length) {
      total += issues.length;
      console.log(`\n## ${s.id} @${frame}`);
      for (const i of issues.slice(0, 14)) console.log("  " + i);
      if (issues.length > 14) console.log(`  … ${issues.length - 14} more`);
    }
  }
}
if (errors.length) console.log("\nPAGE ERRORS:\n" + Array.from(new Set(errors)).slice(0, 10).join("\n"));
console.log(`\n${total} issues`);
await browser.close();
server.stop();
