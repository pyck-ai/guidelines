// Example scenes. Every scene: what the worker does (the stage, left of the golden split) and
// the real MDE screen (the phone, right of it), timed to the spoken word by the cues of
// timing.json. Positions are body pixels; sizes come from TYPE and SPACE (brand.ts).
import React from "react";
import { interpolate, useCurrentFrame } from "../frame";
import { BODY, C, MONO, SPACE, STAGE_W, TYPE } from "../brand";
import { Icon, Who } from "../ui";
import { At, Barcode, BigBtn, Beam, Carton, Cart, Chip, Flash, In, LabelRoll, Ok, Pack, Pallet, Rack, Result, Sheet, Sign } from "./art";
import { BEAM_FROM, HScene, PhoneShots, cue, lineAt } from "./engine";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const PAL = "500000000042";
const SW = STAGE_W; // 1069: the stage of a scene with the phone
const BW = BODY.w; // 1788: a scene without the phone
const { s: T0, m: T1, l: T2, xl: T3 } = TYPE; // 20, 32, 52, 85
const { xs: G0, s: G1, m: G2, l: G3, xl: G4 } = SPACE; // 12, 20, 32, 52, 85

const Big: React.FC<{ size?: number; color?: string; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ size = T2, color = C.ink, weight = 600, style, children }) => (
  <div style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.15, letterSpacing: "-0.01em", ...style }}>{children}</div>
);

const Panel: React.FC<{ w: number; h: number; hot?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ w, h, hot, style, children }) => (
  <div style={{ width: w, height: h, boxSizing: "border-box", background: "#fff", border: `4px solid ${hot ? C.blue : C.line}`, borderRadius: 24, boxShadow: hot ? `0 0 0 8px ${C.blue}33, 0 14px 34px rgba(17,20,24,.1)` : "0 14px 34px rgba(17,20,24,.08)", ...style }}>
    {children}
  </div>
);

/** n equal columns across a width, with gutter g: [x, w] of column i. */
const col = (n: number, i: number, width: number, g: number = G2) => {
  const w = (width - (n - 1) * g) / n;
  return { x: i * (w + g), w };
};

const Handheld2: React.FC<{ h?: number }> = ({ h = 250 }) => (
  <svg width={h * 0.6} height={h} viewBox="0 0 150 300">
    <rect x="30" y="0" width="90" height="36" rx="10" fill="#2a2f36" />
    <rect x="52" y="8" width="46" height="9" rx="4" fill="#ff5a5a" />
    <rect x="8" y="22" width="134" height="270" rx="26" fill="#1b1f24" />
    <rect x="22" y="50" width="106" height="130" rx="10" fill="#f4f6f8" />
    <rect x="32" y="62" width="60" height="10" rx="4" fill={C.blueDark} />
    <rect x="32" y="82" width="86" height="8" rx="4" fill="#cfd6dd" />
    <rect x="32" y="98" width="70" height="8" rx="4" fill="#cfd6dd" />
    <rect x="32" y="146" width="86" height="22" rx="6" fill="#12a591" />
    {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={36 + c * 30} y={196 + r * 24} width="22" height="16" rx="5" fill="#3a414a" />))}
  </svg>
);

// 1: welcome, with the three things the worker carries.
export const Intro: React.FC = () => {
  const id = "intro";
  const cards = [
    { at: cue(id, "a3", 0), title: "Das MDE", sub: "in der Hand", art: <Handheld2 /> },
    { at: cue(id, "a3", 1), title: "Die Rolle", sub: "mit Palettenetiketten", art: <LabelRoll w={290} /> },
    { at: cue(id, "a3", 2), title: "Ein Wagen", sub: "für die kleinen Teile", art: <Cart w={250} /> },
  ];
  return (
    <HScene id={id} kicker="Wareneingang" title="Willkommen in der Halle">
      <In at={lineAt(id, "a1")} dy={30} style={{ paddingTop: G0 }}>
        <Big size={T3} weight={700}>So läuft der Wareneingang</Big>
      </In>
      <In at={lineAt(id, "a2")} dy={16} style={{ position: "absolute", left: 0, top: T3 * 1.15 + 2 * G0 }}>
        <Big size={T1} weight={500} color={C.muted}>Eine Lieferung, vom Lieferschein bis ins Regal</Big>
      </In>
      <In at={lineAt(id, "a3")} dy={10} style={{ position: "absolute", left: 0, top: 200 }}>
        <Big size={T1} color={C.floor}>Das haben wir dabei:</Big>
      </In>
      {cards.map((c, i) => {
        const { x, w } = col(3, i, BW, G3);
        return (
          <At key={i} x={x} y={262}>
            <In at={c.at - 6} dy={40}>
              <Panel w={w} h={BODY.h - 262} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: G1 }}>
                <div style={{ height: 270, display: "flex", alignItems: "center", justifyContent: "center" }}>{c.art}</div>
                <Big size={T2}>{c.title}</Big>
                <Big size={T1} weight={500} color={C.muted}>{c.sub}</Big>
              </Panel>
            </In>
          </At>
        );
      })}
    </HScene>
  );
};

// 2: every job starts with a scan.
const MiniScanner: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at - 14, at - 6], [0, 1], clamp);
  return (
    <div style={{ opacity: o, transform: "rotate(180deg)" }}>
      <Handheld2 />
    </div>
  );
};

