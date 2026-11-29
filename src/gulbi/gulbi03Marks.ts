import type { Mark } from "./EmotionMark";

/** 편집된 기본 영상(public/gulbi/ep3_base.mp4) 길이(초). 편집 후 갱신 */
export const GULBI03_DURATION = 10;

/** 감정 표시: 완성 영상 기준 시각·굴비 머리 옆 좌표. 편집 후 장면마다 채운다 */
export const GULBI03_MARKS: Mark[] = [
  { t: 0.5, x: 700, y: 300, kind: "excl" },
  { t: 2.0, x: 900, y: 300, kind: "q" },
  { t: 3.5, x: 1100, y: 300, kind: "heart" },
  { t: 5.0, x: 700, y: 650, kind: "sweat" },
  { t: 6.5, x: 900, y: 650, kind: "anger" },
  { t: 8.0, x: 1100, y: 650, kind: "sparkle" },
  { t: 1.2, x: 1400, y: 300, kind: "note" },
  { t: 2.8, x: 1600, y: 300, kind: "qex" },
  { t: 4.4, x: 1400, y: 650, kind: "dots" },
  { t: 6.0, x: 1600, y: 650, kind: "excl2" },
];

/** 한글 자막 */
export const GULBI03_CAPTIONS: { t: number; dur: number; text: string; small?: boolean }[] = [
  { t: 7.5, dur: 2.5, text: "AI로 만든 연출 영상이에요.\n산책할 땐 목줄을 꼭 해주세요.", small: true },
];
