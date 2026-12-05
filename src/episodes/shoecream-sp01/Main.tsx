// 슈크림 특집 SP01 — 본편 7분 (실사 무료 자료 + 모션그래픽). 실사 장면은 SC_REAL, 설명 그래픽은 SC
// 컷 시간은 data.ts (녹음 timing.json 기준). 실물 촬영·AI·자료 사진 자리는 TempTag 로 표시.
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CUTS_T, TOTAL } from "./data";
import {
  A, BRANDS, cl, Exploded, FONT, Icon, MID, RaceClock, SFX as SFX30, Shoe, SOLE_TOP, ThumbDive, Title, UPPER, Vignette,
} from "./First30";
import { Credit, Moving, Photo, PhotoCard, Shade, Split } from "./Real";
import { CLIP, MEDIA, MediaKey, VIDEO } from "./media";
import { Count, DISPLAY, Echo, Halftone, Lanes, Marker, Press, Rise, RingGauge, SLANT, Slip, Track, TrackGauge, useGrow } from "./Type";
// 남은 모션그래픽 컷은 의도한 설명 화면이므로 '임시 자리' 표시를 쓰지 않는다
const TempTag: React.FC<{ kind: string; text: string }> = () => null;

const io = Easing.inOut(Easing.cubic);
const out3 = Easing.out(Easing.cubic);
const lin = (f: number, a: number, b: number, x: number, y: number, e = io) => interpolate(f, [a, b], [x, y], { ...cl, easing: e });
const DARK = "radial-gradient(ellipse at 50% 45%, #1e232d 0%, #0a0b0e 72%)";
const BRC = Object.fromEntries(BRANDS.map((b) => [b.name, b.color]));

// ── 공통 부품
const Cap: React.FC<{ t: string; at?: number; color?: string; size?: number; top?: number }> = ({ t, at = 8, color = "#fff", size = 36, top = 64 }) => {
  const f = useCurrentFrame();
  const k = lin(f, at, at + 10, 0, 1, out3);
  const g = useGrow(at, 8);
  if (!t) return null;
  return (
    <div style={{ position: "absolute", left: 70, top, display: "flex", alignItems: "stretch", gap: 16, padding: "10px 22px 10px 12px", borderRadius: 12, background: `rgba(8,10,14,${0.62 * k})`, fontFamily: FONT, maxWidth: 1180 }}>
      <div style={{ width: 6, background: color, borderRadius: 3, transform: `scaleY(${g})`, transformOrigin: "50% 0" }} />
      <Rise t={t} at={at + 3} stagger={0.7} dur={14} style={{ color: "#fff", fontSize: size, fontWeight: 700, lineHeight: 1.3, textShadow: "0 2px 8px rgba(0,0,0,0.8)" }} />
    </div>
  );
};
const BigChip: React.FC<{ t: string; at?: number; top?: number; color?: string; size?: number }> = ({ t, at = 6, top = 150, color = "rgba(255,255,255,0.4)", size = 46 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 150 } });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", fontFamily: FONT }}>
      <div style={{ padding: "12px 34px", borderRadius: 60, background: "rgba(10,12,16,0.7)", border: `2.5px solid ${color}`, color: "#fff", fontSize: size, fontWeight: 800, transform: `scale(${0.6 + sp * 0.4})`, opacity: f >= at ? Math.min(1, sp * 2) : 0, whiteSpace: "nowrap" }}><Rise t={t} at={at + 3} stagger={0.9} dur={14} /></div>
    </div>
  );
};
const Cam: React.FC<{ d: number; s?: [number, number]; x?: [number, number]; y?: [number, number]; r?: [number, number]; children: React.ReactNode }> = ({ d, s = [1, 1], x = [0, 0], y = [0, 0], r = [0, 0], children }) => {
  const f = useCurrentFrame();
  const p = lin(f, 0, d, 0, 1);
  const k = (a: [number, number]) => a[0] + (a[1] - a[0]) * p;
  return <AbsoluteFill style={{ transform: `translate(${k(x)}px,${k(y)}px) scale(${k(s)}) rotate(${k(r)}deg)` }}>{children}</AbsoluteFill>;
};
const Label: React.FC<{ x: number; y: number; t: string; sub?: string; at?: number; color?: string; size?: number; align?: "left" | "center" }> = ({ x, y, t, sub, at = 10, color = "#fff", size = 42, align = "center" }) => {
  const f = useCurrentFrame();
  const k = lin(f, at, at + 10, 0, 1, out3);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(${align === "center" ? "-50%" : "0"}, 0)`, textAlign: align, fontFamily: FONT, color, whiteSpace: "nowrap" }}>
      {/^[\d≤≥약~.,% ]+[a-zA-Z%]*$/.test(t) ? <Count t={t} at={at} style={{ fontSize: size * 1.1, fontFamily: DISPLAY, lineHeight: 1.05, transformOrigin: "50% 70%" }} unitStyle={{ fontFamily: FONT, fontWeight: 800, fontSize: "0.6em" }} /> : <Rise t={t} at={at} stagger={1.2} style={{ fontSize: size, fontWeight: 800 }} />}
      {sub && <div style={{ fontSize: size * 0.55, fontWeight: 600, opacity: 0.7 * k, marginTop: 4 }}>{sub}</div>}
    </div>
  );
};
const Grid: React.FC<{ op?: number }> = ({ op = 0.6 }) => (
  <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "80px 80px", opacity: op }} />
);
const Pos: React.FC<{ x: number; y: number; r?: number; s?: number; o?: number; children: React.ReactNode }> = ({ x, y, r = 0, s = 1, o = 1, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${r}deg) scale(${s})`, transformOrigin: "15% 85%", opacity: o }}>{children}</div>
);
const Sepia: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #e9dcc0 0%, #b9a47e 100%)" }} />;
const Grain: React.FC<{ op?: number }> = ({ op = 0.12 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: op, backgroundImage: "repeating-radial-gradient(circle at 17% 32%, rgba(0,0,0,0.5) 0 1px, transparent 1px 3px)", backgroundPosition: `${(f * 37) % 100}px ${(f * 53) % 100}px`, mixBlendMode: "multiply" }} />;
};
const Stick: React.FC<{ x: number; y: number; s?: number; c?: string; back?: boolean; o?: number; arms?: boolean }> = ({ x, y, s = 1, c = "#111", back, o = 1, arms }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity: o, overflow: "visible" }}>
    <g transform={`translate(${x},${y}) scale(${s})`} stroke={c} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="0" cy="-178" r="20" fill={c} />
      {arms ? <path d="M0,-155 L-6,-92 M0,-150 L-40,-210 M0,-150 L40,-210 M-6,-92 L-20,0 M-6,-92 L14,0" strokeWidth="16" />
        : back ? <path d="M0,-155 L-6,-92 M0,-148 L-28,-120 L-40,-100 M0,-148 L28,-122 L36,-100 M-6,-92 L-16,-46 L-14,0 M-6,-92 L10,-50 L8,-14" strokeWidth="16" />
          : <path d="M0,-155 L-6,-92 M0,-148 L26,-118 L48,-132 M0,-148 L-24,-122 L-34,-98 M-6,-92 L22,-52 L12,0 M-6,-92 L-28,-56 L-58,-42" strokeWidth="16" />}
    </g>
  </svg>
);
const Drop: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number }> = ({ x, y, s = 1, c = "#5aa8ff", o = 1 }) => (
  <svg width={120 * s} height={140 * s} viewBox="-60 -70 120 140" style={{ position: "absolute", left: x - 60 * s, top: y - 70 * s, opacity: o, overflow: "visible" }}>
    <path d="M0,-60 C20,-30 40,-6 40,16 C40,40 22,56 0,56 C-22,56 -40,40 -40,16 C-40,-6 -20,-30 0,-60Z" fill={`${c}33`} stroke={c} strokeWidth={4} />
    <ellipse cx="-14" cy="10" rx="7" ry="14" fill="rgba(255,255,255,0.6)" />
  </svg>
);
const Plate: React.FC<{ w: number; slot?: boolean }> = ({ w, slot }) => (
  <svg width={w} height={w * 0.3} viewBox="-10 -70 424 140">
    <defs>
      <pattern id="weave" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="8" height="16" fill="#2c3038" /><rect x="8" width="8" height="16" fill="#1b1e24" /></pattern>
      <linearGradient id="pshine" x1="0" x2="1"><stop offset="0" stopColor="rgba(255,255,255,0)" /><stop offset="0.5" stopColor="rgba(255,255,255,0.25)" /><stop offset="1" stopColor="rgba(255,255,255,0)" /></linearGradient>
    </defs>
    <path d="M0,0 C0,-40 50,-52 140,-46 C220,-40 300,-64 372,-50 C404,-40 404,40 372,50 C300,64 220,40 140,46 C50,52 0,40 0,0Z" fill="url(#weave)" stroke="#8a93a3" strokeWidth="2" />
    <path d="M0,0 C0,-40 50,-52 140,-46 C220,-40 300,-64 372,-50 C404,-40 404,40 372,50 C300,64 220,40 140,46 C50,52 0,40 0,0Z" fill="url(#pshine)" />
    {slot && <path d="M110,0 L330,0" stroke="#ffd86b" strokeWidth="9" strokeLinecap="round" />}
  </svg>
);
const Sole: React.FC<{ w: number; color?: string; fill?: string; waffle?: boolean; patches?: string }> = ({ w, color = "#9aa1ad", fill = "#22252c", waffle, patches }) => (
  <svg width={w} height={w * 0.34} viewBox="-10 -80 430 160">
    <path d={SOLE_TOP} fill={fill} stroke={color} strokeWidth={4} />
    {!waffle && [70, 120, 170, 220, 270, 320, 360].map((t) => <path key={t} d={`M${t},-44 L${t + 14},44`} stroke="rgba(255,255,255,0.12)" strokeWidth={5} />)}
    {waffle && Array.from({ length: 10 }, (_, i) => [-40, -10, 20].map((j) => <rect key={`${i}${j}`} x={40 + i * 33} y={j - 9 + 10} width={18} height={18} fill="#c9b48f" />))}
    {patches && <><path d="M20,-30 C40,-44 90,-48 110,-40 L110,40 C90,48 40,44 20,30Z" fill={patches} opacity={0.8} /><path d="M270,-60 C320,-70 370,-60 395,-30 L395,30 C370,60 320,70 270,60Z" fill={patches} opacity={0.8} /></>}
  </svg>
);
const Foot: React.FC<{ w: number; wide?: number; stroke?: string }> = ({ w, wide = 1, stroke = "#fff" }) => (
  <svg width={w} height={w * 2} viewBox="-160 -320 320 640">
    <path d={`M0,-300 C${-110 * wide},-300 ${-130 * wide},-120 ${-110 * wide},40 C${-100 * wide},180 -70,300 0,300 C70,300 ${100 * wide},180 ${110 * wide},40 C${130 * wide},-120 ${110 * wide},-300 0,-300Z`} fill="rgba(255,255,255,0.06)" stroke={stroke} strokeWidth={5} />
  </svg>
);
const Feather: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) => (
  <svg width={220 * s} height={140 * s} viewBox="-10 -130 220 140" style={{ position: "absolute", left: x, top: y, transform: `rotate(${r}deg)`, overflow: "visible" }}>
    <path d="M0,0 C40,-60 120,-110 200,-120 C170,-60 110,-10 0,0Z" fill="rgba(240,248,255,0.95)" stroke="#bcd" strokeWidth={2} />
    <path d="M0,0 C70,-50 130,-90 200,-120" stroke="#9ab" strokeWidth={2} fill="none" />
  </svg>
);
const Panel: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode; bg?: string }> = ({ x, y, w, h, children, bg = "linear-gradient(160deg,#1b1e24,#111316)" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 18, background: bg, border: "1.5px solid rgba(255,255,255,0.1)", overflow: "hidden" }}>{children}</div>
);
const Draw: React.FC<{ d: string; at: number; dur: number; stroke?: string; w?: number; len?: number }> = ({ d, at, dur, stroke = "#ff6a4d", w = 8, len = 2400 }) => {
  const f = useCurrentFrame();
  const k = lin(f, at, at + dur, 0, 1);
  return <path d={d} stroke={stroke} strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - k)} />;
};
const Wood: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#8a6a4c,#6b5038)" }}>
    {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: i * 125 + 40, height: 2, background: "rgba(0,0,0,0.15)" }} />)}
    <AbsoluteFill style={{ background: "radial-gradient(circle at 30% 20%, rgba(255,235,200,0.35), rgba(0,0,0,0.25) 80%)" }} />
  </AbsoluteFill>
);

