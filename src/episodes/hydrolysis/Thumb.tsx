import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

/** 썸네일: 부서진 밑창 클로즈업(흰 스튜디오) + 큰 글씨 "안 신었는데 부서졌다" */
export const HydroThumb: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff", fontFamily: "Pretendard, sans-serif" }}>
    <Img src={staticFile("hydrolysis/frames/S05b.jpg")} style={{ position: "absolute", right: -80, top: 0, width: 1200, height: 720, objectFit: "cover", objectPosition: "50% 70%" }} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #fff 0%, #fff 34%, rgba(255,255,255,0) 58%)" }} />
    {/* 부스러기 강조 원 */}
    <div style={{ position: "absolute", left: 600, top: 500, width: 520, height: 200, border: "10px solid #C8102E", borderRadius: "50%", transform: "rotate(-4deg)" }} />
    <div style={{ position: "absolute", left: 56, top: 92, lineHeight: 1.02, letterSpacing: -4 }}>
      <div style={{ fontSize: 118, fontWeight: 900, color: "#1F2328" }}>안 신었는데</div>
      <div style={{ fontSize: 150, fontWeight: 900, color: "#C8102E" }}>부서졌다</div>
      <div style={{ marginTop: 26, display: "inline-block", background: "#1F2328", color: "#fff", fontSize: 50, fontWeight: 800, padding: "10px 26px", borderRadius: 16, letterSpacing: -1 }}>
        운동화 <span style={{ color: "#FFD34D" }}>가수분해</span>
      </div>
    </div>
  </AbsoluteFill>
);
