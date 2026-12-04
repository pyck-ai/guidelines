// Pyck's look: Geist, ink on white, the blue accent, the office purple and the floor green.
// Everything the look needs ships with the template: the fonts (public/fonts, SIL Open Font
// License, see public/fonts/OFL.txt, declared in hf/build.tsx), the logo and mark
// (public/*.svg) and the colours below.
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

/**
 * The golden section, φ. The frame is cut by it, and type sizes and spacing step by it:
 * - the stage and the phone column split the width at W/φ (1187 px), the stage being the
 *   larger part;
 * - the header ends at H/φ⁴ (158 px), the footer takes H/φ⁶ (60 px), the side margins are W/φ⁷ (66 px);
 * - type sizes are 20·φⁿ: 20, 32, 52, 85; spacing is 12·φⁿ and rounds to 12, 20, 32, 52, 85.
 */
export const PHI = (1 + Math.sqrt(5)) / 2;
export const TYPE = { s: 20, m: 32, l: 52, xl: 85 } as const;
export const SPACE = { xs: 12, s: 20, m: 32, l: 52, xl: 85 } as const;
export const GRID = {
  margin: Math.round(1920 / PHI ** 7), // 66
  headerBottom: Math.round(1080 / PHI ** 4), // 158
  footerTop: 1080 - Math.round(1080 / PHI ** 6), // 1020
  split: Math.round(1920 / PHI), // 1187
};
/** The body of a scene, between header and footer, in frame pixels. Scenes place things in its coordinates. */
export const BODY = { x: GRID.margin, y: GRID.headerBottom + SPACE.m, w: 1920 - 2 * GRID.margin, h: GRID.footerTop - SPACE.m - (GRID.headerBottom + SPACE.m) };
/** The width of the stage beside the phone: up to the golden split, less one gutter. */
export const STAGE_W = GRID.split - GRID.margin - SPACE.l;
/** Frames two scenes cross-fade; voice/build.ts adds them to every scene but the last. */
export const OVERLAP = 12;
export const W = 1920;
export const H = 1080;
