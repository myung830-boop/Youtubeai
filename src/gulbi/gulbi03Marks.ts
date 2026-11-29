import type { Mark } from "./EmotionMark";

/** 편집된 기본 영상(public/gulbi/ep3_base.mp4) 길이(초) */
export const GULBI03_DURATION = 148.4;

/** 감정 표시: 완성 영상 기준 시각 · 굴비 머리 옆 좌표(1920x1080) */
export const GULBI03_MARKS: Mark[] = [
  // A 거실: 외출 준비하는 주인을 지켜봄
  { t: 1.2, x: 1000, y: 290, kind: "q" },
  { t: 7.6, x: 960, y: 290, kind: "dots" },
  // B 현관: 문 틈 발견 → 눈치(정지) → 탈출
  { t: 15.6, x: 1300, y: 180, kind: "excl" },
  { t: 20.3, x: 980, y: 230, kind: "dots", size: 0.9, dur: 1.0 },
  { t: 22.4, x: 1080, y: 360, kind: "sweat", size: 0.9 },
  // C 계단·공동현관
  { t: 31.0, x: 1000, y: 540, kind: "dots", size: 0.8 },
  { t: 36.0, x: 1280, y: 440, kind: "excl2", size: 0.8 },
  { t: 39.4, x: 1800, y: 520, kind: "note", size: 0.7 },
  // E 골목
  { t: 43.3, x: 850, y: 210, kind: "q" },
  { t: 47.0, x: 800, y: 520, kind: "excl" },
  { t: 51.0, x: 1150, y: 200, kind: "note" },
  // F 횡단보도
  { t: 55.5, x: 1100, y: 230, kind: "q" },
  { t: 59.95, x: 1350, y: 250, kind: "excl2", dur: 1.25 },
  { t: 60.05, x: 700, y: 260, kind: "sweat", dur: 1.15 },
  { t: 66.0, x: 1030, y: 400, kind: "q", size: 0.8 },
  { t: 72.5, x: 1110, y: 330, kind: "note", size: 0.7 },
  // G·H 공원·김밥
  { t: 79.8, x: 1400, y: 180, kind: "sparkle" },
  { t: 82.0, x: 1200, y: 420, kind: "note", size: 0.8 },
  { t: 85.5, x: 1350, y: 200, kind: "q" },
  { t: 94.2, x: 1450, y: 300, kind: "excl2" },
  { t: 97.5, x: 1350, y: 250, kind: "heart" },
  // I 고양이 ①: 발견 → 하악(정지) → 갸우뚱
  { t: 100.0, x: 1300, y: 200, kind: "excl" },
  { t: 105.5, x: 330, y: 260, kind: "heart", size: 0.8 },
  { t: 111.5, x: 1290, y: 150, kind: "qex", dur: 1.45 },
  { t: 111.6, x: 600, y: 560, kind: "anger", size: 0.8, dur: 1.35 },
  { t: 113.8, x: 1280, y: 140, kind: "q" },
  // J 고양이 ②: 천천히 → 엎드림 → 코 맞대기
  { t: 117.0, x: 740, y: 430, kind: "dots" },
  { t: 121.0, x: 900, y: 560, kind: "note", size: 0.8 },
  { t: 126.5, x: 960, y: 360, kind: "heart" },
  // K 엔딩
  { t: 131.0, x: 800, y: 120, kind: "heart", size: 0.8 },
  { t: 135.5, x: 820, y: 180, kind: "excl" },
  { t: 138.0, x: 1300, y: 240, kind: "note" },
];

/** 자막 */
export const GULBI03_CAPTIONS: { t: number; dur: number; text: string; pos?: "top" | "center" | "bottom"; small?: boolean }[] = [
  { t: 0.4, dur: 3.2, text: "비굴한 굴비 – 가출", pos: "top" },
  { t: 145.3, dur: 3.1, text: "TO BE CONTINUED…", pos: "center" },
  { t: 145.6, dur: 2.8, text: "AI로 만든 연출 영상이에요. 산책할 땐 목줄을 꼭 하고, 길에 떨어진 음식은 먹지 않게 해주세요.", small: true },
];
