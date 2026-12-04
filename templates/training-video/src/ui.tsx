import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, FONT, MONO, ROLE, type Role } from "./brand";
import { CHAPTERS, FOOTER } from "./video/config";

// ---------- animation helpers ----------

export const useSpring = (delay = 0, dur = 20) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 200 }, durationInFrames: dur });
};

export const Appear: React.FC<{
  delay?: number;
  dy?: number;
  dx?: number;
  scale?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ delay = 0, dy = 24, dx = 0, scale, style, children }) => {
  const s = useSpring(delay);
  return (
    <div
      style={{
        opacity: s,
        transform: `translate(${(1 - s) * dx}px, ${(1 - s) * dy}px) scale(${scale ? 0.92 + 0.08 * s : 1})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** 0..1 over [from, to] frames, eased. */
export const useProgress = (from: number, to: number) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
};

/** Which of several timed states is active (states start at the given frames). */
export const useStep = (starts: number[]) => {
  const frame = useCurrentFrame();
  let idx = 0;
  starts.forEach((s, i) => {
    if (frame >= s) idx = i;
  });
  return idx;
};

// ---------- icons ----------

const iconProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export const Icon: React.FC<{ name: string; size?: number; color?: string; style?: React.CSSProperties }> = ({
  name,
  size = 28,
  color,
  style,
}) => {
  const p = { width: size, height: size, viewBox: "0 0 24 24", style: { color, flexShrink: 0, ...style }, ...iconProps };
  switch (name) {
    case "office":
      return (
        <svg {...p}>
          <rect x="2" y="4" width="20" height="13" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      );
    case "floor":
      return (
        <svg {...p}>
          <rect x="6" y="2" width="12" height="20" rx="2" />
          <path d="M10 18h4M9 6h6" />
        </svg>
      );
    case "system":
      return (
        <svg {...p}>
          <rect x="3" y="3" width="18" height="7" rx="1.5" />
          <rect x="3" y="14" width="18" height="7" rx="1.5" />
          <path d="M7 6.5h.01M7 17.5h.01" />
        </svg>
      );
    case "scan":
      return (
        <svg {...p} strokeWidth={2.4}>
          <circle cx="12" cy="12" r="6.5" />
          <path d="M12 1.5v5M12 17.5v5M1.5 12h5M17.5 12h5" />
        </svg>
      );
    case "camera":
      return (
        <svg {...p}>
          <path d="M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
      );
    case "check":
      return (
        <svg {...p} strokeWidth={2.6}>
          <path d="M4 12.5l5 5L20 6.5" />
        </svg>
      );
    case "x":
      return (
        <svg {...p} strokeWidth={2.6}>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      );
    case "alert":
      return (
        <svg {...p}>
          <path d="M12 3l10 18H2z" />
          <path d="M12 10v5M12 18h.01" />
        </svg>
      );
    case "pallet":
      return (
        <svg {...p}>
          <rect x="4" y="4" width="16" height="11" rx="1" />
          <path d="M2 18h20M4 21v-3M12 21v-3M20 21v-3M4 9.5h16" />
        </svg>
      );
    case "cart":
      return (
        <svg {...p}>
          <rect x="4" y="3" width="16" height="15" rx="1" />
          <path d="M4 8h16M4 13h16M7 21a1 1 0 1 0 0-.01M17 21a1 1 0 1 0 0-.01" />
        </svg>
      );
    case "printer":
      return (
        <svg {...p}>
          <path d="M6 9V3h12v6" />
          <rect x="3" y="9" width="18" height="8" rx="2" />
          <path d="M6 14h12v7H6z" />
        </svg>
      );
    case "doc":
      return (
        <svg {...p}>
          <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
          <path d="M14 3v6h6M8 13h8M8 17h5" />
        </svg>
      );
    case "mail":
      return (
        <svg {...p}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 6 9-6" />
        </svg>
      );
    case "lock":
      return (
        <svg {...p}>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      );
    case "clock":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "bell":
      return (
        <svg {...p}>
          <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" />
          <path d="M10 21h4" />
        </svg>
      );
    case "box":
      return (
        <svg {...p}>
          <path d="M3 7l9-4 9 4v10l-9 4-9-4z" />
          <path d="M3 7l9 4 9-4M12 11v10" />
        </svg>
      );
    case "shelf":
      return (
        <svg {...p}>
          <path d="M3 3v18M21 3v18M3 9h18M3 15h18" />
        </svg>
      );
    case "arrow":
      return (
        <svg {...p} strokeWidth={2.4}>
          <path d="M4 12h15M14 6l6 6-6 6" />
        </svg>
      );
    case "refresh":
      return (
        <svg {...p}>
          <path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" />
        </svg>
      );
    default:
      return null;
  }
};

export const PyckLogo: React.FC<{ height: number }> = ({ height }) => (
  <Img src={staticFile("pyck-logo.svg")} style={{ height }} />
);

export const PyckMark: React.FC<{ height: number }> = ({ height }) => (
  <Img src={staticFile("pyck-mark.svg")} style={{ height }} />
);

export const Heart: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ color: C.red }}>
    <path
      fill="currentColor"
      d="M12 21s-7.5-4.6-10-9.3C.4 8.6 2.3 4.5 6.2 4.5c2.2 0 3.8 1.3 5.8 3.4 2-2.1 3.6-3.4 5.8-3.4 3.9 0 5.8 4.1 4.2 7.2C19.5 16.4 12 21 12 21z"
    />
  </svg>
);

// ---------- chips ----------

export const Who: React.FC<{ role: Role; size?: number; style?: React.CSSProperties }> = ({ role, size = 20, style }) => {
  const r = ROLE[role];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: size * 0.4,
        background: r.soft,
        color: r.color,
        borderRadius: 999,
        padding: `${size * 0.3}px ${size * 0.8}px ${size * 0.3}px ${size * 0.6}px`,
        fontSize: size,
        fontWeight: 600,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <Icon name={role} size={size * 1.15} />
      {r.label}
    </span>
  );
};

export const Scan: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({
  children,
  size = 26,
  style,
}) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: size * 0.35,
      fontFamily: MONO,
      fontWeight: 500,
      fontSize: size,
      color: C.blueDark,
      background: C.blueSoft,
      borderRadius: 6,
      padding: `${size * 0.18}px ${size * 0.45}px ${size * 0.18}px ${size * 0.35}px`,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    <Icon name="scan" size={size * 0.95} />
    {children}
  </span>
);

export const Btn: React.FC<{
  children: React.ReactNode;
  primary?: boolean;
  size?: number;
  pressed?: number;
  block?: boolean;
  danger?: boolean;
  style?: React.CSSProperties;
}> = ({ children, primary, size = 24, pressed = 0, block, danger, style }) => (
  <span
    style={{
      display: block ? "flex" : "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: MONO,
      fontWeight: 500,
      fontSize: size,
      background: primary ? (danger ? C.redSoft : C.blueSoft) : C.white,
      color: primary ? (danger ? C.red : C.blueDark) : C.ink,
      border: `2px solid ${primary ? (danger ? "#f5c2c3" : C.blueBorder) : C.lineStrong}`,
      borderRadius: 8,
      padding: `${size * 0.4}px ${size * 0.7}px`,
      whiteSpace: "nowrap",
      transform: `scale(${1 - pressed * 0.06})`,
      boxShadow: pressed > 0 ? `0 0 0 ${6 * pressed}px ${C.blue}55` : "none",
      ...style,
    }}
  >
    {children}
  </span>
);

export const Code: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 24 }) => (
  <span
    style={{
      fontFamily: MONO,
      fontWeight: 500,
      fontSize: size,
      background: C.soft,
      borderRadius: 6,
      padding: `0 ${size * 0.3}px`,
      color: C.ink,
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </span>
);

export const Pill: React.FC<{ color: string; soft: string; children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({
  color,
  soft,
  children,
  size = 22,
  style,
}) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      background: soft,
      color,
      borderRadius: 999,
      padding: `${size * 0.25}px ${size * 0.75}px`,
      fontSize: size,
      fontWeight: 600,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </span>
);

export const WfTag: React.FC<{ n: string; role?: Role; size?: number }> = ({ n, role = "floor", size = 22 }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: MONO,
      fontWeight: 600,
      fontSize: size,
      color: ROLE[role].color,
      background: ROLE[role].soft,
      borderRadius: 6,
      padding: `${size * 0.1}px ${size * 0.4}px`,
    }}
  >
    {n}
  </span>
);

// ---------- cards ----------

export const Card: React.FC<{
  label?: string;
  warn?: boolean;
  accent?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ label, warn, accent, style, children }) => (
  <div
    style={{
      background: warn ? "#fffafa" : C.white,
      border: `2px solid ${warn ? "#f3c9ca" : C.line}`,
      borderLeft: accent ? `6px solid ${accent}` : undefined,
      borderRadius: 14,
      padding: "20px 24px",
      boxShadow: "0 1px 2px rgba(17,20,24,.04), 0 8px 24px rgba(17,20,24,.05)",
      ...style,
    }}
  >
    {label ? (
      <div
        style={{
          fontSize: 17,
          fontWeight: 600,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: warn ? "#b4373b" : C.muted,
          marginBottom: 10,
        }}
      >
        {label}
      </div>
    ) : null}
    {children}
  </div>
);

export const Point: React.FC<{ icon?: string; color?: string; title: React.ReactNode; children?: React.ReactNode; delay?: number }> = ({
  icon = "check",
  color = C.blueDark,
  title,
  children,
  delay = 0,
}) => (
  <Appear delay={delay} dx={30} dy={0}>
    <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 12,
          background: color + "18",
          color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon name={icon} size={28} />
      </div>
      <div style={{ paddingTop: 4 }}>
        <div style={{ fontSize: 28, fontWeight: 600, color: C.ink, lineHeight: 1.25 }}>{title}</div>
        {children ? <div style={{ fontSize: 23, color: C.muted, marginTop: 6, lineHeight: 1.4 }}>{children}</div> : null}
      </div>
    </div>
  </Appear>
);

// ---------- devices ----------

export const Phone: React.FC<{ title: string; role?: Role; children: React.ReactNode; scale?: number; style?: React.CSSProperties }> = ({
  title,
  children,
  scale = 1,
  style,
}) => (
  <div
    style={{
      width: 460 * scale,
      height: 860 * scale,
      background: "#1b1f24",
      borderRadius: 56 * scale,
      padding: 14 * scale,
      boxShadow: "0 30px 80px rgba(17,20,24,.25)",
      flexShrink: 0,
      ...style,
    }}
  >
    <div
      style={{
        width: "100%",
        height: "100%",
        background: C.canvas,
        borderRadius: 44 * scale,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          height: 52 * scale,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: `0 ${30 * scale}px`,
          fontSize: 17 * scale,
          fontWeight: 600,
          color: C.ink,
        }}
      >
        <span>09:41</span>
        <span style={{ display: "flex", gap: 6 }}>
          <span style={{ width: 18, height: 10, borderRadius: 2, background: C.ink }} />
          <span style={{ width: 26, height: 12, borderRadius: 3, border: `2px solid ${C.ink}` }} />
        </span>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: `${10 * scale}px ${24 * scale}px ${16 * scale}px`,
          borderBottom: `1px solid ${C.line}`,
          background: C.white,
        }}
      >
        <PyckMark height={30 * scale} />
        <span style={{ fontSize: 22 * scale, fontWeight: 600, color: C.ink, lineHeight: 1.2 }}>{title}</span>
      </div>
      <div style={{ flex: 1, padding: 22 * scale, display: "flex", flexDirection: "column", gap: 16 * scale, position: "relative" }}>
        {children}
      </div>
    </div>
  </div>
);

export const Browser: React.FC<{ url: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ url, children, style }) => (
  <div
    style={{
      background: C.white,
      border: `2px solid ${C.line}`,
      borderRadius: 16,
      overflow: "hidden",
      boxShadow: "0 30px 80px rgba(17,20,24,.16)",
      display: "flex",
      flexDirection: "column",
      ...style,
    }}
  >
    <div
      style={{
        height: 50,
        background: C.soft,
        borderBottom: `1px solid ${C.line}`,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "0 18px",
      }}
    >
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
        <span key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
      ))}
      <span
        style={{
          marginLeft: 20,
          background: C.white,
          borderRadius: 8,
          padding: "5px 16px",
          fontSize: 17,
          color: C.muted,
          fontFamily: MONO,
          border: `1px solid ${C.line}`,
        }}
      >
        {url}
      </span>
    </div>
    <div style={{ display: "flex", flex: 1 }}>
      <div
        style={{
          width: 76,
          borderRight: `1px solid ${C.line}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: 20,
          gap: 22,
          background: C.white,
        }}
      >
        <PyckMark height={34} />
        {[0, 1, 2, 3].map((i) => (
          <span key={i} style={{ width: 28, height: 28, borderRadius: 8, background: i === 0 ? C.blueSoft : C.soft }} />
        ))}
      </div>
      <div style={{ flex: 1, padding: 30, display: "flex", flexDirection: "column", gap: 18 }}>{children}</div>
    </div>
  </div>
);

/** A field that "receives" a scan: types the value in over the given frames. */
export const ScanField: React.FC<{ label: string; value: string; from: number; dur?: number; ok?: boolean; size?: number }> = ({
  label,
  value,
  from,
  dur = 14,
  ok,
  size = 1,
}) => {
  const frame = useCurrentFrame();
  const n = Math.round(interpolate(frame, [from, from + dur], [0, value.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const flash = interpolate(frame, [from - 6, from, from + 10], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shown = value.slice(0, n);
  return (
    <div>
      <div style={{ fontSize: 18 * size, color: C.muted, marginBottom: 6, fontWeight: 500 }}>{label}</div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          border: `2px solid ${ok && n === value.length ? C.green : flash > 0.05 ? C.blue : C.lineStrong}`,
          borderRadius: 10,
          padding: `${12 * size}px ${14 * size}px`,
          background: C.white,
          boxShadow: `0 0 0 ${flash * 8}px ${C.blue}40`,
        }}
      >
        <Icon name="scan" size={24 * size} color={C.blueDark} />
        <span style={{ fontFamily: MONO, fontSize: 22 * size, color: shown ? C.ink : C.muted, fontWeight: 500 }}>
          {shown || "Scannen …"}
        </span>
        {ok && n === value.length ? <Icon name="check" size={24 * size} color={C.green} style={{ marginLeft: "auto" }} /> : null}
      </div>
    </div>
  );
};

// ---------- scene frame ----------

export { CHAPTERS };

export type Caption = { at: number; text: React.ReactNode };

export const Scene: React.FC<{
  kicker: string;
  title: React.ReactNode;
  chapter?: number;
  wf?: { n: string; role: Role }[];
  captions?: Caption[];
  dur: number;
  children: React.ReactNode;
}> = ({ kicker, title, chapter, wf, captions, dur, children }) => {
  const frame = useCurrentFrame();
  // scenes cross-fade in Root.tsx; no fade of their own
  const fade = 1;
  void dur;
  const head = useSpring(0, 18);
  const capIdx = useStep(captions ? captions.map((c) => c.at) : [0]);
  const cap = captions && frame >= captions[0].at ? captions[capIdx] : null;
  const capAppear = cap ? interpolate(frame - cap.at, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  return (
    <AbsoluteFill style={{ background: C.canvas, fontFamily: FONT, color: C.text, opacity: fade }}>
      {/* header, as in the documents */}
      <div
        data-region="header"
        style={{
          position: "absolute",
          left: 80,
          right: 80,
          top: 44,
          height: 92,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: `2px solid ${C.line}`,
          paddingBottom: 18,
        }}
      >
        <div style={{ opacity: head, transform: `translateY(${(1 - head) * -12}px)`, display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ fontSize: 18, letterSpacing: "0.14em", textTransform: "uppercase", color: C.muted, fontWeight: 500, display: "flex", gap: 14, alignItems: "center" }}>
            {kicker}
            {wf?.map((w) => <WfTag key={w.n} n={w.n} role={w.role} size={17} />)}
          </div>
          <div style={{ fontSize: 46, fontWeight: 600, color: C.ink, letterSpacing: "-0.015em", lineHeight: 1.1 }}>{title}</div>
        </div>
        <PyckLogo height={60} />
      </div>

      {/* body */}
      <div data-region="body" style={{ position: "absolute", left: 80, right: 80, top: 160, bottom: 170 }}>{children}</div>

      {/* caption */}
      {cap ? (
        <div
          data-region="caption"
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            bottom: 74,
            height: 80,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              opacity: capAppear,
              transform: `translateY(${(1 - capAppear) * 10}px)`,
              background: C.ink,
              color: C.white,
              borderRadius: 14,
              padding: "14px 30px",
              fontSize: 29,
              fontWeight: 500,
              lineHeight: 1.3,
              maxWidth: 1600,
              textAlign: "center",
            }}
          >
            {cap.text}
          </div>
        </div>
      ) : null}

      {/* footer */}
      <div
        data-region="footer"
        style={{
          position: "absolute",
          left: 80,
          right: 80,
          bottom: 22,
          height: 40,
          borderTop: `2px solid ${C.line}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 17,
          color: C.muted,
          paddingTop: 10,
        }}
      >
        <span>{FOOTER}</span>
        <span style={{ display: "flex", gap: 22 }}>
          {CHAPTERS.map((c, i) => (
            <span
              key={c}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                color: chapter === i ? C.ink : C.muted,
                fontWeight: chapter === i ? 600 : 400,
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  background: chapter === i ? C.blueDark : chapter !== undefined && i < chapter ? C.blue : C.lineStrong,
                }}
              />
              {c}
            </span>
          ))}
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
          Made with <Heart size={16} /> by <PyckMark height={20} />
        </span>
      </div>
    </AbsoluteFill>
  );
};

/** A mouse cursor that glides to (x, y) and clicks at `clickAt`. */
export const Cursor: React.FC<{ path: { at: number; x: number; y: number }[]; clickAt?: number[] }> = ({ path, clickAt = [] }) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, path.map((p) => p.at), path.map((p) => p.x), {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const y = interpolate(frame, path.map((p) => p.at), path.map((p) => p.y), {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const ring = clickAt.reduce((acc, c) => Math.max(acc, interpolate(frame, [c, c + 6, c + 16], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })), 0);
  const opacity = interpolate(frame, [path[0].at, path[0].at + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x, top: y, pointerEvents: "none", opacity, zIndex: 50 }}>
      <div
        style={{
          position: "absolute",
          left: -22,
          top: -22,
          width: 44,
          height: 44,
          borderRadius: 22,
          background: `${C.blue}55`,
          transform: `scale(${ring * 1.4})`,
        }}
      />
      <svg width="34" height="34" viewBox="0 0 24 24" style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,.3))" }}>
        <path d="M4 2l15 9-6.5 1.5L16 20l-3 1.5-3.5-7.5L4 18z" fill={C.ink} stroke="#fff" strokeWidth="1.4" />
      </svg>
    </div>
  );
};

/** Press amount (0..1) of a button clicked at frame `at`. */
export const usePress = (at: number) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [at - 2, at + 2, at + 10], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

/** Cross-fades a list of screens, each from its start frame. */
export const Screens: React.FC<{ starts: number[]; children: React.ReactNode[] }> = ({ starts, children }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "relative", flex: 1 }}>
      {children.map((child, i) => {
        const start = starts[i];
        const end = starts[i + 1] ?? 1e9;
        const o = interpolate(frame, [start, start + 8, end - 4, end + 4], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const dx = interpolate(frame, [start, start + 10], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        if (o <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", inset: 0, opacity: o, transform: `translateX(${dx}px)`, display: "flex", flexDirection: "column", gap: 16 }}>
            {child}
          </div>
        );
      })}
    </div>
  );
};
