import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

/** 굴비 3편 썸네일: 굴비 사진 + 큰 제목 + 스티커 */
export type Gulbi03ThumbProps = { bg: string; flip?: boolean };

const stroke = (w: number, c = "#111"): React.CSSProperties => ({
  WebkitTextStroke: `${w}px ${c}`,
  paintOrder: "stroke fill",
});

export const Gulbi03Thumb: React.FC<Gulbi03ThumbProps> = ({ bg }) => (
  <AbsoluteFill style={{ backgroundColor: "#000", fontFamily: "Pretendard, sans-serif" }}>
    <Img src={staticFile(bg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    {/* 글자 쪽을 어둡게 */}
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.45) 42%, rgba(0,0,0,0) 62%)" }} />

    {/* 시리즈 배지 */}
    <div
      style={{
        position: "absolute",
        left: 46,
        top: 40,
        background: "#FFD43B",
        color: "#111",
        fontWeight: 800,
        fontSize: 40,
        padding: "8px 22px",
        borderRadius: 14,
        transform: "rotate(-3deg)",
        boxShadow: "0 6px 0 #111",
        border: "4px solid #111",
      }}
    >
      비굴한 굴비의
    </div>

    {/* 제목 */}
    <div style={{ position: "absolute", left: 44, top: 150, lineHeight: 1.02 }}>
      <div style={{ fontWeight: 800, fontSize: 112, color: "#fff", ...stroke(16) }}>몰래</div>
      <div style={{ fontWeight: 800, fontSize: 168, color: "#FFD43B", ...stroke(20), letterSpacing: -4 }}>가출!</div>
    </div>

    {/* 아래 한 줄 */}
    <div
      style={{
        position: "absolute",
        left: 48,
        bottom: 46,
        fontWeight: 800,
        fontSize: 54,
        color: "#fff",
        background: "#E03131",
        padding: "8px 24px",
        borderRadius: 12,
        border: "4px solid #111",
        boxShadow: "0 6px 0 #111",
      }}
    >
      문이 열려 있었을 뿐인데…
    </div>
  </AbsoluteFill>
);