export const ScanStarts: React.FC = () => {
  const id = "scan";
  const cols = [
    { at: lineAt(id, "b3"), scan: cue(id, "b3"), title: "WE-Buchung", cap: "Das Schild am Buchungstisch", res: "Wir buchen Ware" },
    { at: lineAt(id, "b4"), scan: cue(id, "b4"), title: PAL, cap: "Das Etikett auf der Palette", res: "Wir lagern die Palette ein" },
    { at: lineAt(id, "b5"), scan: cue(id, "b5"), title: "WAGEN-03", cap: "Das Schild am Wagen", res: "Die Ware darauf kommt in die Fächer" },
  ];
  return (
    <HScene id={id} kicker="Der wichtigste Trick" title="Alles startet mit einem Scan">
      <In at={lineAt(id, "b1")} dy={30} style={{ display: "flex", alignItems: "center", gap: G2 }}>
        <Icon name="scan" size={T3} color={C.blueDark} />
        <Big size={T2} weight={700}>Kein Menü. Nur ein Scan.</Big>
      </In>
      {cols.map((c, i) => {
        const { x, w } = col(3, i, BW, G3);
        const mid = w / 2;
        return (
          <At key={i} x={x} y={130} w={w}>
            <In at={c.at - 8} dy={30}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ height: 250, marginBottom: -34 }}>
                  <MiniScanner at={c.scan} />
                </div>
                <Sign w={440} title={c.title} code={c.title} style={{ position: "relative", zIndex: 2 }} />
                <Big size={T1} weight={500} color={C.muted} style={{ marginTop: G0 }}>{c.cap}</Big>
              </div>
            </In>
            <Beam at={c.scan} from={[mid, 236]} to={[mid, 360]} />
            <At x={0} y={480} w={w} style={{ display: "flex", justifyContent: "center" }}>
              <Result at={c.scan + 14} size={T1}>{c.res}</Result>
            </At>
          </At>
        );
      })}
    </HScene>
  );
};

// 3: at the booking table. A scan with the laser from the phone, and the phone's screens.
export const Table: React.FC = () => {
  const id = "table";
  const table = cue(id, "e2");
  const scan = cue(id, "e3");
  const signX = 40;
  const signY = 110;
  const signW = 480;
  return (
    <HScene id={id} kicker="Schritt 2 · Halle" title="Am Buchungstisch" chapter={1}>
      <At x={signX} y={signY}>
        <In at={table - 16} dy={30}>
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: -20, top: 190, width: signW + 40, height: 24, background: "#c9d1da", borderRadius: 8 }} />
            <div style={{ position: "absolute", left: 20, top: 214, width: 18, height: 130, background: "#b3bcc7" }} />
            <div style={{ position: "absolute", left: signW - 40, top: 214, width: 18, height: 130, background: "#b3bcc7" }} />
            <Sign w={signW} title="WE-Buchung" code="WE-Buchung" style={{ position: "relative", zIndex: 2 }} />
          </div>
        </In>
      </At>
      <Beam at={scan} from={BEAM_FROM} to={[signX + signW / 2, signY + 150]} />
      <At x={signX} y={520} w={signW} style={{ display: "flex", justifyContent: "center" }}>
        <Result at={scan + 14} size={T1}>Buchung startet</Result>
      </At>
      {/* After `bun capture/run.ts`, show the real screens: shots={[{ at: 0, src: "idle" }, { at: scan + 3, src: "item-empty" }]}
          and tap a button with taps={[{ at: cue(id, "e3"), x: 0.5, y: 0.96 }]} (x and y are fractions of the screen). */}
      <PhoneShots shots={[{ at: 0, src: "idle" }]} />
    </HScene>
  );
};

// 4: the rules to remember, and the goodbye.
export const Rules: React.FC = () => {
  const id = "rules";
  const rules = [
    { at: cue(id, "n2", 0), icon: "camera", t: "Papiere fotografieren", color: C.blueDark },
    { at: cue(id, "n2", 1), icon: "box", t: "Einzelne Stücke zählen", color: C.blueDark },
    { at: cue(id, "n2", 2), icon: "shelf", t: "Ein Artikel pro Palette und Fach", color: C.floor },
    { at: cue(id, "n5"), icon: "alert", t: "Beschädigtes nur nach „Beschädigt“", color: C.red },
  ];
  const end = cue(id, "n6");
  return (
    <HScene id={id} kicker="Zum Merken" title="Vier Regeln" chapter={3}>
      <In at={lineAt(id, "n1")} dy={20} style={{ position: "absolute", left: 0, top: 0 }}>
        <Big size={T2} weight={700}>Die vier Dinge, die wir uns merken:</Big>
      </In>
      {rules.map((r, i) => {
        const { x, w } = col(4, i, BW);
        return (
          <At key={i} x={x} y={G4 + G2}>
            <In at={r.at - 8} dy={40}>
              <Panel w={w} h={480} style={{ padding: G2, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: G2, justifyContent: "center", borderColor: r.color + "55" }}>
                <div style={{ alignSelf: "flex-start", width: T2 + 8, height: T2 + 8, borderRadius: 30, background: r.color, color: "#fff", fontSize: T1, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
                <div style={{ width: 170, height: 170, borderRadius: 44, background: r.color + "16", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon name={r.icon} size={104} color={r.color} />
                </div>
                <Big size={T1} weight={700}>{r.t}</Big>
              </Panel>
            </In>
          </At>
        );
      })}
      <In at={end - 10} dy={30} style={{ position: "absolute", left: 0, top: G4 + G2 + 480 + G3 + G1, width: BW, display: "flex", alignItems: "center", justifyContent: "center", gap: G2 }}>
        <Who role="office" size={T0} />
        <Big size={T2}>Bei Fragen hilft der Leitstand. Viel Erfolg!</Big>
      </In>
    </HScene>
  );
};