// ── 달리는 장면 (AI 영상 자리) — 테마별 배경
type Theme = "park" | "track" | "sunset" | "river" | "corner" | "start";
const SKY: Record<Theme, string> = {
  park: "linear-gradient(180deg,#9cc6ea 0%,#f3e4c2 58%,#5d6b47 58.2%,#3e4a31 100%)",
  track: "linear-gradient(180deg,#7395bd 0%,#ecd0a6 50%,#a8443a 50.2%,#7e2f28 100%)",
  sunset: "linear-gradient(180deg,#2a3550 0%,#c98a52 62%,#f4c27a 70%,#1b1c20 70.2%,#0c0d10 100%)",
  river: "linear-gradient(180deg,#f6d6a8 0%,#bfd8ec 52%,#7aa7cf 56%,#2f3a45 62%,#22272e 100%)",
  corner: "linear-gradient(180deg,#5d7896 0%,#d8c3a2 48%,#2d2f34 48.2%,#17181b 100%)",
  start: "linear-gradient(180deg,#86a7c9 0%,#e8d6b6 46%,#3a3c42 46.2%,#1d1e22 100%)",
};
const RunScene: React.FC<{ d: number; theme: Theme; tag?: string; slow?: boolean; dark?: boolean }> = ({ d, theme, tag = "달리는 발 (로고 없음)", slow, dark }) => {
  const f = useCurrentFrame();
  const vt = slow ? f * 0.35 : f;
  const scroll = vt * (theme === "track" ? 95 : 70);
  const ph = (vt / 18) * Math.PI * 2 + Math.PI * 0.62;
  const lift = Math.max(0, Math.sin(ph)) * 150;
  const rot = Math.sin(ph) > 0 ? -Math.cos(ph) * 14 : 0;
  const ph2 = ph + Math.PI;
  const lift2 = Math.max(0, Math.sin(ph2)) * 90;
  const zoom = lin(f, 0, d, 1.1, 1.0);
  const horizon = theme === "park" ? 627 : theme === "track" ? 540 : theme === "corner" ? 518 : theme === "start" ? 497 : theme === "river" ? 670 : 756;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <AbsoluteFill style={{ background: SKY[theme] }} />
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {theme === "park" && Array.from({ length: 9 }, (_, i) => { const x = 2100 - ((scroll * 0.25 + i * 300) % 2400); return <g key={i}><rect x={x} y={horizon - 140} width={14} height={140} fill="#4a3d2c" /><circle cx={x + 7} cy={horizon - 200} r={90} fill="#5c7a48" opacity={0.85} /></g>; })}
          {theme === "track" && Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${-400 + i * 420},1080 L${700 + i * 120},${horizon}`} stroke="rgba(255,255,255,0.7)" strokeWidth={4} />)}
          {(theme === "sunset" || theme === "corner" || theme === "start") && <path d={Array.from({ length: 22 }, (_, i) => { const x = i * 95 - ((scroll * 0.08) % 95); const h = 40 + ((i * 37) % 90); return `M${x},${horizon} L${x},${horizon - h} L${x + 80},${horizon - h} L${x + 80},${horizon}`; }).join(" ")} fill="#3a3540" opacity={0.45} />}
          {theme === "river" && Array.from({ length: 12 }, (_, i) => { const x = 1920 - ((scroll * 0.4 + i * 200) % 2100); return <line key={i} x1={x} y1={horizon - 50 + (i % 3) * 14} x2={x + 120} y2={horizon - 50 + (i % 3) * 14} stroke="rgba(255,255,255,0.5)" strokeWidth={3} />; })}
          {theme === "corner" && <path d="M-200,1080 C400,760 900,600 2100,560" stroke="rgba(255,255,255,0.65)" strokeWidth={8} fill="none" strokeDasharray="60 40" strokeDashoffset={-scroll} />}
          {Array.from({ length: 22 }, (_, i) => { const y = horizon + 30 + i * 14; const len = 160 + (i % 5) * 90; const x = 1920 - ((scroll * (1.6 + (i % 4) * 0.5) + i * 233) % 2400); return <line key={i} x1={x} y1={y} x2={x + len} y2={y} stroke="rgba(255,240,210,0.2)" strokeWidth={2 + (i % 3)} />; })}
        </svg>
        {theme === "sunset" && <div style={{ position: "absolute", left: 1350, top: 600, width: 420, height: 420, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,236,190,1) 0%, rgba(255,200,120,0.55) 30%, rgba(255,170,80,0) 70%)" }} />}
        {theme === "start"
          ? [0, 1, 2, 3, 4, 5].map((i) => <Pos key={i} x={-120 + i * 330 - f * 1.5} y={horizon + 380 - (i % 2) * 30}><div style={{ position: "absolute", left: 60, top: -470, width: 90, height: 480, background: "linear-gradient(90deg,#2a2d33,#3b3f47)", borderRadius: 30 }} /><Shoe w={420} accent={BRANDS[i].color} /></Pos>)
          : <>
            <Pos x={1120} y={horizon + 20 - lift2} r={Math.sin(ph2) > 0 ? -Math.cos(ph2) * 12 : 0} o={0.8}><div style={{ filter: "blur(5px)" }}><Shoe w={420} dark={dark} /></div></Pos>
            <Pos x={360} y={horizon - 150 - lift} r={rot}>
              <div style={{ position: "absolute", left: 120, top: -520, width: 150, height: 560, background: dark ? "linear-gradient(90deg,#0c0d10,#1d1f26 70%, #ffcf8a 100%)" : "linear-gradient(90deg,#2a2d33,#454a54)", borderRadius: "40px 40px 20px 20px", transform: "rotate(6deg)" }} />
              <Shoe w={860} dark={dark} />
            </Pos>
          </>}
      </AbsoluteFill>
      <Vignette k={0.55} />
      <TempTag kind="AI 영상" text={tag} />
    </AbsoluteFill>
  );
};

// 실물 촬영 자리 — 어두운 스튜디오 + 제품
const Studio: React.FC<{ d: number; children?: React.ReactNode; tag?: string; kind?: string; bg?: string }> = ({ d, children, tag, kind = "실물 촬영", bg = DARK }) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden", fontFamily: FONT }}>
    <Cam d={d} s={[1.06, 1]}>{children}</Cam>
    <Vignette k={0.5} />
    {tag && <TempTag kind={kind} text={tag} />}
  </AbsoluteFill>
);

// 선반 라인업 (컷 07·11)
const SHELF = [{ n: "데일리", sub: "Daily" }, { n: "템포", sub: "Tempo" }, { n: "안정화", sub: "Stability" }, { n: "트레일", sub: "Trail" }, { n: "레이싱", sub: "Racing" }];
const Shelf: React.FC<{ d: number; spot?: boolean }> = ({ d, spot }) => {
  const f = useCurrentFrame();
  const tx = spot ? 0 : lin(f, 0, d, 30, -30);
  const sp = lin(f, 6, 20, 0, 1);
  return (
    <AbsoluteFill style={{ background: DARK, overflow: "hidden", fontFamily: FONT }}>
      <AbsoluteFill style={{ transform: `translateX(${tx}px)` }}>
        <div style={{ position: "absolute", left: 40, right: 40, top: 700, height: 16, background: "linear-gradient(180deg,#5a5f69,#2a2d33)", borderRadius: 4 }} />
        {SHELF.map((s, i) => {
          const dim = spot && i < 4 ? lin(f, 4, 18, 1, 0.25) : 1;
          return (
            <div key={i} style={{ position: "absolute", left: 90 + i * 360, top: 520, opacity: dim, transform: `scaleY(${i === 0 ? 1.1 : 1})`, transformOrigin: "bottom" }}>
              <Shoe w={330} accent={i === 4 ? "#ff6a4d" : undefined} />
              <div style={{ textAlign: "center", color: "#fff", marginTop: 40, width: 330 }}>
                <div style={{ fontSize: 40, fontWeight: 800 }}>{s.n}</div>
                <div style={{ fontSize: 22, opacity: 0.6, fontWeight: 600 }}>{s.sub}</div>
              </div>
            </div>
          );
        })}
        {spot && <div style={{ position: "absolute", left: 1450, top: 0, width: 560, height: 760, background: "linear-gradient(180deg, rgba(255,240,180,0) 0%, rgba(255,240,180,0.28) 100%)", clipPath: "polygon(40% 0, 60% 0, 100% 100%, 0 100%)", opacity: sp }} />}
      </AbsoluteFill>
      {spot && <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", color: "#fff", fontSize: 110, fontWeight: 800, opacity: sp, transform: `translateY(${(1 - sp) * 30}px)` }}>레이싱화 = 대회용</div>}
      <Vignette k={0.45} />
    </AbsoluteFill>
  );
};

// 질문 카드
const QCard: React.FC<{ n: number; t: string; at?: number; big?: boolean }> = ({ n, t, at = 4, big }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: f - at, fps, config: { damping: 13 } });
  return (
    <div style={{ position: "absolute", left: "50%", top: big ? "40%" : 140, transform: `translate(-50%,-50%) scale(${sp})`, fontFamily: FONT, textAlign: "center", background: "rgba(12,14,18,0.82)", border: "2px solid rgba(255,255,255,0.3)", borderRadius: 26, padding: big ? "34px 70px" : "16px 44px" }}>
      <Track t={`QUESTION ${n}`} at={at + 2} style={{ color: "#ff7a5c", fontSize: big ? 52 : 34, fontFamily: DISPLAY }} />
      <Rise t={t} at={at + 8} stagger={1.3} style={{ color: "#fff", fontSize: big ? 84 : 48, fontWeight: 800, marginTop: 6 }} />
    </div>
  );
};
const QS = ["무엇으로 튀어 오를까", "카본은 어떤 모양일까", "발은 어떻게 굴러갈까", "누구를 위한 신발일까"];

// 아카이브 사진 자리
const Archive: React.FC<{ d: number; tag: string; kb?: boolean; children?: React.ReactNode }> = ({ d, tag, kb = true, children }) => (
  <AbsoluteFill style={{ background: "#14110d", overflow: "hidden", fontFamily: FONT }}>
    <Cam d={d} s={kb ? [1, 1.25] : [1, 1]} y={kb ? [0, -120] : [0, 0]}>
      <div style={{ position: "absolute", left: 200, top: 90, width: 1520, height: 860, overflow: "hidden", border: "14px solid #efe6d3", boxShadow: "0 30px 60px rgba(0,0,0,0.6)" }}>
        <Sepia />
        <div style={{ position: "absolute", inset: 0, filter: "sepia(0.8) contrast(1.1)" }}>{children}</div>
        <Grain op={0.25} />
      </div>
    </Cam>
    <Vignette k={0.6} />
    <TempTag kind="아카이브 사진" text={tag} />
  </AbsoluteFill>
);

// 기록 시계 배경 (컷 61~66)
const Bokeh: React.FC<{ pan: number }> = ({ pan }) => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0d1424 0%,#18233a 55%,#0b0d12 100%)" }} />
    {Array.from({ length: 30 }, (_, i) => (
      <div key={i} style={{ position: "absolute", left: ((i * 173) % 2100) - 90 - pan * (0.3 + (i % 3) * 0.2), top: 120 + ((i * 97) % 420), width: 40 + (i % 5) * 24, height: 40 + (i % 5) * 24, borderRadius: "50%", background: i % 4 === 0 ? "rgba(255,210,150,0.35)" : "rgba(160,190,255,0.22)", filter: "blur(6px)" }} />
    ))}
  </>
);
const Clock: React.FC<{ t: string; size?: number; y?: string; scale?: number }> = ({ t, size = 200, y = "44%", scale = 1 }) => (
  <div style={{ position: "absolute", left: "50%", top: y, transform: `translate(-50%,-50%) scale(${scale})`, padding: "16px 50px", borderRadius: 24, background: "rgba(0,0,0,0.72)", border: "2px solid rgba(255,255,255,0.25)", color: "#fff", fontSize: size * 1.08, letterSpacing: 6, fontVariantNumeric: "tabular-nums", fontFamily: DISPLAY }}><div style={{ transform: SLANT }}>{t}</div></div>
);
const RaceShot: React.FC<{ d: number; clock: string; freeze?: boolean; arms?: boolean }> = ({ d, clock, freeze, arms }) => {
  const f = useCurrentFrame();
  const pan = freeze ? 0 : f * 1.2;
  return (
    <AbsoluteFill style={{ overflow: "hidden", fontFamily: FONT }}>
      <Cam d={d} s={[1, 1.08]}>
        <Bokeh pan={pan} />
        {arms ? <Stick x={960} y={960} s={3} c="#05070b" arms /> : Array.from({ length: 6 }, (_, i) => <Stick key={i} x={1900 - ((pan * 1.4 + i * 330) % 2200)} y={960} s={1.7 + (i % 3) * 0.4} c="#05070b" o={0.65} />)}
        {arms && <div style={{ position: "absolute", left: 300, right: 300, top: 720, height: 6, background: "#e8e8e8" }} />}
      </Cam>
      {freeze && <div style={{ position: "absolute", inset: 24, border: "6px solid #ff5a4a" }} />}
      <Clock t={clock} size={150} y="24%" />
      <TempTag kind="경기 사진" text="경기 장면 (보도사진 구매 여부 결정 후)" />
    </AbsoluteFill>
  );
};

const IconStage: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = "radial-gradient(ellipse at 50% 45%, #f7f5f0 0%, #dcd6ca 100%)" }) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden", fontFamily: FONT }}>{children}</AbsoluteFill>
);

// ── 컷별 장면 (d = 컷 길이, 프레임)
type R = (d: number) => React.ReactNode;
const SC: Record<number, R> = {
  7: (d) => <Shelf d={d} />,
  8: (d) => <RunScene d={d} theme="park" tag="아침 공원길을 조깅하는 발 (측면)" />,
  9: (d) => <RunScene d={d} theme="track" tag="트랙을 빠르게 지나가는 발 (로우앵글)" />,
  10: (d) => (
    <Studio d={d} tag="안정화 지지 부위 / 트레일화 돌기 매크로" kind="AI 영상">
      <div style={{ position: "absolute", left: 958, top: 0, width: 4, height: 1080, background: "#fff", opacity: 0.8 }} />
      <Pos x={90} y={430}><Shoe w={780} /></Pos>
      <div style={{ position: "absolute", left: 260, top: 520, width: 360, height: 130, borderRadius: "50%", background: "rgba(255,106,77,0.35)", border: "4px solid #ff6a4d" }} />
      <Label x={480} y={240} t="안정화" sub="발 안쪽 지지" />
      <div style={{ position: "absolute", left: 960, top: 640, width: 960, height: 440, background: "linear-gradient(180deg,#6b5236,#3e2f20)" }} />
      <Pos x={1050} y={470}><Shoe w={780} /></Pos>
      {[1080, 1180, 1280, 1380, 1480, 1580, 1680].map((x) => <div key={x} style={{ position: "absolute", left: x, top: 658, width: 40, height: 22, background: "#1a1a1a", borderRadius: 4 }} />)}
      <Label x={1440} y={240} t="트레일화" sub="돌기(러그)" />
    </Studio>
  ),
  11: (d) => <Shelf d={d} spot />,
  12: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const up = lin(f, 30, 90, 0, 1); return (
      <Studio d={d} tag="현관 — 대회용 한 켤레를 집어 드는 손 (하이앵글)" kind="AI 영상" bg="repeating-linear-gradient(90deg,#cfc8bc 0 238px,#bdb5a8 238px 240px)">
        <Pos x={300} y={520} r={-80}><Sole w={420} fill="#3a3d44" /></Pos>
        <Pos x={440} y={520} r={-80}><Sole w={420} fill="#3a3d44" /></Pos>
        <div style={{ position: "absolute", left: 1050, top: 400 - up * 120, transform: `scale(${1 + up * 0.15})`, filter: `drop-shadow(0 ${20 + up * 40}px ${20 + up * 30}px rgba(0,0,0,0.4))` }}>
          <div style={{ transform: "rotate(-70deg)", display: "flex", gap: 20 }}><Sole w={420} fill="#2a2c31" color="#ff6a4d" /><Sole w={420} fill="#2a2c31" color="#ff6a4d" /></div>
        </div>
      </Studio>); };
    return <L />;
  },
  13: (d) => {
    const W = [["208g", "US10"], ["약 177g", "US9"], ["170g", "US9"], ["226g", "US10"], ["198g", "US9.5"], ["207g", ""]];
    const L: React.FC = () => { const f = useCurrentFrame(); const tx = lin(f, 0, d, 60, -60); return (
      <Studio d={d} tag="6개 모델 실물 측면 사진">
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, transform: `translateX(${tx}px)` }}>
          {BRANDS.map((b, i) => { const k = lin(f, 10 + i * 6, 24 + i * 6, 0, 1, out3); return (
            <div key={i} style={{ position: "absolute", left: 40 + i * 310, top: 330 }}>
              <Shoe w={290} accent={b.color} />
              <div style={{ marginTop: 20, width: 290, padding: "16px 12px", borderRadius: 14, background: "rgba(255,255,255,0.06)", border: `2px solid ${b.color}`, color: "#fff", textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
                <div style={{ fontSize: 26, fontWeight: 800 }}>{b.name}</div>
                <div style={{ fontSize: 22, fontWeight: 600, opacity: 0.85, marginTop: 4, height: 56 }}>{b.model}</div>
                <div style={{ fontSize: 30, fontWeight: 800, marginTop: 8 }}>{W[i][0]}<span style={{ fontSize: 18, opacity: 0.6 }}> {W[i][1]}</span></div>
                <div style={{ fontSize: 18, opacity: 0.55, marginTop: 6 }}>가격 · 출시: 촬영 시점 확인</div>
              </div>
            </div>); })}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center", color: "rgba(255,255,255,0.6)", fontSize: 24, fontWeight: 600 }}>가격 2026.12 기준 · 공식 페이지 확인 / 무게 제조사 공표 · 기준 사이즈 다름</div>
      </Studio>); };
    return <L />;
  },
  14: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return (
      <AbsoluteFill style={{ background: DARK, fontFamily: FONT }}>
        {BRANDS.map((b, i) => <div key={i} style={{ position: "absolute", left: 40 + i * 310, top: 760, opacity: 0.3 }}><Shoe w={290} /></div>)}
        {QS.map((q, i) => { const sp = spring({ frame: f - 6 - i * 14, fps, config: { damping: 10 } }); const zoom = i === 0 ? lin(f, d - 20, d, 1, 1.25) : 1; return (
          <div key={i} style={{ position: "absolute", left: 80 + i * 450, top: 170, width: 410, transform: `translateY(${(1 - sp) * -400}px) rotate(${(1 - sp) * (i % 2 ? 8 : -8)}deg) scale(${zoom})`, transformOrigin: "top center" }}>
            <div style={{ width: 3, height: 70, background: "rgba(255,255,255,0.5)", margin: "0 auto" }} />
            <div style={{ background: i === 0 ? "#fff3dc" : "#f4f4f2", borderRadius: 20, padding: "30px 20px", textAlign: "center", boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}>
              <div style={{ color: "#e0503a", fontSize: 28, fontWeight: 800, letterSpacing: 3 }}>QUESTION {i + 1}</div>
              <div style={{ color: "#16181c", fontSize: 40, fontWeight: 800, marginTop: 10, lineHeight: 1.25 }}>{q}</div>
            </div>
          </div>); })}
        <Vignette k={0.4} />
      </AbsoluteFill>); };
    return <L />;
  },
  15: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const press = f < 50 ? lin(f, 10, 30, 0, 1) : lin(f, 50, 110, 1, 0, Easing.out(Easing.quad)); return (
      <Studio d={d} tag="미드솔 폼 극접사 — 손가락으로 눌렀다 복원" bg="#e9e2d2">
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {Array.from({ length: 22 }, (_, i) => Array.from({ length: 10 }, (_, j) => { const x = i * 92 + (j % 2) * 46, y = 520 + j * 60; const dx = x - 960, dy = y - 520; const dist = Math.sqrt(dx * dx + dy * dy); const k = Math.max(0, 1 - dist / 420) * press; return <ellipse key={`${i}-${j}`} cx={x} cy={y + k * 60} rx={40 * (1 + k * 0.3)} ry={26 * (1 - k * 0.5)} fill="#f7f1e3" stroke="#cbbf9f" strokeWidth={3} />; }))}
        </svg>
        <div style={{ position: "absolute", left: 870, top: 190 + press * 260, width: 180, height: 330, borderRadius: "90px 90px 40px 40px", background: "linear-gradient(90deg,#c99b7b,#e2b898)", boxShadow: "0 30px 40px rgba(0,0,0,0.25)" }} />
        <QCard n={1} t={QS[0]} at={70} />
      </Studio>); };
    return <L />;
  },
  16: (d) => {
    const FOAM = ["ZoomX LT", "Lightstrike Pro", "FF LEAP / FF TURBO", "PEBA 2층", "Infinion", "PWRRUN HG + PB"];
    const L: React.FC = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return (
      <AbsoluteFill style={{ background: DARK, fontFamily: FONT }}>
        <Grid op={0.4} />
        {BRANDS.map((b, i) => { const x = 110 + (i % 3) * 600, y = 340 + Math.floor(i / 3) * 400; const sp = spring({ frame: f - 8 - i * 6, fps, config: { damping: 12 } }); return (
          <div key={i}>
            <div style={{ position: "absolute", left: x, top: y }}><Shoe w={480} accent={b.color} /></div>
            <div style={{ position: "absolute", left: x + 240, top: y + 120 - (1 - sp) * 260, transform: `translateX(-50%) scale(${0.6 + sp * 0.4})`, opacity: Math.min(1, sp * 1.5), padding: "8px 22px", borderRadius: 30, background: "rgba(10,12,16,0.85)", border: `3px solid ${b.color}`, color: "#fff", fontSize: 30, fontWeight: 800, whiteSpace: "nowrap" }}>{FOAM[i]}</div>
            <div style={{ position: "absolute", left: x, top: y - 40, color: "rgba(255,255,255,0.6)", fontSize: 24, fontWeight: 700 }}>{b.name}</div>
          </div>); })}
        <Vignette k={0.4} />
      </AbsoluteFill>); };
    return <L />;
  },
  17: (d) => (
    <Studio d={d} tag="아디다스·뉴발란스 측면 사진 위 X-Ray 마스킹">
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: 120 + i * 880, top: 380 }}>
          <svg width={800} height={340} viewBox="-12 -140 424 176">
            <path d={UPPER} fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.5)" strokeWidth={2} strokeDasharray="8 6" />
            <path d={MID} fill="#ffb74d" opacity={0.85} stroke="#ffd59a" strokeWidth={2} />
          </svg>
          <Label x={400} y={400} t={i === 0 ? "adidas" : "New Balance"} sub={i === 0 ? "Adios Pro 5" : "SC Elite v6"} />
        </div>
      ))}
      <Label x={960} y={170} t="단일 폼" sub="한 층으로 채운 미드솔" size={60} at={4} />
    </Studio>
  ),
  18: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const sep = lin(f, 20, 60, 0, 1); return (
      <Studio d={d}>
        <div style={{ position: "absolute", left: 300, top: 300 }}>
          <svg width={1320} height={560} viewBox="-12 -140 424 176" style={{ overflow: "visible" }}>
            <path d={UPPER} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.45)" strokeWidth={1.5} strokeDasharray="6 5" />
            <g transform={`translate(0,${-sep * 18})`}><path d="M4,-50 C120,-44 300,-40 392,-44 C400,-38 398,-30 392,-28 C300,-24 140,-22 6,-26Z" fill="#ffb74d" stroke="#ffd59a" strokeWidth={1.5} /></g>
            <g transform={`translate(0,${sep * 18})`}><path d="M6,-26 C140,-22 300,-24 392,-28 C404,-14 390,-6 372,-8 C300,0 140,6 40,4 C14,2 4,-10 6,-26Z" fill="#5aa8ff" stroke="#a8d0ff" strokeWidth={1.5} /></g>
          </svg>
        </div>
        <Label x={1700} y={440} t="위층 폼" at={40} align="left" />
        <Label x={1700} y={640} t="아래층 폼" at={46} align="left" />
        <Label x={960} y={150} t="두 층 폼" sub="써코니 · 호카 · 아식스(엣지)" size={60} at={4} />
      </Studio>); };
    return <L />;
  },
  19: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const blur = lin(f, 0, 30, 10, 0); return (
      <Studio d={d} tag="알파플라이 앞발 에어 유닛 극접사">
        <div style={{ position: "absolute", left: -900, top: -380, filter: `blur(${blur}px)` }}>
          <svg width={2900} height={1240} viewBox="-12 -140 424 176">
            <path d={UPPER} fill="#f2f3f6" stroke="#aab" strokeWidth={0.8} />
            <path d={MID} fill="#ecebe6" stroke="#aab" strokeWidth={0.8} />
            <ellipse cx="300" cy="-26" rx="34" ry="12" fill="rgba(190,225,255,0.9)" stroke="#7fb6e6" strokeWidth={0.8} />
            <ellipse cx="230" cy="-25" rx="30" ry="11" fill="rgba(190,225,255,0.9)" stroke="#7fb6e6" strokeWidth={0.8} />
            <ellipse cx="292" cy="-30" rx="10" ry="3" fill="rgba(255,255,255,0.9)" />
          </svg>
        </div>
        <Cap t="Nike Alphafly 4 · ZoomX LT + Air Zoom 유닛" color={BRC.NIKE} />
      </Studio>); };
    return <L />;
  },
  20: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const outX = lin(f, 10, 50, 0, 1400); const inX = lin(f, 50, 95, -1400, 0, out3); return (
      <Studio d={d} kind="자료 이미지" tag="모션그래픽 (소재 교체 개념도)">
        <div style={{ position: "absolute", left: 360, top: 330 }}>
          <svg width={1200} height={500} viewBox="-12 -140 424 176" style={{ overflow: "visible" }}>
            <path d={UPPER} fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.5)" strokeWidth={1.5} strokeDasharray="6 5" />
            <g transform={`translate(${outX / 2.9},0)`}><path d={MID} fill="#d9d4c8" opacity={0.9} /><text x="200" y="-16" fontSize="16" fontWeight={800} textAnchor="middle" fill="#333">FuelCell</text></g>
            <g transform={`translate(${inX / 2.9},0)`}><path d={MID} fill="#7fc4ff" /><text x="200" y="-16" fontSize="16" fontWeight={800} textAnchor="middle" fill="#0b2a44">Infinion</text></g>
          </svg>
        </div>
        <Cap t="New Balance SC Elite v6 · FuelCell → Infinion" color={BRC["New Balance"]} />
      </Studio>); };
    return <L />;
  },
  21: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const ry = lin(f, 0, d, -35, 35); return (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #262b35 0%, #050506 70%)", fontFamily: FONT }}>
        <AbsoluteFill style={{ perspective: 1600, alignItems: "center", justifyContent: "center" }}>
          <div style={{ transform: `rotateX(55deg) rotateZ(${ry}deg)`, filter: "drop-shadow(0 40px 40px rgba(0,0,0,0.7))" }}><Plate w={1200} /></div>
        </AbsoluteFill>
        <QCard n={2} t={QS[1]} at={4} />
        <Vignette k={0.5} />
      </AbsoluteFill>); };
    return <L />;
  },
  22: (d) => (
    <Studio d={d} tag="나이키·호카·뉴발란스·아식스 측면 사진 위 라인 드로잉">
      {["NIKE", "HOKA", "New Balance", "ASICS"].map((n, i) => (
        <Panel key={i} x={80 + (i % 2) * 900} y={150 + Math.floor(i / 2) * 420} w={860} h={390}>
          <div style={{ position: "absolute", left: 60, top: 40 }}>
            <svg width={740} height={310} viewBox="-12 -140 424 176">
              <path d={UPPER} fill="#eef0f3" stroke="#99a" strokeWidth={1.2} /><path d={MID} fill="#e3e0d8" stroke="#99a" strokeWidth={1.2} />
              <Draw d="M30,-22 C150,-18 280,-18 386,-34" at={10 + i * 6} dur={25} w={5} len={400} />
            </svg>
          </div>
          <div style={{ position: "absolute", left: 24, top: 18, color: "#fff", fontSize: 28, fontWeight: 800 }}>{n}</div>
        </Panel>
      ))}
      <Cap t="한 장짜리 판" />
    </Studio>
  ),
  23: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const m = lin(f, 30, 80, 0, 1); return (
      <AbsoluteFill style={{ background: DARK, fontFamily: FONT }}>
        <Grid op={0.35} />
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <g opacity={1 - m}>{[-2, -1, 0, 1, 2].map((k) => <path key={k} d={`M460,${560 + k * 22} C700,${560 + k * 40} 1000,${560 + k * 50} 1460,${560 + k * 64}`} stroke="#ff6a4d" strokeWidth={16} strokeLinecap="round" fill="none" />)}</g>
          <g opacity={m}><path d="M460,500 C800,460 1200,460 1460,520 L1460,620 C1200,680 800,680 460,620" stroke="#ff6a4d" strokeWidth={22} fill="none" strokeLinecap="round" /></g>
        </svg>
        <Label x={960} y={760} t={m < 0.5 ? "EnergyRods" : "ENERGYRIM"} sub={m < 0.5 ? "막대형" : "테두리형"} at={0} />
        <Cap t="adidas Adios Pro 5 · EnergyRods → ENERGYRIM" color={BRC.adidas} />
        <Vignette k={0.4} />
      </AbsoluteFill>); };
    return <L />;
  },
  24: (d) => (
    <Studio d={d} kind="자료 이미지" tag="써코니 공식 기술 이미지 (사용 권한 확인 필요)">
      <Cam d={d} s={[1, 1.3]} x={[0, -120]}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Plate w={1500} slot /></AbsoluteFill>
      </Cam>
      <Cap t="Saucony Endorphin Pro 5 · Slotted Carbon Plate" color={BRC.Saucony} />
    </Studio>
  ),
  25: (d) => <RunScene d={d} theme="sunset" dark slow tag="착지 순간 측면 슬로모션 (지면 높이)" />,
  26: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); return (
      <AbsoluteFill style={{ background: DARK, fontFamily: FONT }}>
        {BRANDS.map((b, i) => { const keep = i === 3; const o = keep ? 1 : lin(f, d - 50, d - 25, 0.8, 0); return (
          <div key={i} style={{ position: "absolute", left: 330 + i * 8, top: 380 - i * 6, opacity: o }}>
            <svg width={1260} height={530} viewBox="-12 -140 424 176" style={{ overflow: "visible" }}>
              <path d={UPPER} fill="none" stroke={b.color} strokeWidth={keep ? 2.5 : 1.6} />
              <path d={i % 2 ? MID : "M4,-54 C120,-48 300,-44 392,-46 C404,-30 396,-10 360,-2 C300,10 140,8 40,4 C14,2 0,-24 4,-54 Z"} fill={keep ? "rgba(106,76,255,0.25)" : "none"} stroke={b.color} strokeWidth={keep ? 2.5 : 1.6} />
            </svg>
          </div>); })}
        <QCard n={3} t={QS[2]} at={4} />
        <Vignette k={0.4} />
      </AbsoluteFill>); };
    return <L />;
  },
  27: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const r = Math.sin(f / 7) * 6 * Math.exp(-Math.max(0, f - 20) / 60) * (f > 18 ? 1 : 0); return (
      <AbsoluteFill style={{ overflow: "hidden", fontFamily: FONT }}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#2a2420 0%,#3b3029 62%,#7a5e45 62.3%,#5b4533 100%)" }} />
        <div style={{ position: "absolute", left: 420, top: 380, transform: `rotate(${r}deg)`, transformOrigin: "50% 95%" }}><Shoe w={1080} accent={BRC.HOKA} /></div>
        <div style={{ position: "absolute", left: 1460, top: 330 + Math.max(0, 14 - f) * 6, width: 60, height: 160, borderRadius: 30, background: "linear-gradient(90deg,#c99b7b,#e2b898)", opacity: f < 30 ? 1 : lin(f, 30, 40, 1, 0) }} />
        <Cap t="HOKA Rocket X 3 · 메타로커 (Meta-Rocker)" color={BRC.HOKA} />
        <Vignette k={0.55} />
        <TempTag kind="실물 촬영" text="작업대 위 신발을 톡 누르면 앞뒤로 흔들림" />
      </AbsoluteFill>); };
    return <L />;
  },
  28: (d) => (
    <AbsoluteFill>
      <RunScene d={d} theme="sunset" dark slow tag="앞발로 굴러 나가는 착지 슬로모션" />
      <Cap t="Saucony · SPEEDROLL" color={BRC.Saucony} />
    </AbsoluteFill>
  ),
  29: (d) => {
    const DROP = [["adidas", "4mm"], ["ASICS", "5mm"], ["HOKA", "7mm"], ["NIKE", "8mm"], ["New Balance", "8mm"], ["Saucony", "8mm"]];
    return (
      <AbsoluteFill style={{ background: DARK, fontFamily: FONT }}>
        <Grid op={0.35} />
        <div style={{ position: "absolute", left: 420, top: 220 }}>
          <svg width={1080} height={450} viewBox="-12 -140 424 176" style={{ overflow: "visible" }}>
            <path d={UPPER} fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.6)" strokeWidth={1.5} /><path d={MID} fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.6)" strokeWidth={1.5} />
            <Draw d="M12,8 L12,-52" at={10} dur={14} w={3} len={80} /><Draw d="M380,8 L380,-44" at={18} dur={14} w={3} len={80} />
            <Draw d="M-10,-52 L400,-44" at={28} dur={20} w={1.5} len={420} stroke="#ffd86b" />
          </svg>
        </div>
        <Label x={360} y={330} t="뒤꿈치" at={14} color="#ff8a70" size={36} />
        <Label x={1580} y={420} t="앞발" at={22} color="#ff8a70" size={36} />
        <Label x={960} y={130} t="드롭 = 뒤꿈치와 앞발의 높이 차이" at={30} size={44} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", gap: 22 }}>
          {DROP.map(([n, v], i) => { const k = (useCurrentFrame() - 45 - i * 6) > 0 ? 1 : 0; return (
            <div key={i} style={{ padding: "14px 24px", borderRadius: 16, background: "rgba(255,255,255,0.07)", border: `2.5px solid ${BRC[n]}`, color: "#fff", textAlign: "center", opacity: k }}>
              <div style={{ fontSize: 24, fontWeight: 700, opacity: 0.8 }}>{n}</div><div style={{ fontSize: 44, fontWeight: 800 }}>{v}</div>
            </div>); })}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 920, textAlign: "center", color: "rgba(255,255,255,0.5)", fontSize: 22 }}>공식 발표 기준 · 브랜드순 (크기순 정렬 아님)</div>
      </AbsoluteFill>
    );
  },
  30: (d) => (
    <AbsoluteFill>
      <RunScene d={d} theme="start" tag="출발선에 선 다양한 러너들의 발 (로우앵글)" />
      <QCard n={4} t={QS[3]} at={4} />
    </AbsoluteFill>
  ),
  31: (d) => (
    <Studio d={d} tag="메타스피드 스카이·엣지 실물 나란히">
      <div style={{ position: "absolute", left: 958, top: 0, width: 4, height: 1080, background: "rgba(255,255,255,0.7)" }} />
      <Pos x={110} y={420}><Shoe w={740} accent={BRC.ASICS} /></Pos>
      <Pos x={1070} y={420}><Shoe w={740} accent={BRC.ASICS} /></Pos>
      <Label x={480} y={200} t="Metaspeed SKY" sub="보폭형 — 성큼성큼" />
      <Label x={1440} y={200} t="Metaspeed EDGE" sub="회전수형 — 잰걸음" at={18} />
    </Studio>
  ),
  32: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); return (
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#7395bd 0%,#ecd0a6 55%,#3a3c42 55.2%,#1d1e22 100%)", overflow: "hidden", fontFamily: FONT }}>
        <div style={{ position: "absolute", left: 958, top: 0, width: 4, height: 1080, background: "#fff" }} />
        <Stick x={480} y={590} s={1.6} />
        <Stick x={1440} y={590} s={1.4} />
        {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 120 + i * 300, top: 800, opacity: f > 10 + i * 10 ? 1 : 0, transform: "rotate(-90deg)" }}><Sole w={160} fill="#55585f" /></div>)}
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 1010 + i * 150, top: 800, opacity: f > 6 + i * 5 ? 1 : 0, transform: "rotate(-90deg)" }}><Sole w={160} fill="#55585f" /></div>)}
        <div style={{ position: "absolute", left: 140, top: 960, width: lin(f, 10, 40, 0, 640), height: 4, background: "#ff6a4d" }} />
        <div style={{ position: "absolute", left: 1030, top: 960, width: lin(f, 6, 36, 0, 760), height: 4, background: "#ff6a4d" }} />
        <Label x={480} y={130} t="SKY 러너" sub="보폭을 넓게" />
        <Label x={1440} y={130} t="EDGE 러너" sub="회전을 빠르게" at={16} />
        <TempTag kind="AI 영상" text="두 러너의 발 — 보폭 vs 잰걸음" />
      </AbsoluteFill>); };
    return <L />;
  },
  33: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const w = lin(f, 20, 60, 1, 1.32); return (
      <AbsoluteFill style={{ background: DARK, fontFamily: FONT }}>
        <Grid op={0.35} />
        <div style={{ position: "absolute", left: 420, top: 220 }}><Foot w={300} /></div>
        <div style={{ position: "absolute", left: 1150, top: 220 }}><Foot w={300} wide={w} stroke="#ff8a70" /></div>
        <Label x={570} y={880} t="표준" />
        <Label x={1300} y={880} t="넓은 발볼 2E" color="#ff8a70" />
        <Cap t="New Balance SC Elite v6 · 2E(넓은 발볼) 출시" color={BRC["New Balance"]} />
      </AbsoluteFill>); };
    return <L />;
  },
  34: (d) => (
    <AbsoluteFill>
      <RunScene d={d} theme="corner" tag="곡선 코스를 도는 러너의 발 (코너링)" />
      <div style={{ position: "absolute", right: 60, bottom: 160, color: "rgba(255,255,255,0.75)", fontSize: 24, fontFamily: FONT, fontWeight: 600 }}>출처: RUN(Outside) · Find My Footwear 리뷰</div>
    </AbsoluteFill>
  ),
  35: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const fz = f > 40; return (
      <Studio d={d} tag="아디다스 에보 3 제품 사진">
        <Pos x={260} y={380}><Shoe w={1000} accent={BRC.adidas} /></Pos>
        <Feather x={1250} y={fz ? 200 : 60 + f * 3.5} s={1.4} r={fz ? 18 : 18 + f * 0.6} />
        <Feather x={1500} y={fz ? 130 : f * 3} s={0.9} r={-10} />
        {fz && <div style={{ position: "absolute", inset: 28, border: "6px solid #ff5a4a" }} />}
        {fz && <div style={{ position: "absolute", right: 110, top: 760, textAlign: "right", color: "#fff" }}><div style={{ fontSize: 44, fontWeight: 800 }}>adidas Adios Pro Evo 3</div><div style={{ fontSize: 40, fontWeight: 700, marginTop: 8 }}>97g · 599,000원 · 한정판</div></div>}
      </Studio>); };
    return <L />;
  },
  36: (d) => {
    const WT = [["208g", "US10"], ["약 177g", "US9"], ["170g", "US9"], ["226g", "US10"], ["198g", "US9.5"], ["207g", "—"]];
    const L: React.FC = () => { const f = useCurrentFrame(); return (
      <AbsoluteFill style={{ background: DARK, fontFamily: FONT }}>
        {BRANDS.map((b, i) => { const x = 330 + (i % 3) * 630, y = 380 + Math.floor(i / 3) * 400; const k = lin(f, 8 + i * 5, 20 + i * 5, 0, 1, out3); return (
          <div key={i} style={{ position: "absolute", left: x - 200, top: y - 160, width: 400, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
            <div style={{ marginLeft: 50 }}><Shoe w={300} accent={b.color} /></div>
            <div style={{ margin: "-6px auto 0", width: 300, height: 70, borderRadius: 14, background: "#2a2d33", border: "2px solid #555", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, fontWeight: 800 }}>{WT[i][0]}</div>
            <div style={{ textAlign: "center", color: "rgba(255,255,255,0.7)", fontSize: 24, marginTop: 8, fontWeight: 600 }}>{b.name} · 기준 {WT[i][1]}</div>
          </div>); })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", color: "#ff8a70", fontSize: 34, fontWeight: 800 }}>공표 무게 — 기준 사이즈가 달라 직접 비교 불가</div>
      </AbsoluteFill>); };
    return <L />;
  },
  37: (d) => {
    const COLS = ["폼", "플레이트", "형상", "맞춤"];
    const VAL = [["ZoomX + 에어", "한 장 판", "로커", "—"], ["Lightstrike Pro", "ENERGYRIM", "—", "—"], ["FF LEAP/TURBO", "한 장 판", "—", "SKY·EDGE"], ["PEBA 2층", "한 장 판", "메타로커", "안정감"], ["Infinion", "한 장 판", "—", "2E"], ["PWRRUN HG+PB", "홈 낸 판", "스피드롤", "—"]];
    const L: React.FC = () => { const f = useCurrentFrame(); return (
      <AbsoluteFill style={{ background: DARK, fontFamily: FONT }}>
        <div style={{ position: "absolute", left: 160, top: 120, width: 1600, transform: `scale(${lin(f, d - 20, d, 1, 0.85)})`, opacity: lin(f, d - 10, d, 1, 0) }}>
          <div style={{ display: "grid", gridTemplateColumns: "300px repeat(4, 1fr)", gap: 10 }}>
            <div />
            {COLS.map((c, i) => <div key={i} style={{ color: "#ff8a70", fontSize: 34, fontWeight: 800, textAlign: "center", padding: 10, opacity: lin(f, 4 + i * 8, 12 + i * 8, 0, 1) }}>{c}</div>)}
            {BRANDS.map((b, j) => (
              <React.Fragment key={j}>
                <div style={{ color: "#fff", fontSize: 30, fontWeight: 800, padding: "18px 10px", borderLeft: `6px solid ${b.color}` }}>{b.name}</div>
                {VAL[j].map((v, i) => <div key={i} style={{ background: "rgba(255,255,255,0.06)", borderRadius: 10, color: "#fff", fontSize: 26, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", opacity: lin(f, 10 + i * 10 + j * 2, 18 + i * 10 + j * 2, 0, 1) }}>{v}</div>)}
              </React.Fragment>
            ))}
          </div>
          <div style={{ textAlign: "center", color: "rgba(255,255,255,0.5)", fontSize: 22, marginTop: 20 }}>키워드 정리 · 점수 없음 (내용 확인 필요)</div>
        </div>
      </AbsoluteFill>); };
    return <L />;
  },
  38: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); return (
      <Studio d={d} tag="매장에서 발 길이·발볼을 재는 손 (탑뷰)" bg="linear-gradient(180deg,#d9d4ca,#c4bdb0)">
        <div style={{ position: "absolute", left: 610, top: 80, width: 700, height: 920, borderRadius: 26, background: "#f4f1ea", boxShadow: "0 20px 40px rgba(0,0,0,0.25)" }}>
          {Array.from({ length: 18 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, top: 40 + i * 48, width: i % 2 ? 30 : 60, height: 3, background: "#555" }} />)}
        </div>
        <div style={{ position: "absolute", left: 810, top: 140 }}><Foot w={300} stroke="#333" /></div>
        <div style={{ position: "absolute", left: 830, top: 470, width: lin(f, 10, 40, 0, 270), height: 6, background: "#e0503a" }} />
        <Label x={960} y={410} t="발볼" color="#e0503a" at={30} size={36} />
      </Studio>); };
    return <L />;
  },
  39: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const k = lin(f, 0, 40, 1, 0.4); const sat = lin(f, 20, d, 1, 0); return (
      <AbsoluteFill style={{ background: "#0b0b0c", filter: `saturate(${sat})`, overflow: "hidden", fontFamily: FONT }}>
        <div style={{ position: "absolute", left: -200 + ((f * 28) % 300), top: 300, width: 2600, height: 480, background: "#1c1a18", display: "flex", alignItems: "center", gap: 40, paddingLeft: 40 }}>
          {Array.from({ length: 7 }, (_, i) => <div key={i} style={{ width: 380, height: 320, background: i === 3 ? "#d7d2c6" : "#3a3631", border: "4px solid #000" }} />)}
        </div>
        {[0, 1].map((r) => <div key={r} style={{ position: "absolute", left: 0, right: 0, top: r ? 740 : 310, height: 24, backgroundImage: "repeating-linear-gradient(90deg,#eee 0 26px,transparent 26px 50px)", backgroundPosition: `${f * 28}px 0` }} />)}
        <div style={{ position: "absolute", left: "50%", top: "50%", width: 1200 * k, height: 650 * k, transform: "translate(-50%,-50%)", background: "#f4f2ec", borderRadius: 12, opacity: lin(f, 30, 45, 1, 0), display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 8, padding: 20 * k }}>
          {Array.from({ length: 35 }, (_, i) => <div key={i} style={{ background: i % 5 === 0 ? "#ccc" : "#e4e1d9", borderRadius: 6 }} />)}
        </div>
        <div style={{ position: "absolute", right: 80, top: 110 }}><Slip t="◀◀ REWIND" seed={9} size={44} bg="#d8392b" color="#fff4e6" rot={2} /></div>
      </AbsoluteFill>); };
    return <L />;
  },
  40: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const m = f > 45; return (
      <AbsoluteFill style={{ overflow: "hidden", fontFamily: FONT }}>
        {!m ? <RunScene d={d} theme="sunset" dark slow tag="현대 레이싱화 착지 → 같은 구도 맨발 착지" />
          : <AbsoluteFill style={{ filter: "sepia(0.9) grayscale(0.4)" }}>
            <Sepia /><div style={{ position: "absolute", left: 0, right: 0, top: 760, height: 4, background: "#5b4a33" }} />
            <div style={{ position: "absolute", left: 470, top: 240, width: 150, height: 520, background: "#6b5a40", borderRadius: 40, transform: "rotate(6deg)" }} />
            <svg width={900} height={300} style={{ position: "absolute", left: 360, top: 620 }} viewBox="0 -150 600 200"><path d="M0,0 C-10,-60 20,-130 60,-140 L130,-136 C220,-90 400,-50 470,-20 C500,-4 470,10 420,8 L30,8 C10,8 0,4 0,0Z" fill="#7b6748" /></svg>
            <Grain op={0.3} />
            <TempTag kind="아카이브 사진" text="1960 로마 올림픽 — 맨발 착지" />
          </AbsoluteFill>}
        {m && <Cap t="1960 로마 올림픽" at={47} />}
      </AbsoluteFill>); };
    return <L />;
  },
  41: (d) => (
    <AbsoluteFill>
      <Archive d={d} tag="아베베 비킬라 1960 (사진 출처·라이선스 확인)"><Stick x={760} y={820} s={3.2} c="#5a4a34" /><Stick x={1150} y={830} s={2.4} c="#7a6a50" o={0.6} /></Archive>
      <Cap t="아베베 비킬라 · 2:15:16 (당시 세계 최고 기록)" at={14} />
    </AbsoluteFill>
  ),
  42: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const sx = lin(f, 0, 25, 1200, 0, out3); return (
      <AbsoluteFill style={{ background: "#14110d", fontFamily: FONT, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 170, height: 680, background: "#2b241b" }} />
        {[0, 1].map((r) => <div key={r} style={{ position: "absolute", left: 0, right: 0, top: r ? 806 : 186, height: 26, backgroundImage: "repeating-linear-gradient(90deg,#e8dcc4 0 30px,transparent 30px 56px)" }} />)}
        {[0, 1].map((i) => (
          <div key={i} style={{ position: "absolute", left: 100 + i * 880 + (i ? sx : 0), top: 240, width: 840, height: 540, overflow: "hidden", filter: "sepia(0.9)" }}>
            <Sepia /><Stick x={420} y={500} s={2.2} c="#5a4a34" /><Grain op={0.25} />
            <div style={{ position: "absolute", left: 24, top: 18, color: "#3a2e1e", fontSize: 40, fontWeight: 800 }}>{i ? "1964 도쿄 · 신발" : "1960 로마 · 맨발"}</div>
            <div style={{ position: "absolute", right: 24, bottom: 18, color: "#3a2e1e", fontSize: 44, fontWeight: 800 }}>{i ? "2:12:11" : "2:15:16"}</div>
          </div>
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center", color: "#ffb4a0", fontSize: 30, fontWeight: 700 }}>※ 기록 차이는 신발만의 효과가 아닙니다</div>
        <TempTag kind="아카이브 사진" text="1960 · 1964 올림픽 사진 (라이선스 확인)" />
      </AbsoluteFill>); };
    return <L />;
  },
  43: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const open = lin(f, 15, 60, 0, 1); return (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #f3e6cf 0%, #b49a74 100%)", fontFamily: FONT, overflow: "hidden", filter: "sepia(0.3)" }}>
        <div style={{ position: "absolute", left: 560, top: 560, width: 800, height: 320, borderRadius: 30, background: "#8a8f96", boxShadow: "0 30px 50px rgba(0,0,0,0.35)", display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 14, padding: 34 }}>
          {Array.from({ length: 18 }, (_, i) => <div key={i} style={{ background: "#c9b48f", borderRadius: 6, boxShadow: "inset 0 4px 8px rgba(0,0,0,0.35)" }} />)}
        </div>
        <div style={{ position: "absolute", left: 560, top: 560, width: 800, height: 320, borderRadius: 30, background: "linear-gradient(180deg,#a7acb3,#7e838a)", transformOrigin: "top", transform: `perspective(1400px) rotateX(${open * 110}deg)` }} />
        <Grain op={0.2} />
        <Cap t="빌 바우어만 · 육상 코치, 나이키 공동창업자 · 1970년대 초 (재현 영상)" at={10} size={32} />
        <TempTag kind="AI 영상" text="레트로 부엌 — 와플 기계 뚜껑이 열림 (손·기계만)" />
      </AbsoluteFill>); };
    return <L />;
  },
  44: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const m = lin(f, 30, 60, 0, 1); return (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #2a2520 0%, #0c0b0a 75%)", fontFamily: FONT }}>
        <div style={{ position: "absolute", left: 560, top: 300, width: 800, height: 400, display: "grid", gridTemplateColumns: "repeat(8,1fr)", gap: 16, opacity: 1 - m }}>
          {Array.from({ length: 32 }, (_, i) => <div key={i} style={{ background: "#c9b48f", borderRadius: 8 }} />)}
        </div>
        <div style={{ position: "absolute", left: 460, top: 330, opacity: m }}><Sole w={1000} waffle fill="#3a3530" /></div>
        <Label x={960} y={820} t={m < 0.5 ? "와플 격자" : "와플 밑창"} at={0} />
        <TempTag kind="아카이브 사진" text="와플 밑창 사진 (출처 표기)" />
      </AbsoluteFill>); };
    return <L />;
  },
  45: (d) => (
    <AbsoluteFill style={{ background: "#d9d4c8", fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 460, top: 60, width: 1000, height: 960, background: "#fbfaf6", boxShadow: "0 20px 50px rgba(0,0,0,0.25)" }}>
        <div style={{ textAlign: "center", marginTop: 50, fontSize: 48, fontWeight: 800, color: "#222", fontFamily: "serif" }}>US 3,793,750 · 1974</div>
        <svg width={1000} height={700} style={{ position: "absolute", top: 200 }} viewBox="-60 -150 540 300">
          <Draw d={SOLE_TOP} at={8} dur={50} stroke="#222" w={2} len={1300} />
          {Array.from({ length: 10 }, (_, i) => [-40, -10, 20].map((j) => <Draw key={`${i}${j}`} d={`M${40 + i * 33},${j} l18,0 l0,18 l-18,0 z`} at={40 + i * 3} dur={10} stroke="#222" w={1.5} len={80} />))}
        </svg>
      </div>
      <TempTag kind="자료 이미지" text="미국 특허 도면 (공개 자료)" />
    </AbsoluteFill>
  ),
  46: (d) => (
    <AbsoluteFill>
      <Archive d={d} kb={false} tag="1978 나이키 에어 테일윈드 사진 (라이선스 확인)"><div style={{ position: "absolute", left: 300, top: 300 }}><Shoe w={900} /></div></Archive>
      <div style={{ position: "absolute", left: 1180, top: 560, width: 560, height: 280, borderRadius: 24, background: "rgba(10,12,16,0.85)", border: "2px solid rgba(255,255,255,0.3)" }}>
        <div style={{ position: "absolute", left: 60, top: 90, width: 440, height: 90, borderRadius: "50%", background: "rgba(180,220,255,0.7)", border: "3px solid #9fd0ff" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, textAlign: "center", color: "#fff", fontSize: 28, fontWeight: 700, fontFamily: FONT }}>에어 유닛 단면 (개념도)</div>
      </div>
      <Cap t="1978 · Nike Air (Tailwind)" at={10} />
    </AbsoluteFill>
  ),
  47: (d) => {
    const NODES = [["맨발", "1960"], ["와플", "1974"], ["에어", "1978"], ["젤", "1986 ASICS GEL"]];
    const L: React.FC = () => { const f = useCurrentFrame(); const end = lin(f, 70, 110, 0, 1); return (
      <AbsoluteFill style={{ background: DARK, fontFamily: FONT }}>
        <div style={{ position: "absolute", left: 140, top: 538, width: lin(f, 0, 70, 0, 1200), height: 4, background: "#fff" }} />
        {NODES.map(([n, y], i) => { const k = lin(f, 6 + i * 15, 16 + i * 15, 0, 1, out3); return (
          <div key={i} style={{ position: "absolute", left: 180 + i * 320, top: 520, opacity: k, transform: `scale(${k})` }}>
            <div style={{ width: 40, height: 40, borderRadius: 20, background: "#fff" }} />
            <div style={{ position: "absolute", left: 20, top: -110, transform: "translateX(-50%)", color: "#fff", fontSize: 44, fontWeight: 800, whiteSpace: "nowrap" }}>{n}</div>
            <div style={{ position: "absolute", left: 20, top: 70, transform: "translateX(-50%)", color: "rgba(255,255,255,0.6)", fontSize: 26, fontWeight: 600, whiteSpace: "nowrap" }}>{y}</div>
          </div>); })}
        <div style={{ position: "absolute", left: 1400, top: 440, opacity: end, transform: `scale(${0.6 + end * 0.4})` }}><Plate w={420} /></div>
        <Label x={1610} y={640} t="카본 플레이트" sub="2010년대 후반" at={80} color="#ff8a70" />
      </AbsoluteFill>); };
    return <L />;
  },
  48: (d) => <Exploded d={d} icons={false} orbit={120} />,
  49: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const blur = lin(f, 0, 30, 8, 0); return (
      <Studio d={d} tag="반으로 자른 러닝화 단면 매크로" bg="#ece6d8">
        <div style={{ position: "absolute", inset: 0, filter: `blur(${blur}px)` }}>
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <path d="M0,260 C600,240 1300,240 1920,290 L1920,900 C1300,940 600,940 0,920Z" fill="#fff3da" stroke="#c9b48f" strokeWidth={6} />
            {Array.from({ length: 30 }, (_, i) => Array.from({ length: 9 }, (_, j) => <ellipse key={`${i}-${j}`} cx={i * 66 + (j % 2) * 33} cy={320 + j * 66} rx={26} ry={20} fill="none" stroke="#e2cfa6" strokeWidth={3} />))}
            <path d="M0,640 C600,620 1300,620 1920,600" stroke="#2b2f37" strokeWidth={26} fill="none" />
          </svg>
        </div>
      </Studio>); };
    return <L />;
  },
  50: (d) => (
    <AbsoluteFill style={{ background: DARK, fontFamily: FONT }}>
      {[["EVA", 46], ["TPU", 62], ["PEBA 계열", 82]].map(([n, c], i) => (
        <div key={i}>
          <Panel x={110 + i * 590} y={220} w={520} h={460}>
            <svg width={520} height={460}>{Array.from({ length: Math.ceil(520 / (c as number)) }, (_, x) => Array.from({ length: Math.ceil(460 / (c as number)) }, (_, y) => <circle key={`${x}-${y}`} cx={x * (c as number) + (c as number) / 2} cy={y * (c as number) + (c as number) / 2} r={(c as number) * 0.4} fill="none" stroke={["#9aa1ad", "#7fc4ff", "#7dffb0"][i]} strokeWidth={3} />))}</svg>
          </Panel>
          <Label x={370 + i * 590} y={720} t={n as string} at={8 + i * 12} />
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center", color: "rgba(255,255,255,0.7)", fontSize: 32, fontWeight: 700 }}>더 가볍고, 더 탄성 있게 (개념도)</div>
    </AbsoluteFill>
  ),
  51: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const c = 0.5 + 0.5 * Math.cos((f / 40) * Math.PI * 2); return (
      <AbsoluteFill style={{ background: DARK, fontFamily: FONT }}>
        <div style={{ position: "absolute", left: 360, top: 160, width: 1200, height: 160, borderRadius: 20, background: "#3a3d44", transform: `translateY(${(1 - c) * 140}px)` }} />
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {Array.from({ length: 14 }, (_, i) => Array.from({ length: 5 }, (_, j) => <ellipse key={`${i}-${j}`} cx={400 + i * 85} cy={420 + (j * 80) * (0.55 + 0.45 * c) + (1 - c) * 140} rx={36} ry={30 * (0.55 + 0.45 * c)} fill="rgba(127,196,255,0.15)" stroke="#7fc4ff" strokeWidth={3} />))}
        </svg>
        <Label x={960} y={880} t={c < 0.5 ? "눌림" : "복원 → 에너지 일부를 돌려줌"} at={0} />
      </AbsoluteFill>); };
    return <L />;
  },
  52: (d) => (
    <AbsoluteFill>
      <RunScene d={d} theme="sunset" dark slow tag="착지 순간 미드솔이 눌렸다 펴짐 (슬로모션)" />
      <BigChip t="반발력 = Energy Return" at={20} top={170} />
    </AbsoluteFill>
  ),
  53: (d) => (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #1a2a3a 0%, #05080c 75%)", fontFamily: FONT }}>
      <Cam d={d} x={[120, -120]}>
        <div style={{ position: "absolute", left: 260, top: 260 }}>
          <svg width={1400} height={580} viewBox="-12 -140 424 176" style={{ overflow: "visible" }}>
            <path d={UPPER} fill="rgba(120,180,255,0.06)" stroke="rgba(150,200,255,0.5)" strokeWidth={1.2} strokeDasharray="5 4" />
            <path d={MID} fill="rgba(120,180,255,0.1)" stroke="rgba(150,200,255,0.5)" strokeWidth={1.2} strokeDasharray="5 4" />
            <path d="M30,-22 C150,-18 280,-18 386,-34" stroke="#ff6a4d" strokeWidth={7} fill="none" style={{ filter: "drop-shadow(0 0 8px #ff6a4d)" }} />
          </svg>
        </div>
      </Cam>
      <Label x={960} y={150} t="카본 플레이트 = 폼을 잡아주는 뼈대" at={10} size={48} />
    </AbsoluteFill>
  ),
  54: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const t = lin(f, 15, d - 10, 0, 1); const x = 0.08 + t * 0.85; const cx = 240 + x * 1400; const cy = 820 - Math.pow(Math.max(0, x - 0.55), 2) * 600; return (
      <Studio d={d} tag="실물 측면 사진 위 밑창 곡선 드로잉">
        <div style={{ position: "absolute", left: 200, top: 330 }}>
          <svg width={1500} height={620} viewBox="-12 -140 424 176" style={{ overflow: "visible" }}>
            <path d={UPPER} fill="#eef0f3" stroke="#99a" strokeWidth={1} /><path d="M4,-54 C120,-48 300,-44 392,-46 C404,-30 396,-10 360,-2 C300,10 140,8 40,4 C14,2 0,-24 4,-54 Z" fill="#e3e0d8" stroke="#99a" strokeWidth={1} />
          </svg>
        </div>
        <svg width={1920} height={1080} style={{ position: "absolute" }}><path d="M260,830 C800,840 1200,830 1600,700" stroke="#ff6a4d" strokeWidth={6} strokeDasharray="16 10" fill="none" /><circle cx={cx} cy={cy} r={22} fill="#ff6a4d" /></svg>
        <Label x={960} y={150} t="앞으로 굴러가도록" at={10} size={48} />
      </Studio>); };
    return <L />;
  },
  55: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); return (
      <AbsoluteFill style={{ background: "#d9d4c8", fontFamily: FONT }}>
        <Cam d={d} s={[1, 1.15]} y={[0, -80]}>
          <div style={{ position: "absolute", left: 560, top: 60, width: 800, height: 1000, background: "#fbfaf6", boxShadow: "0 20px 50px rgba(0,0,0,0.25)", padding: 60 }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: "#222", lineHeight: 1.3, background: f > 20 ? "rgba(255,214,0,0.45)" : "none" }}>A Comparison of the Energetic Cost of Running in Marathon Racing Shoes</div>
            {Array.from({ length: 14 }, (_, i) => <div key={i} style={{ height: 12, marginTop: 22, width: `${90 - (i % 3) * 12}%`, background: i === 7 && f > 45 ? "rgba(255,214,0,0.7)" : "#cfccc4" }} />)}
          </div>
        </Cam>
        <Cap t="에너지 소모 평균 약 4% 감소 · Hoogkamer 외(2018), Sports Medicine · 참가자 18명" at={40} size={30} top={820} />
        <TempTag kind="자료 이미지" text="논문 첫 페이지 (인용)" />
      </AbsoluteFill>); };
    return <L />;
  },
  56: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const h1 = lin(f, 6, 30, 0, 560); const h2 = lin(f, 16, 40, 0, 538); return (
      <AbsoluteFill style={{ background: DARK, fontFamily: FONT }}>
        <div style={{ position: "absolute", left: 420, top: 860, width: 1080, height: 4, background: "#fff" }} />
        <div style={{ position: "absolute", left: 560, top: 860 - h1, width: 240, height: h1, background: "#8d939e", borderRadius: "10px 10px 0 0" }} />
        <div style={{ position: "absolute", left: 960, top: 860 - h2, width: 240, height: h2, background: "#ff6a4d", borderRadius: "10px 10px 0 0" }} />
        <Label x={680} y={240} t="100" at={30} size={56} /><Label x={1080} y={262} t="약 96" at={40} size={56} />
        <Label x={680} y={890} t="일반 신발" size={30} at={30} /><Label x={1080} y={890} t="카본 레이싱화" size={30} at={40} />
        <div style={{ position: "absolute", left: 1330, top: 420, color: "#ff8a70", fontSize: 96, fontWeight: 900, opacity: lin(f, 55, 65, 0, 1) }}>≠ 속도</div>
        <Cap t="에너지 4% ≠ 속도 4% · 개인차 있음" at={60} />
      </AbsoluteFill>); };
    return <L />;
  },
  57: (d) => (
    <Studio d={d} tag="역광으로 비치는 얇은 갑피 매크로" bg="radial-gradient(circle at 80% 15%, #fff3c4 0%, #e6d6b0 35%, #6b5a40 100%)">
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(45deg, rgba(60,50,30,0.35) 0 3px, transparent 3px 26px), repeating-linear-gradient(-45deg, rgba(60,50,30,0.35) 0 3px, transparent 3px 26px)" }} />
    </Studio>
  ),
  58: (d) => (
    <Studio d={d} tag="밑창 탑뷰 — 고무 붙은 부분만 색 마스킹">
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Sole w={1500} fill="#30333a" patches="#ff6a4d" /></AbsoluteFill>
      <Label x={560} y={820} t="고무" color="#ff8a70" at={20} /><Label x={1440} y={820} t="고무" color="#ff8a70" at={24} />
    </Studio>
  ),
  59: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const h = lin(f, 10, 40, 0, 1); return (
      <AbsoluteFill style={{ background: DARK, fontFamily: FONT }}>
        <Grid op={0.35} />
        <div style={{ position: "absolute", left: 160, top: 360 }}>
          <svg width={1100} height={460} viewBox="-12 -140 424 176" style={{ overflow: "visible" }}><path d={UPPER} fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.6)" strokeWidth={1.4} /><path d={MID} fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.6)" strokeWidth={1.4} /></svg>
        </div>
        <div style={{ position: "absolute", left: 1130, top: 730 - 150 * h, width: 70, height: 150 * h, border: "5px solid #ff6a4d", borderBottom: "none" }} />
        <div style={{ position: "absolute", left: 1230, top: 600, color: "#ff8a70", fontSize: 72, fontWeight: 900, opacity: h }}>≤ 40mm</div>
        <div style={{ position: "absolute", left: 1300, top: 130, width: 480, height: 380, background: "#fbfaf6", borderRadius: 8, padding: 30, opacity: lin(f, 30, 45, 0, 1) }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#222" }}>World Athletics · 2020</div>
          {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ height: 10, marginTop: 22, background: i === 2 ? "rgba(255,214,0,0.8)" : "#cfccc4" }} />)}
        </div>
        <Cap t="도로 경기 밑창 두께 최대 40mm · World Athletics 2020 규정" at={20} />
      </AbsoluteFill>); };
    return <L />;
  },
  60: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const r = lin(f, 0, d, -20, 20); return (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 70%, #2a2d33 0%, #000 70%)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 660, top: -100, width: 600, height: 1000, background: "linear-gradient(180deg, rgba(255,240,200,0) 0%, rgba(255,240,200,0.2) 100%)", clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)" }} />
        <div style={{ position: "absolute", left: 560, top: 820, width: 800, height: 110, borderRadius: "50%", background: "#24262b", border: "2px solid #3a3d44" }} />
        <div style={{ position: "absolute", left: 560, top: 520, transform: `perspective(1400px) rotateY(${r}deg)` }}><Shoe w={800} dark rim="#ffd9a0" /></div>
        <Vignette k={0.6} />
        <TempTag kind="AI 영상" text="어두운 스튜디오, 회전하는 레이싱화 (로고 없음)" />
      </AbsoluteFill>); };
    return <L />;
  },
  61: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const pulse = 1 + 0.025 * Math.max(0, Math.sin((f / 30) * Math.PI * 2 * 1.1)) ** 8; return (
      <AbsoluteFill style={{ background: "#050506", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
        <div style={{ color: "#fff", fontSize: 300, fontWeight: 800, letterSpacing: 6, transform: `scale(${pulse})`, fontVariantNumeric: "tabular-nums" }}>2:00:00</div>
        <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 34, fontWeight: 600, marginTop: 10 }}>마라톤 2시간</div>
      </AbsoluteFill>); };
    return <L />;
  },
  62: (d) => (
    <AbsoluteFill><RaceShot d={d} clock="2:00:25" /><Cap t="2017 브레이킹2 (몬차) · 2:00:25 · 비공인" at={10} /></AbsoluteFill>
  ),
  63: (d) => (
    <AbsoluteFill><RaceShot d={d} clock="1:59:40" freeze arms /><Cap t="2019 빈 · 1:59:40 · 페이스메이커 교대 등 특별 조건 → 비공인" at={10} size={32} /></AbsoluteFill>
  ),
  64: (d) => (
    <AbsoluteFill><RaceShot d={d} clock="2:00:35" /><Cap t="2023 시카고 · 켈빈 킵툼 · 2:00:35 · 당시 세계기록" at={10} /></AbsoluteFill>
  ),
  65: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const k = Math.floor(f / 18) % 3; return (
      <AbsoluteFill style={{ background: "#000", fontFamily: FONT }}>
        {k === 0 && <RunScene d={d} theme="sunset" dark tag="결승 직전 — 발 · 관중 · 시계 교차편집" />}
        {k === 1 && <AbsoluteFill><Bokeh pan={f * 3} />{Array.from({ length: 16 }, (_, i) => <div key={i} style={{ position: "absolute", left: 60 + i * 120, top: 600 + (i % 3) * 40, width: 90, height: 90, borderRadius: 45, background: "#05070b" }} />)}<TempTag kind="경기 사진" text="관중" /></AbsoluteFill>}
        {k === 2 && <AbsoluteFill><Bokeh pan={0} /><Clock t={`1:59:${String(Math.min(29, 10 + Math.floor(f / 6))).padStart(2, "0")}`} size={260} y="50%" /></AbsoluteFill>}
        <Cap t="2026.4.26 런던 마라톤 · 사바스찬 사웨" at={6} />
      </AbsoluteFill>); };
    return <L />;
  },
  66: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const stop = 24; const sec = f < stop ? 26 + Math.floor((f / stop) * 4) : 30; const punch = f >= stop ? 1 + 0.15 * Math.exp(-(f - stop) / 5) : 1; const flash = f >= stop + 15 ? Math.exp(-(f - stop - 15) / 5) * 0.8 : 0; return (
      <AbsoluteFill style={{ background: "#050506", fontFamily: FONT }}>
        <Clock t={`1:59:${String(sec).padStart(2, "0")}`} size={280} y="42%" scale={punch} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center", color: "#fff", opacity: lin(f, stop + 16, stop + 26, 0, 1) }}>
          <div style={{ fontSize: 52, fontWeight: 800 }}>세계육상연맹 공인 세계기록</div>
          <div style={{ fontSize: 32, fontWeight: 600, opacity: 0.7, marginTop: 10 }}>같은 대회 2위 케젤차 1:59:41</div>
        </div>
        <AbsoluteFill style={{ background: `rgba(255,255,255,${flash})` }} />
      </AbsoluteFill>); };
    return <L />;
  },
  67: (d) => (
    <Studio d={d} tag="03장의 에보 3 사진 재등장 (복선 회수)">
      <Pos x={260} y={380}><Shoe w={1000} accent={BRC.adidas} /></Pos>
      <Feather x={1300} y={200} s={1.2} r={18} />
      <Cap t="adidas Adios Pro Evo 3 · 97g" color={BRC.adidas} />
    </Studio>
  ),
  68: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const g = lin(f, 40, 100, 0, 1); return (
      <AbsoluteFill style={{ overflow: "hidden", fontFamily: FONT }}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#2a3550 0%,#d8915a 55%,#3a2d28 55.2%,#17141a 100%)" }} />
        <div style={{ position: "absolute", left: 1300, top: 420, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, #ffe4b0 0%, rgba(255,190,110,0) 70%)" }} />
        <svg width={1920} height={1080} style={{ position: "absolute" }}><path d="M700,1080 L940,594 L980,594 L1220,1080" stroke="rgba(255,255,255,0.3)" strokeWidth={4} fill="none" /></svg>
        <Stick x={960} y={760 - f * 0.4} s={0.9 - f * 0.002} c="#0c0a0e" />
        <div style={{ position: "absolute", left: 1920 - (1920 - 400) * g - 520 * (1 - g), top: 60 + (1 - g) * 600, width: 520 + 1000 * g, height: 300 + 640 * g, overflow: "hidden", borderRadius: 16 * (1 - g), border: g < 1 ? "4px solid #fff" : "none", opacity: g > 0 ? 1 : 0, background: "linear-gradient(180deg,#5b4c40,#2a221d)" }}>
          <div style={{ position: "absolute", left: "10%", top: "20%", width: "80%" }}><Shoe w={900 * (0.5 + g * 0.5)} dirt /></div>
        </div>
        <Vignette k={0.5} />
        <TempTag kind="AI 영상" text="해 질 녘 훈련하는 러너 → 흙 묻은 신발 클로즈업" />
      </AbsoluteFill>); };
    return <L />;
  },
  69: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const y = lin(f, 0, 30, -500, 0, out3); return (
      <AbsoluteFill style={{ overflow: "hidden", fontFamily: FONT }}>
        <Wood />
        <div style={{ position: "absolute", left: 560, top: 420 + y, filter: "drop-shadow(0 30px 30px rgba(0,0,0,0.4))" }}><Sole w={800} fill="#d8d2c6" color="#6f5b44" /></div>
        {[[700, 470], [900, 560], [1100, 450], [1250, 520]].map(([x, yy], i) => <div key={i} style={{ position: "absolute", left: x, top: yy + y, width: 26, height: 26, borderRadius: 13, background: "#6f5b44" }} />)}
        <TempTag kind="실물 촬영" text="슈크림 작업대 탑뷰 — 오염된 레이싱화를 내려놓는 손" />
      </AbsoluteFill>); };
    return <L />;
  },
  70: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return (
      <IconStage>
        <div style={{ position: "absolute", left: 0, right: 0, top: 170, textAlign: "center", fontSize: 150, fontWeight: 900, color: "#16181c", letterSpacing: 8, opacity: lin(f, 0, 12, 0, 1) }}>최소세탁</div>
        {[0, 1, 2].map((i) => { const sp = spring({ frame: f - 20 - i * 8, fps, config: { damping: 13 } }); return <div key={i} style={{ position: "absolute", left: 330 + i * 450, top: 470, width: 360, height: 380, borderRadius: 26, border: "4px dashed #8a8478", transform: `scale(${sp})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 120, fontWeight: 900, color: "#c4bdb0" }}>{i + 1}</div>; })}
      </IconStage>); };
    return <L />;
  },
  71: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const fade = lin(f, 20, 50, 1, 0); return (
      <IconStage>
        {[[300, 300], [520, 640], [760, 260], [1200, 300], [1420, 600], [1640, 280], [640, 820], [1300, 840]].map(([x, y], i) => <Drop key={i} x={x} y={y} s={1} o={fade} />)}
        <Drop x={960} y={500} s={lin(f, 20, 50, 1, 2.6)} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 830, textAlign: "center", fontSize: 90, fontWeight: 900, color: "#16181c", opacity: lin(f, 40, 52, 0, 1) }}>① 최소 물</div>
      </IconStage>); };
    return <L />;
  },
  72: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const y = lin(f, 0, 30, 200, 560, Easing.in(Easing.quad)); const rip = lin(f, 30, 80, 0, 1); return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Wood />
        {f < 32 && <Drop x={960} y={y} s={1.4} />}
        {f >= 30 && [0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 960, top: 640, width: 200 + rip * 600 + i * 120, height: (200 + rip * 600 + i * 120) * 0.25, transform: "translate(-50%,-50%)", borderRadius: "50%", border: `3px solid rgba(180,220,255,${(1 - rip) * 0.8})` }} />)}
        <TempTag kind="실물 촬영" text="작업대 위 물방울 매크로 (세탁 과정 묘사 없음)" />
      </AbsoluteFill>); };
    return <L />;
  },
  73: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const y = lin(f, 15, 50, 300, 620, Easing.in(Easing.quad)); return (
      <AbsoluteFill style={{ overflow: "hidden", fontFamily: FONT }}>
        <Wood />
        <div style={{ position: "absolute", left: 820, top: -40, width: 280, height: 250, borderRadius: 40, background: "linear-gradient(90deg,#e9f5ea,#cfe6d2)", border: "3px solid #8fbf96" }} />
        <div style={{ position: "absolute", left: 930, top: 200, width: 60, height: 60, background: "#cfe6d2", border: "3px solid #8fbf96" }} />
        {f >= 15 && f < 52 && <Drop x={960} y={y} s={0.8} c="#3aa860" />}
        <div style={{ position: "absolute", left: 0, right: 0, top: 830, textAlign: "center", fontSize: 90, fontWeight: 900, color: "#fff", textShadow: "0 4px 16px rgba(0,0,0,0.6)", opacity: lin(f, 40, 52, 0, 1) }}>② 최소 세제</div>
        <TempTag kind="실물 촬영" text="세제 한 방울이 떨어지는 매크로 (탑뷰)" />
      </AbsoluteFill>); };
    return <L />;
  },
  74: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const s = lin(f, 25, 70, 2.2, 1.1); return (
      <IconStage>
        <Drop x={620} y={460} s={s} c="#3aa860" />
        <Drop x={1300} y={460} s={s} />
        <div style={{ position: "absolute", left: 860, top: 430, fontSize: 90, color: "#e0503a", fontWeight: 900 }}>→</div>
        <Label x={620} y={700} t="세제 ↓" color="#16181c" size={64} at={10} />
        <Label x={1300} y={700} t="헹굼 물 ↓" color="#16181c" size={64} at={30} />
      </IconStage>); };
    return <L />;
  },
  75: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const blur = lin(f, 0, 30, 10, 0); return (
      <Studio d={d} tag="깨끗해진 신발 표면 매크로 (과정 묘사 없음)" bg="linear-gradient(160deg,#f7f7f5,#d9dbe0)">
        <AbsoluteFill style={{ filter: `blur(${blur}px)`, backgroundImage: "repeating-linear-gradient(45deg, rgba(150,160,175,0.35) 0 3px, transparent 3px 26px), repeating-linear-gradient(-45deg, rgba(150,160,175,0.35) 0 3px, transparent 3px 26px)" }} />
        {[[700, 420, 1.6], [1200, 620, 1.1], [1500, 360, 0.8]].map(([x, y, s], i) => <div key={i} style={{ position: "absolute", left: x, top: y, fontSize: 90 * s, color: "#fff", textShadow: "0 0 20px #fff", opacity: 0.5 + 0.5 * Math.sin((f + i * 10) / 6) }}>✦</div>)}
      </Studio>); };
    return <L />;
  },
  76: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const lv = lin(f, 10, 50, 0.8, 0.2); return (
      <IconStage>
        <div style={{ position: "absolute", left: 780, top: 180, width: 80, height: 480, borderRadius: 40, background: "#fff", border: "6px solid #16181c" }} />
        <div style={{ position: "absolute", left: 798, top: 180 + 480 * (1 - lv), width: 44, height: 480 * lv, background: "#e0503a", borderRadius: 22 }} />
        <div style={{ position: "absolute", left: 760, top: 620, width: 120, height: 120, borderRadius: 60, background: "#e0503a", border: "6px solid #16181c" }} />
        {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 1020 + i * 110, top: 330, width: 14, height: 220, borderRadius: 7, background: "#e0503a", opacity: lin(f, 30, 50, 0.6, 0) }} />)}
        <div style={{ position: "absolute", left: 0, right: 0, top: 830, textAlign: "center", fontSize: 90, fontWeight: 900, color: "#16181c", opacity: lin(f, 30, 42, 0, 1) }}>③ 최소 건조</div>
      </IconStage>); };
    return <L />;
  },
  77: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const sway = Math.sin(f / 18) * 14; return (
      <Studio d={d} kind="AI 영상" tag="그늘진 창가, 커튼이 살랑임 (공간만)" bg="#cfc6b6">
        <div style={{ position: "absolute", left: 560, top: 110, width: 800, height: 820, background: "linear-gradient(180deg,#fff9e6,#f1e4c2)", border: "16px solid #f5f1e8" }}>
          <div style={{ position: "absolute", left: 392, top: 0, width: 16, height: 820, background: "#f5f1e8" }} />
          <div style={{ position: "absolute", left: 0, top: 400, width: 800, height: 16, background: "#f5f1e8" }} />
        </div>
        <div style={{ position: "absolute", left: 500 + sway, top: 90, width: 220, height: 880, background: "rgba(255,255,255,0.8)", borderRadius: "0 0 60px 0" }} />
        <div style={{ position: "absolute", left: 1200 - sway, top: 90, width: 220, height: 880, background: "rgba(255,255,255,0.8)", borderRadius: "0 0 0 60px" }} />
        <AbsoluteFill style={{ background: "linear-gradient(120deg, rgba(255,240,190,0) 40%, rgba(255,240,190,0.35) 55%, rgba(255,240,190,0) 70%)" }} />
      </Studio>); };
    return <L />;
  },
  78: (d) => (
    <Studio d={d} tag="슈크림 매장 건조 선반 위 신발들 (자연광)" bg="linear-gradient(180deg,#e8e1d4,#c9bfae)">
      <Cam d={d} x={[80, -80]}>
        {[0, 1, 2].map((j) => (
          <div key={j}>
            <div style={{ position: "absolute", left: 60, right: 60, top: 340 + j * 280, height: 12, background: "#8a7a62" }} />
            {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ position: "absolute", left: 100 + i * 360, top: 200 + j * 280 }}><Shoe w={300} /></div>)}
          </div>
        ))}
      </Cam>
      <AbsoluteFill style={{ background: "linear-gradient(110deg, rgba(255,246,210,0.4) 0%, rgba(255,246,210,0) 40%)" }} />
    </Studio>
  ),
  79: (d) => <Exploded d={d} icons orbit={40} />,
  80: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); return (
      <IconStage>
        {[["최소 물", "#2a7bd4"], ["최소 세제", "#2a8a4a"], ["최소 건조", "#e0503a"]].map(([t, c], i) => { const at = 6 + i * 22; const s = f >= at ? 1 + 1.2 * Math.exp(-(f - at) / 3) : 0; return (
          <div key={i} style={{ position: "absolute", left: 160 + i * 560, top: 260, width: 480, height: 480, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `14px solid ${c}`, transform: `scale(${s}) rotate(-8deg)`, opacity: f >= at ? 0.85 : 0 }} />
            <div style={{ fontSize: 76, fontWeight: 900, color: "#16181c", opacity: f >= at ? 1 : 0 }}>{t}</div>
          </div>); })}
      </IconStage>); };
    return <L />;
  },
  81: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const r = lin(f, 0, d, -18, 18); return (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #fbf8f1 0%, #d8d0c0 100%)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 560, top: 800, width: 800, height: 120, borderRadius: "50%", background: "#e8e2d6", border: "2px solid #cfc6b6" }} />
        <div style={{ position: "absolute", left: 540, top: 470, transform: `perspective(1400px) rotateY(${r}deg)` }}><Shoe w={840} /></div>
        {[[1360, 380], [600, 440]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x, top: y, fontSize: 70, color: "#f0c24a", opacity: 0.5 + 0.5 * Math.sin((f + i * 9) / 6) }}>✦</div>)}
        <TempTag kind="실물 촬영" text="깨끗해진 레이싱화 히어로샷 (회전대·자연광)" />
      </AbsoluteFill>); };
    return <L />;
  },
  82: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const x = lin(f, 0, 50, 300, 0, out3); return (
      <AbsoluteFill style={{ overflow: "hidden", fontFamily: FONT }}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#d9d2c4 0%,#cfc6b6 60%,#8a6a4c 60.3%,#6b5038 100%)" }} />
        <div style={{ position: "absolute", left: 520 + x, top: 370 }}><Shoe w={900} /></div>
        {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: (i ? 1390 : 470) + x, top: 520, width: 110, height: 200, borderRadius: "50px 50px 30px 30px", background: "linear-gradient(90deg,#c99b7b,#e2b898)", transform: `rotate(${i ? -20 : 20}deg)` }} />)}
        <Vignette k={0.4} />
        <TempTag kind="실물 촬영" text="전문가의 손이 신발을 받아 작업대에 올려놓음" />
      </AbsoluteFill>); };
    return <L />;
  },
  83: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const s = lin(f, 0, d, 1.8, 0.9); const bright = lin(f, d - 25, d, 0, 0.9); return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#f6d6a8 0%,#bfd8ec 44%,#7aa7cf 50%,#4a5a52 50.2%,#2f3a33 100%)" }} />
        <div style={{ position: "absolute", left: 810, top: 330, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, #fff4d6 0%, rgba(255,230,180,0) 70%)" }} />
        <svg width={1920} height={1080} style={{ position: "absolute" }}><path d="M560,1080 L940,540 L980,540 L1360,1080" fill="#5a5f66" /></svg>
        <Stick x={960} y={760 + s * 60} s={s} back c="#1a1c20" />
        <AbsoluteFill style={{ background: `rgba(255,255,255,${bright})` }} />
        <TempTag kind="AI 영상" text="아침 강변을 달려 나가는 러너 뒷모습 (와이드)" />
      </AbsoluteFill>); };
    return <L />;
  },
  84: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); const sp = spring({ frame: f - 4, fps, config: { damping: 14 } }); const fade = lin(f, d - 20, d, 1, 0); return (
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #ffffff 0%, #ece7dc 100%)", alignItems: "center", justifyContent: "center", fontFamily: FONT, opacity: fade }}>
        <div style={{ width: 360, height: 360, borderRadius: "50%", border: "6px dashed #8a8478", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sp})`, color: "#16181c", fontSize: 60, fontWeight: 900 }}>슈크림</div>
        <div style={{ marginTop: 20, fontSize: 24, color: "#8a8478", fontWeight: 600 }}>(로고 파일 받으면 교체)</div>
        <div style={{ marginTop: 40, padding: "18px 60px", borderRadius: 60, background: "#e0312b", color: "#fff", fontSize: 48, fontWeight: 800, opacity: lin(f, 30, 40, 0, 1) }}>구독</div>
      </AbsoluteFill>); };
    return <L />;
  },
};


// ── 실사 장면 (무료 자료: Wikimedia Commons · 출처 표기) — 자료 목록 docs/episodes/shoecream-sp01/sources.md
// 사진 속 모델이 대본의 모델과 다르면 반드시 '사진 속 모델' 을 밝힌다.
const Note: React.FC<{ t: string; at?: number; right?: boolean }> = ({ t, at = 6, right }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", ...(right ? { right: 70 } : { left: 70 }), bottom: 160, padding: "6px 14px", borderRadius: 8, background: "rgba(0,0,0,0.6)", color: "rgba(255,255,255,0.92)", fontFamily: FONT, fontSize: 30, fontWeight: 700, opacity: lin(f, at, at + 10, 0, 1) }}>{t}</div>;
};
const Chip: React.FC<{ t: string; x: number; y: number; at?: number; color?: string; size?: number }> = ({ t, x, y, at = 8, color = "#ff6a4d", size = 40 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 160 } });
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${sp})`, padding: "10px 26px", borderRadius: 40, background: "rgba(10,12,16,0.82)", border: `3px solid ${color}`, color: "#fff", fontFamily: FONT, fontSize: size, fontWeight: 800, whiteSpace: "nowrap" }}>{t}</div>;
};
// 사진 위 가리킴 선 + 라벨
const Point: React.FC<{ x: number; y: number; tx: number; ty: number; t: string; at?: number; color?: string }> = ({ x, y, tx, ty, t, at = 10, color = "#ffd86b" }) => {
  const f = useCurrentFrame();
  const k = lin(f, at, at + 12, 0, 1, out3);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <circle cx={x} cy={y} r={12 * k} fill={color} stroke="#000" strokeWidth={2} />
        <line x1={x} y1={y} x2={x + (tx - x) * k} y2={y + (ty - y) * k} stroke={color} strokeWidth={4} />
      </svg>
      <div style={{ position: "absolute", left: tx, top: ty, transform: "translate(-50%,-50%)", opacity: k, padding: "8px 20px", borderRadius: 12, background: "rgba(10,12,16,0.85)", border: `3px solid ${color}`, color: "#fff", fontFamily: FONT, fontSize: 44, fontWeight: 900, whiteSpace: "nowrap" }}><Rise t={t} at={at + 4} stagger={1} dur={14} /></div>
    </>
  );
};
const Flash: React.FC<{ at: number }> = ({ at }) => { const f = useCurrentFrame(); return <AbsoluteFill style={{ background: "#fff", opacity: f >= at ? Math.exp(-(f - at) / 4) * 0.7 : 0 }} />; };

