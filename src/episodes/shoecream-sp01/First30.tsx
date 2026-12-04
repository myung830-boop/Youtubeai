// 슈크림 특집 SP01 — 첫 30초 테스트 (크레딧 0: 썸네일 + 모션그래픽 + 임시 화면)
// 실물 촬영·AI 영상 자리는 '임시 화면' 표시를 달고 그래픽으로 대신한다.
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export const FONT = '"Pretendard", "Apple SD Gothic Neo", sans-serif';
export const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const S = (s: number) => Math.round(s * 30);
export const A = (p: string) => staticFile(`shoecream-sp01/${p}`);

// 콘티용 임시 브랜드 포인트색 (공식 색 확인 전)
export const BRANDS = [
  { name: "NIKE", model: "Alphafly 4", color: "#ff5f1f" },
  { name: "adidas", model: "Adios Pro 5", color: "#2f6bff" },
  { name: "ASICS", model: "Metaspeed Sky · Edge Tokyo", color: "#00a0dc" },
  { name: "HOKA", model: "Rocket X 3", color: "#6a4cff" },
  { name: "New Balance", model: "SC Elite v6", color: "#e31837" },
  { name: "Saucony", model: "Endorphin Pro 5", color: "#f2a900" },
];

// 내레이션 (voice_first30.srt 와 같은 시간)
export const SUBS: Array<[number, number, string]> = [
  [2.6, 4.58, "나이키, 아디다스,"],
  [4.75, 9.71, "아식스, 호카. 요즘 마라톤 러너들이 주목하는 러닝화들입니다."],
  [10.15, 13.71, "그런데 같은 러닝화인데, 무엇이 이렇게 다른 걸까요?"],
  [15.1, 19.59, "쿠셔닝, 반발력, 카본 플레이트, 그리고 경량화 기술까지."],
  [20.3, 24.14, "이 작은 신발 안에는 수많은 과학 기술이 숨어 있습니다."],
  [24.6, 29.54, "대표 모델의 차이, 그리고 신발세탁전문가의 세탁법까지 알아봅니다."],
];

// ── 공통 부품
export const UPPER = "M8,-50 C-2,-90 10,-118 40,-124 L72,-112 C110,-140 170,-134 210,-112 C270,-86 340,-74 388,-52 C396,-48 394,-44 388,-44 Z";
export const MID = "M4,-50 C120,-44 300,-40 392,-44 C404,-30 398,-14 372,-8 C300,0 140,6 40,4 C14,2 0,-20 4,-50 Z";
export const SOLE_TOP = "M0,0 C0,-48 60,-62 140,-56 C220,-50 300,-78 372,-62 C414,-50 414,50 372,62 C300,78 220,50 140,56 C60,62 0,48 0,0Z";

export const Shoe: React.FC<{ w: number; accent?: string; dark?: boolean; dirt?: boolean; rim?: string }> = ({ w, accent, dark, dirt, rim }) => {
  const id = React.useId().replace(/:/g, "");
  return (
    <svg width={w} height={w * 0.42} viewBox="-12 -140 424 176" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`u${id}`} x1="0" y1="-130" x2="0" y2="-40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={dark ? "#20232a" : "#ffffff"} />
          <stop offset="1" stopColor={dark ? "#0d0e11" : "#dfe3ea"} />
        </linearGradient>
        <linearGradient id={`m${id}`} x1="0" y1="-50" x2="0" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={dark ? "#1a1c21" : "#fbfaf6"} />
          <stop offset="1" stopColor={dark ? "#08090b" : "#d8d3c8"} />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="10" rx="210" ry="12" fill="rgba(0,0,0,0.35)" />
      <path d={UPPER} fill={`url(#u${id})`} stroke={rim ?? (dark ? "#ffcf8a" : "#9aa1ad")} strokeWidth={dark ? 2.5 : 2} />
      {!dark && <path d="M110,-118 L150,-98 M140,-126 L178,-102 M172,-124 L206,-106" stroke="#aab0bb" strokeWidth={3} strokeLinecap="round" />}
      {accent && <path d="M70,-70 C160,-86 250,-82 330,-62" stroke={accent} strokeWidth={9} fill="none" strokeLinecap="round" />}
      <path d={MID} fill={`url(#m${id})`} stroke={rim ?? (dark ? "#ffcf8a" : "#9aa1ad")} strokeWidth={dark ? 2.5 : 2} />
      {dirt &&
        [[60, -30, 10], [150, -18, 8], [260, -66, 12], [320, -26, 9], [110, -84, 7], [210, -12, 11], [300, -90, 6], [40, -70, 8]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#6f5b44" opacity={0.75} />
        ))}
      {dirt && <path d="M30,-6 C90,-12 140,-2 190,-10 C240,-16 300,-6 360,-12" stroke="#6f5b44" strokeWidth={7} fill="none" opacity={0.7} />}
    </svg>
  );
};

