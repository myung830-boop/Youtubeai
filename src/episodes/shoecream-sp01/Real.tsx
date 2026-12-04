// 슈크림 SP01 — 실사 사진·영상 부품 (무료 자료, 출처 표기 필수)
// 자료 목록·라이선스: docs/episodes/shoecream-sp01/sources.md
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, useCurrentFrame } from "remotion";
import { A, FONT } from "./First30";
import { MEDIA, MediaKey, VIDEO } from "./media";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 출처 표기 (오른쪽 위, 작게)
export const Credit: React.FC<{ k: MediaKey | MediaKey[]; v?: string[] }> = ({ k, v = [] }) => {
  const ks = Array.isArray(k) ? k : [k];
  const txt = [...ks.map((x) => MEDIA[x].credit), ...v.filter((x) => CLIP_SRC[x]).map((x) => CLIP_SRC[x].credit)].filter((v, i, a) => a.indexOf(v) === i).join("  ·  ");
  return (
    <div style={{ position: "absolute", right: 26, top: 22, maxWidth: 900, padding: "5px 12px", borderRadius: 8, background: "rgba(0,0,0,0.45)", color: "rgba(255,255,255,0.85)", fontFamily: FONT, fontSize: 17, fontWeight: 500, textAlign: "right", lineHeight: 1.35 }}>
      {txt}
    </div>
  );
};

type Move = { s?: [number, number]; x?: [number, number]; y?: [number, number]; r?: [number, number] };
const useMove = (d: number, m: Move) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, Math.max(1, d)], [0, 1], { ...cl, easing: Easing.inOut(Easing.sin) });
  const k = (a: [number, number] | undefined, def: number) => (a ? a[0] + (a[1] - a[0]) * p : def);
  return `translate(${k(m.x, 0)}px,${k(m.y, 0)}px) scale(${k(m.s, 1)}) rotate(${k(m.r, 0)}deg)`;
};

// 사진 한 장 (화면 가득, 천천히 줌·팬). pos = object-position (예: "50% 30%")
export const Photo: React.FC<{ k: MediaKey; d: number; move?: Move; pos?: string; fit?: "cover" | "contain"; filter?: string; credit?: boolean; bg?: string }> = ({ k, d, move = { s: [1.04, 1.14] }, pos = "50% 50%", fit = "cover", filter, credit = true, bg = "#0b0c0f" }) => {
  const tf = useMove(d, move);
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: tf }}>
        <Img src={A(MEDIA[k].file)} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, filter }} />
      </AbsoluteFill>
      {credit && <Credit k={k} />}
    </AbsoluteFill>
  );
};

// 영상이 있으면 영상, 없으면 대체 사진 (영상 자료 수급 전 대비)
export const CLIP_SRC: Record<string, { file: string; credit: string }> = VIDEO;
export const Moving: React.FC<{ v: string; alt: MediaKey; d: number; from?: number; rate?: number; move?: Move; pos?: string; altPos?: string; filter?: string }> = ({ v, alt, d, from = 0, rate = 1, move, pos = "50% 50%", altPos, filter }) => {
  const f = useCurrentFrame();
  const c = CLIP_SRC[v];
  const tf = useMove(d, move ?? { s: [1.02, 1.08] });
  if (!c) return <Photo k={alt} d={d} move={move ?? { s: [1.05, 1.18] }} pos={altPos ?? pos} filter={filter} />;
  void f;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: tf }}>
        <OffthreadVideo src={A(c.file)} muted startFrom={Math.round(from * 30)} playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", right: 26, top: 22, maxWidth: 900, padding: "5px 12px", borderRadius: 8, background: "rgba(0,0,0,0.45)", color: "rgba(255,255,255,0.85)", fontFamily: FONT, fontSize: 17, fontWeight: 500, textAlign: "right" }}>{c.credit}</div>
    </AbsoluteFill>
  );
};