// 오프닝 (첫 30초 실사판)
const OpRun: React.FC = () => (<AbsoluteFill><Moving v="v_runform" alt="feet" altPos="50% 70%" d={75} from={CLIP.runform[0]} rate={0.6} move={{ s: [1.15, 1.05] }} /><Vignette k={0.5} /></AbsoluteFill>);
const OP_BRAND: Array<{ k: MediaKey; pos: string; note: string }> = [
  { k: "vfwear", pos: "50% 60%", note: "사진 속 모델: Nike Vaporfly Next% (참고)" },
  { k: "adios3", pos: "50% 55%", note: "사진 속 모델: adidas Adios Pro 3 (참고)" },
  { k: "metaspeed", pos: "60% 60%", note: "사진 속 모델: ASICS Metaspeed Edge Paris (참고)" },
  { k: "hokafoot", pos: "50% 45%", note: "사진 속 모델: HOKA 러닝화 (참고)" },
  { k: "nbfc", pos: "50% 60%", note: "사진 속 모델: New Balance FuelCell Rebel v3 (참고)" },
  { k: "saucfast", pos: "50% 55%", note: "사진 속 모델: Saucony Fastwitch 9 (참고)" },
];
const OpBrand: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const b = BRANDS[i];
  const o = OP_BRAND[i];
  const band = lin(f, 0, 5, -40, 0, out3);
  return (
    <AbsoluteFill style={{ overflow: "hidden", fontFamily: FONT }}>
      <Photo k={o.k} d={24} pos={o.pos} move={o.k === "saucfast" ? { s: [0.92, 0.88] } : { s: [1.12, 1.02], x: [30, -20] }} fit={o.k === "saucfast" ? "contain" : "cover"} bg={o.k === "saucfast" ? "#e9e9ea" : undefined} credit={false} />
      <div style={{ position: "absolute", left: `${band}%`, top: -200, width: 520, height: 1500, background: b.color, transform: "skewX(-14deg)", transformOrigin: "top left", opacity: 0.85, mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 100%)" }} />
      <div style={{ position: "absolute", right: 110, top: 170, textAlign: "right", color: "#fff", textShadow: "0 4px 20px rgba(0,0,0,0.7)" }}>
        <Rise t={b.name.toUpperCase()} at={1} stagger={0.9} dur={12} style={{ fontSize: 132, fontFamily: DISPLAY, letterSpacing: 1, lineHeight: 1 }} />
        <div style={{ display: "inline-block", marginTop: 22, padding: "10px 24px", borderRadius: 40, border: `3px solid ${b.color}`, background: "rgba(0,0,0,0.45)", fontSize: 40, fontWeight: 700 }}>{b.model}</div>
      </div>
      {o.note && <Note t={o.note} at={0} />}
      <Credit k={o.k} />
    </AbsoluteFill>
  );
};
const OpWhat: React.FC = () => (
  <AbsoluteFill>
    <Photo k="wall2" d={150} move={{ s: [1.0, 1.18], x: [0, -60] }} />
    <Shade top={0.2} bottom={0.5} />
    <Chip t="무엇이 다를까?" x={960} y={440} at={20} size={70} color="#fff" />
  </AbsoluteFill>
);
const OP_KEYS: Array<{ k?: MediaKey; t: string; pos?: string }> = [
  { k: "oncloud", t: "쿠셔닝", pos: "50% 60%" }, { k: "vienna", t: "반발력", pos: "60% 60%" }, { t: "카본 플레이트" }, { k: "flats", t: "경량화", pos: "50% 55%" },
];
const OpKeys: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0b0c0f", fontFamily: FONT }}>
      {OP_KEYS.map((q, i) => {
        const x = (i % 2) * 962, y = Math.floor(i / 2) * 542;
        const k = lin(f, 6 + i * 16, 18 + i * 16, 0, 1, out3);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 958, height: 538, overflow: "hidden", opacity: k, transform: `scale(${0.9 + k * 0.1})` }}>
            {q.k ? <Img src={A(MEDIA[q.k].file)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: q.pos, transform: `scale(${1.05 + f / 1500})` }} />
              : <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #262b35 0%, #050506 75%)", alignItems: "center", justifyContent: "center", perspective: 1200 }}><div style={{ transform: `rotateX(50deg) rotateZ(${-20 + f * 0.3}deg)` }}><Plate w={760} /></div></AbsoluteFill>}
            <div style={{ position: "absolute", left: 28, top: 28, padding: "8px 24px", borderRadius: 30, background: "rgba(10,12,16,0.85)", border: "3px solid #ff6a4d", color: "#fff", fontSize: 48, fontWeight: 800 }}>{q.t}</div>
          </div>
        );
      })}
      <Credit k={["oncloud", "vienna", "flats"]} />
    </AbsoluteFill>
  );
};
const OpClock: React.FC = () => {
  const f = useCurrentFrame();
  const sec = Math.min(30, Math.floor(lin(f, 0, 75, 0, 30, Easing.out(Easing.quad))));
  const frozen = f >= 75;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Photo k="berlinpack" d={100} pos="50% 45%" move={{ s: [1.05, 1.15], x: [20, -40] }} filter="brightness(0.65)" />
      <Clock t={`1:59:${String(sec).padStart(2, "0")}`} size={200} y="42%" scale={frozen ? 1 + 0.12 * Math.exp(-(f - 75) / 5) : 1} />
      <Flash at={75} />
    </AbsoluteFill>
  );
};
const OpDirty: React.FC = () => <AbsoluteFill><Photo k="muddy" d={50} move={{ s: [1.12, 1.02] }} /><Vignette k={0.5} /></AbsoluteFill>;
const OpHands: React.FC = () => <AbsoluteFill><Photo k="shoewash" d={135} pos="50% 55%" move={{ s: [1.3, 1.05], y: [-30, 0] }} /><Vignette k={0.5} /></AbsoluteFill>;