const TAGC: Record<string, string> = { "실물 촬영": "#2a7bd4", "AI 영상": "#d96a00", "경기 사진": "#7a3cc4", "아카이브 사진": "#8a6a3a", "자료 이미지": "#3a8a6a" };
export const TempTag: React.FC<{ kind: string; text: string }> = ({ kind, text }) => (
  <div style={{ position: "absolute", top: 34, right: 40, display: "flex", gap: 12, alignItems: "center", padding: "10px 18px", borderRadius: 12, background: "rgba(0,0,0,0.55)", border: "2px dashed rgba(255,255,255,0.55)", fontFamily: FONT, color: "#fff" }}>
    <span style={{ background: TAGC[kind] ?? "#2a7bd4", borderRadius: 6, padding: "3px 10px", fontWeight: 800, fontSize: 22 }}>임시 · {kind} 자리</span>
    <span style={{ fontWeight: 600, fontSize: 22, opacity: 0.92 }}>{text}</span>
  </div>
);

export const Vignette: React.FC<{ k?: number }> = ({ k = 0.55 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,${k}) 100%)`, pointerEvents: "none" }} />
);

// ── 컷 01-A: 썸네일 → 신발 사이로 파고듦 (0~2.5초)
export const ThumbDive: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 75], [1, 2.1], { ...cl, easing: Easing.in(Easing.cubic) });
  const ty = interpolate(f, [0, 75], [0, -60], { ...cl, easing: Easing.in(Easing.quad) });
  const blur = interpolate(f, [58, 75], [0, 8], cl);
  const topShade = interpolate(f, [8, 40], [0, 0.85], cl);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Img src={A("thumb.png")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `translateY(${ty}px) scale(${s})`, transformOrigin: "46% 66%", filter: `blur(${blur}px)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${topShade}) 0%, rgba(0,0,0,${topShade * 0.6}) 35%, rgba(0,0,0,0) 60%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 88% 30%, rgba(255,214,140,0.45), rgba(255,214,140,0) 35%)", mixBlendMode: "screen" }} />
      <Vignette k={0.6} />
    </AbsoluteFill>
  );
};

