import React from "react";
import { AbsoluteFill, Img, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, easeInOut, easeOut, lerp } from "../motion/core";
import { Cue, norm } from "../lib/srt";
import { sc, scFont } from "./theme";

/* ───────── 세리프 폰트 (Cormorant Garamond, OFL) ───────── */
let serifLoaded = false;
export const loadSerif = () => {
  if (serifLoaded || typeof document === "undefined") return;
  serifLoaded = true;
  const style = document.createElement("style");
  style.textContent = `@font-face{font-family:"Cormorant Garamond";font-weight:300 700;font-display:block;src:url("${staticFile("fonts/CormorantGaramond.ttf")}") format("truetype");}`;
  document.head.appendChild(style);
  const h = delayRender("Loading Cormorant", { timeoutInMilliseconds: 30000 });
  let done = false;
  const fin = () => {
    if (!done) {
      done = true;
      continueRender(h);
    }
  };
  Promise.all([document.fonts.load(`500 40px "Cormorant Garamond"`, "A"), document.fonts.load(`600 italic 40px "Cormorant Garamond"`, "A")]).then(fin).catch(fin);
  setTimeout(fin, 8000);
};

/* ───────── 자막 시계: '그 말이 나온 순간'을 기준으로 움직이기 ───────── */
export const CueCtx = React.createContext<Cue[]>([]);

const findCue = (cues: Cue[], snippet: string) => {
  const k = norm(snippet);
  return cues.find((c) => norm(c.text).includes(k));
};
/** 해당 문구가 들어간 자막의 시작 시각(초) */
export const useCueSec = (snippet: string): number => {
  const cues = React.useContext(CueCtx);
  return findCue(cues, snippet)?.start ?? 0;
};
/**
 * 자막 안의 특정 단어가 말해지는 시각(초) 추정.
 * 글자 위치 비율로 계산 (녹음과 대조해 맞추면 정확해짐).
 */
export const useWordSec = (snippet: string, word: string): number => {
  const cues = React.useContext(CueCtx);
  const c = findCue(cues, snippet);
  if (!c) return 0;
  const t = c.text.replace(/\s+/g, " ");
  const i = Math.max(0, t.indexOf(word));
  return c.start + (c.end - c.start) * (i / Math.max(1, t.length)) * 0.95;
};
/** 절대 시각(초) 기준으로 지난 프레임 */
export const useSince = (sec: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame - Math.round(sec * fps);
};

