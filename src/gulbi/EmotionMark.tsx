import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

/** 굴비 감정 표시 종류 */
export type MarkKind =
  | "excl" // !  발견·놀람
  | "excl2" // !! 크게 놀람
  | "q" // ?  어리둥절
  | "qex" // ?! 당황
  | "dots" // … 눈치·조심
  | "note" // ♪ 신남
  | "heart" // ♥ 좋음
  | "sweat" // 💦 식은땀
  | "anger" // 💢 화남 (고양이)
  | "sparkle"; // ✨ 감탄

export type Mark = {
  /** 시작 시각(초, 완성 영상 기준) */
  t: number;
  /** 보이는 시간(초) */
  dur?: number;
  /** 화면 위치 (1920x1080 기준, 기호 중심) */
  x: number;
  y: number;
  kind: MarkKind;
  /** 크기 배율 (기본 1) */
  size?: number;
};

const OUTLINE = "#1b1b1b";

const TEXT_STYLE: Record<string, { text: string; color: string }> = {
  excl: { text: "!", color: "#FFD43B" },
  excl2: { text: "!!", color: "#FFD43B" },
  q: { text: "?", color: "#74C0FC" },
  qex: { text: "?!", color: "#FFD43B" },
  dots: { text: "…", color: "#FFFFFF" },
};

/** 만화풍 글자: 검은 외곽선 + 굵은 흰 테두리 + 색 채움 */
const ComicText: React.FC<{ text: string; color: string; px: number }> = ({ text, color, px }) => {
  const base: React.CSSProperties = {
    position: "absolute",
    left: 0,
    top: 0,
    transform: "translate(-50%, -50%)",
    fontFamily: "Pretendard, sans-serif",
    fontWeight: 800,
    fontSize: px,
    lineHeight: 1,
    whiteSpace: "nowrap",
    letterSpacing: -px * 0.04,
  };
  return (
    <>
      <span style={{ ...base, color: OUTLINE, WebkitTextStroke: `${px * 0.34}px ${OUTLINE}` }}>{text}</span>
      <span style={{ ...base, color: "#fff", WebkitTextStroke: `${px * 0.22}px #fff` }}>{text}</span>
      <span style={{ ...base, color }}>{text}</span>
    </>
  );
};

/** SVG 기호 (폰트 이모지 대신 직접 그림: 렌더 환경마다 모양이 바뀌지 않게) */
const ComicSvg: React.FC<{ kind: MarkKind; px: number }> = ({ kind, px }) => {
  const s = px * 1.1;
  const stroke = { stroke: OUTLINE, strokeWidth: 9, strokeLinejoin: "round" as const, paintOrder: "stroke" as const };
  const white = { stroke: "#fff", strokeWidth: 5, strokeLinejoin: "round" as const };
  let body: React.ReactNode = null;
  if (kind === "heart") {
    const d = "M50 88 C20 66 6 48 6 32 C6 18 17 8 30 8 C39 8 46 13 50 21 C54 13 61 8 70 8 C83 8 94 18 94 32 C94 48 80 66 50 88 Z";
    body = (
      <>
        <path d={d} fill="#FF6B9A" {...stroke} />
        <path d={d} fill="#FF6B9A" {...white} />
        <ellipse cx="30" cy="30" rx="8" ry="6" fill="#fff" opacity={0.8} />
      </>
    );
  } else if (kind === "note") {
    const d = "M38 14 L84 6 L84 66 A14 11 0 1 1 72 56 L72 26 L50 30 L50 74 A14 11 0 1 1 38 64 Z";
    body = (
      <>
        <path d={d} fill="#69DB7C" {...stroke} />
        <path d={d} fill="#69DB7C" {...white} />
      </>
    );
  } else if (kind === "sweat") {
    const drop = (tx: number, ty: number, sc: number) => {
      const d = "M20 0 C26 14 36 24 36 36 A16 16 0 1 1 4 36 C4 24 14 14 20 0 Z";
      return (
        <g transform={`translate(${tx} ${ty}) scale(${sc})`}>
          <path d={d} fill="#74C0FC" {...stroke} />
          <path d={d} fill="#74C0FC" {...white} />
          <ellipse cx="14" cy="36" rx="4" ry="6" fill="#fff" opacity={0.85} />
        </g>
      );
    };
    body = (
      <>
        {drop(8, 18, 1.15)}
        {drop(58, 4, 0.8)}
      </>
    );
  } else if (kind === "anger") {
    // 💢 모양: 네 개의 꺾인 혈관 표시
    const arm = "M10 40 Q10 10 40 10";
    body = (
      <g>
        {[0, 90, 180, 270].map((r) => (
          <g key={r} transform={`rotate(${r} 50 50)`}>
            <path d={arm} fill="none" stroke={OUTLINE} strokeWidth={22} strokeLinecap="round" />
            <path d={arm} fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" />
            <path d={arm} fill="none" stroke="#FA5252" strokeWidth={9} strokeLinecap="round" />
          </g>
        ))}
      </g>
    );
  } else if (kind === "sparkle") {
    const star = (tx: number, ty: number, sc: number) => {
      const d = "M50 0 Q56 44 100 50 Q56 56 50 100 Q44 56 0 50 Q44 44 50 0 Z";
      return (
        <g transform={`translate(${tx} ${ty}) scale(${sc})`}>
          <path d={d} fill="#FFD43B" {...stroke} />
          <path d={d} fill="#FFD43B" {...white} />
        </g>
      );
    };
    body = (
      <>
        {star(0, 20, 0.72)}
        {star(58, 0, 0.4)}
        {star(62, 58, 0.32)}
      </>
    );
  }
  return (
    <svg
      viewBox="-10 -10 120 120"
      width={s}
      height={s}
      style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%, -50%)", overflow: "visible" }}
    >
      {body}
    </svg>
  );
};

/** 머리 옆에 '뿅' 튀어나와 살짝 흔들리다 사라지는 감정 표시 */
export const EmotionMark: React.FC<{ mark: Mark }> = ({ mark }) => {
  const frame = useCurrentFrame(); // Sequence 안: 시작부터 0
  const { fps } = useVideoConfig();
  const dur = (mark.dur ?? 1.2) * fps;
  const pop = spring({ frame, fps, config: { damping: 9, stiffness: 220, mass: 0.6 } });
  const out = interpolate(frame, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const wobble = Math.sin(frame / 3.2) * 6 * Math.max(0, 1 - frame / (dur * 0.7));
  const floatY = interpolate(frame, [0, dur], [0, -14]);
  const px = 140 * (mark.size ?? 1);
  const txt = TEXT_STYLE[mark.kind];
  return (
    <div
      style={{
        position: "absolute",
        left: mark.x,
        top: mark.y + floatY,
        transform: `scale(${pop * (0.6 + 0.4 * out)}) rotate(${wobble + 8}deg)`,
        opacity: out,
        filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.35))",
      }}
    >
      {txt ? <ComicText text={txt.text} color={txt.color} px={px} /> : <ComicSvg kind={mark.kind} px={px} />}
    </div>
  );
};