// ── 오프닝 재설계 (v8): 내레이션 단어에 맞춘 큰 글자 · 브랜드 슬램 → 6분할 풀백 · 큰 질문 · 키워드 동기 · 로드맵
// 단어 시각(초): 나이키 2.63 · 아디다스 3.70 · 아식스 4.82 · 호카 5.75 · 요즘 6.59 / 같은 10.25 · 무엇이 12.19 / 쿠셔닝 15.13 · 반발력 15.86 · 카본 16.67 · 경량화 18.5 / 대표 모델 24.63 · 세탁법 27.5
export const SPONSOR = "협찬 없음 · 영상 속 브랜드로부터 제품·대가를 받지 않았습니다";
const SponsorTag: React.FC<{ until: number }> = ({ until }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", left: 30, top: 24, padding: "8px 18px", borderRadius: 10, background: "rgba(0,0,0,0.62)", border: "2px solid rgba(255,255,255,0.5)", color: "#fff", fontFamily: FONT, fontSize: 28, fontWeight: 700, opacity: lin(f, 2, 10, 0, 1) * lin(f, until - 12, until, 1, 0) }}>{SPONSOR}</div>;
};
const SLAM = [4, 36, 70, 97]; // OpBrandGrid 안 프레임 (전역 79·111·145·172)
const GRID_AT = 123; // 전역 198 ("요즘 …")
const cellRect = (i: number) => { const c = i % 3, r = Math.floor(i / 3); return { x: c * 644, y: 16 + r * 462, w: 632, h: 450 }; };
const OpBrandGrid: React.FC = () => {
  const f = useCurrentFrame();
  const grid = f >= GRID_AT;
  const act = SLAM.reduce((a, t, i) => (f >= t ? i : a), 0);
  const DELAY = [4, 8, 12, 0, 16, 20];
  return (
    <AbsoluteFill style={{ background: "#08090c", overflow: "hidden", fontFamily: FONT }}>
      {BRANDS.map((b, i) => {
        const o = OP_BRAND[i];
        const full = { x: 0, y: 0, w: 1920, h: 1080 };
        let r = full, op = 0, punch = 1;
        if (!grid) { if (i !== act) return null; op = 1; punch = 1 + 0.14 * Math.exp(-(f - SLAM[i]) / 5); }
        else {
          const p = lin(f, GRID_AT + DELAY[i], GRID_AT + DELAY[i] + 14, 0, 1, out3); const c = cellRect(i);
          if (i === 3) { r = { x: full.x + (c.x - full.x) * p, y: full.y + (c.y - full.y) * p, w: full.w + (c.w - full.w) * p, h: full.h + (c.h - full.h) * p }; op = 1; }
          else { r = c; op = p; punch = 0.7 + 0.3 * p; }
        }
        const k = r.w / 1920; // 1 = 전체 화면
        const nameSize = grid ? Math.max(74, 250 * k) : 250;
        const sat = o.k === "saucfast";
        const band = grid ? 120 : lin(f, SLAM[i], SLAM[i] + 7, -45, 4, out3);
        return (
          <div key={i} style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, overflow: "hidden", opacity: op, transform: `scale(${punch})`, borderRadius: grid ? 14 * (1 - k) + 2 : 0, background: sat ? "#e9e9ea" : "#000" }}>
            <Img src={A(MEDIA[o.k].file)} style={{ width: "100%", height: "100%", objectFit: sat ? "contain" : "cover", objectPosition: o.pos, transform: `scale(${sat ? 0.95 : 1.08 - (grid ? 0 : (f - SLAM[i]) / 900)})` }} />
            {!grid && <div style={{ position: "absolute", left: `${band}%`, top: -200, width: 620, height: 1500, background: b.color, transform: "skewX(-14deg)", transformOrigin: "top left", opacity: 0.85, mixBlendMode: "multiply" }} />}
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.78) 100%)" }} />
            <div style={{ position: "absolute", left: 40 * Math.max(k, 0.5), bottom: grid ? 26 * Math.max(k, 0.6) + (1 - k) * 0 : 250, color: "#fff", textShadow: "0 6px 24px rgba(0,0,0,0.7)" }}>
              {grid ? <div style={{ fontFamily: DISPLAY, fontSize: nameSize, lineHeight: 1, transform: SLANT }}>{b.name.toUpperCase()}</div>
                : <Rise t={b.name.toUpperCase()} at={SLAM[i]} stagger={0.8} dur={10} style={{ fontSize: nameSize, fontFamily: DISPLAY, lineHeight: 0.95 }} />}
              <div style={{ marginTop: 10 * Math.max(k, 0.5), height: 10 * Math.max(k, 0.5), width: `${(grid ? 1 : lin(f, SLAM[i] + 4, SLAM[i] + 14, 0, 1, out3)) * 100}%`, background: b.color, borderRadius: 5 }} />
              <div style={{ marginTop: 12 * Math.max(k, 0.5), fontSize: grid ? 30 : 54, fontWeight: 800, opacity: grid ? 0.95 : lin(f, SLAM[i] + 8, SLAM[i] + 16, 0, 1) }}>{b.model}</div>
            </div>
          </div>
        );
      })}
      {!grid && <AbsoluteFill style={{ background: "#fff", opacity: Math.exp(-(f - SLAM[act]) / 3) * 0.55, pointerEvents: "none" }} />}
      {grid && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "18px 48px", borderRadius: 18, background: "rgba(8,9,12,0.88)", border: "3px solid #ff6a4d", transform: `scale(${lin(f, GRID_AT + 10, GRID_AT + 22, 0.6, 1, out3)})`, opacity: lin(f, GRID_AT + 10, GRID_AT + 18, 0, 1) }}>
            <Rise t="요즘 러너들이 주목하는 레이싱화" at={GRID_AT + 12} stagger={0.9} dur={12} style={{ color: "#fff", fontSize: 76, fontWeight: 900 }} />
            <div style={{ textAlign: "center", marginTop: 4, color: "rgba(255,255,255,0.7)", fontSize: 24, fontWeight: 600 }}>사진 속 모델은 참고용 (비교 모델과 다를 수 있음)</div>
          </div>
        </div>
      )}
      {!grid ? <><Note t={OP_BRAND[act].note} at={SLAM[act]} /><Credit k={OP_BRAND[act].k} /></>
        : <Credit k={OP_BRAND.map((o) => o.k)} />}
    </AbsoluteFill>
  );
};
const OpWhat2: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const q = spring({ frame: f - 74, fps, config: { damping: 7, stiffness: 180 } });
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Photo k="wall2" d={150} move={{ s: [1.0, 1.22], x: [0, -70] }} filter={`brightness(${lin(f, 50, 66, 0.75, 0.42)})`} />
      <Shade top={0.25} bottom={0.45} />
      <div style={{ position: "absolute", left: 0, right: 0, top: lin(f, 60, 72, 380, 190, out3), textAlign: "center" }}>
        <Rise t="같은 러닝화인데" at={8} stagger={2} dur={14} style={{ color: "#fff", fontSize: lin(f, 60, 72, 132, 84), fontWeight: 900, textShadow: "0 6px 26px rgba(0,0,0,0.8)" }} />
      </div>
      {f >= 64 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center" }}>
          <div style={{ position: "relative", display: "inline-block" }}>
            <Rise t="무엇이 다를까" at={64} stagger={2.4} dur={12} style={{ position: "relative", color: "#fff", fontSize: 210, fontWeight: 900, letterSpacing: -4, textShadow: "0 10px 40px rgba(0,0,0,0.8)" }} />
          </div>
          <span style={{ display: "inline-block", marginLeft: 12, color: "#ff6a4d", fontSize: 260, fontWeight: 900, transform: `translateY(-10px) scale(${q}) rotate(${(1 - q) * -40 + 8}deg)` }}>?</span>
        </div>
      )}
      <Credit k="wall2" />
    </AbsoluteFill>
  );
};
const KEY_AT = [4, 26, 50, 105]; // 쿠셔닝 · 반발력 · 카본 플레이트 · 경량화 (전역 454·476·500·555)
const OpKeys2: React.FC = () => {
  const f = useCurrentFrame();
  const last = KEY_AT.reduce((a, t, i) => (f >= t ? i : a), -1);
  return (
    <AbsoluteFill style={{ background: "#0b0c0f", fontFamily: FONT }}>
      {OP_KEYS.map((q, i) => {
        const x = (i % 2) * 962, y = Math.floor(i / 2) * 542, at = KEY_AT[i];
        if (f < at) return null;
        const k = lin(f, at, at + 9, 0, 1, out3);
        const focus = i === last ? 1 : 0.55;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 958, height: 538, overflow: "hidden", transform: `scale(${1.18 - 0.18 * k})`, opacity: Math.min(1, k * 1.6), zIndex: i === last ? 2 : 1 }}>
            <div style={{ position: "absolute", inset: 0, filter: `brightness(${0.45 + 0.55 * focus})` }}>
              {q.k ? <Img src={A(MEDIA[q.k].file)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: q.pos, transform: `scale(${1.05 + (f - at) / 900})` }} />
                : <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #262b35 0%, #050506 75%)", alignItems: "center", justifyContent: "center", perspective: 1200 }}><div style={{ transform: `rotateX(50deg) rotateZ(${-20 + f * 0.3}deg)` }}><Plate w={760} /></div></AbsoluteFill>}
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.8) 100%)" }} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 52, textAlign: "center" }}>
              <div style={{ fontFamily: DISPLAY, fontSize: 44, color: "#ff6a4d", transform: SLANT, opacity: k }}>{`0${i + 1}`}</div>
              <Rise t={q.t} at={at + 2} stagger={1.5} dur={10} style={{ color: "#fff", fontSize: i === last ? 118 : 104, fontWeight: 900, letterSpacing: -2, textShadow: "0 6px 24px rgba(0,0,0,0.85)" }} />
            </div>
            {i === last && <div style={{ position: "absolute", inset: 0, border: "6px solid #ff6a4d", opacity: lin(f, at, at + 6, 0, 1) }} />}
          </div>
        );
      })}
      <AbsoluteFill style={{ background: "#fff", opacity: last >= 0 ? Math.exp(-(f - KEY_AT[last]) / 3) * 0.35 : 0, pointerEvents: "none" }} />
      <Credit k={["oncloud", "vienna", "flats"]} />
    </AbsoluteFill>
  );
};
// 로드맵: "대표 모델의 차이, 그리고 신발세탁전문가의 세탁법까지 알아봅니다" (전역 739 시작)
const OpRoad: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pA = spring({ frame: f - 0, fps, config: { damping: 14, stiffness: 140 } });
  const pB = spring({ frame: f - 40, fps, config: { damping: 14, stiffness: 140 } });
  const push = lin(f, 100, 146, 1, 1.03);
  return (
    <AbsoluteFill style={{ background: "#0a0b0e", fontFamily: FONT, transform: `scale(${push})` }}>
      <div style={{ position: "absolute", left: 60, top: 80, width: 880, height: 700, borderRadius: 26, overflow: "hidden", transform: `translateX(${(1 - pA) * -900}px)`, background: "#111318" }}>
        {BRANDS.map((b, i) => <div key={i} style={{ position: "absolute", left: -120 + i * 190, top: -100, width: 150, height: 1000, background: b.color, transform: `skewX(-14deg) translateY(${(1 - lin(f, 4 + i * 3, 16 + i * 3, 0, 1, out3)) * 900}px)`, opacity: 0.9 }} />)}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.1), rgba(0,0,0,0.7))" }} />
        <div style={{ position: "absolute", left: 50, bottom: 60 }}>
          <div style={{ fontFamily: DISPLAY, fontSize: 64, color: "#ffd86b", transform: SLANT }}>01</div>
          <Rise t="모델 비교" at={6} stagger={2} dur={12} style={{ color: "#fff", fontSize: 150, fontWeight: 900, letterSpacing: -3, lineHeight: 1 }} />
          <div style={{ marginTop: 14, color: "rgba(255,255,255,0.85)", fontSize: 40, fontWeight: 700, opacity: lin(f, 16, 26, 0, 1) }}>인기 레이싱화 6켤레</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 980, top: 80, width: 880, height: 700, borderRadius: 26, overflow: "hidden", transform: `translateX(${(1 - pB) * 1000}px)` }}>
        <Img src={A(MEDIA.shoewash.file)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 55%", transform: `scale(${1.25 - (f - 40) / 900})` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.05), rgba(0,0,0,0.75))" }} />
        <div style={{ position: "absolute", left: 50, bottom: 60 }}>
          <div style={{ fontFamily: DISPLAY, fontSize: 64, color: "#7fd6ff", transform: SLANT }}>02</div>
          <Rise t="세탁법" at={84} stagger={3} dur={12} style={{ color: "#fff", fontSize: 150, fontWeight: 900, letterSpacing: -3, lineHeight: 1 }} />
          <Rise t="신발세탁전문가의" at={46} stagger={1} dur={10} style={{ marginTop: 14, color: "rgba(255,255,255,0.9)", fontSize: 44, fontWeight: 800 }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 812, display: "flex", justifyContent: "center", opacity: lin(f, 20, 32, 0, 1) }}>
        <div style={{ padding: "12px 34px", borderRadius: 40, background: "rgba(255,255,255,0.1)", border: "2px solid rgba(255,255,255,0.35)", color: "#fff", fontSize: 40, fontWeight: 800 }}>+ 기술 분석 · 러닝화의 역사 · 2시간의 벽</div>
      </div>
      <Credit k="shoewash" />
    </AbsoluteFill>
  );
};
// 오프닝 효과음 (단어 시각에 맞춤)
const SFX_OP: Array<[number, string, number]> = [
  [0, "wind.wav", 0.5], [18, "breath.wav", 0.5], ...[79, 111, 145, 172].flatMap((t) => [[t, "click.wav", 0.9]] as Array<[number, string, number]>),
  [364, "impact.wav", 0.45],
  ...[454, 476, 500, 555].map((t) => [t, "click.wav", 0.85] as [number, string, number]),
  ...Array.from({ length: 12 }, (_, i) => [600 + i * 6, "tick.wav", 0.45] as [number, string, number]),
  [675, "crowd.wav", 0.6], [823, "click.wav", 0.8], [840, "riser.wav", 0.55], [885, "impact.wav", 1.0],
];