/* ───────── 다크 스튜디오 ───────── */
export const Studio: React.FC<{ tint?: string; spot?: { x: number; y: number }; floor?: number; children?: React.ReactNode }> = ({ tint = sc.cream, spot = { x: 50, y: 42 }, floor = 760, children }) => (
  <AbsoluteFill style={{ background: sc.bg, overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: -200, background: `radial-gradient(ellipse 55% 60% at ${spot.x}% ${spot.y}%, ${tint}33 0%, ${tint}14 35%, transparent 70%)` }} />
    {/* 바닥 */}
    <div style={{ position: "absolute", left: -200, right: -200, top: floor, bottom: -200, background: `linear-gradient(180deg, ${sc.plate} 0%, #0A0A0A 70%)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: floor, height: 2, background: `linear-gradient(90deg, transparent, ${tint}40, transparent)` }} />
    {children}
    {/* 비네팅 */}
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 75% at 50% 50%, transparent 55%, rgba(0,0,0,0.65) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>
);

/* ───────── 제품 컷 (바닥 그림자 + 반사) ───────── */
export const Product: React.FC<{ src: string; width: number; x: number; floorY: number; ry?: number; reflect?: boolean; style?: React.CSSProperties }> = ({ src, width, x, floorY, ry = 0, reflect = true, style }) => (
  <div style={{ position: "absolute", left: x - width / 2, top: 0, width, ...style }}>
    {/* 접지 그림자 */}
    <div style={{ position: "absolute", left: width * 0.08, width: width * 0.84, top: floorY - 18, height: 36, borderRadius: "50%", background: "radial-gradient(ellipse at center, rgba(0,0,0,0.75), transparent 70%)", filter: "blur(4px)" }} />
    <div style={{ position: "absolute", left: 0, width, bottom: `calc(100% - ${floorY}px)`, transform: `perspective(1400px) rotateY(${ry}deg)` }}>
      <Img src={staticFile(src)} style={{ width: "100%", display: "block", filter: "drop-shadow(0 18px 24px rgba(0,0,0,0.45))" }} />
    </div>
    {reflect && (
      <div style={{ position: "absolute", left: 0, width, top: floorY + 2, transform: `perspective(1400px) rotateY(${ry}deg) scaleY(-1)`, transformOrigin: "50% 0%", opacity: 0.18, WebkitMaskImage: "linear-gradient(0deg, rgba(0,0,0,0.9), transparent 35%)", maskImage: "linear-gradient(0deg, rgba(0,0,0,0.9), transparent 35%)" }}>
        <Img src={staticFile(src)} style={{ width: "100%", display: "block" }} />
      </div>
    )}
  </div>
);

/* ───────── 도감 카드 머리말: No. M01 / 브랜드 / 모델 ───────── */
export const DexHeader: React.FC<{ f: number; no: string; brand: string; model: string; ko: string; tint?: string }> = ({ f, no, brand, model, ko, tint = sc.gold }) => {
  if (f < 0) return null;
  const line = lerp(f, 4, 22, 0, 1);
  const a = (d: number) => ({ opacity: lerp(f, d, d + 10, 0, 1), transform: `translateX(${lerp(f, d, d + 14, -30, 0)}px)` });
  const typed = Math.floor(lerp(f, 16, 16 + model.length * 1.4, 0, model.length, (x) => x));
  return (
    <div style={{ position: "absolute", left: 96, top: 78, color: sc.text }}>
      <div style={{ ...a(0), fontFamily: scFont.serif, fontWeight: 600, fontSize: 30, letterSpacing: "0.28em", color: tint }}>No. {no}</div>
      <div style={{ height: 2, width: 420 * line, background: `linear-gradient(90deg, ${tint}, transparent)`, margin: "14px 0 18px" }} />
      <div style={{ ...a(8), fontFamily: scFont.serif, fontWeight: 500, fontSize: 34, letterSpacing: "0.32em", color: sc.dim }}>{brand}</div>
      <div style={{ fontFamily: scFont.serif, fontWeight: 600, fontStyle: "italic", fontSize: 92, lineHeight: 1.05, color: sc.cream, minHeight: 96 }}>
        {model.slice(0, typed)}
        <span style={{ opacity: typed < model.length && f % 16 < 8 ? 1 : 0, color: tint }}>|</span>
      </div>
      <div style={{ ...a(26), fontFamily: scFont.ko, fontWeight: 700, fontSize: 34, color: sc.text, marginTop: 6 }}>{ko}</div>
    </div>
  );
};

/* ───────── 20칸 도감 수집판 (오른쪽 위) ───────── */
export const DexBoard: React.FC<{ f: number; filled: number; flashAt?: number; frameNow?: number }> = ({ f, filled, flashAt }) => {
  if (f < 0) return null;
  const inP = spring({ frame: f, fps: 30, config: { damping: 16, stiffness: 120 } });
  const cell = 26;
  const gap = 6;
  const flash = flashAt !== undefined && f >= flashAt ? Math.exp(-(f - flashAt) / 8) : 0;
  return (
    <div style={{ position: "absolute", right: 80, top: 82, opacity: inP, transform: `translateY(${(1 - inP) * -30}px)`, textAlign: "right" }}>
      <div style={{ fontFamily: scFont.serif, fontSize: 24, letterSpacing: "0.3em", color: sc.dim, marginBottom: 10 }}>
        SHOE DEX <span style={{ color: sc.gold, fontWeight: 700 }}>{String(filled).padStart(2, "0")}</span>/20
      </div>
      {["M", "W"].map((row, r) => (
        <div key={row} style={{ display: "flex", gap, justifyContent: "flex-end", marginBottom: gap, alignItems: "center" }}>
          <span style={{ fontFamily: scFont.serif, fontSize: 20, color: r ? sc.women : sc.men, width: 22 }}>{row}</span>
          {Array.from({ length: 10 }, (_, i) => {
            const idx = r * 10 + i;
            const on = idx < filled;
            const isNew = idx === filled - 1;
            return (
              <div
                key={i}
                style={{
                  width: cell,
                  height: cell,
                  borderRadius: 5,
                  border: `1.5px solid ${on ? sc.gold : sc.line}`,
                  background: on ? `linear-gradient(135deg, ${sc.goldLight}, ${sc.gold})` : "rgba(255,255,255,0.03)",
                  boxShadow: isNew && flash > 0 ? `0 0 ${30 * flash}px ${sc.goldLight}` : "none",
                  transform: isNew ? `scale(${1 + 0.6 * flash})` : undefined,
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};

/* ───────── 콜아웃: 점 → 선 → 이름표 ───────── */
export const Callout: React.FC<{ f: number; x: number; y: number; lx: number; ly: number; label: string; sub?: string; out?: number }> = ({ f, x, y, lx, ly, label, sub, out }) => {
  if (f < 0) return null;
  const o = out !== undefined ? 1 - lerp(f, out, out + 8, 0, 1) : 1;
  if (o <= 0) return null;
  const dot = spring({ frame: f, fps: 30, config: { damping: 10, stiffness: 220 } });
  const ln = lerp(f, 4, 14, 0, 1);
  const tag = spring({ frame: f - 10, fps: 30, config: { damping: 14, stiffness: 180 } });
  const ring = (f % 36) / 36;
  const ex = x + (lx - x) * ln;
  const ey = y + (ly - y) * ln;
  const right = lx >= x;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <circle cx={x} cy={y} r={34 * ring + 10} fill="none" stroke={sc.goldLight} strokeWidth={2} opacity={1 - ring} />
        <circle cx={x} cy={y} r={11 * dot} fill={sc.goldLight} stroke={sc.bg} strokeWidth={3} />
        <line x1={x} y1={y} x2={ex} y2={ey} stroke={sc.goldLight} strokeWidth={2.5} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: right ? lx + 10 : undefined,
          right: right ? undefined : 1920 - lx + 10,
          top: ly - 36,
          opacity: tag,
          transform: `translateX(${(1 - tag) * (right ? -20 : 20)}px)`,
          background: "rgba(14,14,15,0.82)",
          border: `1.5px solid ${sc.gold}`,
          borderRadius: 12,
          padding: "10px 22px",
          whiteSpace: "nowrap",
        }}
      >
        <div style={{ fontFamily: scFont.ko, fontWeight: 800, fontSize: 38, color: sc.cream, lineHeight: 1.1 }}>{label}</div>
        {sub && <div style={{ fontFamily: scFont.serif, fontStyle: "italic", fontSize: 24, color: sc.gold, letterSpacing: "0.08em" }}>{sub}</div>}
      </div>
    </div>
  );
};

/* ───────── 돋보기 (확대 렌즈) ───────── */
export const Magnifier: React.FC<{ f: number; src: string; imgW: number; imgH: number; boxX: number; boxY: number; boxW: number; fx: number; fy: number; cx: number; cy: number; r?: number; zoom?: number }> = ({
  f,
  src,
  imgW,
  imgH,
  boxX,
  boxY,
  boxW,
  fx,
  fy,
  cx,
  cy,
  r = 170,
  zoom = 2.6,
}) => {
  // fx, fy: 확대할 지점(이미지 비율 0~1), boxX/boxY/boxW: 화면에서 이미지가 놓인 자리, cx/cy: 렌즈 중심
  if (f < 0) return null;
  const p = spring({ frame: f, fps: 30, config: { damping: 13, stiffness: 140 } });
  const W = boxW * zoom;
  const H = (boxW * imgH) / imgW * zoom;
  const tx = fx * W;
  const ty = fy * H;
  const px = boxX + fx * boxW;
  const py = boxY + fy * ((boxW * imgH) / imgW);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: p }}>
        <circle cx={px} cy={py} r={26} fill="none" stroke={sc.goldLight} strokeWidth={3} />
        <line x1={px} y1={py} x2={cx + (px - cx) * 0} y2={cy} stroke={sc.goldLight} strokeWidth={2} strokeDasharray="6 6" opacity={0.7} />
      </svg>
      <div style={{ position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: "50%", overflow: "hidden", border: `6px solid ${sc.gold}`, boxShadow: "0 20px 60px rgba(0,0,0,0.7)", transform: `scale(${p})`, background: sc.plate }}>
        <Img src={staticFile(src)} style={{ position: "absolute", width: W, height: H, left: r - tx, top: r - ty, maxWidth: "none" }} />
      </div>
    </>
  );
};

/* ───────── COLLECTED 도장 ───────── */
export const CollectStamp: React.FC<{ f: number; no: string; x: number; y: number }> = ({ f, no, x, y }) => {
  if (f < 0) return null;
  const s = interpolate(f, [0, 5, 8, 11], [2.8, 0.92, 1.05, 1], clamp01);
  return (
    <div style={{ position: "absolute", left: x - 150, top: y - 150, width: 300, height: 300, transform: `rotate(-12deg) scale(${s})`, opacity: lerp(f, 0, 3, 0, 1) }}>
      <svg viewBox="0 0 300 300" width={300} height={300}>
        <circle cx={150} cy={150} r={140} fill="rgba(201,163,91,0.12)" stroke={sc.gold} strokeWidth={8} />
        <circle cx={150} cy={150} r={118} fill="none" stroke={sc.gold} strokeWidth={2.5} />
        <text x={150} y={128} textAnchor="middle" fontFamily={scFont.serif} fontWeight={700} fontSize={40} letterSpacing={5} fill={sc.goldLight}>
          COLLECTED
        </text>
        <line x1={70} y1={146} x2={230} y2={146} stroke={sc.gold} strokeWidth={2} />
        <text x={150} y={200} textAnchor="middle" fontFamily={scFont.serif} fontStyle="italic" fontWeight={600} fontSize={56} fill={sc.cream}>
          {no}
        </text>
      </svg>
    </div>
  );
};

/* ───────── 작은 표기들 ───────── */
export const SourceTag: React.FC<{ children: React.ReactNode; corner?: "tl" | "br" }> = ({ children, corner = "br" }) => (
  <div
    style={{
      position: "absolute",
      ...(corner === "br" ? { right: 36, bottom: 18 } : { left: 36, top: 24 }),
      fontFamily: scFont.ko,
      fontWeight: 500,
      fontSize: 20,
      color: "rgba(237,230,218,0.6)",
      background: "rgba(0,0,0,0.35)",
      padding: "4px 12px",
      borderRadius: 8,
    }}
  >
    {children}
  </div>
);

/** 하단 자막: 다크 반투명 박스 + Pretendard */
export const ScCaption: React.FC<{ text: string; f: number }> = ({ text, f }) => {
  const p = spring({ frame: f, fps: 30, config: { damping: 16, stiffness: 240, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", left: 140, right: 140, bottom: 64, textAlign: "center" }}>
      <div
        style={{
          display: "inline-block",
          opacity: Math.min(1, p * 2),
          transform: `translateY(${(1 - p) * 12}px)`,
          background: "rgba(10,10,10,0.72)",
          borderRadius: 14,
          padding: "12px 30px 14px",
          fontFamily: scFont.ko,
          fontWeight: 700,
          fontSize: 46,
          lineHeight: 1.35,
          color: "#FFFFFF",
          letterSpacing: "-0.02em",
          wordBreak: "keep-all",
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** 장면 사이 전환: 나가는 장면이 살짝 커지며 어두워지고, 들어오는 장면이 밝아짐 */
export const fadeIO = (f: number, len: number, inDur = 10, outDur = 8) =>
  Math.min(interpolate(f, [0, inDur], [0, 1], { ...clamp01, easing: easeOut }), interpolate(f, [len - outDur, len], [1, 0], { ...clamp01, easing: easeInOut }));

export { easeInOut, easeOut, lerp };
