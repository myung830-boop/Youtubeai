import React from "react";
import { AbsoluteFill, Img, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { clamp01, lerp } from "../motion/core";

/**
 * V03 '팝 도감' 룩 — 레퍼런스 3가지를 섞음
 *  A. 스니커즈 광고: 신발 색에서 뽑은 '꽉 찬 단색 배경' + 뒤로 흐르는 거대한 모델명 + 박자 맞춘 줌 펀치
 *  B. 패션 매거진 콜라주: 종이 질감·하프톤 점·스티커 이름표·테이프·손그림 동그라미/화살표·찢어진 종이 전환
 *  C. 명품 톤 유지: 세리프 이탤릭 포인트 (Cormorant), 도감 번호
 */
export const pop = {
  ink: "#121212",
  paper: "#F4ECDE",
  white: "#FFFFFF",
  cobalt: "#2B4BEE",
  pink: "#FF5FA2",
  lime: "#D7F75B",
  orange: "#FF7A2F",
  gum: "#D98A3D",
  gumDark: "#9C5A1E",
  concrete: "#CFCFCA",
  red: "#FF3B30",
} as const;

export const popFont = {
  display: "Anton, 'Inter Display', sans-serif",
  ko: "Pretendard, sans-serif",
  serif: "'Cormorant Garamond', serif",
} as const;

let antonLoaded = false;
export const loadAnton = () => {
  if (antonLoaded || typeof document === "undefined") return;
  antonLoaded = true;
  const style = document.createElement("style");
  style.textContent = `@font-face{font-family:"Anton";font-display:block;src:url("${staticFile("fonts/Anton-Regular.ttf")}") format("truetype");}`;
  document.head.appendChild(style);
  const h = delayRender("Loading Anton", { timeoutInMilliseconds: 30000 });
  let done = false;
  const fin = () => {
    if (!done) {
      done = true;
      continueRender(h);
    }
  };
  document.fonts.load(`80px Anton`, "A").then(fin).catch(fin);
  setTimeout(fin, 8000);
};

/** BGM 120BPM = 15프레임마다 한 박. 박 직후 1→0으로 줄어드는 값 (줌 펀치용) */
export const BEAT_F = 15;
export const beatPulse = (frame: number) => Math.exp(-(((frame % BEAT_F) + BEAT_F) % BEAT_F) / 3.5);

/* ───────── 배경 ───────── */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.16 }) => {
  const frame = useCurrentFrame();
  const j = (frame % 4) * 37;
  return (
    <div style={{ position: "absolute", inset: -60, backgroundImage: `url(${staticFile("shoe01/grain.png")})`, backgroundSize: "960px 540px", backgroundPosition: `${j}px ${j * 1.7}px`, mixBlendMode: "overlay", opacity, pointerEvents: "none" }} />
  );
};

