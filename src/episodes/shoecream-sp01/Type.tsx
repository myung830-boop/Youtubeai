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

export const DISPLAY = `"Anton", ${FONT}`;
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
  document.fonts.load('400 40px "Anton"', "0123456789g").then(fin).catch(fin);
  setTimeout(fin, 10000);
};
loadAnton();

const chars = (s: string) => Array.from(s);

// 마스크 상승: 줄마다 가림막 뒤에서 한 글자씩 솟아오름. "\n" 으로 줄바꿈.
export const Rise: React.FC<{ t: string; at?: number; stagger?: number; dur?: number; style?: React.CSSProperties; align?: "left" | "center" | "right"; from?: "up" | "down" }> = ({ t, at = 0, stagger = 1.4, dur = 16, style, align, from = "up" }) => {
  const f = useCurrentFrame();
  let idx = 0;
  return (
    <div style={{ ...style, textAlign: align ?? style?.textAlign }}>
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
  return <div style={{ ...style, letterSpacing: `${to + (1 - k) * 0.55}em`, opacity: k, filter: `blur(${(1 - k) * 6}px)`, whiteSpace: "nowrap" }}>{t}</div>;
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
    <div style={{ ...style, opacity: f >= at ? 1 : 0, transform: `scale(${sc})`, transformOrigin: "0 70%", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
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