// ── 컷 01-B: 지면 높이 로우앵글 — 달리는 발 (AI 영상 자리, 2.5~5초)
const vtime = (f: number) => (f < 6 ? f : f < 18 ? 6 + (f - 6) * 0.25 : 9 + (f - 18)); // 착지 순간 0.4초 슬로모션
export const RunLow: React.FC = () => {
  const f = useCurrentFrame();
  const vt = vtime(f);
  const scroll = vt * 70;
  const ph = (vt / 18) * Math.PI * 2 + Math.PI * 0.62;
  const lift = Math.max(0, Math.sin(ph)) * 150;
  const rot = Math.sin(ph) > 0 ? -Math.cos(ph) * 14 : 0;
  const ph2 = ph + Math.PI;
  const lift2 = Math.max(0, Math.sin(ph2)) * 90;
  const landing = Math.sin(ph) <= 0.02;
  const zoom = interpolate(f, [0, 75], [1.12, 1.0], cl);
  const flash = interpolate(f, [0, 5], [0.8, 0], cl);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0b0d12" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #2a3550 0%, #c98a52 62%, #f4c27a 70%, #1b1c20 70.2%, #0c0d10 100%)" }} />
        <div style={{ position: "absolute", left: 1350, top: 600, width: 420, height: 420, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,236,190,1) 0%, rgba(255,200,120,0.55) 30%, rgba(255,170,80,0) 70%)" }} />
        {/* 먼 도시 실루엣 */}
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={Array.from({ length: 22 }, (_, i) => { const x = i * 95 - ((scroll * 0.08) % 95); const h = 40 + ((i * 37) % 90); return `M${x},756 L${x},${756 - h} L${x + 80},${756 - h} L${x + 80},756`; }).join(" ")} fill="#3a2f36" opacity={0.55} />
          {/* 노면 속도선 */}
          {Array.from({ length: 26 }, (_, i) => { const y = 790 + i * 11 + (i * i) % 7; const len = 160 + (i % 5) * 90; const x = 1920 - ((scroll * (1.6 + (i % 4) * 0.5) + i * 233) % 2400); return <line key={i} x1={x} y1={y} x2={x + len} y2={y} stroke="rgba(255,220,170,0.22)" strokeWidth={2 + (i % 3)} />; })}
        </svg>
        {/* 뒷발 (흐림) */}
        <div style={{ position: "absolute", left: 1120, top: 740 - lift2, filter: "blur(5px)", opacity: 0.8, transform: `rotate(${Math.sin(ph2) > 0 ? -Math.cos(ph2) * 12 : 0}deg)`, transformOrigin: "20% 90%" }}>
          <Shoe w={420} dark />
        </div>
        {/* 앞발 (역광 실루엣) */}
        <div style={{ position: "absolute", left: 360, top: 600 - lift, transform: `rotate(${rot}deg)`, transformOrigin: "15% 85%" }}>
          <div style={{ position: "absolute", left: 120, top: -520, width: 150, height: 560, background: "linear-gradient(90deg,#0c0d10,#1d1f26 70%, #ffcf8a 100%)", borderRadius: "40px 40px 20px 20px", transform: "rotate(6deg)" }} />
          <Shoe w={860} dark />
        </div>
        {/* 착지 먼지 */}
        {landing &&
          Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI; const r = 60 + ((f * 7 + i * 13) % 120);
            return <div key={i} style={{ position: "absolute", left: 760 + Math.cos(a) * r * 2.2, top: 960 - Math.sin(a) * r * 0.5, width: 10, height: 10, borderRadius: 5, background: "rgba(255,215,160,0.55)", filter: "blur(1px)" }} />;
          })}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(255,255,255,${flash})` }} />
      <Vignette k={0.7} />
      <TempTag kind="AI 영상" text="지면 높이에서 달리는 발 (로고 없음)" />
    </AbsoluteFill>
  );
};

// ── 컷 02: 6개 브랜드 교차편집 (0.8초씩)
export const BrandCard: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const b = BRANDS[i];
  const band = interpolate(f, [0, 5], [-120, 0], { ...cl, easing: Easing.out(Easing.cubic) });
  const punch = interpolate(f, [0, 24], [1.0, 1.08], cl);
  const tx = interpolate(f, [0, 24], [30, -20], cl);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 45% 60%, #23262d 0%, #08090b 75%)", overflow: "hidden", fontFamily: FONT }}>
      <div style={{ position: "absolute", left: `${band}%`, top: -200, width: 760, height: 1500, background: b.color, transform: "skewX(-14deg)", transformOrigin: "top left", opacity: 0.92 }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, background: `linear-gradient(90deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.35) 100%)` }} />
      <div style={{ position: "absolute", left: 250, top: 330, transform: `translateX(${tx}px) scale(${punch})`, transformOrigin: "center" }}>
        <Shoe w={1000} accent={b.color} />
      </div>
      <div style={{ position: "absolute", right: 120, top: 150, textAlign: "right", color: "#fff" }}>
        <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: -2, lineHeight: 1 }}>{b.name}</div>
        <div style={{ display: "inline-block", marginTop: 22, padding: "10px 24px", borderRadius: 40, border: `3px solid ${b.color}`, fontSize: 40, fontWeight: 700 }}>{b.model}</div>
      </div>
      <div style={{ position: "absolute", left: 60, bottom: 160, color: "rgba(255,255,255,0.6)", fontSize: 26, fontWeight: 700, letterSpacing: 4 }}>{String(i + 1).padStart(2, "0")} / 06</div>
      <TempTag kind="실물 촬영" text={`${b.name} ${b.model} 측면 사진`} />
    </AbsoluteFill>
  );
};

// ── 컷 03: 4층 분해 + 45° 오비트
export const LAYERS = [
  { name: "갑피", sub: "Upper", d: UPPER, fill: "url(#gU)", off: -250 },
  { name: "미드솔 폼", sub: "Midsole Foam", d: "M4,-50 C120,-44 300,-40 392,-44 C402,-36 400,-28 392,-24 C300,-20 140,-18 6,-22Z", fill: "url(#gM)", off: -90 },
  { name: "카본 플레이트", sub: "Carbon Plate", d: "M14,-14 C150,-8 280,-8 392,-26 L392,-18 C280,0 150,0 14,-6Z", fill: "url(#gP)", off: 50 },
  { name: "아웃솔", sub: "Outsole", d: "M30,0 C120,6 300,6 372,-6 C384,4 362,14 330,16 C240,20 100,18 40,14Z", fill: "#4a4e57", off: 190 },
];
export const Exploded: React.FC<{ d?: number; icons?: boolean; orbit?: number }> = ({ d = 150, icons, orbit = 50 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rotY = interpolate(f, [0, d], [-28, -28 + orbit], cl);
  const rotX = interpolate(f, [0, d], [8, 24], cl);
  const rise = interpolate(f, [0, 22], [80, 0], { ...cl, easing: Easing.out(Easing.cubic) });
  const exitY = icons ? 0 : interpolate(f, [d - 14, d], [0, -1300], { ...cl, easing: Easing.in(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1e232d 0%, #0a0b0e 70%)", overflow: "hidden", fontFamily: FONT }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "80px 80px", transform: "perspective(900px) rotateX(62deg) translateY(380px) scale(2)", transformOrigin: "center bottom", opacity: 0.8 }} />
      <svg width="0" height="0">
        <defs>
          <linearGradient id="gU" x1="0" y1="-130" x2="0" y2="-40" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#d9dee6" /></linearGradient>
          <linearGradient id="gM" x1="0" y1="-50" x2="0" y2="-20" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#fff4dc" /><stop offset="1" stopColor="#e5d2ae" /></linearGradient>
          <linearGradient id="gP" x1="0" y1="0" x2="400" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#2b2f37" /><stop offset="0.5" stopColor="#9aa3b2" /><stop offset="1" stopColor="#2b2f37" /></linearGradient>
        </defs>
      </svg>
      <AbsoluteFill style={{ perspective: 1800 }}>
        <div style={{ position: "absolute", left: 420, top: 470 + rise + exitY, width: 1000, height: 0, transformStyle: "preserve-3d", transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)` }}>
          {LAYERS.map((L, i) => {
            const sp = spring({ frame: f - 24 - i * 9, fps, config: { damping: 14, stiffness: 90 } });
            const y = L.off * sp;
            const lab = interpolate(f, [30 + i * 9, 42 + i * 9], [0, 1], cl);
            return (
              <div key={i} style={{ position: "absolute", left: 0, top: y - 300, transform: `translateZ(${i * 6}px)` }}>
                <svg width={1000} height={420} viewBox="-12 -140 424 176" style={{ overflow: "visible", filter: "drop-shadow(0 30px 30px rgba(0,0,0,0.5))" }}>
                  <path d={L.d} fill={L.fill} stroke={i === 2 ? "#9aa3b5" : "#8d95a3"} strokeWidth={1.6} />
                  {i === 0 && <path d="M110,-118 L150,-98 M140,-126 L178,-102 M172,-124 L206,-106" stroke="#aab0bb" strokeWidth={3} strokeLinecap="round" />}
                </svg>
                {icons && (
                  <div style={{ position: "absolute", left: -110, top: 230, fontSize: 64, opacity: interpolate(f, [50 + i * 8, 62 + i * 8], [0, 1], cl) }}>
                    <svg width="70" height="70" viewBox="-40 -60 80 120">{i < 2 ? <path d="M0,-60 C20,-30 40,-6 40,16 C40,40 22,56 0,56 C-22,56 -40,40 -40,16 C-40,-6 -20,-30 0,-60Z" fill="#d8ecff" stroke="#5aa8ff" strokeWidth="5" /> : <g><rect x="-12" y="-56" width="24" height="80" rx="12" fill="#fff" stroke="#ff8a7a" strokeWidth="5" /><circle cx="0" cy="34" r="22" fill="#ff5a4a" /></g>}</svg>
                  </div>
                )}
                <div style={{ position: "absolute", left: 1010, top: 250 + (i === 0 ? -60 : 0), opacity: lab, transform: `translateX(${(1 - lab) * 30}px)`, display: "flex", alignItems: "center", gap: 18, color: "#fff", whiteSpace: "nowrap" }}>
                  <div style={{ width: 90, height: 2, background: "rgba(255,255,255,0.7)" }} />
                  <div>
                    <div style={{ fontSize: 44, fontWeight: 800, color: i === 2 ? "#ff7a5c" : "#fff" }}>{L.name}</div>
                    <div style={{ fontSize: 22, fontWeight: 600, opacity: 0.6, letterSpacing: 2 }}>{L.sub}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 60, bottom: 160, color: "rgba(255,255,255,0.45)", fontSize: 22, fontWeight: 600 }}>일반적인 레이싱화 구조 (개념도)</div>
      <Vignette k={0.5} />
    </AbsoluteFill>
  );
};