export const Drench: React.FC<{ c: string; light?: string; children?: React.ReactNode; grain?: number }> = ({ c, light = "rgba(255,255,255,0.28)", children, grain = 0.18 }) => (
  <AbsoluteFill style={{ background: c, overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 60% 55% at 50% 42%, ${light}, transparent 70%)` }} />
    {children}
    <Grain opacity={grain} />
  </AbsoluteFill>
);

export const Paper: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: pop.paper, overflow: "hidden" }}>
    <Img src={staticFile("shoe01/paper.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    {children}
    <Grain opacity={0.1} />
  </AbsoluteFill>
);

/** 하프톤 점 영역 */
export const Halftone: React.FC<{ x: number; y: number; w: number; h: number; c?: string; size?: number; opacity?: number; rot?: number }> = ({ x, y, w, h, c = pop.ink, size = 18, opacity = 0.9, rot = 0 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      opacity,
      transform: `rotate(${rot}deg)`,
      backgroundImage: `radial-gradient(circle, ${c} ${size * 0.28}px, transparent ${size * 0.3}px)`,
      backgroundSize: `${size}px ${size}px`,
      WebkitMaskImage: "radial-gradient(ellipse at 30% 40%, black 20%, transparent 72%)",
      maskImage: "radial-gradient(ellipse at 30% 40%, black 20%, transparent 72%)",
    }}
  />
);

/* ───────── 거대한 글자가 뒤로 흐르는 띠 (마퀴) ───────── */
export const Marquee: React.FC<{ text: string; y: number; size?: number; speed?: number; color?: string; outline?: boolean; rot?: number; opacity?: number }> = ({
  text,
  y,
  size = 260,
  speed = 4,
  color = pop.ink,
  outline,
  rot = 0,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const unit = `${text} ${text.includes("·") ? "" : "· "}`;
  const row = Array.from({ length: 8 }, () => unit).join("");
  const w = unit.length * size * 0.42; // Anton 대략 폭
  const off = ((frame * speed) % w + w) % w;
  return (
    <div style={{ position: "absolute", left: -400, right: -400, top: y, height: size * 1.05, overflow: "visible", transform: `rotate(${rot}deg)`, opacity }}>
      <div
        style={{
          position: "absolute",
          left: speed >= 0 ? -off : -w + off,
          whiteSpace: "nowrap",
          fontFamily: popFont.display,
          fontSize: size,
          lineHeight: 1,
          letterSpacing: "0.01em",
          color: outline ? "transparent" : color,
          WebkitTextStroke: outline ? `${Math.max(2, size / 70)}px ${color}` : undefined,
        }}
      >
        {row}
      </div>
    </div>
  );
};

/* ───────── 스티커 / 테이프 ───────── */
export const Sticker: React.FC<{ f: number; x: number; y: number; rot?: number; bg?: string; fg?: string; size?: number; children: React.ReactNode; anchor?: "center" | "left" | "right"; sub?: string }> = ({
  f,
  x,
  y,
  rot = -4,
  bg = pop.white,
  fg = pop.ink,
  size = 54,
  children,
  anchor = "center",
  sub,
}) => {
  if (f < 0) return null;
  const s = interpolate(f, [0, 4, 7, 10], [0.2, 1.18, 0.95, 1], clamp01);
  const tx = anchor === "center" ? "-50%" : anchor === "right" ? "-100%" : "0%";
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(${tx}, -50%) rotate(${rot}deg) scale(${s})`, transformOrigin: "50% 50%" }}>
      <div
        style={{
          background: bg,
          color: fg,
          border: `6px solid ${pop.white}`,
          outline: `3px solid ${pop.ink}`,
          borderRadius: size * 0.32,
          padding: `${size * 0.12}px ${size * 0.42}px ${size * 0.16}px`,
          fontFamily: popFont.ko,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.1,
          letterSpacing: "-0.03em",
          whiteSpace: "nowrap",
          boxShadow: `${size * 0.14}px ${size * 0.16}px 0 rgba(0,0,0,0.35)`,
          textAlign: "center",
        }}
      >
        {children}
        {sub && <div style={{ fontFamily: popFont.serif, fontStyle: "italic", fontWeight: 600, fontSize: size * 0.5, letterSpacing: "0.02em", opacity: 0.75 }}>{sub}</div>}
      </div>
    </div>
  );
};

export const Tape: React.FC<{ x: number; y: number; w?: number; rot?: number; c?: string }> = ({ x, y, w = 180, rot = -12, c = "rgba(255,240,170,0.75)" }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - 22, width: w, height: 44, background: c, transform: `rotate(${rot}deg)`, boxShadow: "0 2px 6px rgba(0,0,0,0.15)", clipPath: "polygon(2% 0, 98% 4%, 100% 50%, 97% 100%, 3% 96%, 0 50%)" }} />
);

