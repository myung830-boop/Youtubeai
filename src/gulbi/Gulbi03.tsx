import React from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EmotionMark } from "./EmotionMark";
import { GULBI03_CAPTIONS, GULBI03_MARKS } from "./gulbi03Marks";

export const GULBI03_FPS = 25;

/** 한글 자막 (하단 중앙, 흰 글자 + 검은 테두리) */
const Caption: React.FC<{ text: string; dur: number; small?: boolean; pos?: "top" | "center" | "bottom" }> = ({
  text,
  dur,
  small,
  pos = "bottom",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = interpolate(frame, [0, 6, dur * fps - 8, dur * fps], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  const justify = pos === "top" ? "flex-start" : pos === "center" ? "center" : "flex-end";
  return (
    <AbsoluteFill
      style={{
        justifyContent: justify,
        alignItems: "center",
        paddingTop: pos === "top" ? 70 : 0,
        paddingBottom: pos === "bottom" ? (small ? 60 : 90) : 0,
        opacity: o,
      }}
    >
      <div
        style={{
          fontFamily: "Pretendard, sans-serif",
          fontWeight: small ? 700 : 800,
          fontSize: small ? 38 : 64,
          color: "#fff",
          WebkitTextStroke: small ? "0px" : "10px #1b1b1b",
          paintOrder: "stroke",
          textShadow: "0 3px 10px rgba(0,0,0,0.6)",
          textAlign: "center",
          lineHeight: 1.4,
          background: small ? "rgba(0,0,0,0.45)" : undefined,
          padding: small ? "10px 26px" : undefined,
          borderRadius: 14,
          whiteSpace: "pre-line",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

/** 굴비 3편: 편집된 영상 위에 감정 표시와 자막을 얹는다 */
export const Gulbi03: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <OffthreadVideo src={staticFile("gulbi/ep3_base.mp4")} />
      {GULBI03_MARKS.map((m, i) => (
        <Sequence key={`m${i}`} from={Math.round(m.t * fps)} durationInFrames={Math.round((m.dur ?? 1.2) * fps)} layout="none">
          <EmotionMark mark={m} />
        </Sequence>
      ))}
      {GULBI03_CAPTIONS.map((c, i) => (
        <Sequence key={`c${i}`} from={Math.round(c.t * fps)} durationInFrames={Math.round(c.dur * fps)}>
          <Caption text={c.text} dur={c.dur} small={c.small} pos={c.pos} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
