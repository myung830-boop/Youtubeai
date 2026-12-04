// SP01 타이포그래피 효과 (2026-12-04 사장님: 모션그래픽 글자를 레퍼런스에 맞춰 업그레이드)
// 레퍼런스 정리 (docs/episodes/shoecream-sp01/TYPO_REFS.md)
//  - 마스크 상승: 줄마다 보이지 않는 선 뒤에서 글자가 솟아오름 (러닝화 광고·비트 맞춤 키네틱 타입)
//  - 크게 외칠 말 = 길쭉한 콘덴스드 서체(숫자·영문 → Anton), 조용한 말 = 가벼운 굵기 (굵기 대비)
//  - 외곽선 반복(에코): 같은 단어를 외곽선으로 겹쳐 속도감 (FEVR 'Running Is Life')
//  - 숫자 카운트업 · 형광펜 밑줄 · 자간 좁혀 들어오기(트래킹 인)
//  - 가독성: 한 글자 덩어리에 속성 2개까지만, 최종 상태를 오래 보여줌 (한글 키네틱 타이포 연구)
import React from "react";
import { continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./First30";
import { NSKR } from "./nskr";

export const DISPLAY = `"Anton", ${FONT}`;
export const SERIF = `"Noto Serif KR", ${FONT}`;
// 이탤릭 기울기 (나이키 러닝 아이덴티티처럼 앞으로 달리는 느낌). Anton 에는 이탤릭이 없어 기울여 씀
export const SLANT = "skewX(-9deg)";
const isDisp = (st?: React.CSSProperties) => st?.fontFamily === DISPLAY;
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const k01 = (f: number, a: number, d: number, e = EXPO) => interpolate(f, [a, a + d], [0, 1], { ...cl, easing: e });

// Anton (SIL OFL 1.1, public/fonts/Anton-LICENSE.txt) — 숫자·영문 제목용
let antonLoaded = false;
const loadAnton = () => {
  if (antonLoaded || typeof document === "undefined") return;
  antonLoaded = true;
  const st = document.createElement("style");
  st.textContent = `@font-face{font-family:"Anton";font-weight:400;font-display:block;src:url("${staticFile("fonts/Anton-Regular.woff2")}") format("woff2");}`;
  document.head.appendChild(st);
  const h = delayRender("Loading Anton", { timeoutInMilliseconds: 60000 });
  let done = false;
  const fin = () => { if (!done) { done = true; continueRender(h); } };
  const st2 = document.createElement("style");
  st2.textContent = NSKR.map(([fn, ur]) => `@font-face{font-family:"Noto Serif KR";font-weight:900;font-display:block;src:url("${staticFile(`fonts/nskr/${fn}`)}") format("woff2");unicode-range:${ur};}`).join("\n");
  document.head.appendChild(st2);
  Promise.all([document.fonts.load('400 40px "Anton"', "0123456789g"), document.fonts.load('900 40px "Noto Serif KR"', "1960 로마 올림픽 마라톤 아베베 비킬라 와플 특허")]).then(fin).catch(fin);
  setTimeout(fin, 10000);
};
loadAnton();

const chars = (s: string) => Array.from(s);

// 마스크 상승: 줄마다 가림막 뒤에서 한 글자씩 솟아오름. "\n" 으로 줄바꿈.
export const Rise: React.FC<{ t: string; at?: number; stagger?: number; dur?: number; style?: React.CSSProperties; align?: "left" | "center" | "right"; from?: "up" | "down" }> = ({ t, at = 0, stagger = 1.4, dur = 16, style, align, from = "up" }) => {
  const f = useCurrentFrame();
  let idx = 0;
  return (
    <div style={{ ...style, textAlign: align ?? style?.textAlign, transform: [style?.transform, isDisp(style) ? SLANT : ""].filter(Boolean).join(" ") || undefined }}>
      {t.split("\n").map((line, li) => (
        <div key={li} style={{ overflow: "hidden", padding: "0.1em 0.04em 0.14em", margin: "-0.1em -0.04em -0.14em" }}>
          {chars(line).map((c, ci) => {
            const k = k01(f, at + idx++ * stagger, dur);
            const y = (1 - k) * (from === "up" ? 115 : -115);
            return (
              <span key={ci} style={{ display: "inline-block", whiteSpace: "pre", transform: `translateY(${y}%) rotate(${(1 - k) * 6}deg)`, transformOrigin: "0 100%" }}>{c}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// 트래킹 인: 넓게 벌어진 자간이 좁혀지며 선명해짐 (영문 꼬리표·작은 라벨)
export const Track: React.FC<{ t: string; at?: number; dur?: number; to?: number; style?: React.CSSProperties }> = ({ t, at = 0, dur = 18, to = 0.12, style }) => {
  const f = useCurrentFrame();
  const k = k01(f, at, dur);
  return <div style={{ ...style, letterSpacing: `${to + (1 - k) * 0.55}em`, opacity: k, filter: `blur(${(1 - k) * 6}px)`, whiteSpace: "nowrap", transform: isDisp(style) ? SLANT : undefined }}>{t}</div>;
};

// 숫자 카운트업: 문자열 안의 첫 숫자를 0 → 값으로 (쉼표·소수점 형식 유지)
export const Count: React.FC<{ t: string; at?: number; dur?: number; style?: React.CSSProperties; unitStyle?: React.CSSProperties }> = ({ t, at = 0, dur = 22, style, unitStyle }) => {
  const f = useCurrentFrame();
  const m = t.match(/^(\D*?)([\d,]+(?:\.\d+)?)(.*)$/);
  const k = k01(f, at, dur, Easing.out(Easing.cubic));
  const pop = k01(f, at + dur - 4, 10);
  const sc = 1 + Math.sin(pop * Math.PI) * 0.06;
  if (!m) return <div style={style}>{t}</div>;
  const [, pre, num, post] = m;
  const val = parseFloat(num.replace(/,/g, ""));
  const dec = (num.split(".")[1] ?? "").length;
  const cur = (val * k).toFixed(dec);
  const shown = num.includes(",") ? Number(cur).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) : cur;
  return (
    <div style={{ ...style, opacity: f >= at ? 1 : 0, transform: `scale(${sc})${isDisp(style) ? " " + SLANT : ""}`, transformOrigin: "0 70%", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
      {pre && <span style={unitStyle}>{pre}</span>}{shown}{post && <span style={unitStyle}>{post}</span>}
    </div>
  );
};

// 외곽선 에코: 같은 단어를 외곽선으로 뒤에 겹쳐 잔상처럼 흘려보냄
export const Echo: React.FC<{ t: string; at?: number; n?: number; gap?: number; color?: string; style?: React.CSSProperties; dir?: 1 | -1 }> = ({ t, at = 0, n = 3, gap = 0.92, color = "rgba(255,255,255,0.35)", style, dir = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const k = k01(f, at + 4 + i * 4, 22);
        return (
          <div key={i} style={{ ...style, position: "absolute", left: 0, top: 0, color: "transparent", WebkitTextStroke: `2px ${color}`, transform: `translateY(${dir * (i + 1) * gap * k}em)`, opacity: k * (1 - i / (n + 1)), whiteSpace: "nowrap", pointerEvents: "none" }}>{t}</div>
        );
      })}
    </>
  );
};

// 형광펜 밑줄: 글자 아래쪽을 왼쪽에서 오른쪽으로 칠함
export const Marker: React.FC<{ at?: number; dur?: number; color?: string; children: React.ReactNode; h?: string; style?: React.CSSProperties }> = ({ at = 0, dur = 14, color = "rgba(255,106,77,0.55)", children, h = "36%", style }) => {
  const f = useCurrentFrame();
  const k = k01(f, at, dur, Easing.inOut(Easing.cubic));
  return <span style={{ ...style, backgroundImage: `linear-gradient(${color},${color})`, backgroundRepeat: "no-repeat", backgroundPosition: "0 88%", backgroundSize: `${k * 100}% ${h}`, padding: "0 0.08em" }}>{children}</span>;
};

// 세로 막대가 자라며 열리는 강조선 (제목 왼쪽 막대)
export const useGrow = (at: number, dur = 10) => {
  const f = useCurrentFrame();
  return k01(f, at, dur);
};

// 트랙 레인 밑줄: 육상 트랙 줄 3개가 시차를 두고 휙 그어짐 (제목 아래)
export const Lanes: React.FC<{ at?: number; w?: number; color?: string; dark?: boolean }> = ({ at = 0, w = 720, color = "#ff6a4d", dark }) => {
  const f = useCurrentFrame();
  const base = dark ? "rgba(22,24,28,0.35)" : "rgba(255,255,255,0.45)";
  return (
    <div style={{ position: "relative", width: w, height: 22, marginTop: 14, transform: SLANT, transformOrigin: "0 100%" }}>
      {[0, 1, 2].map((i) => {
        const k = k01(f, at + i * 3, 16);
        return <div key={i} style={{ position: "absolute", left: 0, top: i * 8, height: i === 0 ? 5 : 3, width: `${k * (100 - i * 14)}%`, background: i === 0 ? color : base, borderRadius: 3 }} />;
      })}
    </div>
  );
};

// ── 신문 활자 (역사 파트): 오려 붙인 종이 조각 + 명조 활자 + 인쇄 어긋남 + 10fps 끊기는 움직임
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const torn = (seed: number) => {
  const pts: string[] = [];
  const N = 14;
  for (let i = 0; i <= N; i++) pts.push(`${(i / N) * 100}% ${rnd(seed + i) * 7}%`);
  for (let i = 0; i <= 4; i++) pts.push(`${100 - rnd(seed + 40 + i) * 1.5}% ${(i / 4) * 100}%`);
  for (let i = N; i >= 0; i--) pts.push(`${(i / N) * 100}% ${100 - rnd(seed + 80 + i) * 7}%`);
  for (let i = 4; i >= 0; i--) pts.push(`${rnd(seed + 120 + i) * 1.5}% ${(i / 4) * 100}%`);
  return `polygon(${pts.join(",")})`;
};
const PAPER = "#f1ead9";
const INK = "#1b1813";
const MISREG = "2px 1.5px 0 rgba(214,58,46,0.55), -1.5px -1px 0 rgba(30,140,200,0.45)";
export const Slip: React.FC<{ t: string; seed?: number; size?: number; rot?: number; bg?: string; color?: string; style?: React.CSSProperties }> = ({ t, seed = 1, size = 40, rot, bg = PAPER, color = INK, style }) => (
  <div style={{ display: "inline-block", position: "relative", padding: `${size * 0.32}px ${size * 0.5}px ${size * 0.36}px`, background: bg, clipPath: torn(seed), transform: `rotate(${rot ?? (rnd(seed) - 0.5) * 4}deg)`, filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.45))", ...style }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(60,50,30,0.13) 1px, transparent 1.3px)", backgroundSize: "5px 5px", mixBlendMode: "multiply" }} />
    <span style={{ position: "relative", fontFamily: SERIF, fontWeight: 900, fontSize: size, color, letterSpacing: -0.5, textShadow: MISREG, whiteSpace: "nowrap", lineHeight: 1.15 }}>{t}</span>
  </div>
);
// " · " 로 나눈 조각들이 하나씩 '탁' 붙음. 10fps 로 끊어서 움직임 (스톱모션 느낌)
export const Press: React.FC<{ t: string; at?: number; x?: number; y?: number; size?: number; seed?: number; gap?: number; first?: { bg: string; color: string } }> = ({ t, at = 6, x = 70, y = 64, size = 40, seed = 3, gap = 8, first }) => {
  const f = Math.floor(useCurrentFrame() / 3) * 3;
  const parts = t.split(" · ");
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", flexWrap: "wrap", gap, alignItems: "center", maxWidth: 1500 }}>
      {parts.map((p, i) => {
        const a = at + i * 6;
        if (f < a) return null;
        const pop = f - a < 3 ? 1.12 : 1;
        const jit = (rnd(seed * 7 + i + Math.floor(f / 6)) - 0.5) * 0.8;
        return (
          <div key={i} style={{ transform: `scale(${pop}) rotate(${jit}deg)` }}>
            <Slip t={p} seed={seed * 10 + i} size={i === 0 ? size * 1.15 : size} bg={i === 0 && first ? first.bg : undefined} color={i === 0 && first ? first.color : undefined} />
          </div>
        );
      })}
    </div>
  );
};
// 망점(하프톤) 덮개: 옛 사진·신문 질감
export const Halftone: React.FC<{ op?: number }> = ({ op = 0.22 }) => (
  <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(0,0,0,0.9) 0.9px, transparent 1.6px)", backgroundSize: "6px 6px", opacity: op, mixBlendMode: "multiply", pointerEvents: "none" }} />
);

// ── 트랙 게이지 (Breaking4 처럼 숫자가 트랙을 따라 차오름)
// 경기장 트랙(타원) 둘레를 진행률만큼 칠하고 끝에 러너 점
export const TrackGauge: React.FC<{ cx: number; cy: number; w: number; h: number; p: number; color?: string; lanes?: number; mark?: number; markLabel?: string; markDone?: boolean }> = ({ cx, cy, w, h, p, color = "#ff6a4d", lanes = 3, mark, markLabel, markDone }) => {
  const r = h / 2;
  const path = (inset: number) => {
    const rr = r - inset, x0 = cx - w / 2 + r, x1 = cx + w / 2 - r;
    return `M${cx},${cy + rr} L${x1},${cy + rr} A${rr},${rr} 0 0 0 ${x1},${cy - rr} L${x0},${cy - rr} A${rr},${rr} 0 0 0 ${x0},${cy + rr} Z`;
  };
  // 시작점(아래 가운데) 기준 진행 위치 계산
  const pos = (q: number, inset: number) => {
    const rr = r - inset, st = w - 2 * r, arc = Math.PI * rr, L = 2 * st + 2 * arc;
    let d = ((q % 1) + 1) % 1 * L;
    const x0 = cx - w / 2 + r, x1 = cx + w / 2 - r;
    if (d < st / 2) return [cx + d, cy + rr];
    d -= st / 2;
    if (d < arc) { const a = Math.PI / 2 - d / rr; return [x1 + rr * Math.cos(a), cy + rr * Math.sin(a)]; }
    d -= arc;
    if (d < st) return [x1 - d, cy - rr];
    d -= st;
    if (d < arc) { const a = -Math.PI / 2 - d / rr; return [x0 + rr * Math.cos(a), cy + rr * Math.sin(a)]; }
    d -= arc;
    return [x0 + d, cy + rr];
  };
  const inner = lanes * 22;
  const [rx, ry] = pos(p, inner / 2);
  const [mx, my] = mark !== undefined ? pos(mark, 0) : [0, 0];
  const [mx2, my2] = mark !== undefined ? pos(mark, inner) : [0, 0];
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path d={path(inner / 2)} fill="none" stroke="rgba(190,70,50,0.35)" strokeWidth={inner + 18} />
      {Array.from({ length: lanes + 1 }, (_, i) => <path key={i} d={path(i * 22)} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={2} />)}
      <path d={path(inner / 2)} fill="none" stroke={color} strokeWidth={inner - 4} pathLength={1} strokeDasharray={`${Math.max(0, Math.min(1, p))} 1`} strokeLinecap="butt" style={{ filter: `drop-shadow(0 0 12px ${color})` }} />
      {mark !== undefined && (
        <g>
          <line x1={mx} y1={my} x2={mx2} y2={my2} stroke={markDone ? "rgba(255,255,255,0.35)" : "#fff"} strokeWidth={8} strokeDasharray={markDone ? "10 8" : undefined} />
          {markLabel && <text x={mx} y={my + 56} textAnchor="middle" fill="#fff" fontFamily={DISPLAY} fontSize={40} style={{ textDecoration: markDone ? "line-through" : undefined }} opacity={markDone ? 0.6 : 1}>{markLabel}</text>}
        </g>
      )}
      <circle cx={rx} cy={ry} r={18} fill="#fff" stroke={color} strokeWidth={6} />
    </svg>
  );
};
// 원형 게이지: 값만큼 링이 차오르고, 빠진 부분(차이)을 강조
export const RingGauge: React.FC<{ cx: number; cy: number; r: number; p: number; color: string; gapColor?: string; showGap?: boolean; sw?: number }> = ({ cx, cy, r, p, color, gapColor = "#ffd86b", showGap, sw = 34 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={sw} />
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={sw} pathLength={1} strokeDasharray={`${p} 1`} transform={`rotate(-90 ${cx} ${cy})`} />
    {showGap && <circle cx={cx} cy={cy} r={r} fill="none" stroke={gapColor} strokeWidth={sw + 10} pathLength={1} strokeDasharray={`0 ${p} ${1 - p} 0`} transform={`rotate(-90 ${cx} ${cy})`} />}
  </svg>
);