// ── 컷 04: 6분할 밑창 + 키워드 칩
export const Icon: React.FC<{ k: number }> = ({ k }) => {
  if (k === 0) return (<svg width="56" height="56" viewBox="0 0 56 56">{[0, 1, 2].map((j) => <rect key={j} x="8" y={10 + j * 12} width="40" height="10" rx="4" fill="#6fb6ff" opacity={1 - j * 0.2} />)}</svg>);
  if (k === 1) return (<svg width="56" height="56" viewBox="0 0 56 56"><circle cx="28" cy="28" r="22" fill="none" stroke="#7dffb0" strokeWidth="4" /><path d="M18,38 L38,18 M24,18 L38,18 L38,32" stroke="#7dffb0" strokeWidth="5" fill="none" strokeLinecap="round" /></svg>);
  if (k === 2) return (<svg width="56" height="56" viewBox="0 0 56 56"><path d="M6,34 C16,20 34,16 50,20 L48,28 C34,26 18,30 8,40Z" fill="#3a3d44" stroke="#c9ced8" strokeWidth="2" />{[0, 1, 2, 3, 4].map((j) => <line key={j} x1={14 + j * 8} y1="34" x2={20 + j * 8} y2="22" stroke="#8a909c" strokeWidth="1.5" />)}</svg>);
  return (<svg width="56" height="56" viewBox="0 0 56 56"><path d="M8,48 C20,30 34,16 50,8 C46,24 34,40 8,48Z" fill="#e8f4ff" stroke="#9fd0ff" strokeWidth="2" /><path d="M8,48 C24,34 36,22 50,8" stroke="#9fd0ff" strokeWidth="2" /></svg>);
};
export const CHIPS = [
  { t: "쿠셔닝", at: S(15.1) - 450 },
  { t: "반발력", at: S(15.86) - 450 },
  { t: "카본 플레이트", at: S(16.68) - 450 },
  { t: "경량화", at: S(18.4) - 450 },
];
export const SoleGrid: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = interpolate(f, [132, 150], [1, 0.08], { ...cl, easing: Easing.in(Easing.cubic) });
  const outO = interpolate(f, [140, 150], [1, 0], cl);
  const active = CHIPS.filter((c) => f >= c.at).length - 1;
  return (
    <AbsoluteFill style={{ background: "#0b0c0f", fontFamily: FONT, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${out})`, opacity: outO }}>
        {BRANDS.map((b, i) => {
          const x = 70 + (i % 3) * 600, y = 250 + Math.floor(i / 3) * 330;
          const sp = spring({ frame: f - i * 3, fps, config: { damping: 15 } });
          const glow = active >= 0 ? 0.25 + 0.25 * Math.max(0, 1 - (f - CHIPS[active].at) / 12) : 0.15;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y, width: 580, height: 310, borderRadius: 18, background: "linear-gradient(160deg,#1b1e24,#111316)", border: "1.5px solid rgba(255,255,255,0.1)", transform: `scale(${sp})`, overflow: "hidden" }}>
              <svg width={580} height={310} viewBox="-60 -136 540 272">
                <path d={SOLE_TOP} fill="#22252c" stroke={b.color} strokeWidth={5} style={{ filter: `drop-shadow(0 0 ${18 * glow}px ${b.color})` }} />
                {[70, 120, 170, 220, 270, 320, 360].map((t) => <path key={t} d={`M${t},-44 L${t + 14},44`} stroke="#3c4049" strokeWidth={5} />)}
                {active >= 2 && <path d="M30,0 C140,-6 260,-6 380,0" stroke="#ff7a5c" strokeWidth={6} fill="none" opacity={0.85} strokeDasharray="14 8" />}
              </svg>
              <div style={{ position: "absolute", left: 22, top: 16, color: "#fff", fontSize: 26, fontWeight: 800, opacity: 0.85 }}>{b.name}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 128, display: "flex", justifyContent: "center", gap: 26 }}>
          {CHIPS.map((c, k) => {
            const sp = spring({ frame: f - c.at, fps, config: { damping: 11, stiffness: 160 } });
            return (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 28px 10px 18px", borderRadius: 50, background: "rgba(255,255,255,0.08)", border: "2px solid rgba(255,255,255,0.35)", color: "#fff", fontSize: 44, fontWeight: 800, transform: `scale(${sp})`, opacity: f >= c.at ? 1 : 0 }}>
                <Icon k={k} />{c.t}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <TempTag kind="실물 촬영" text="6개 모델 밑창 탑뷰 사진" />
    </AbsoluteFill>
  );
};

// ── 컷 05: 기록 시계 1:59:30 → 오염된 레이싱화 매치컷
export const RaceClock: React.FC = () => {
  const f = useCurrentFrame();
  const sec = Math.min(30, Math.floor(interpolate(f, [0, 75], [0, 30], { ...cl, easing: Easing.out(Easing.quad) })));
  const frozen = f >= 75;
  const punch = frozen ? 1 + 0.12 * Math.exp(-(f - 75) / 5) : 1;
  const flash = frozen ? Math.exp(-(f - 75) / 4) * 0.7 : 0;
  const pan = f * 1.2;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0d1424 0%,#18233a 55%,#0b0d12 100%)", overflow: "hidden", fontFamily: FONT }}>
      {Array.from({ length: 34 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: ((i * 173) % 2100) - 90 - pan * (0.3 + (i % 3) * 0.2), top: 120 + ((i * 97) % 420), width: 40 + (i % 5) * 24, height: 40 + (i % 5) * 24, borderRadius: "50%", background: i % 4 === 0 ? "rgba(255,210,150,0.35)" : "rgba(160,190,255,0.22)", filter: "blur(6px)" }} />
      ))}
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {Array.from({ length: 9 }, (_, i) => {
          const x = 2000 - ((pan * (1.4 + (i % 3) * 0.3) + i * 260) % 2300); const s = 1.6 + (i % 3) * 0.5; const y = 960;
          return (
            <g key={i} transform={`translate(${x},${y}) scale(${s})`} opacity={0.55} fill="#05070b" stroke="#05070b" strokeLinecap="round">
              <circle cx="0" cy="-178" r="20" />
              <path d="M0,-155 L-6,-92 M0,-148 L26,-118 L48,-132 M0,-148 L-24,-122 L-34,-98 M-6,-92 L22,-52 L12,0 M-6,-92 L-28,-56 L-58,-42" strokeWidth="16" fill="none" />
            </g>
          );
        })}
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)" }} />
      <div style={{ position: "absolute", left: "50%", top: "44%", transform: `translate(-50%,-50%) scale(${punch})`, padding: "18px 56px", borderRadius: 24, background: "rgba(0,0,0,0.72)", border: "2px solid rgba(255,255,255,0.25)", color: "#fff", fontSize: 230, fontWeight: 800, letterSpacing: 4, fontVariantNumeric: "tabular-nums" }}>
        1:59:{String(sec).padStart(2, "0")}
      </div>
      <AbsoluteFill style={{ background: `rgba(255,255,255,${flash})` }} />
      <TempTag kind="경기 사진" text="마라톤 경기 장면 (보도사진 구매 여부 결정 후)" />
    </AbsoluteFill>
  );
};

export const Workbench: React.FC<{ lift?: number; scale?: number; label: string; children?: React.ReactNode }> = ({ lift = 0, scale = 1, label, children }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#2a2420 0%,#3b3029 58%,#7a5e45 58.3%,#5b4533 100%)", overflow: "hidden", fontFamily: FONT }}>
    <AbsoluteFill style={{ background: "radial-gradient(circle at 70% 20%, rgba(255,230,190,0.35), rgba(0,0,0,0) 45%)" }} />
    <AbsoluteFill style={{ transform: `scale(${scale})` }}>
      <div style={{ position: "absolute", left: 470, top: 360 - lift }}>
        <Shoe w={980} dirt />
      </div>
      {children}
    </AbsoluteFill>
    <Vignette k={0.6} />
    <TempTag kind="실물 촬영" text={label} />
  </AbsoluteFill>
);

// ── 컷 06: 전문가의 손 → 메인 타이틀
export const HandsLift: React.FC = () => {
  const f = useCurrentFrame();
  const lift = interpolate(f, [10, 90], [0, 90], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const scale = interpolate(f, [0, 135], [1.35, 1.0], { ...cl, easing: Easing.out(Easing.cubic) });
  return <Workbench lift={lift} scale={scale} label="신발세탁전문가의 손이 오염된 신발을 들어 올림 (얼굴 없음)" />;
};
export const DirtyShoe: React.FC = () => {
  const f = useCurrentFrame();
  const scale = interpolate(f, [0, 50], [1.08, 1.0], cl);
  return <Workbench scale={scale} label="오염된 고가 레이싱화 — 결승선 신발과 같은 각도" />;
};

export const Title: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = ["마라톤", "러닝화의", "모든 것!"];
  const line = interpolate(f, [8, 26], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const sub = interpolate(f, [18, 32], [0, 1], cl);
  const sweep = interpolate(f, [0, 40], [-40, 140], cl);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #1a1d24 0%, #050506 70%)", fontFamily: FONT, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 330, top: 300, opacity: 0.07 }}><Shoe w={1260} /></div>
      <div style={{ display: "flex", gap: 34 }}>
        {words.map((w, i) => {
          const sp = spring({ frame: f - i * 4, fps, config: { damping: 16, stiffness: 140 } });
          return (
            <div key={i} style={{ overflow: "hidden", height: 170 }}>
              <div style={{ fontSize: 150, fontWeight: 800, color: "#fff", letterSpacing: -4, transform: `translateY(${(1 - sp) * 170}px)` }}>{w}</div>
            </div>
          );
        })}
      </div>
      <div style={{ width: 1100 * line, height: 4, background: "linear-gradient(90deg, rgba(255,255,255,0), #fff, rgba(255,255,255,0))", marginTop: 26 }} />
      <div style={{ marginTop: 30, fontSize: 52, fontWeight: 600, color: "rgba(255,255,255,0.88)", opacity: sub, letterSpacing: 2 }}>인기 모델 비교 · 기능 분석 · 세탁법</div>
      <AbsoluteFill style={{ background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweep - 12}%, rgba(255,255,255,0.12) ${sweep}%, rgba(255,255,255,0) ${sweep + 12}%)` }} />
    </AbsoluteFill>
  );
};