// 테이프 붙인 사진 카드 (아카이브·자료용)
export const PhotoCard: React.FC<{ k: MediaKey; x: number; y: number; w: number; h: number; rot?: number; at?: number; fit?: "cover" | "contain"; pos?: string; filter?: string; caption?: string; serif?: boolean; vid?: { v: string; from?: number; pos?: string; filter?: string } }> = ({ k, x, y, w, h, rot = 0, at = 0, fit = "cover", pos = "50% 50%", filter, caption, serif, vid }) => {
  const f = useCurrentFrame();
  const kk = interpolate(f, [at, at + 14], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.4)) });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `rotate(${rot}deg) scale(${0.85 + kk * 0.15})`, opacity: kk, background: "#f7f4ec", padding: 14, paddingBottom: caption ? 54 : 14, boxShadow: "0 24px 50px rgba(0,0,0,0.55)" }}>
      <div style={{ width: w - 28, height: h, overflow: "hidden", background: "#222" }}>
        {vid && CLIP_SRC[vid.v]
          ? <OffthreadVideo src={A(CLIP_SRC[vid.v].file)} muted startFrom={Math.round((vid.from ?? 0) * 30)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: vid.pos ?? "50% 50%", filter: vid.filter }} />
          : <Img src={A(MEDIA[k].file)} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, filter }} />}
      </div>
      {caption && <div style={{ position: "absolute", left: 0, right: 0, bottom: 12, textAlign: "center", fontFamily: serif ? `"Noto Serif KR", ${FONT}` : FONT, fontSize: serif ? 30 : 28, fontWeight: serif ? 900 : 700, color: "#2a2620", textShadow: serif ? "1.5px 1px 0 rgba(214,58,46,0.45), -1px -0.5px 0 rgba(30,140,200,0.35)" : undefined }}>{caption}</div>}
      <div style={{ position: "absolute", left: "50%", top: -16, width: 130, height: 34, transform: "translateX(-50%) rotate(-3deg)", background: "rgba(240,225,170,0.75)" }} />
    </div>
  );
};

// 반반 화면 (왼쪽 | 오른쪽 사진)
export const Split: React.FC<{ a: MediaKey; b: MediaKey; d: number; pa?: string; pb?: string; la?: string; lb?: string; sa?: string; sb?: string }> = ({ a, b, d, pa = "50% 50%", pb = "50% 50%", la, lb, sa, sb }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 12], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const lab = (t: string | undefined, sub: string | undefined, at: number) => {
    const q = interpolate(f, [at, at + 10], [0, 1], cl);
    return t ? (
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", justifyContent: "center", opacity: q, transform: `translateY(${(1 - q) * 14}px)` }}>
        <div style={{ padding: "10px 28px", borderRadius: 14, background: "rgba(8,10,14,0.72)", textAlign: "center", fontFamily: FONT, color: "#fff" }}>
          <div style={{ fontSize: 50, fontWeight: 800 }}>{t}</div>
          {sub && <div style={{ fontSize: 24, fontWeight: 600, opacity: 0.8, marginTop: 2 }}>{sub}</div>}
        </div>
      </div>
    ) : null;
  };
  const half = (key: MediaKey, pos: string, left: boolean, t?: string, sub?: string) => (
    <div style={{ position: "absolute", top: 0, bottom: 0, left: left ? 0 : 962, width: 958, overflow: "hidden", transform: `translateY(${(1 - k) * (left ? -60 : 60)}px)`, opacity: k }}>
      <Img src={A(MEDIA[key].file)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${1.04 + (f / Math.max(1, d)) * 0.06})` }} />
      {lab(t, sub, left ? 8 : 16)}
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      {half(a, pa, true, la, sa)}
      {half(b, pb, false, lb, sb)}
      <Credit k={[a, b]} />
    </AbsoluteFill>
  );
};

// 어두운 그라데이션 (사진 위 글자 가독성)
export const Shade: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.35, bottom = 0.55 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${top}) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,${bottom}) 100%)` }} />
);
