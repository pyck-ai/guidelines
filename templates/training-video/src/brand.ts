// Pyck's look: Geist, ink on white, the blue accent, the office purple and the floor green.
// Everything the look needs ships with the template: the fonts (public/fonts, SIL Open Font
// License, see public/fonts/OFL.txt), the logo and mark (public/*.svg) and the colours below.
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Only in a browser: check/run.ts imports the scenes in Bun, which has no FontFace.
if (typeof FontFace !== "undefined") {
  loadFont({ family: "Geist", url: staticFile("fonts/Geist-Variable.woff2"), weight: "100 900" });
  loadFont({ family: "Geist Mono", url: staticFile("fonts/GeistMono-Variable.woff2"), weight: "100 900" });
}

export const FONT = `Geist, "Helvetica Neue", Arial, sans-serif`;
export const MONO = `"Geist Mono", ui-monospace, Menlo, monospace`;

export const C = {
  ink: "#111418",
  text: "#2a2f36",
  muted: "#5b6470",
  line: "#e3e7ec",
  lineStrong: "#cfd6dd",
  soft: "#f4f6f8",
  canvas: "#fafbfc",
  white: "#ffffff",
  blue: "#63bdff",
  blueDark: "#1f7fc4",
  blueSoft: "#eaf6ff",
  blueBorder: "#b9e1ff",
  red: "#d93d42",
  redSoft: "#fdecec",
  amber: "#b7791f",
  amberSoft: "#fff6e3",
  green: "#2f9e5b",
  greenSoft: "#e8f7ee",
  office: "#5b4fc4",
  officeSoft: "#efedfb",
  floor: "#2b8150",
  floorSoft: "#e6f4ec",
  system: "#5b6470",
  systemSoft: "#eef1f4",
} as const;

export type Role = "office" | "floor" | "system";

export const ROLE: Record<Role, { label: string; color: string; soft: string }> = {
  office: { label: "Leitstand", color: C.office, soft: C.officeSoft },
  floor: { label: "Halle", color: C.floor, soft: C.floorSoft },
  system: { label: "System", color: C.system, soft: C.systemSoft },
};

export const FPS = 30;
/** Frames two scenes cross-fade; voice/build.ts adds them to every scene but the last. */
export const OVERLAP = 12;
export const W = 1920;
export const H = 1080;