const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const cur = SUBS.find(([a, b]) => t >= a && t < b + 0.15);
  if (!cur || f >= S(29.5)) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, display: "flex", justifyContent: "center", fontFamily: FONT }}>
      <div style={{ maxWidth: 1600, padding: "8px 26px", fontSize: 46, fontWeight: 700, color: "#fff", textAlign: "center", textShadow: "0 2px 4px rgba(0,0,0,0.9), 0 0 18px rgba(0,0,0,0.7)", letterSpacing: -0.5 }}>{cur[2]}</div>
    </div>
  );
};

// 말하는 동안 음악을 낮춤
const speaking = (f: number) => SUBS.some(([a, b]) => f / 30 >= a - 0.15 && f / 30 <= b + 0.2);

export const SFX: Array<[number, string, number]> = [
  [0, "wind.wav", 0.5], [S(0.6), "breath.wav", 0.5], [S(2.45), "whoosh.wav", 0.6], [S(2.5), "step.wav", 1.0], [S(3.3), "step.wav", 0.8], [S(3.9), "step.wav", 0.8], [S(4.5), "step.wav", 0.7],
  ...BRANDS.map((_, i) => [150 + i * 24, "click.wav", 0.55] as [number, string, number]),
  [S(9.85), "whoosh.wav", 0.55],
  ...[0, 1, 2, 3].map((i) => [324 + i * 9, "click.wav", 0.8] as [number, string, number]),
  [S(14.6), "whoosh.wav", 0.5],
  ...CHIPS.map((c) => [450 + c.at, "step.wav", 0.6] as [number, string, number]),
  [S(19.5), "whoosh.wav", 0.5],
  ...Array.from({ length: 12 }, (_, i) => [600 + i * 6, "tick.wav", 0.45] as [number, string, number]),
  [675, "crowd.wav", 0.6], [S(25.0) + 8, "drop.wav", 0.7], [S(28.0), "riser.wav", 0.55], [S(29.5), "impact.wav", 1.0],
];