// 컷 07 "러닝화는 용도에 따라 크게 나뉩니다" — 큰 타일 5장이 차례로 뒤집히며 등장, 끝에 '데일리'로 시선 넘김 (다음 컷 연결)
const TYPES5 = [
  { t: "데일리", s: "쿠션 · 내구성", c: "#4fb3ff" },
  { t: "템포", s: "가볍고 경쾌", c: "#ffd23f" },
  { t: "안정화", s: "발 안쪽 지지", c: "#7ed957" },
  { t: "트레일", s: "산길 · 접지", c: "#d9a066" },
  { t: "레이싱", s: "대회용 · 반발력", c: "#ff6a4d" },
];
const UseTypes: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const focus = lin(f, 92, 108, 0, 1, out3);
  return (
    <AbsoluteFill style={{ fontFamily: FONT, background: "#0b0c0f" }}>
      <Photo k="shoerow" d={120} pos="50% 60%" move={{ s: [1.18, 1.06], x: [30, -30] }} filter="brightness(0.38) saturate(1.1)" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", color: "#fff", fontSize: 104, fontWeight: 900, letterSpacing: -3, textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>
        <Rise t="러닝화, 용도별" at={1} stagger={1.4} dur={10} style={{ display: "inline-block" }} />
        <span style={{ display: "inline-block", marginLeft: 26, fontFamily: DISPLAY, color: "#ff6a4d", transform: `${SLANT} scale(${0.4 + 0.6 * spring({ frame: f - 8, fps, config: { damping: 9, stiffness: 160 } })})` }}>5</span>
        <Rise t="가지" at={10} dur={10} style={{ display: "inline-block", marginLeft: 8 }} />
      </div>
      {TYPES5.map((x, i) => {
        const at = 12 + i * 5;
        const p = spring({ frame: f - at, fps, config: { damping: 13, stiffness: 150 } });
        const w = 330, gap = 22, left = (1920 - (w * 5 + gap * 4)) / 2 + i * (w + gap);
        const isD = i === 0;
        const dim = isD ? 1 : 1 - 0.55 * focus;
        const sc = isD ? 1 + 0.08 * focus : 1 - 0.04 * focus;
        return (
          <div key={i} style={{ position: "absolute", left, top: 300, width: w, height: 530, perspective: 1100 }}>
            <div style={{ width: "100%", height: "100%", borderRadius: 24, overflow: "hidden", background: "rgba(14,16,22,0.88)", border: `3px solid ${isD && focus > 0 ? x.c : "rgba(255,255,255,0.14)"}`, boxShadow: "0 20px 50px rgba(0,0,0,0.6)", transform: `rotateY(${(1 - p) * -95}deg) translateY(${(1 - p) * 60}px) scale(${sc})`, transformOrigin: "50% 100%", opacity: Math.min(1, p * 2) * dim }}>
              <div style={{ height: 16, background: x.c, transform: `scaleX(${lin(f, at + 3, at + 12, 0, 1, out3)})`, transformOrigin: "0 50%" }} />
              <div style={{ position: "absolute", left: 28, top: 40, fontFamily: DISPLAY, fontSize: 96, color: x.c, transform: SLANT, lineHeight: 1 }}>{`0${i + 1}`}</div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center", color: "#fff", fontSize: x.t.length > 2 ? 84 : 96, fontWeight: 900, letterSpacing: -2 }}>{x.t}</div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", color: "rgba(255,255,255,0.82)", fontSize: 38, fontWeight: 700, opacity: lin(f, at + 8, at + 14, 0, 1) }}>{x.s}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 컷 08 "매일 신는 데일리 러닝화는 쿠션과 내구성이 중심이고," — 큰 제목 + 쿠션·내구성 게이지 2줄
const DailyHero: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame();
  const bars = [{ t: "쿠션", at: 52, v: 0.92 }, { t: "내구성", at: 72, v: 0.88 }];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Photo k="mornjog" d={d} pos="60% 55%" move={{ s: [1.04, 1.16], x: [0, -60] }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(5,7,10,0.92) 0%, rgba(5,7,10,0.78) 42%, rgba(5,7,10,0.1) 72%, rgba(5,7,10,0) 100%)" }} />
      <div style={{ position: "absolute", left: 110, top: 96 }}>
        <Track t="DAILY · 01" at={0} dur={14} style={{ fontFamily: DISPLAY, fontSize: 44, color: "#4fb3ff", transform: SLANT }} />
        <Rise t="매일 신는" at={2} dur={10} style={{ color: "rgba(255,255,255,0.88)", fontSize: 64, fontWeight: 800, marginTop: 10 }} />
        <div style={{ color: "#fff", fontSize: 176, fontWeight: 900, letterSpacing: -6, lineHeight: 1.05, marginTop: 4, textShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>
          <Marker at={24} dur={14} color="rgba(79,179,255,0.6)" h="30%"><Rise t="데일리 러닝화" at={8} stagger={2} dur={12} style={{ display: "inline-block" }} /></Marker>
        </div>
        {bars.map((b, i) => {
          const k = lin(f, b.at, b.at + 20, 0, 1, out3);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", marginTop: i ? 26 : 50, opacity: lin(f, b.at - 4, b.at + 2, 0, 1), transform: `translateX(${(1 - lin(f, b.at - 4, b.at + 6, 0, 1, out3)) * -60}px)` }}>
              <div style={{ width: 230, color: "#fff", fontSize: 82, fontWeight: 900, letterSpacing: -2 }}>{b.t}</div>
              <div style={{ width: 560, height: 40, borderRadius: 20, background: "rgba(255,255,255,0.16)", overflow: "hidden" }}>
                <div style={{ width: `${b.v * 100 * k}%`, height: "100%", borderRadius: 20, background: "linear-gradient(90deg, #4fb3ff, #a6dcff)" }} />
              </div>
              <div style={{ marginLeft: 22, fontFamily: DISPLAY, fontSize: 64, color: "#4fb3ff", opacity: lin(f, b.at + 12, b.at + 18, 0, 1), transform: `${SLANT} scale(${1 + 0.4 * Math.exp(-Math.max(0, f - b.at - 14) / 3) * (f >= b.at + 14 ? 1 : 0)})` }}>★</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 컷 07~84 실사판 (없는 컷은 아래 SC 의 모션그래픽 그대로)
const SC_REAL: Record<number, R> = {
  7: () => <UseTypes />,
  8: (d) => <DailyHero d={d} />,
  9: (d) => (<AbsoluteFill><Photo k="boston12" d={d} pos="50% 55%" move={{ s: [1.0, 1.07], x: [-20, 20] }} /><Shade /><BigChip t="템포화 — 가볍고 경쾌하게" top={120} /><Note t="사진 속 모델: adidas Adizero Boston 12 (템포 훈련화 예)" at={10} /></AbsoluteFill>),
  10: (d) => <Split a="kayano" b="altra" d={d} pa="50% 55%" pb="40% 55%" la="안정화" sa="발 안쪽 지지 · 사진: ASICS GEL-Kayano 19" lb="트레일화" sb="산길용 · 사진: Altra Lone Peak" />,
  11: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const k = lin(f, 6, 20, 0, 1); return (<AbsoluteFill style={{ fontFamily: FONT }}>
      <Photo k="berlinpros" d={d} pos="50% 50%" move={{ s: [1.05, 1.2], y: [0, -30] }} filter="brightness(0.8)" />
      <Shade top={0.4} bottom={0.4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center", color: "#fff", fontSize: 110, fontWeight: 800, textShadow: "0 6px 30px rgba(0,0,0,0.8)", opacity: Math.max(k, 1) }}><Rise t="레이싱화 = 대회용" at={6} stagger={1.6} /></div>
      <Note t="2025 베를린 마라톤 엘리트 그룹" at={20} />
    </AbsoluteFill>); }; return <L />;
  },
  12: (d) => <Split a="pegasus" b="cloudboom" d={d} pa="40% 55%" pb="50% 55%" la="훈련화" sa="사진: Nike Pegasus 38" lb="대회용" sb="사진: On Cloudboom Strike (참고)" />,
  15: (d) => (<AbsoluteFill><Photo k="disrear" d={d} pos="45% 60%" move={{ s: [1.05, 1.3], x: [0, 60] }} /><QCard n={1} t={QS[0]} at={50} /><Note t="잘라 본 러닝화 속 미드솔 폼 (참고 사진)" at={10} /></AbsoluteFill>),
  17: (d) => (<AbsoluteFill><Photo k="brooks" d={d} pos="50% 55%" move={{ s: [1.05, 1.15], x: [0, -40] }} /><BigChip t="단일 폼 — 한 가지 폼으로 채움" top={110} size={42} /><Note t="사진 속 모델: Brooks Ghost 14 (참고 사진)" /></AbsoluteFill>),
  19: (d) => (<AbsoluteFill><Photo k="afzoom" d={d} pos="50% 50%" move={{ s: [1.25, 1.05] }} /><Cap t="나이키 · 폼 속 공기 쿠션 (Air Zoom 유닛)" color={BRC.NIKE} /><Note t="사진 속 모델: Nike Alphafly Next% (1세대)" /></AbsoluteFill>),
  21: (d) => (<AbsoluteFill><Photo k="koyo" d={d} pos="50% 60%" move={{ s: [1.1, 1.25], x: [0, -40] }} filter="brightness(0.6)" /><QCard n={2} t={QS[1]} big at={4} /></AbsoluteFill>),
  25: (d) => (<AbsoluteFill><Moving v="v_runform" alt="nyc19" altPos="50% 70%" d={d} from={CLIP.runform[1]} rate={0.5} move={{ s: [1.05, 1.2] }} /><Vignette k={0.5} /></AbsoluteFill>),
  26: (d) => (<AbsoluteFill><Photo k="track" d={d} pos="50% 70%" move={{ s: [1.05, 1.25], y: [0, -60] }} filter="brightness(0.75)" /><QCard n={3} t={QS[2]} big at={4} /></AbsoluteFill>),
  27: (d) => {
    const L: React.FC = () => (<AbsoluteFill>
      <Photo k="bondi7" d={d} pos="50% 50%" move={{ s: [1.0, 1.0] }} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}><Draw d="M180,825 C400,905 1200,935 1500,895 S1790,790 1820,715" at={10} dur={30} stroke="#ffd86b" w={12} len={2000} /></svg>
      <Cap t="HOKA · 메타로커 — 앞부분이 들린 밑창" color={BRC.HOKA} />
      <Note t="사진 속 모델: HOKA Bondi 7 (Rocket X 3 아님 · 참고)" />
    </AbsoluteFill>); return <L />;
  },
  28: (d) => (<AbsoluteFill><Photo k="typea8" d={d} pos="50% 50%" move={{ s: [1.05, 1.2], x: [40, -40] }} /><Cap t="Saucony · SPEEDROLL" color={BRC.Saucony} /><Note t="사진 속 모델: Saucony Type A8 (참고)" /></AbsoluteFill>),
  // 컷 29 재기획 (견본): 실사 옆모습 + 큰 글자. 글자 최소 30px, 핵심 숫자 64px 이상
  29: (d) => {
    const DROP: Array<[string, string]> = [["adidas", "4mm"], ["ASICS", "5mm"], ["HOKA", "7mm"], ["NIKE", "8mm"], ["New Balance", "8mm"], ["Saucony", "8mm"]];
    const L: React.FC = () => {
      const f = useCurrentFrame();
      const { fps } = useVideoConfig();
      const bx = 40, by = 150, sc = 0.646; // 사진 상자 (1920x1186 원본 → 1240x766)
      const P = (x: number, y: number) => [bx + x * sc, by + y * sc];
      const [hx, hTop] = P(1680, 895); const [, hBot] = P(1680, 1140);
      const [fx, fTop] = P(430, 960); const [, fBot] = P(430, 1085);
      const kh = lin(f, 8, 24, 0, 1, out3), kf = lin(f, 20, 36, 0, 1, out3);
      const bracket = (x: number, top: number, bot: number, k: number, c: string) => (
        <g opacity={k}>
          <line x1={x} y1={bot} x2={x} y2={bot - (bot - top) * k} stroke={c} strokeWidth={10} strokeLinecap="round" />
          <line x1={x - 26} y1={bot} x2={x + 26} y2={bot} stroke={c} strokeWidth={8} strokeLinecap="round" />
          <line x1={x - 26} y1={bot - (bot - top) * k} x2={x + 26} y2={bot - (bot - top) * k} stroke={c} strokeWidth={8} strokeLinecap="round" />
        </g>
      );
      return (
        <AbsoluteFill style={{ background: "linear-gradient(135deg,#14171d 0%,#0a0b0e 100%)", fontFamily: FONT }}>
          <div style={{ position: "absolute", left: bx, top: by, width: 1920 * sc, height: 1186 * sc, borderRadius: 24, overflow: "hidden", boxShadow: "0 30px 60px rgba(0,0,0,0.6)" }}>
            <Img src={A(MEDIA.clifton.file)} style={{ width: "100%", height: "100%", transform: `scale(${lin(f, 0, d, 1.0, 1.05)})` }} />
          </div>
          <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
            {bracket(hx, hTop, hBot, kh, "#ff5a3c")}
            {bracket(fx, fTop, fBot, kf, "#3ec6ff")}
          </svg>
          <div style={{ position: "absolute", left: hx - 300, top: hTop - 110, width: 300, textAlign: "right", opacity: kh }}>
            <span style={{ padding: "8px 20px", borderRadius: 12, background: "#ff5a3c", color: "#fff", fontSize: 40, fontWeight: 900 }}>뒤꿈치 높이</span>
          </div>
          <div style={{ position: "absolute", left: fx - 30, top: fTop - 110, opacity: kf }}>
            <span style={{ padding: "8px 20px", borderRadius: 12, background: "#3ec6ff", color: "#06202c", fontSize: 40, fontWeight: 900 }}>앞발 높이</span>
          </div>
          {/* 오른쪽: 제목 + 브랜드 카드 */}
          <div style={{ position: "absolute", left: 1320, top: 150, width: 560 }}>
            <div style={{ position: "relative" }}><Echo t="드롭" at={2} n={2} gap={0.5} style={{ fontSize: 128, fontWeight: 900, lineHeight: 1, letterSpacing: -2 }} /><Rise t="드롭" at={0} stagger={3} dur={18} style={{ position: "relative", color: "#fff", fontSize: 128, fontWeight: 900, lineHeight: 1, letterSpacing: -2 }} /></div>
            <div style={{ marginTop: 18, color: "#fff", fontSize: 44, fontWeight: 800, lineHeight: 1.25, opacity: lin(f, 6, 16, 0, 1) }}>
              <span style={{ color: "#ff8a70" }}>뒤꿈치</span> − <span style={{ color: "#7fd6ff" }}>앞발</span><br />높이 차이
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 34 }}>
              {DROP.map(([n, v], i) => {
                const sp = spring({ frame: f - 22 - i * 3, fps, config: { damping: 13, stiffness: 170 } });
                return (
                  <div key={i} style={{ height: 128, borderRadius: 18, background: "rgba(255,255,255,0.08)", borderTop: `8px solid ${BRC[n]}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${sp})`, opacity: Math.min(1, sp * 1.4) }}>
                    <div style={{ color: "#fff", fontSize: 64, fontWeight: 900, lineHeight: 1 }}>{v}</div>
                    <div style={{ color: "rgba(255,255,255,0.85)", fontSize: 30, fontWeight: 700, marginTop: 8 }}>{n}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 16, color: "rgba(255,255,255,0.7)", fontSize: 28, fontWeight: 600, opacity: lin(f, 70, 80, 0, 1) }}>공식 발표 기준 · 브랜드순</div>
          </div>
          <div style={{ position: "absolute", left: bx, top: by + 1186 * sc + 10, color: "rgba(255,255,255,0.75)", fontSize: 28, fontWeight: 600 }}>사진 속 모델: HOKA Clifton 7 (참고) · 표시는 이해를 돕는 그림</div>
          <Credit k="clifton" />
        </AbsoluteFill>
      );
    };
    return <L />;
  },
  30: (d) => (<AbsoluteFill><Moving v="v_nycstart" alt="boston" d={d} from={CLIP.nyc[0]} move={{ s: [1.05, 1.12] }} filter="brightness(0.75)" /><QCard n={4} t={QS[3]} big at={4} /><Note t={VIDEO.v_nycstart ? "2026 뉴욕 마라톤 출발" : "2019 보스턴 마라톤"} at={20} /></AbsoluteFill>),
  31: (d) => (<AbsoluteFill><Photo k="legs" d={d} pos="50% 60%" move={{ s: [1.05, 1.18], x: [0, -60] }} /><Cap t="ASICS · 달리는 방식에 따라 SKY / EDGE" color={BRC.ASICS} /><Note t="마라톤 러너들의 발 (참고 사진)" /></AbsoluteFill>),
  33: (d) => <Split a="nb1225" b="brannock2" d={d} pa="40% 60%" pb="50% 50%" la="New Balance" sa="사진: New Balance 1225 (참고)" lb="넓은 발볼 2E" sb="SC Elite v6 · 사이즈 따로 출시" />,
  34: (d) => (<AbsoluteFill><Photo k="hokadisp" d={d} pos="50% 60%" move={{ s: [1.05, 1.2] }} /><Cap t="HOKA · 안정적인 착지감" color={BRC.HOKA} /><Note t="출처: RUN(Outside) · Find My Footwear 리뷰 / 사진: HOKA 매장 진열 (참고)" /></AbsoluteFill>),
  38: (d) => (<AbsoluteFill><Photo k="brannock" d={d} pos="50% 50%" move={{ s: [1.3, 1.05], r: [-3, 0] }} /><BigChip t="기록보다 먼저 — 내 주법 · 발 모양" top={120} size={42} /></AbsoluteFill>),
  39: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const sat = lin(f, 0, d, 1, 0); return (<AbsoluteFill style={{ background: "#0b0b0c", fontFamily: FONT }}>
      <AbsoluteFill style={{ filter: `saturate(${sat})` }}><Photo k="zatopek" d={d} fit="contain" move={{ s: [0.9, 1.1] }} bg="#0b0b0c" /></AbsoluteFill>
      <div style={{ position: "absolute", right: 80, top: 110 }}><Slip t="◀◀ REWIND" seed={9} size={44} bg="#d8392b" color="#fff4e6" rot={2} /></div>
      <Note t="1948년 에밀 자토페크의 러닝화 (전시품)" at={8} />
    </AbsoluteFill>); }; return <L />;
  },
  40: (d) => (<AbsoluteFill><Photo k="bikila60b" d={d} pos="70% 40%" move={{ s: [1.05, 1.25], x: [0, -80] }} /><Halftone op={0.18} /><Grain op={0.15} /><Press t="1960 · 로마 올림픽 마라톤" at={10} size={46} seed={4} first={{ bg: "#d8392b", color: "#fff4e6" }} /></AbsoluteFill>),
  41: (d) => (<AbsoluteFill><Photo k="bikila60a" d={d} pos="50% 40%" move={{ s: [1.3, 1.08], y: [-40, 0] }} /><Halftone op={0.18} /><Grain op={0.15} /><Press t="아베베 비킬라 · 2:15:16 · (당시 세계 최고 기록)" at={14} size={44} seed={5} /></AbsoluteFill>),
  42: (d) => (
    <AbsoluteFill style={{ background: "#14110d", fontFamily: FONT }}>
      <PhotoCard k="bikilasprint" x={110} y={170} w={820} h={560} rot={-3} at={0} caption="1960 로마 · 맨발 · 2:15:16" serif />
      <PhotoCard k="bikila64" x={990} y={150} w={820} h={560} rot={2.5} at={14} caption="1964 도쿄 · 신발 · 2:12:11" serif vid={{ v: "v_tokyo64", from: CLIP.tokyo64[0], pos: "50% 45%", filter: "contrast(1.08)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 838, textAlign: "center" }}><Slip t="※ 기록 차이는 신발만의 효과가 아닙니다" seed={12} size={32} rot={-1} /></div>
      <Credit k={VIDEO.v_tokyo64 ? ["bikilasprint"] : ["bikilasprint", "bikila64"]} v={["v_tokyo64"]} />
    </AbsoluteFill>
  ),
  43: (d) => (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #3a3127 0%, #15110c 100%)", fontFamily: FONT }}>
      <Photo k="waffleiron" d={d} pos="50% 45%" move={{ s: [1.0, 1.1] }} filter="brightness(0.55)" credit={false} />
      <PhotoCard k="bowerman" x={160} y={190} w={520} h={640} rot={-4} at={4} caption="빌 바우어만" serif />
      <Press t="육상 코치 · 나이키 공동창업자 · 1970년대 초 와플 실험" at={30} x={740} y={110} size={40} seed={6} first={{ bg: "#d8392b", color: "#fff4e6" }} />
      <Note t="뒤: 옛 와플 기계 (참고 사진 · 박물관 소장품)" at={20} right />
      <Credit k={["bowerman", "waffleiron"]} />
    </AbsoluteFill>
  ),
  44: (d) => (<AbsoluteFill><Photo k="waffleracer" d={d} pos="50% 55%" move={{ s: [1.05, 1.3], r: [-4, 0] }} /><Halftone op={0.12} /><Press t="와플 밑창 · Nike Waffle Racer (빈티지)" at={10} size={44} seed={7} first={{ bg: "#d8392b", color: "#fff4e6" }} /></AbsoluteFill>),
  45: (d) => {
    const L: React.FC = () => (<AbsoluteFill style={{ background: "#e9e4d8", fontFamily: FONT }}>
      <PhotoCard k="patent1" x={180} y={110} w={720} h={860} rot={-2} at={0} fit="contain" />
      <PhotoCard k="patent2" x={1010} y={130} w={720} h={860} rot={2} at={14} fit="contain" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 500, display: "flex", justifyContent: "center" }}><div style={{ position: "relative", width: 1000, height: 90 }}><Press t="미국 특허 · US 3,793,750 · 1974" at={34} x={0} y={0} size={52} seed={8} first={{ bg: "#d8392b", color: "#fff4e6" }} /></div></div>
      <Credit k="patent1" />
    </AbsoluteFill>); return <L />;
  },
  46: (d) => (<AbsoluteFill><Photo k="tailwind" d={d} pos="50% 50%" move={{ s: [1.05, 1.2], x: [0, -40] }} /><Press t="1978 · Nike Air (Tailwind)" at={8} size={46} seed={9} first={{ bg: "#d8392b", color: "#fff4e6" }} /><Note t="사진: 재출시 모델 (참고)" /></AbsoluteFill>),
  47: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const two = f > d * 0.5; return (<AbsoluteFill>
      {!two ? <><Photo k="gel" d={d} pos="50% 55%" move={{ s: [1.05, 1.15] }} /><Press t="1986 · ASICS GEL" at={4} size={46} seed={10} first={{ bg: "#d8392b", color: "#fff4e6" }} /><Note t="사진: GEL-1130 (참고)" at={4} /></>
        : <Sequence from={Math.ceil(d * 0.5)}><Photo k="kipberlin" d={d} pos="50% 70%" move={{ s: [1.2, 1.35] }} /><Press t="2010년대 후반 · 카본 플레이트의 시대" at={2} size={46} seed={11} first={{ bg: "#d8392b", color: "#fff4e6" }} /><Note t="2023 베를린 마라톤" at={2} /></Sequence>}
    </AbsoluteFill>); }; return <L />;
  },
  48: (d) => (<AbsoluteFill><Photo k="vfcut" d={d} pos="50% 70%" move={{ s: [1.12, 1.3], x: [0, -40] }} /><Note t="레이싱화를 반으로 자르는 모습 (Nike Vaporfly)" at={8} /></AbsoluteFill>),
  49: (d) => (<AbsoluteFill><Photo k="disfront" d={d} pos="50% 55%" move={{ s: [1.08, 1.2] }} /><BigChip t="미드솔 = 발밑의 폼" top={110} /><Note t="잘라 본 러닝화 (참고 사진)" /></AbsoluteFill>),
  52: (d) => (<AbsoluteFill><Moving v="v_runform" alt="mshoe" altPos="50% 60%" d={d} from={CLIP.runform[2]} rate={0.5} move={{ s: [1.05, 1.2] }} /><BigChip t="반발력 = Energy Return" top={120} /></AbsoluteFill>),
  55: (d) => (<AbsoluteFill><Photo k="treadmill" d={d} pos="50% 50%" move={{ s: [1.05, 1.18] }} /><Shade /><Cap t="에너지 소모 평균 약 4% 감소 · 출처: Hoogkamer 외 (2018), Sports Medicine" size={32} /><Note t="러닝머신 위 러너 (참고 사진)" /></AbsoluteFill>),
  57: (d) => (<AbsoluteFill><Photo k="vfwear2" d={d} pos="50% 96%" move={{ s: [1.15, 1.3], y: [0, -30] }} /><BigChip t="갑피 — 얇은 니트 · 메쉬" top={110} /><Note t="사진 속 모델: Nike Vaporfly Next%" /></AbsoluteFill>),
  58: (d) => (<AbsoluteFill><Photo k="freesole" d={d} pos="50% 50%" move={{ s: [0.92, 1.0], r: [2, 0] }} bg="#1a1712" /><BigChip t="밑창 고무 — 필요한 곳에만" top={110} /><Note t="러닝화 밑창 (참고 사진)" /></AbsoluteFill>),
  60: (d) => (<AbsoluteFill><Photo k="boston14" d={d} pos="50% 50%" move={{ s: [1.05, 1.15], x: [40, -40] }} /><Shade /><Note t="2014 보스턴 마라톤 선두 그룹" /></AbsoluteFill>),
  61: (d) => {
    const L: React.FC = () => {
      const f = useCurrentFrame(); const p = lin(f, 4, d - 34, 0, 1, Easing.inOut(Easing.quad)); const sec = Math.round(p * 7200);
      const t = `${Math.floor(sec / 3600)}:${String(Math.floor((sec % 3600) / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
      return (<AbsoluteFill style={{ fontFamily: FONT }}>
        <Photo k="stopwatch" d={d} pos="50% 50%" move={{ s: [1.0, 1.15] }} filter="brightness(0.32) blur(3px)" />
        <TrackGauge cx={960} cy={470} w={1420} h={640} p={p} mark={0} markLabel="FINISH" />
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", color: "#fff", fontFamily: DISPLAY, fontSize: 210, lineHeight: 1, fontVariantNumeric: "tabular-nums", transform: `${SLANT} scale(${p >= 1 ? 1 + 0.1 * Math.exp(-(f - (d - 34)) / 5) : 1})` }}>{t}</div>
        <Track t="42.195 KM" at={8} to={0.2} style={{ position: "absolute", left: 0, right: 0, top: 570, textAlign: "center", color: "#ffd86b", fontFamily: DISPLAY, fontSize: 56 }} />
      </AbsoluteFill>);
    }; return <L />;
  },
  62: (d) => (<AbsoluteFill><Photo k="kiplondon" d={d} pos="60% 45%" move={{ s: [1.05, 1.2], x: [-30, 30] }} /><Cap t="2017 브레이킹2 (몬차) · 2:00:25 · 비공인" /><Note t="사진: 엘리우드 킵초게, 2018 런던 마라톤 (참고)" /></AbsoluteFill>),
  63: (d) => (
    <AbsoluteFill style={{ background: "#0b0c0f", fontFamily: FONT }}>
      <Photo k="ineoslast" d={d} pos="50% 45%" move={{ s: [1.02, 1.12] }} credit={false} />
      <PhotoCard k="ineosform" x={1330} y={300} w={460} h={520} rot={3} at={40} fit="contain" caption="페이스메이커 대형" />
      <Cap t="2019 빈 · 1:59:40 · 페이스메이커 교대 등 특별 조건 → 비공인" size={32} />
      <Credit k={["ineoslast", "ineosform"]} />
    </AbsoluteFill>
  ),
  64: (d) => (<AbsoluteFill><Photo k="kiptum" d={d} pos="50% 30%" move={{ s: [1.05, 1.2], y: [0, 40] }} /><Cap t="2023 시카고 · 켈빈 킵툼 · 2:00:35 · 당시 세계기록" /></AbsoluteFill>),
  65: (d) => (<AbsoluteFill><Moving v="v_london26" alt="london25" d={d} from={CLIP.london[0]} move={{ s: [1.05, 1.15] }} /><Cap t="2026.4.26 런던 마라톤" />{!VIDEO.v_london26 && <Note t="사진: 2025 런던 마라톤 (참고)" />}</AbsoluteFill>),
  66: (d) => {
    const L: React.FC = () => { const f = useCurrentFrame(); const tick = Math.min(30, Math.floor(lin(f, 0, 36, 24, 30, Easing.linear))); return (<AbsoluteFill style={{ fontFamily: FONT }}>
      <Moving v="v_london26" alt="sawe" altPos="50% 25%" d={d} from={CLIP.london[1]} move={{ s: [1.1, 1.2] }} filter={f < 39 ? "brightness(0.55)" : "brightness(0.85)"} />
      <TrackGauge cx={960} cy={430} w={1380} h={600} p={lin(f, 0, 39, 0.8, 1, Easing.out(Easing.quad))} mark={0} markLabel={f >= 39 ? "2:00:00" : "2:00:00 벽"} markDone={f >= 39} color="#ffd86b" />
      <Clock t={`1:59:${String(tick).padStart(2, "0")}`} size={170} y="40%" scale={f >= 39 ? 1 + 0.12 * Math.exp(-(f - 39) / 5) : 1} />
      <Flash at={39} />
      <Cap t="사바스찬 사웨 · 1:59:30 · 세계육상연맹 공인 세계기록" at={45} />
      <Note t={VIDEO.v_london26 ? "같은 대회 2위 요미프 케젤차도 2시간 이내" : "사진: 사바스찬 사웨, 2025 베를린 마라톤 (참고) · 같은 대회 2위 케젤차도 2시간 이내"} at={60} />
    </AbsoluteFill>); }; return <L />;
  },
  68: (d) => (<AbsoluteFill><Photo k="tamalpais" d={d} pos="50% 50%" move={{ s: [1.05, 1.2], x: [0, -60] }} /><Chip t="훈련" x={560} y={300} at={20} /><Chip t="코스" x={960} y={300} at={34} /><Chip t="날씨" x={1360} y={300} at={48} /></AbsoluteFill>),
  69: (d) => (<AbsoluteFill><Photo k="mudrun" d={d} pos="50% 60%" move={{ s: [1.2, 1.05] }} /><Vignette k={0.5} /></AbsoluteFill>),
  71: (d) => (<AbsoluteFill><Photo k="drop" d={d} pos="50% 50%" move={{ s: [1.05, 1.15] }} /><BigChip t="① 최소 물" top={140} size={70} /></AbsoluteFill>),
  72: (d) => (<AbsoluteFill><Photo k="drop2" d={d} pos="50% 50%" move={{ s: [1.05, 1.2] }} /><BigChip t="필요한 만큼만 · 수분 노출 ↓" top={140} size={42} /></AbsoluteFill>),
  73: (d) => (<AbsoluteFill><Photo k="foam" d={d} pos="50% 50%" move={{ s: [1.05, 1.2] }} /><BigChip t="② 최소 세제" top={140} size={70} /></AbsoluteFill>),
  75: (d) => (<AbsoluteFill><Photo k="rinse" d={d} pos="50% 50%" move={{ s: [1.1, 1.25], y: [0, -30] }} /><Note t="세제 잔여물은 깨끗한 물로 충분히 헹굼 (참고 사진)" /></AbsoluteFill>),
  77: (d) => (<AbsoluteFill><Photo k="dryline" d={d} pos="50% 50%" move={{ s: [1.05, 1.18], x: [30, -30] }} /><Chip t="과도한 열 ✕" x={560} y={240} at={20} color="#e0503a" /><Chip t="통풍 ○" x={1360} y={240} at={36} color="#4fc3a1" /></AbsoluteFill>),
  78: (d) => (<AbsoluteFill><Photo k="drywall" d={d} pos="50% 50%" move={{ s: [1.05, 1.2] }} /><BigChip t="충분히 자연건조" top={140} /></AbsoluteFill>),
  81: (d) => (<AbsoluteFill><Moving v="v_arakawa" alt="mist" d={d} from={CLIP.arakawa[0]} move={{ s: [1.02, 1.1] }} /><Vignette k={0.4} /></AbsoluteFill>),
  82: (d) => (<AbsoluteFill><Photo k="shoewash2" d={d} pos="50% 30%" move={{ s: [1.25, 1.1] }} /><BigChip t="그 이상은 → 신발세탁전문가에게" top={120} size={42} /></AbsoluteFill>),
  83: (d) => (<AbsoluteFill><Moving v="v_budapest" alt="london25b" d={d} from={CLIP.budapest[0]} move={{ s: [1.04, 1.12] }} /><Vignette k={0.4} /><Note t={VIDEO.v_budapest ? "2026 부다페스트 마라톤" : "2025 런던 마라톤"} at={10} /></AbsoluteFill>),
};


// ── 모션그래픽 v2 (2026-12-04 사장님: 글자가 작고 잘 안 보임 → 컷 29 견본 기준으로 전면 재작업)
// 기준: 제목 88~128px · 핵심 숫자 64px 이상 · 가장 작은 글자 28px · 진한 바탕 위 흰 글자 · 내용은 y 920 위(자막 자리 비움)
const BG2: React.FC<{ photo?: MediaKey; pos?: string; light?: boolean }> = ({ photo, pos = "50% 50%", light }) => (
  <AbsoluteFill style={{ background: light ? "radial-gradient(ellipse at 50% 40%, #fbfaf7 0%, #e4dfd4 100%)" : "linear-gradient(135deg,#161a21 0%,#0a0b0e 100%)", overflow: "hidden" }}>
    {photo && <Img src={A(MEDIA[photo].file)} style={{ position: "absolute", inset: -40, width: "calc(100% + 80px)", height: "calc(100% + 80px)", objectFit: "cover", objectPosition: pos, filter: "blur(16px) brightness(0.32) saturate(0.8)" }} />}
  </AbsoluteFill>
);
const Head: React.FC<{ t: string; sub?: string; color?: string; at?: number; x?: number; y?: number; size?: number; box?: boolean; dark?: boolean; subColor?: string }> = ({ t, sub, color = "#ff6a4d", at = 0, x = 80, y = 64, size = 88, box, dark, subColor }) => {
  const f = useCurrentFrame();
  const k = lin(f, at, at + 12, 0, 1, out3);
  const g = useGrow(at, 10);
  const nT = Array.from(t).length;
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", gap: 22, padding: box ? "18px 30px 20px 22px" : 0, borderRadius: 20, background: box ? `rgba(8,10,14,${0.78 * k})` : "none", fontFamily: FONT, maxWidth: 1760 }}>
      <div style={{ width: 12, borderRadius: 6, background: color, transform: `scaleY(${g})`, transformOrigin: "50% 0" }} />
      <div>
        <Rise t={t} at={at + 4} stagger={nT > 14 ? 0.8 : 1.4} dur={16} style={{ color: dark ? "#16181c" : "#fff", fontSize: size, fontWeight: 900, lineHeight: 1.05, letterSpacing: -1, transform: "skewX(-6deg)", transformOrigin: "0 100%" }} />
        {sub && <Rise t={sub} at={at + 10 + Math.min(nT, 14)} stagger={0.5} dur={14} style={{ color: subColor ?? (dark ? "#3a3d44" : "rgba(255,255,255,0.92)"), fontSize: 44, fontWeight: 700, marginTop: 12 }} />}
        {!box && <Lanes at={at + 8} w={Math.min(760, Math.max(420, nT * size * 0.62))} color={color} dark={dark} />}
      </div>
    </div>
  );
};
const Card2: React.FC<{ x: number; y: number; w: number; h: number; color: string; at?: number; children: React.ReactNode; center?: boolean }> = ({ x, y, w, h, color, at = 0, children, center }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: f - at, fps, config: { damping: 13, stiffness: 170 } });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxSizing: "border-box", padding: "20px 26px", borderRadius: 20, background: "rgba(255,255,255,0.09)", borderTop: `10px solid ${color}`, color: "#fff", fontFamily: FONT, transform: `scale(${sp})`, opacity: Math.min(1, sp * 1.4), display: "flex", flexDirection: "column", justifyContent: "center", alignItems: center ? "center" : "flex-start", textAlign: center ? "center" : "left" }}>{children}</div>
  );
};
const Foot2: React.FC<{ t: string; at?: number; y?: number; dark?: boolean }> = ({ t, at = 20, y = 862, dark }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", left: 80, top: y, color: dark ? "#4a4d55" : "rgba(255,255,255,0.78)", fontFamily: FONT, fontSize: 30, fontWeight: 700, opacity: lin(f, at, at + 10, 0, 1) }}>{t}</div>;
};
const Pill: React.FC<{ t: string; x: number; y: number; color: string; at?: number; size?: number; textColor?: string }> = ({ t, x, y, color, at = 0, size = 52, textColor = "#fff" }) => {
  const f = useCurrentFrame();
  const k = lin(f, at, at + 12, 0, 1, Easing.bezier(0.16, 1, 0.3, 1));
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) skewX(${(1 - k) * -12}deg)`, clipPath: `inset(-4px ${(1 - k) * 100}% -4px 0 round 16px)`, padding: "10px 28px", borderRadius: 16, background: color, color: textColor, fontFamily: FONT, fontSize: size, fontWeight: 900, whiteSpace: "nowrap" }}><Rise t={t} at={at + 4} stagger={0.8} dur={14} /></div>;
};
// 사진 상자 (cut 29 와 같은 adios3 옆모습). 원본 좌표 → 화면 좌표
const PhotoBox: React.FC<{ k: MediaKey; x: number; y: number; w: number; d: number; h?: number; pos?: string }> = ({ k, x, y, w, d, h, pos = "50% 50%" }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h ?? w * (1122 / 1920), borderRadius: 24, overflow: "hidden", boxShadow: "0 30px 60px rgba(0,0,0,0.6)" }}>
      <Img src={A(MEDIA[k].file)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${lin(f, 0, d, 1.0, 1.05)})` }} />
    </div>
  );
};
const FOAM2 = ["ZoomX LT", "Lightstrike Pro", "FF LEAP / FF TURBO", "PEBA 2층", "Infinion", "PWRRUN HG + PB"];
const QS2 = ["무엇으로\n튀어 오를까", "카본은\n어떤 모양일까", "발은 어떻게\n굴러갈까", "누구를 위한\n신발일까"];
const Evo: React.FC<{ d: number; sub: string; freeze?: boolean }> = ({ d, sub, freeze }) => {
  const f = useCurrentFrame();
  const fz = freeze && f > 40;
  const k = lin(f, 4, 18, 0, 1, out3);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 45%, #1f3266 0%, #070910 75%)", fontFamily: FONT, overflow: "hidden" }}>
      <Feather x={1240} y={fz ? 180 : 40 + f * 3.2} s={1.6} r={fz ? 18 : 18 + f * 0.5} />
      <Feather x={1560} y={fz ? 120 : -40 + f * 2.6} s={1.0} r={-10} />
      <div style={{ position: "absolute", left: 110, top: 190, opacity: Math.max(k, 1) }}>
        <Echo t="97g" at={14} n={3} gap={0.22} color="rgba(140,180,255,0.7)" style={{ fontSize: 300, fontFamily: DISPLAY, lineHeight: 1, letterSpacing: 2 }} />
        <Count t="97g" at={4} dur={22} style={{ position: "relative", color: "#fff", fontSize: 300, fontFamily: DISPLAY, lineHeight: 1, letterSpacing: 2 }} unitStyle={{ fontSize: "0.7em" }} />
      </div>
      <div style={{ position: "absolute", left: 120, top: 520, opacity: lin(f, 14, 26, 0, 1) }}>
        <div style={{ display: "inline-block", padding: "6px 18px", borderRadius: 10, background: BRC.adidas, color: "#fff", fontSize: 40, fontWeight: 900 }}>adidas</div>
        <Rise t="Adios Pro Evo 3" at={18} stagger={1} style={{ color: "#fff", fontSize: 72, fontWeight: 900, marginTop: 14 }} />
        <Rise t={sub} at={26} stagger={0.8} style={{ color: "rgba(255,255,255,0.9)", fontSize: 48, fontWeight: 700, marginTop: 8 }} />
      </div>
      <Foot2 t="무게·가격: 2026.12 공식 발표 기준 · 공식 페이지 확인" at={30} />
      {fz && <div style={{ position: "absolute", inset: 28, border: "8px solid #ff5a4a", borderRadius: 8 }} />}
      {freeze && <Flash at={41} />}
      <div style={{ display: "none" }}>{d}</div>
    </AbsoluteFill>
  );
};

const SC_MG2: Record<number, R> = {
  13: (d) => {
    const W = [["208g", "US10"], ["약 177g", "US9"], ["170g", "US9"], ["226g", "US10"], ["198g", "US9.5"], ["207g", ""]];
    const L: React.FC = () => (
      <AbsoluteFill style={{ fontFamily: FONT }}>
        <BG2 photo="hokashelf" />
        <Head t="오늘 비교할 6켤레" sub="모두 카본 플레이트를 넣은 대회용" />
        {BRANDS.map((b, i) => (
          <Card2 key={i} x={80 + (i % 3) * 600} y={290 + Math.floor(i / 3) * 280} w={570} h={256} color={b.color} at={8 + i * 5}>
            <div style={{ fontSize: 34, fontWeight: 800, opacity: 0.85 }}>{b.name}</div>
            <div style={{ fontSize: 38, fontWeight: 900, marginTop: 2, whiteSpace: "nowrap" }}>{b.model}</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 6 }}><Count t={W[i][0]} at={14 + i * 5} style={{ fontSize: 76, fontFamily: DISPLAY, lineHeight: 1.05 }} unitStyle={{ fontFamily: FONT, fontWeight: 800, fontSize: "0.55em" }} /><span style={{ fontSize: 32, opacity: 0.8, fontWeight: 700 }}>{W[i][1]}</span></div>
          </Card2>
        ))}
        <Foot2 t="무게: 제조사 공표 (기준 사이즈 다름) · 가격·출시는 2026.12 기준, 공식 페이지 확인" at={30} />
      </AbsoluteFill>
    ); return <L />;
  },
  14: (d) => {
    const L: React.FC = () => {
      const f = useCurrentFrame(); const { fps } = useVideoConfig();
      return (
        <AbsoluteFill style={{ fontFamily: FONT }}>
          <BG2 photo="berlinkp" />
          <Head t="네 가지 질문으로 비교" />
          {QS2.map((q, i) => {
            const sp = spring({ frame: f - 2 - i * 6, fps, config: { damping: 12, stiffness: 170 } });
            const zoom = i === 0 ? lin(f, d - 22, d, 1, 1.12) : 1;
            return (
              <div key={i} style={{ position: "absolute", left: 80 + i * 445, top: 250, width: 420, transform: `translateY(${(1 - sp) * -500}px) rotate(${(1 - sp) * (i % 2 ? 8 : -8)}deg) scale(${zoom})`, transformOrigin: "top center" }}>
                <div style={{ width: 4, height: 50, background: "rgba(255,255,255,0.6)", margin: "0 auto" }} />
                <div style={{ height: 470, boxSizing: "border-box", background: i === 0 ? "#fff3dc" : "#f6f5f2", borderRadius: 24, padding: "40px 22px", textAlign: "center", boxShadow: "0 24px 50px rgba(0,0,0,0.55)", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                  <Track t={`Q${i + 1}`} at={6 + i * 6} to={0.06} style={{ color: "#e0503a", fontSize: 64, fontFamily: DISPLAY, lineHeight: 1 }} />
                  <Rise t={q} at={9 + i * 6} stagger={0.7} style={{ color: "#16181c", fontSize: 58, fontWeight: 900, marginTop: 18, lineHeight: 1.25 }} />
                </div>
              </div>
            );
          })}
        </AbsoluteFill>
      );
    }; return <L />;
  },
  16: (d) => {
    const L: React.FC = () => (
      <AbsoluteFill style={{ fontFamily: FONT }}>
        <BG2 photo="ispo" />
        <Head t="폼 이름부터 다르다" sub="브랜드마다 붙인 미드솔 폼 이름" />
        {BRANDS.map((b, i) => (
          <Card2 key={i} x={80 + (i % 3) * 600} y={300 + Math.floor(i / 3) * 280} w={570} h={250} color={b.color} at={4 + i * 3} center>
            <div style={{ fontSize: 36, fontWeight: 800, opacity: 0.85 }}>{b.name}</div>
            <div style={{ fontSize: FOAM2[i].length > 14 ? 46 : 58, fontWeight: 900, marginTop: 10, whiteSpace: "nowrap" }}>{FOAM2[i]}</div>
          </Card2>
        ))}
      </AbsoluteFill>
    ); return <L />;
  },
  18: (d) => {
    const L: React.FC = () => {
      const f = useCurrentFrame(); const sep = lin(f, 20, 55, 0, 1);
      return (
        <AbsoluteFill style={{ fontFamily: FONT }}>
          <BG2 />
          <Head t="두 층 폼" sub="성격이 다른 폼을 위아래로 겹침" />
          <div style={{ position: "absolute", left: 120, top: 300 }}>
            <svg width={1250} height={530} viewBox="-12 -140 424 176" style={{ overflow: "visible" }}>
              <path d={UPPER} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.5)" strokeWidth={1.5} strokeDasharray="6 5" />
              <g transform={`translate(0,${-sep * 20})`}><path d="M4,-50 C120,-44 300,-40 392,-44 C400,-38 398,-30 392,-28 C300,-24 140,-22 6,-26Z" fill="#ffb74d" stroke="#ffd59a" strokeWidth={1.5} /></g>
              <g transform={`translate(0,${sep * 20})`}><path d="M6,-26 C140,-22 300,-24 392,-28 C404,-14 390,-6 372,-8 C300,0 140,6 40,4 C14,2 4,-10 6,-26Z" fill="#5aa8ff" stroke="#a8d0ff" strokeWidth={1.5} /></g>
            </svg>
          </div>
          <Pill t="위층 폼" x={1600} y={520} color="#ffb74d" textColor="#2a1a00" at={40} size={60} />
          <Pill t="아래층 폼" x={1600} y={700} color="#5aa8ff" textColor="#04203a" at={48} size={60} />
          <Foot2 t="예: 써코니 · 호카 · 아식스(엣지)   ※ 구조 개념도" at={30} />
        </AbsoluteFill>
      );
    }; return <L />;
  },
  20: (d) => {
    const L: React.FC = () => {
      const f = useCurrentFrame(); const k = lin(f, 30, 60, 0, 1, out3);
      return (
        <AbsoluteFill style={{ fontFamily: FONT }}>
          <BG2 photo="nb750" />
          <Head t="New Balance SC Elite v6" sub="미드솔 소재를 아예 바꿨다" color={BRC["New Balance"]} />
          <div style={{ position: "absolute", left: 120, top: 380, width: 640, height: 230, borderRadius: 28, background: "#3a3d44", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 84, fontWeight: 900, opacity: 1 - k * 0.55 }}>FuelCell</div>
          <div style={{ position: "absolute", left: 120 + 60, top: 495, width: 520 * k, height: 10, background: "#ff5a4a", borderRadius: 5 }} />
          <div style={{ position: "absolute", left: 830, top: 420, color: "#fff", fontSize: 130, fontWeight: 900, opacity: lin(f, 20, 32, 0, 1) }}>→</div>
          <div style={{ position: "absolute", left: 1100, top: 380, width: 700, height: 230, borderRadius: 28, background: "linear-gradient(135deg,#4fb0ff,#1f6fd6)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 96, fontWeight: 900, transform: `scale(${0.7 + k * 0.3})`, opacity: k }}><Rise t="Infinion" at={34} stagger={1.2} /></div>
          <Label x={440} y={640} t="이전" size={44} at={0} />
          <Label x={1450} y={640} t="새 소재" size={44} at={40} />
          <Pill t="정답은 하나가 아니다" x={960} y={820} color="#ff6a4d" at={Math.round(d * 0.62)} size={56} />
        </AbsoluteFill>
      );
    }; return <L />;
  },
  22: (d) => {
    const L: React.FC = () => {
      const f = useCurrentFrame(); const ry = lin(f, 0, d, -25, 25);
      return (
        <AbsoluteFill style={{ fontFamily: FONT }}>
          <BG2 />
          <Head t="한 장짜리 판" sub="신발 길이만큼 이어진 카본 플레이트" />
          <AbsoluteFill style={{ perspective: 1600, alignItems: "center", justifyContent: "center", top: 20 }}>
            <div style={{ transform: `rotateX(52deg) rotateZ(${ry}deg)`, filter: "drop-shadow(0 40px 40px rgba(0,0,0,0.7))" }}><Plate w={1050} /></div>
          </AbsoluteFill>
          {["NIKE", "HOKA", "New Balance", "ASICS"].map((n, i) => <Pill key={n} t={n} x={330 + i * 420} y={860} color={BRC[n]} at={12 + i * 6} size={46} />)}
        </AbsoluteFill>
      );
    }; return <L />;
  },
  23: (d) => {
    const L: React.FC = () => {
      const f = useCurrentFrame(); const m = lin(f, 30, 75, 0, 1);
      return (
        <AbsoluteFill style={{ fontFamily: FONT }}>
          <BG2 />
          <Head t="adidas Adios Pro 5" sub="카본 모양: 막대형 → 테두리형" color={BRC.adidas} />
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <g opacity={1 - m}>{[-2, -1, 0, 1, 2].map((k) => <path key={k} d={`M360,${520 + k * 26} C700,${520 + k * 46} 1100,${520 + k * 58} 1560,${520 + k * 74}`} stroke="#ff6a4d" strokeWidth={20} strokeLinecap="round" fill="none" />)}</g>
            <g opacity={m}><path d="M360,450 C800,400 1250,400 1560,470 L1560,610 C1250,680 800,680 360,620" stroke="#ff6a4d" strokeWidth={28} fill="none" strokeLinecap="round" /></g>
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: 730, textAlign: "center", color: "#fff" }}>
            <Rise key={m < 0.5 ? "a" : "b"} t={m < 0.5 ? "ENERGYRODS" : "ENERGYRIM"} at={m < 0.5 ? 4 : 53} stagger={1.2} style={{ fontSize: 104, fontFamily: DISPLAY, letterSpacing: 2, lineHeight: 1.05 }} />
            <Rise key={m < 0.5 ? "c" : "d"} t={m < 0.5 ? "막대 모양 (이전)" : "테두리를 따라 두른 형태"} at={m < 0.5 ? 10 : 60} stagger={0.8} style={{ fontSize: 44, fontWeight: 800, opacity: 0.9, marginTop: 6 }} />
          </div>
        </AbsoluteFill>
      );
    }; return <L />;
  },
  24: (d) => (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <BG2 photo="peregrine" />
      <Head t="Saucony Endorphin Pro 5" sub="판에 홈을 낸 카본 플레이트" color={BRC.Saucony} />
      <Cam d={d} s={[1, 1.12]}>
        <div style={{ position: "absolute", left: 210, top: 360 }}><Plate w={1500} slot /></div>
      </Cam>
      <Pill t="홈 (Slot)" x={960} y={830} color={BRC.Saucony} textColor="#2a1c00" at={18} size={56} />
    </AbsoluteFill>
  ),
  32: (d) => {
    const L: React.FC = () => {
      const f = useCurrentFrame();
      return (
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#7395bd 0%,#ecd0a6 55%,#3a3c42 55.2%,#1d1e22 100%)", overflow: "hidden", fontFamily: FONT }}>
          <div style={{ position: "absolute", left: 958, top: 0, width: 4, height: 1080, background: "#fff" }} />
          <Stick x={480} y={600} s={1.6} />
          <Stick x={1440} y={600} s={1.4} />
          {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 120 + i * 300, top: 690, opacity: f > 10 + i * 10 ? 1 : 0, transform: "rotate(-90deg)" }}><Sole w={160} fill="#55585f" /></div>)}
          {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 1010 + i * 150, top: 690, opacity: f > 6 + i * 5 ? 1 : 0, transform: "rotate(-90deg)" }}><Sole w={160} fill="#55585f" /></div>)}
          <div style={{ position: "absolute", left: 140, top: 860, width: lin(f, 10, 40, 0, 640), height: 8, background: "#ff6a4d", borderRadius: 4 }} />
          <div style={{ position: "absolute", left: 1030, top: 860, width: lin(f, 6, 36, 0, 760), height: 8, background: "#ff6a4d", borderRadius: 4 }} />
          {[["SKY", "보폭을 넓게 — 성큼성큼", 480, 0], ["EDGE", "발 회전을 빠르게 — 잰걸음", 1440, 14]].map(([t, s, x, at]) => (
            <div key={t as string} style={{ position: "absolute", left: (x as number) - 420, top: 60, width: 840, textAlign: "center", opacity: lin(f, at as number, (at as number) + 10, 0, 1) }}>
              <span style={{ display: "inline-block", padding: "12px 34px 16px", borderRadius: 20, background: "rgba(8,10,14,0.78)" }}>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 16, color: "#fff", lineHeight: 1 }}><Track t="METASPEED" at={at as number} to={0.08} style={{ fontSize: 44, color: "#7fd6ff", fontFamily: DISPLAY }} /><Rise t={t as string} at={(at as number) + 4} stagger={2} style={{ fontSize: 120, fontFamily: DISPLAY, letterSpacing: 3 }} /></div>
                <Rise t={s as string} at={(at as number) + 10} stagger={0.6} style={{ color: "#fff", fontSize: 44, fontWeight: 800, marginTop: 8 }} />
              </span>
            </div>
          ))}
        </AbsoluteFill>
      );
    }; return <L />;
  },
  35: (d) => <Evo d={d} sub="599,000원 · 한정판" freeze />,
  36: (d) => {
    const WT: Array<[number, string, string]> = [[208, "208g", "US10"], [177, "약 177g", "US9"], [170, "170g", "US9"], [226, "226g", "US10"], [198, "198g", "US9.5"], [207, "207g", ""]];
    const L: React.FC = () => {
      const f = useCurrentFrame();
      return (
        <AbsoluteFill style={{ fontFamily: FONT }}>
          <BG2 />
          <Head t="공표 무게" sub="기준 사이즈가 달라 직접 비교는 할 수 없어요" subColor="#ffb4a0" />
          {BRANDS.map((b, i) => {
            const k = lin(f, 6 + i * 3, 24 + i * 3, 0, 1, out3); const y = 300 + i * 96;
            return (
              <div key={i}>
                <div style={{ position: "absolute", left: 80, top: y, width: 300, height: 78, display: "flex", alignItems: "center", borderLeft: `10px solid ${b.color}`, paddingLeft: 18, color: "#fff", fontSize: 38, fontWeight: 900 }}>{b.name}</div>
                <div style={{ position: "absolute", left: 420, top: y + 10, width: (WT[i][0] / 226) * 940 * k, height: 58, borderRadius: 10, background: b.color, opacity: 0.9 }} />
                <div style={{ position: "absolute", left: 440 + (WT[i][0] / 226) * 940 * k, top: y, height: 78, display: "flex", alignItems: "center", gap: 12, color: "#fff", opacity: k }}>
                  <Count t={WT[i][1]} at={6 + i * 3} dur={18} style={{ fontSize: 62, fontFamily: DISPLAY }} unitStyle={{ fontFamily: FONT, fontWeight: 800, fontSize: "0.55em" }} /><span style={{ fontSize: 30, fontWeight: 700, opacity: 0.8 }}>{WT[i][2]}</span>
                </div>
              </div>
            );
          })}
          <Foot2 t="제조사 공표 기준 · 무게는 여러 기준 중 하나" at={40} y={884} />
        </AbsoluteFill>
      );
    }; return <L />;
  },
  37: (d) => {
    const COLS = ["폼", "플레이트", "형상", "맞춤"];
    const VAL = [["ZoomX + 에어", "한 장 판", "로커", "—"], ["Lightstrike Pro", "ENERGYRIM", "—", "—"], ["FF LEAP/TURBO", "한 장 판", "—", "SKY·EDGE"], ["PEBA 2층", "한 장 판", "메타로커", "안정감"], ["Infinion", "한 장 판", "—", "2E"], ["PWRRUN HG+PB", "홈 낸 판", "스피드롤", "—"]];
    const L: React.FC = () => {
      const f = useCurrentFrame();
      return (
        <AbsoluteFill style={{ fontFamily: FONT }}>
          <BG2 />
          <div style={{ position: "absolute", left: 80, top: 60, width: 1760 }}>
            <div style={{ display: "grid", gridTemplateColumns: "290px repeat(4, 1fr)", gap: 12 }}>
              <div />
              {COLS.map((c, i) => <div key={i} style={{ color: "#ff8a70", fontSize: 46, fontWeight: 900, textAlign: "center", padding: "6px 0", opacity: lin(f, 4 + i * 6, 12 + i * 6, 0, 1) }}>{c}</div>)}
              {BRANDS.map((b, j) => (
                <React.Fragment key={j}>
                  <div style={{ color: "#fff", fontSize: 38, fontWeight: 900, height: 108, display: "flex", alignItems: "center", paddingLeft: 18, borderLeft: `10px solid ${b.color}` }}>{b.name}</div>
                  {VAL[j].map((v, i) => <div key={i} style={{ background: "rgba(255,255,255,0.1)", borderRadius: 14, color: v === "—" ? "rgba(255,255,255,0.45)" : "#fff", fontSize: 38, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", opacity: lin(f, 4 + i * 4 + j * 1.5, 10 + i * 4 + j * 1.5, 0, 1) }}>{v}</div>)}
                </React.Fragment>
              ))}
            </div>
          </div>
          <Foot2 t="키워드 정리 · 점수 매기지 않음" at={30} y={872} />
        </AbsoluteFill>
      );
    }; return <L />;
  },
  50: (d) => {
    const L: React.FC = () => (
      <AbsoluteFill style={{ fontFamily: FONT }}>
        <BG2 />
        <Head t="폼의 발전" sub="더 가볍고, 더 잘 튀어 오르게" />
        {([["EVA", 46, "#9aa1ad"], ["TPU", 62, "#7fc4ff"], ["PEBA 계열", 82, "#7dffb0"]] as Array<[string, number, string]>).map(([n, c, col], i) => (
          <Card2 key={i} x={80 + i * 610} y={290} w={540} h={520} color={col} at={6 + i * 12} center>
            <svg width={480} height={330}>{Array.from({ length: Math.ceil(480 / c) }, (_, x) => Array.from({ length: Math.ceil(330 / c) }, (_, y) => <circle key={`${x}-${y}`} cx={x * c + c / 2} cy={y * c + c / 2} r={c * 0.4} fill="none" stroke={col} strokeWidth={3} />))}</svg>
            <Rise t={n} at={14 + i * 12} stagger={1.4} style={{ fontSize: 76, fontFamily: DISPLAY, letterSpacing: 2, marginTop: 10 }} />
          </Card2>
        ))}
        {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 618 + i * 610, top: 500, color: "#fff", fontSize: 72, fontWeight: 900 }}>›</div>)}
        <Foot2 t="※ 소재 구조 개념도" at={30} />
      </AbsoluteFill>
    ); return <L />;
  },
  51: (d) => {
    const L: React.FC = () => {
      const f = useCurrentFrame(); const c = 0.5 + 0.5 * Math.cos((f / 40) * Math.PI * 2);
      return (
        <AbsoluteFill style={{ fontFamily: FONT }}>
          <BG2 />
          <div style={{ position: "absolute", left: 360, top: 120, width: 1200, height: 150, borderRadius: 20, background: "#4a4e57", transform: `translateY(${(1 - c) * 130}px)`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 56, fontWeight: 900 }}>착지 ↓</div>
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            {Array.from({ length: 14 }, (_, i) => Array.from({ length: 5 }, (_, j) => <ellipse key={`${i}-${j}`} cx={400 + i * 85} cy={360 + (j * 72) * (0.55 + 0.45 * c) + (1 - c) * 130} rx={36} ry={28 * (0.55 + 0.45 * c)} fill="rgba(127,196,255,0.18)" stroke="#7fc4ff" strokeWidth={4} />))}
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: 750, textAlign: "center" }}>
            <span style={{ display: "inline-block", padding: "12px 36px", borderRadius: 20, background: c < 0.5 ? "#3a3d44" : "#ff6a4d", color: "#fff", fontSize: 64, fontWeight: 900 }}>{c < 0.5 ? "눌림" : "복원 → 에너지 일부를 돌려줌"}</span>
          </div>
        </AbsoluteFill>
      );
    }; return <L />;
  },
  53: (d) => (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #1a2a3a 0%, #05080c 75%)" }} />
      <Head t="카본 플레이트" sub="부드러운 폼을 단단하게 잡아주는 뼈대" />
      <Cam d={d} x={[80, -80]}>
        <div style={{ position: "absolute", left: 260, top: 330 }}>
          <svg width={1400} height={580} viewBox="-12 -140 424 176" style={{ overflow: "visible" }}>
            <path d={UPPER} fill="rgba(120,180,255,0.06)" stroke="rgba(150,200,255,0.6)" strokeWidth={1.4} strokeDasharray="5 4" />
            <path d={MID} fill="rgba(120,180,255,0.12)" stroke="rgba(150,200,255,0.6)" strokeWidth={1.4} strokeDasharray="5 4" />
            <path d="M30,-22 C150,-18 280,-18 386,-34" stroke="#ff6a4d" strokeWidth={9} fill="none" style={{ filter: "drop-shadow(0 0 10px #ff6a4d)" }} />
          </svg>
        </div>
      </Cam>
      <Pill t="카본 플레이트" x={1500} y={820} color="#ff6a4d" at={16} size={52} />
    </AbsoluteFill>
  ),
  54: (d) => {
    const PTS: Array<[number, number]> = ([[1800, 912], [1700, 997], [1500, 1032], [1200, 1032], [900, 1022], [700, 1002], [500, 952], [420, 882]] as Array<[number, number]>).map(([x, y]) => [960 + (x - 960) * 0.86, 500 + (y - 540) * 0.86 + 21 * 0.14] as [number, number]);
    const L: React.FC = () => {
      const f = useCurrentFrame();
      const t = lin(f, 14, d - 8, 0, 1) * (PTS.length - 1); const i = Math.min(PTS.length - 2, Math.floor(t)); const u = t - i;
      const bx = PTS[i][0] + (PTS[i + 1][0] - PTS[i][0]) * u, by = PTS[i][1] + (PTS[i + 1][1] - PTS[i][1]) * u - 21;
      const path = PTS.map(([x, y], j) => `${j ? "L" : "M"}${x},${y - 21}`).join(" ");
      return (
        <AbsoluteFill style={{ fontFamily: FONT }}>
          <AbsoluteFill style={{ background: "#14110c" }}><AbsoluteFill style={{ transform: "translateY(-40px) scale(0.86)", borderRadius: 30, overflow: "hidden" }}><Photo k="cedge" d={d} pos="50% 100%" move={{ s: [1.0, 1.0] }} credit={false} /></AbsoluteFill></AbsoluteFill>
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <path d={path} stroke="#ffd86b" strokeWidth={10} fill="none" strokeDasharray="22 12" strokeLinejoin="round" />
            <circle cx={bx} cy={by} r={26} fill="#ff5a3c" stroke="#fff" strokeWidth={5} />
          </svg>
          <Pill t="앞부분이 들린 밑창" x={480} y={540} color="#ffd86b" textColor="#2a1c00" at={24} size={48} />
          <Head t="로커 형상" sub="발이 앞으로 굴러가도록" box />
          <Note t="사진 속 모델: HOKA Clifton Edge (참고)" at={10} />
          <Credit k="cedge" />
        </AbsoluteFill>
      );
    }; return <L />;
  },
  56: (d) => {
    const L: React.FC = () => {
      const f = useCurrentFrame(); const p1 = lin(f, 6, 30, 0, 1, out3); const p2 = lin(f, 16, 40, 0, 0.96, out3);
      return (
        <AbsoluteFill style={{ fontFamily: FONT }}>
          <BG2 />
          <Head t="에너지 4% ≠ 속도 4%" sub="효과도 사람마다 다르다" />
          <RingGauge cx={520} cy={590} r={175} p={p1} color="#8d939e" />
          <RingGauge cx={1000} cy={590} r={175} p={p2} color="#ff6a4d" showGap={f >= 44} />
          <Label x={520} y={530} t="100" at={30} size={84} /><Label x={1000} y={530} t="약 96" at={40} size={84} />
          <Pill t="−4%" x={1000} y={352} color="#ffd86b" textColor="#2a1c00" at={44} size={44} />
          <Label x={520} y={800} t="일반 신발" size={40} at={30} /><Label x={1000} y={800} t="카본 레이싱화" size={40} at={40} />
          <Rise t="≠ 속도" at={55} stagger={3} dur={18} style={{ position: "absolute", left: 1320, top: 440, color: "#ff8a70", fontSize: 130, fontWeight: 900 }} />
          <div style={{ position: "absolute", right: 80, top: 300, color: "rgba(255,255,255,0.78)", fontSize: 30, fontWeight: 700 }}>에너지 소모 (상댓값)</div>
        </AbsoluteFill>
      );
    }; return <L />;
  },
  59: (d) => {
    const L: React.FC = () => {
      const f = useCurrentFrame(); const k = lin(f, 12, 34, 0, 1, out3);
      const bx = 660, by = 190, sc = 1200 / 1920;
      const hx = bx + 1690 * sc, hTop = by + 530 * sc, hBot = by + 830 * sc;
      return (
        <AbsoluteFill style={{ fontFamily: FONT }}>
          <BG2 />
          <PhotoBox k="bondi6" x={bx} y={by} w={1200} h={600} pos="50% 0%" d={d} />
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <g opacity={k}>
              <line x1={hx} y1={hBot} x2={hx} y2={hBot - (hBot - hTop) * k} stroke="#ff5a3c" strokeWidth={10} strokeLinecap="round" />
              <line x1={hx - 26} y1={hBot} x2={hx + 26} y2={hBot} stroke="#ff5a3c" strokeWidth={8} strokeLinecap="round" />
              <line x1={hx - 26} y1={hBot - (hBot - hTop) * k} x2={hx + 26} y2={hBot - (hBot - hTop) * k} stroke="#ff5a3c" strokeWidth={8} strokeLinecap="round" />
            </g>
          </svg>
          <Pill t="밑창 두께" x={hx - 170} y={hTop - 50} color="#ff5a3c" at={24} size={44} />
          <div style={{ position: "absolute", left: 80, top: 200, width: 540, color: "#fff" }}>
            <Rise t="세계육상연맹" at={0} stagger={1.4} style={{ fontSize: 52, fontWeight: 900 }} />
            <Rise t="도로 경기 신발 규정" at={8} stagger={0.7} style={{ fontSize: 44, fontWeight: 700, marginTop: 6 }} />
            <div style={{ marginTop: 34 }}><Marker at={44} color="rgba(255,90,60,0.5)" h="22%"><Count t="≤ 40mm" at={30} dur={20} style={{ display: "inline-block", fontSize: 150, fontFamily: DISPLAY, color: "#ff8a70", lineHeight: 1 }} /></Marker></div>
            <div style={{ fontSize: 44, fontWeight: 800, marginTop: 20, opacity: lin(f, 36, 48, 0, 1) }}>밑창 두께 상한</div>
            <div style={{ fontSize: 34, fontWeight: 700, marginTop: 18, opacity: lin(f, 40, 52, 0, 1), color: "rgba(255,255,255,0.8)" }}>2020년 규정</div>
          </div>
          <Foot2 t="사진 속 모델: HOKA Bondi 6 (참고) · 표시는 이해를 돕는 그림" at={10} y={by + 600 + 10} />
          <Credit k="bondi6" />
        </AbsoluteFill>
      );
    }; return <L />;
  },
  67: (d) => <Evo d={d} sub="앞에서 본, 그 가벼운 신발" />,
  70: (d) => {
    const L: React.FC = () => {
      const f = useCurrentFrame(); const { fps } = useVideoConfig();
      return (
        <AbsoluteFill style={{ fontFamily: FONT }}>
          <BG2 light />
          <div style={{ position: "absolute", left: 0, right: 0, top: 110, display: "flex", justifyContent: "center" }}><div style={{ position: "relative" }}>
            <Echo t="최소세탁" at={10} n={2} gap={-0.32} color="rgba(22,24,28,0.25)" style={{ fontSize: 170, fontWeight: 900, letterSpacing: 8 }} />
            <Rise t="최소세탁" at={0} stagger={3} dur={18} style={{ position: "relative", fontSize: 170, fontWeight: 900, color: "#16181c", letterSpacing: 8 }} />
          </div></div>
          <Rise t="신발세탁전문가가 강조하는 세 가지" at={14} stagger={0.6} align="center" style={{ position: "absolute", left: 0, right: 0, top: 330, fontSize: 50, fontWeight: 700, color: "#3a3d44" }} />
          {[0, 1, 2].map((i) => {
            const sp = spring({ frame: f - 20 - i * 8, fps, config: { damping: 13 } });
            return <div key={i} style={{ position: "absolute", left: 360 + i * 440, top: 470, width: 320, height: 340, borderRadius: 28, border: "6px dashed #6b655b", transform: `scale(${sp})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 190, fontFamily: DISPLAY, color: "#6b655b" }}>{i + 1}</div>;
          })}
        </AbsoluteFill>
      );
    }; return <L />;
  },
  74: (d) => {
    const L: React.FC = () => {
      const f = useCurrentFrame(); const s = lin(f, 25, 70, 2.6, 1.7);
      return (
        <AbsoluteFill style={{ fontFamily: FONT }}>
          <BG2 light />
          <Head t="세제를 줄이면, 헹굼 물도 줄어든다" dark size={72} />
          <Drop x={560} y={500} s={s} c="#2a8a4a" />
          <Drop x={1360} y={500} s={s} c="#2a7bd4" />
          <div style={{ position: "absolute", left: 870, top: 420, fontSize: 140, color: "#e0503a", fontWeight: 900 }}>→</div>
          <Label x={560} y={700} t="세제 ↓" color="#16181c" size={96} at={10} />
          <Label x={1360} y={700} t="헹굼 물 ↓" color="#16181c" size={96} at={30} />
        </AbsoluteFill>
      );
    }; return <L />;
  },
  76: (d) => {
    const L: React.FC = () => {
      const f = useCurrentFrame(); const lv = lin(f, 10, 50, 0.85, 0.2);
      return (
        <AbsoluteFill style={{ fontFamily: FONT }}>
          <BG2 light />
          <Rise t="③ 최소 건조" at={0} stagger={2} dur={18} align="center" style={{ position: "absolute", left: 0, right: 0, top: 90, fontSize: 140, fontWeight: 900, color: "#16181c" }} />
          <div style={{ position: "absolute", left: 900, top: 330, width: 90, height: 400, borderRadius: 45, background: "#fff", border: "8px solid #16181c" }} />
          <div style={{ position: "absolute", left: 921, top: 338 + 400 * (1 - lv), width: 48, height: 392 * lv, background: "#e0503a", borderRadius: 24 }} />
          <div style={{ position: "absolute", left: 875, top: 700, width: 140, height: 140, borderRadius: 70, background: "#e0503a", border: "8px solid #16181c" }} />
          <Pill t="과도한 열 ✕" x={500} y={560} color="#e0503a" at={30} size={60} />
          <Pill t="자연건조 ○" x={1420} y={560} color="#2a8a4a" at={42} size={60} />
        </AbsoluteFill>
      );
    }; return <L />;
  },
  79: (d) => {
    const L: React.FC = () => (
      <AbsoluteFill style={{ fontFamily: FONT }}>
        <Photo k="mizuno" d={d} pos="50% 30%" move={{ s: [1.0, 1.0] }} filter="brightness(0.9)" credit={false} />
        <Point x={1300} y={507} tx={1520} ty={330} t="갑피 (천 · 니트)" at={12} />
        <Point x={620} y={667} tx={560} ty={870} t="미드솔 폼" at={22} />
                <Head t="소재 · 구조마다" sub="수분과 열에 영향을 받는다" box />
        <Credit k="mizuno" />
      </AbsoluteFill>
    ); return <L />;
  },
  80: (d) => {
    const L: React.FC = () => {
      const f = useCurrentFrame();
      return (
        <AbsoluteFill style={{ fontFamily: FONT }}>
          <BG2 light />
          {[["최소 물", "#2a7bd4"], ["최소 세제", "#2a8a4a"], ["최소 건조", "#e0503a"]].map(([t, c], i) => {
            const at = 6 + i * 22; const s = f >= at ? 1 + 1.2 * Math.exp(-(f - at) / 3) : 0;
            return (
              <div key={i} style={{ position: "absolute", left: 130 + i * 580, top: 200, width: 500, height: 500, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `18px solid ${c}`, background: "rgba(255,255,255,0.6)", transform: `scale(${s}) rotate(-8deg)`, opacity: f >= at ? 0.95 : 0 }} />
                <Rise t={t} at={at + 2} stagger={1.6} dur={12} style={{ position: "relative", fontSize: 92, fontWeight: 900, color: "#16181c" }} />
              </div>
            );
          })}
        </AbsoluteFill>
      );
    }; return <L />;
  },
  84: (d) => {
    const L: React.FC = () => {
      const f = useCurrentFrame(); const { fps } = useVideoConfig();
      const sp = spring({ frame: f - 2, fps, config: { damping: 15, stiffness: 120 } });
      const wipe = lin(f, 2, 20, 0, 100, out3);
      const sheen = lin(f, 22, 46, -30, 130);
      const btn = spring({ frame: f - 30, fps, config: { damping: 10, stiffness: 170 } });
      const fade = lin(f, d - 20, d, 1, 0);
      const LOGO = A("brand/shoecream_logo.png");
      return (
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #ffffff 0%, #f1ede4 62%, #e2dccf 100%)", fontFamily: FONT, opacity: fade }}>
          <div style={{ position: "absolute", left: 510, top: 150, width: 900, height: 520, transform: `scale(${0.88 + 0.12 * sp})`, clipPath: `inset(0 ${100 - wipe}% 0 0)` }}>
            <Img src={LOGO} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
            <div style={{ position: "absolute", inset: 0, WebkitMaskImage: `url(${LOGO})`, maskImage: `url(${LOGO})`, WebkitMaskSize: "contain", maskSize: "contain", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat", WebkitMaskPosition: "center", maskPosition: "center", background: `linear-gradient(100deg, rgba(255,255,255,0) ${sheen - 12}%, rgba(255,255,255,0.75) ${sheen}%, rgba(255,255,255,0) ${sheen + 12}%)` }} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 720, display: "flex", justifyContent: "center", gap: 28 }}>
            <div style={{ padding: "20px 76px", borderRadius: 60, background: "#e0312b", color: "#fff", fontSize: 58, fontWeight: 900, transform: `scale(${btn})`, boxShadow: "0 14px 30px rgba(224,49,43,0.35)" }}>구독</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center", color: "#5d584f", fontSize: 28, fontWeight: 700, opacity: lin(f, 40, 52, 0, 1) }}>{SPONSOR}</div>
        </AbsoluteFill>
      );
    }; return <L />;
  },
};

// 장면은 자기 Sequence 안에서 그려야 useCurrentFrame 이 컷 기준 프레임이 됨
const Scene: React.FC<{ n: number; d: number }> = ({ n, d }) => <>{(SC_REAL[n] ?? SC_MG2[n] ?? SC[n])?.(d)}</>;

// 컷별 효과음 [컷, 컷 안의 프레임, 파일, 볼륨]
const SFX_CUT: Array<[number, number, string, number]> = [
  ...[0, 1, 2, 3, 4].map((i) => [7, 12 + i * 5, "click.wav", 0.4] as [number, number, string, number]), [8, 52, "click.wav", 0.5], [8, 72, "click.wav", 0.5], [9, 8, "step.wav", 0.6], [11, 6, "impact.wav", 0.35],
  ...[0, 1, 2, 3].map((i) => [14, 6 + i * 14, "click.wav", 0.5] as [number, number, string, number]), [15, 12, "breath.wav", 0.4],
  ...[0, 1, 2, 3, 4, 5].map((i) => [16, 8 + i * 6, "click.wav", 0.35] as [number, number, string, number]), [18, 20, "click.wav", 0.6], [20, 52, "click.wav", 0.6],
  [21, 2, "riser.wav", 0.3], [25, 4, "step.wav", 0.8], [27, 18, "click.wav", 0.5], [28, 6, "step.wav", 0.8],
  ...[0, 1, 2, 3, 4, 5].map((i) => [29, 45 + i * 6, "tick.wav", 0.4] as [number, number, string, number]), [30, 4, "breath.wav", 0.4], [35, 40, "impact.wav", 0.35],
  ...[0, 1, 2, 3, 4, 5].map((i) => [36, 8 + i * 5, "click.wav", 0.35] as [number, number, string, number]), [39, 0, "riser.wav", 0.4],
  [40, 45, "impact.wav", 0.4], [43, 15, "click.wav", 0.5], [47, 70, "riser.wav", 0.3],
  ...[0, 1, 2, 3].map((i) => [48, 24 + i * 9, "click.wav", 0.6] as [number, number, string, number]), [51, 0, "step.wav", 0.4], [51, 40, "step.wav", 0.4], [52, 8, "step.wav", 0.8],
  [56, 55, "impact.wav", 0.3], [61, 0, "impact.wav", 0.4], ...Array.from({ length: 5 }, (_, i) => [61, 10 + i * 27, "tick.wav", 0.5] as [number, number, string, number]), [62, 0, "crowd.wav", 0.25], [63, 0, "impact.wav", 0.3], [64, 0, "crowd.wav", 0.25],
  ...Array.from({ length: 8 }, (_, i) => [65, i * 18, "tick.wav", 0.55] as [number, number, string, number]), ...Array.from({ length: 4 }, (_, i) => [66, i * 6, "tick.wav", 0.6] as [number, number, string, number]), [66, 39, "crowd.wav", 0.8], [66, 39, "impact.wav", 0.6],
  [69, 26, "step.wav", 0.6], [70, 20, "click.wav", 0.4], [71, 40, "drop.wav", 0.8], [72, 30, "drop.wav", 0.9], [73, 50, "drop.wav", 0.7], [77, 0, "wind.wav", 0.4],
  [80, 6, "impact.wav", 0.35], [80, 28, "impact.wav", 0.35], [80, 50, "impact.wav", 0.35], [81, 10, "riser.wav", 0.2], [83, 0, "step.wav", 0.4], [84, 4, "impact.wav", 0.4],
];

const SubsAll: React.FC = () => {
  const f = useCurrentFrame();
  const cur = CUTS_T.find((c) => f >= c.ns - 3 && f < c.ne + 5);
  if (!cur || (f >= S29 && f < 930)) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, display: "flex", justifyContent: "center", fontFamily: FONT }}>
      <div style={{ maxWidth: 1600, padding: "8px 26px", borderRadius: 14, background: "rgba(8,10,14,0.5)", fontSize: 46, fontWeight: 700, color: "#fff", textAlign: "center", textShadow: "0 2px 4px rgba(0,0,0,0.9), 0 0 18px rgba(0,0,0,0.7)", letterSpacing: -0.5 }}>{cur.text}</div>
    </div>
  );
};
const S29 = Math.round(29.5 * 30);
const SFX_GAIN = 0.7; // 효과음 전체 음량 (사장님: 더 부드럽게)
const speakingAll = (f: number) => CUTS_T.some((c) => f >= c.ns - 5 && f <= c.ne + 6);