/* ───────── 손그림: 동그라미·화살표 (그려지는 애니메이션) ───────── */
export const Scribble: React.FC<{ f: number; x: number; y: number; rx: number; ry: number; c?: string; w?: number; dur?: number }> = ({ f, x, y, rx, ry, c = pop.red, w = 9, dur = 10 }) => {
  if (f < 0) return null;
  // 살짝 삐뚤어진 1.15바퀴 타원
  const pts: string[] = [];
  const n = 60;
  for (let i = 0; i <= n; i++) {
    const a = -0.6 + (i / n) * Math.PI * 2.3;
    const wob = 1 + 0.05 * Math.sin(i * 0.7) + 0.04 * (i / n);
    pts.push(`${(x + Math.cos(a) * rx * wob).toFixed(1)},${(y + Math.sin(a) * ry * wob).toFixed(1)}`);
  }
  const len = Math.PI * (rx + ry) * 1.2;
  const p = lerp(f, 0, dur, 0, 1);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <polyline points={pts.join(" ")} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
    </svg>
  );
};

export const HandArrow: React.FC<{ f: number; x1: number; y1: number; x2: number; y2: number; c?: string; w?: number; bend?: number }> = ({ f, x1, y1, x2, y2, c = pop.ink, w = 8, bend = 0.25 }) => {
  if (f < 0) return null;
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const my = (y1 + y2) / 2 + (x2 - x1) * bend;
  const len = Math.hypot(x2 - x1, y2 - y1) * 1.25;
  const p = lerp(f, 0, 9, 0, 1);
  const ang = Math.atan2(y2 - my, x2 - mx);
  const head = 34;
  const hp = lerp(f, 8, 12, 0, 1);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      <path
        d={`M${x2 - Math.cos(ang - 0.5) * head},${y2 - Math.sin(ang - 0.5) * head} L${x2},${y2} L${x2 - Math.cos(ang + 0.5) * head},${y2 - Math.sin(ang + 0.5) * head}`}
        fill="none"
        stroke={c}
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={hp}
      />
    </svg>
  );
};

/* ───────── 찢어진 종이 전환 ───────── */
const tornPoly = (seed: number, edge: "left" | "right") => {
  const pts: string[] = [];
  const n = 26;
  for (let i = 0; i <= n; i++) {
    const y = (i / n) * 100;
    const j = (Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453) % 1;
    const x = (edge === "right" ? 100 - 3 : 3) + (Math.abs(j) - 0.5) * 5;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  return edge === "right" ? `polygon(0 0, ${pts.join(", ")}, 0 100%)` : `polygon(${pts.join(", ")}, 100% 100%, 100% 0)`;
};
/** 장면 사이를 크림색 종이가 휙 쓸고 지나감 (f: 전환 시작 기준, 0~14프레임) */
export const TornWipe: React.FC<{ f: number; c?: string; seed?: number }> = ({ f, c = pop.paper, seed = 1 }) => {
  if (f < 0 || f > 14) return null;
  const x = interpolate(f, [0, 14], [-2200, 2200], clamp01);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: -40, bottom: -40, left: x, width: 2000, background: c, clipPath: tornPoly(seed, "right"), transform: "rotate(-4deg)", boxShadow: "0 0 30px rgba(0,0,0,0.3)" }} />
    </AbsoluteFill>
  );
};

/** 색이 번쩍 바뀌는 컷 플래시 */
export const ColorFlash: React.FC<{ f: number; c: string; dur?: number }> = ({ f, c, dur = 4 }) => {
  if (f < 0 || f > dur) return null;
  return <AbsoluteFill style={{ background: c, opacity: interpolate(f, [0, dur], [1, 0], clamp01) }} />;
};

/* ───────── 신발 컷 (단색 배경용: 진한 그림자) ───────── */
export const Shoe: React.FC<{ src: string; w: number; cx: number; cy: number; rot?: number; scale?: number; shadow?: string; style?: React.CSSProperties }> = ({ src, w, cx, cy, rot = 0, scale = 1, shadow = "rgba(0,0,0,0.35)", style }) => (
  <div style={{ position: "absolute", left: cx - w / 2, top: cy, width: w, transform: `translateY(-50%) rotate(${rot}deg) scale(${scale})`, ...style }}>
    <Img src={staticFile(src)} style={{ width: "100%", display: "block", filter: `drop-shadow(26px 34px 0 ${shadow})` }} />
  </div>
);