export const SP01_FIRST30_FRAMES = 960;
export const SP01First30: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence from={0} durationInFrames={75}><ThumbDive /></Sequence>
      <Sequence from={75} durationInFrames={75}><RunLow /></Sequence>
      {BRANDS.map((_, i) => (
        <Sequence key={i} from={150 + i * 24} durationInFrames={i === 5 ? 30 : 24}><BrandCard i={i} /></Sequence>
      ))}
      <Sequence from={300} durationInFrames={150}><Exploded /></Sequence>
      <Sequence from={450} durationInFrames={150}><SoleGrid /></Sequence>
      <Sequence from={600} durationInFrames={100}><RaceClock /></Sequence>
      <Sequence from={700} durationInFrames={50}><DirtyShoe /></Sequence>
      <Sequence from={750} durationInFrames={135}><HandsLift /></Sequence>
      <Sequence from={S(29.5)} durationInFrames={960 - S(29.5)}><Title /></Sequence>
      <Subtitles />
      <Audio src={A("voice_test30/voice_first30.mp3")} />
      <Audio src={A("sfx/bgm_test.wav")} volume={(f) => (f >= S(29.4) ? 0 : speaking(f) ? 0.22 : 0.5)} />
      {SFX.map(([at, file, v], i) => (
        <Sequence key={i} from={at}><Audio src={A(`sfx/${file}`)} volume={v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