export const SP01_MAIN_FRAMES = TOTAL;
export const SP01Main: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {/* 첫 30초 (테스트와 동일) */}
    <Sequence from={0} durationInFrames={75}><ThumbDive /></Sequence>
    <Sequence from={75} durationInFrames={225}><OpBrandGrid /></Sequence>
    <Sequence from={300} durationInFrames={150}><OpWhat2 /></Sequence>
    <Sequence from={450} durationInFrames={150}><OpKeys2 /></Sequence>
    <Sequence from={600} durationInFrames={100}><OpClock /></Sequence>
    <Sequence from={700} durationInFrames={39}><OpDirty /></Sequence>
    <Sequence from={739} durationInFrames={146}><OpRoad /></Sequence>
    <Sequence from={0} durationInFrames={198}><SponsorTag until={198} /></Sequence>
    <Sequence from={S29} durationInFrames={930 - S29}><Title /></Sequence>
    {/* 컷 07~84 */}
    {CUTS_T.filter((c) => c.n >= 7).map((c) => (
      <Sequence key={c.n} from={c.s} durationInFrames={c.e - c.s}><Scene n={c.n} d={c.e - c.s} /></Sequence>
    ))}
    <SubsAll />
    <Audio src={A("voice/voice.mp3")} />
    <Audio src={A("sfx/bgm_full.mp3")} volume={(f) => (speakingAll(f) ? 0.2 : 0.45)} />
    {SFX_OP.map(([at, file, v], i) => <Sequence key={`a${i}`} from={at} durationInFrames={90}><Audio src={A(`sfx/${file}`)} volume={v * SFX_GAIN} /></Sequence>)}
    {SFX_CUT.map(([n, off, file, v], i) => { const c = CUTS_T.find((x) => x.n === n)!; return <Sequence key={`b${i}`} from={c.s + off} durationInFrames={90}><Audio src={A(`sfx/${file}`)} volume={v * SFX_GAIN} /></Sequence>; })}
  </AbsoluteFill>
);
void Icon; void RaceClock; void MEDIA; void SFX30; void OpRun; void OpBrand; void OpWhat; void OpKeys; void OpHands;
