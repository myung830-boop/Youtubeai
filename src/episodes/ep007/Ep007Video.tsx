import { IntroDynamic } from "../ep001/motion/Problems";
import { EpisodeProps, makeEpisode7 } from "./frame";
import { C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13, C14, C15 } from "./Scenes";

/**
 * 실험 #007 — AI 비서 3명 면접 (피클·뮤즈·키링).
 * public/ep007/voice.mp3 + voice.srt (피클 제작 실측 SRT 78큐, 원본 voice.original.srt)
 * 결과 삽입 자리 A/B/C: 녹음 무음 지점에서 자름 (파형 실측, 2026-12-11)
 *  A 쇼핑 결과: 자막 26 뒤, 84.30초 (SRT 경계 83.66/83.72는 실제 음성보다 약 0.5초 이름 → 무음 84.26–84.38 사용)
 *  B 전화 결과: 자막 42 뒤, 133.52초 (무음 133.37–133.67)
 *  C DM 결과:   자막 58 뒤, 180.65초 (무음 180.52–180.77)
 */
const ep = makeEpisode7({
  name: "ep007",
  hookLastCue: 5,
  slots: [
    { id: "A", afterCue: 26, cutAt: 84.3 },
    { id: "B", afterCue: 42, cutAt: 133.52 },
    { id: "C", afterCue: 58, cutAt: 180.65 },
  ],
  sceneMap: [
    { id: "C01", starts: "사장님들, 오늘은" },
    { id: "C02", starts: "첫 번째 지원자" },
    { id: "C03", starts: "면접 과제는 딱" },
    { id: "C04", starts: "매장에서 쓸 택배" },
    { id: "C05", starts: "포장용 테이프 30개를" },
    { id: "C06", starts: "여기서 사장님들이" },
    { id: "C07", starts: "자, 세 비서가 찾아온" },
    { id: "C08", starts: "가격 비교는 여기까지" },
    { id: "C09", starts: "피클과 키링은 전화" },
    { id: "C10", slot: "B" },
    { id: "C11", starts: "그런데 사장님의 일이" },
    { id: "C12", starts: "그래서 이번에는 이렇게" },
    { id: "C13", starts: "자, 면접이 끝났습니다" },
    { id: "C14", starts: "제 선택 기준은" },
    { id: "C15", starts: "사장님들, 어떤 AI" },
  ],
  scenes: { C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11, C12, C13, C14, C15 },
  intro: IntroDynamic,
  highlights: ["피클", "뮤즈", "키링", "AI 비서"],
});

export type Ep007Props = EpisodeProps;
export const Ep007Video = ep.Video;
export const calcEp007 = ep.calc;