/* ───────── 20칸 도감판 (스티커 패널) ───────── */
export const PopBoard: React.FC<{ f: number; filled: number; flashAt?: number }> = ({ f, filled, flashAt }) => {
  if (f < 0) return null;
  const inP = spring({ frame: f, fps: 30, config: { damping: 12, stiffness: 160 } });
  const flash = flashAt !== undefined && f >= flashAt ? Math.exp(-(f - flashAt) / 7) : 0;
  return (
    <div style={{ position: "absolute", right: 56, top: 48, transform: `rotate(2deg) scale(${0.6 + 0.4 * inP})`, transformOrigin: "100% 0%", opacity: Math.min(1, inP * 2) }}>
      <div style={{ background: pop.white, border: `4px solid ${pop.ink}`, borderRadius: 18, padding: "12px 16px 10px", boxShadow: "8px 10px 0 rgba(0,0,0,0.3)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
          <span style={{ fontFamily: popFont.display, fontSize: 30, color: pop.ink, letterSpacing: "0.04em" }}>SHOE DEX</span>
          <span style={{ fontFamily: popFont.display, fontSize: 30, color: pop.ink, marginLeft: 20 }}>
            <span style={{ color: pop.red }}>{String(filled).padStart(2, "0")}</span>/20
          </span>
        </div>
        {[0, 1].map((r) => (
          <div key={r} style={{ display: "flex", gap: 5, marginBottom: 5 }}>
            {Array.from({ length: 10 }, (_, i) => {
              const idx = r * 10 + i;
              const on = idx < filled;
              const isNew = idx === filled - 1;
              return (
                <div
                  key={i}
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 6,
                    border: `2.5px solid ${pop.ink}`,
                    background: on ? (r ? pop.pink : pop.cobalt) : "#EEE",
                    transform: isNew ? `scale(${1 + 0.8 * flash}) rotate(${-20 * flash}deg)` : undefined,
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

/** 크게 쾅 찍히는 영문 도장 (SIMPLE, COLLECTED…) */
export const BigStamp: React.FC<{ f: number; x: number; y: number; text: string; sub?: string; c?: string; rot?: number; size?: number }> = ({ f, x, y, text, sub, c = pop.red, rot = -10, size = 150 }) => {
  if (f < 0) return null;
  const s = interpolate(f, [0, 4, 7, 10], [2.6, 0.9, 1.05, 1], clamp01);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, opacity: lerp(f, 0, 2, 0, 1) }}>
      <div style={{ border: `${size * 0.06}px solid ${c}`, borderRadius: size * 0.12, padding: `${size * 0.02}px ${size * 0.22}px ${size * 0.06}px`, color: c, textAlign: "center", mixBlendMode: "multiply" }}>
        <div style={{ fontFamily: popFont.display, fontSize: size, lineHeight: 1.05, letterSpacing: "0.03em" }}>{text}</div>
        {sub && <div style={{ fontFamily: popFont.ko, fontWeight: 800, fontSize: size * 0.24, marginTop: -size * 0.04 }}>{sub}</div>}
      </div>
    </div>
  );
};

/** 사진을 두 가지 색으로 (듀오톤) */
export const DuoPhoto: React.FC<{ src: string; dark: string; light: string; style?: React.CSSProperties; imgStyle?: React.CSSProperties }> = ({ src, dark, light, style, imgStyle }) => (
  <div style={{ position: "absolute", overflow: "hidden", background: light, ...style }}>
    <Img src={staticFile(src)} style={{ position: "absolute", filter: "grayscale(1) contrast(1.35) brightness(1.05)", mixBlendMode: "multiply", ...imgStyle }} />
    <div style={{ position: "absolute", inset: 0, background: dark, mixBlendMode: "screen", opacity: 0.55 }} />
  </div>
);
