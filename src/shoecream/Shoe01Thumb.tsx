import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Halftone, loadAnton, pop, popFont } from "./pop";

loadAnton();

/**
 * 명품 신발 도감 썸네일 A (사장님 선택: A안 = 20켤레 도감)
 * 제목 "길에서 자주 보이는 명품 신발 20켤레 도감"과 맞춤 → 큰 글자 "명품 신발 도감" + "20켤레"
 * 브랜드는 로고를 그리지 않고 이름 글자 칩으로 크게 표시 (로고 변형 없음)
 */
const REF = "shoe01/ref";
const STICKER = "drop-shadow(4px 0 0 #fff) drop-shadow(-4px 0 0 #fff) drop-shadow(0 4px 0 #fff) drop-shadow(0 -4px 0 #fff)";

const ShoeCut: React.FC<{ src: string; x: number; y: number; w: number; r?: number; shadow?: number }> = ({ src, x, y, w, r = 0, shadow = 14 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, transform: `translateY(-50%) rotate(${r}deg)` }}>
    <Img src={staticFile(`${REF}/${src}`)} style={{ width: "100%", display: "block", filter: `${STICKER} drop-shadow(${shadow}px ${shadow * 1.2}px 0 rgba(0,0,0,0.28))` }} />
  </div>
);

const Chip: React.FC<{ x: number; y: number; r?: number; bg?: string; fg?: string; size?: number; font?: string; children: React.ReactNode }> = ({ x, y, r = 0, bg = pop.ink, fg = pop.white, size = 34, font = popFont.display, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `translate(-50%, -50%) rotate(${r}deg)`,
      background: bg,
      color: fg,
      fontFamily: font,
      fontWeight: 900,
      fontSize: size,
      letterSpacing: font === popFont.display ? "0.04em" : "-0.03em",
      padding: `${size * 0.14}px ${size * 0.42}px`,
      border: `4px solid ${pop.white}`,
      boxShadow: "6px 7px 0 rgba(0,0,0,0.3)",
      whiteSpace: "nowrap",
      lineHeight: 1.1,
    }}
  >
    {children}
  </div>
);

const outline = (px: number, c: string = pop.white): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${c}`, paintOrder: "stroke fill" });

/** 사진 카드(배경 있는 사진)용 타일: 흰 테두리 + 그림자 */
const PhotoTile: React.FC<{ src: string; x: number; y: number; w: number; h: number; r?: number }> = ({ src, x, y, w, h, r = 0 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${r}deg)`, background: pop.white, padding: 7, boxShadow: "10px 12px 0 rgba(0,0,0,0.28)" }}>
    <Img src={staticFile(`${REF}/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
  </div>
);

type Item = { c?: string; p?: string; x: number; y: number; w: number; h?: number; r: number };
// 남자 10켤레 (왼쪽 절반) — 여백 없이 4줄로 겹쳐 깔기
const MEN: Item[] = [
  { c: "m07-b27.png", x: 105, y: 70, w: 290, r: -7 },
  { c: "m08-rhyton.png", x: 360, y: 82, w: 300, r: 5 },
  { p: "m03-oversole.jpg", x: 575, y: 95, w: 175, h: 150, r: 7 },
  { c: "m06-lvtrainer.png", x: 120, y: 240, w: 300, r: 5 },
  { c: "m04-3xl.png", x: 380, y: 250, w: 300, r: -6 },
  { c: "m09-summerwalk.png", x: 590, y: 270, w: 150, r: 9 },
  { p: "m05-bouncing.jpg", x: 80, y: 420, w: 170, h: 170, r: -7 },
  { c: "m02-superstar.png", x: 315, y: 410, w: 290, r: 6 },
  { c: "m10-izmir.png", x: 545, y: 440, w: 270, r: -5 },
  { c: "m01-side.png", x: 250, y: 585, w: 380, r: -3 },
];
// 여자 10켤레 (오른쪽 절반)
const WOMEN: Item[] = [
  { c: "w04-chanel.png", x: 745, y: 80, w: 270, r: 6 },
  { c: "w09-slingback.png", x: 990, y: 70, w: 290, r: -5 },
  { p: "w01-superstar.jpg", x: 1195, y: 100, w: 200, h: 125, r: -6 },
  { c: "w03-ballerina.png", x: 790, y: 250, w: 320, r: -4 },
  { c: "w07-miumiu.png", x: 1030, y: 250, w: 200, r: 7 },
  { p: "w06-monolith.jpg", x: 1205, y: 275, w: 150, h: 150, r: 5 },
  { p: "w05-walk.jpg", x: 715, y: 430, w: 150, h: 160, r: -6 },
  { c: "w02-oran.png", x: 930, y: 420, w: 290, r: 5 },
  { p: "w10-dway.jpg", x: 1175, y: 445, w: 160, h: 170, r: -5 },
  { p: "w08-princetown.jpg", x: 1040, y: 590, w: 170, h: 170, r: 6 },
];
const Lay: React.FC<{ items: Item[] }> = ({ items }) => (
  <>
    {items.map((it, i) =>
      it.p ? <PhotoTile key={i} src={it.p} x={it.x} y={it.y} w={it.w} h={it.h ?? it.w} r={it.r} /> : <ShoeCut key={i} src={it.c as string} x={it.x} y={it.y} w={it.w} r={it.r} shadow={10} />,
    )}
  </>
);

const TopLabel: React.FC<{ x: number; who: string; c: string; r: number }> = ({ x, who, c, r }) => (
  <div style={{ position: "absolute", left: x, top: 600, transform: `translate(-50%, -50%) rotate(${r}deg)`, background: pop.ink, border: `6px solid ${pop.white}`, boxShadow: "10px 11px 0 rgba(0,0,0,0.35)", padding: "4px 26px 10px", display: "flex", alignItems: "baseline", gap: 16, whiteSpace: "nowrap" }}>
    <span style={{ fontFamily: popFont.ko, fontWeight: 900, fontSize: 92, letterSpacing: "-0.06em", color: pop.white }}>{who}</span>
    <span style={{ fontFamily: popFont.display, fontSize: 128, lineHeight: 1, color: c, letterSpacing: "0.01em" }}>TOP 10</span>
  </div>
);

export const Shoe01ThumbA: React.FC = () => (
  <AbsoluteFill style={{ background: pop.cobalt, overflow: "hidden" }}>
    {/* 왼쪽 남자 = 코발트 / 오른쪽 여자 = 분홍 */}
    <div style={{ position: "absolute", left: 640, top: -40, width: 760, height: 820, background: pop.pink, transform: "skewX(-6deg)", transformOrigin: "0% 0%", borderLeft: `10px solid ${pop.white}` }} />
    <Halftone x={0} y={0} w={640} h={720} c={pop.white} size={20} opacity={0.12} />
    <Halftone x={640} y={0} w={640} h={720} c={pop.white} size={20} opacity={0.18} />
    <Lay items={MEN} />
    <Lay items={WOMEN} />

    {/* 가운데 제목: "길에서 자주 보이는" + "명품 신발 도감" (제목과 같은 문장) */}
    <div style={{ position: "absolute", left: 615, top: 262, transform: "translate(-50%, -50%) rotate(-4deg)", background: pop.ink, border: `5px solid ${pop.white}`, boxShadow: "8px 9px 0 rgba(0,0,0,0.35)", padding: "2px 22px 6px", whiteSpace: "nowrap", fontFamily: popFont.ko, fontWeight: 900, fontSize: 56, letterSpacing: "-0.05em", color: pop.white }}>
      길에서 <span style={{ color: pop.lime }}>자주 보이는</span>
    </div>
    <div style={{ position: "absolute", left: 640, top: 360, transform: "translate(-50%, -50%) rotate(-4deg)", background: pop.lime, border: `6px solid ${pop.ink}`, boxShadow: "10px 11px 0 rgba(0,0,0,0.35)", padding: "2px 26px 8px", whiteSpace: "nowrap", fontFamily: popFont.ko, fontWeight: 900, fontSize: 86, letterSpacing: "-0.06em", color: pop.ink }}>
      명품 신발 <span style={{ color: pop.red }}>도감</span>
    </div>

    {/* 남자 TOP 10 / 여자 TOP 10 (가장 크게) */}
    <TopLabel x={320} who="남자" c={pop.lime} r={-3} />
    <TopLabel x={960} who="여자" c={pop.pink} r={3} />
  </AbsoluteFill>
);

/** 심플 버전 (사장님: "썸네일 바꿔줘 심플하게") — 글자 3줄 + 대표 신발 2켤레만 */
export const Shoe01ThumbSimple: React.FC = () => (
  <AbsoluteFill style={{ background: pop.paper, overflow: "hidden" }}>
    {/* 오른쪽 단색 판 */}
    <div style={{ position: "absolute", left: 740, top: 0, width: 540, height: 720, background: pop.cobalt }} />
    {/* 대표 신발: 남자 = 구찌 라이톤 / 여자 = 샤넬 발레리나 */}
    <ShoeCut src="m08-rhyton.png" x={1010} y={220} w={520} r={-6} shadow={16} />
    <ShoeCut src="w03-ballerina.png" x={1010} y={505} w={530} r={4} shadow={16} />
    <Chip x={1150} y={70} r={4} size={36}>GUCCI</Chip>
    <Chip x={1150} y={640} r={-3} size={36}>CHANEL</Chip>

    {/* 글자 */}
    <div style={{ position: "absolute", left: 60, top: 120, fontFamily: popFont.ko, fontWeight: 800, fontSize: 64, letterSpacing: "-0.05em", color: pop.ink }}>길에서 자주 보이는</div>
    <div style={{ position: "absolute", left: 52, top: 205, fontFamily: popFont.ko, fontWeight: 900, fontSize: 170, lineHeight: 1, letterSpacing: "-0.07em", color: pop.ink }}>명품 신발</div>
    <div style={{ position: "absolute", left: 58, top: 430, fontFamily: popFont.ko, fontWeight: 900, fontSize: 118, lineHeight: 1, letterSpacing: "-0.06em", color: pop.red, display: "flex", alignItems: "baseline", gap: 26 }}>
      남녀 <span style={{ fontFamily: popFont.display, fontSize: 150, letterSpacing: "0.01em", fontWeight: 400 }}>TOP 10</span>
    </div>
  </AbsoluteFill>
);

/* ───────── 클릭률 개선안 (게시 후 CTR 3.3% 분석 반영) ─────────
 * 기존 A의 약점: 신발 20개가 작아서 시선이 머물 곳이 없음 / 글자가 제목을 그대로 반복 /
 * 오른쪽 아래 "10"이 재생시간 표시(7:33)에 가려짐 / 궁금증(질문)이 없음
 * → 신발 3~4개만 크게, 짧은 질문 하나, 오른쪽 아래 비우기
 */
const QTag: React.FC<{ x: number; y: number; r?: number; size?: number }> = ({ x, y, r = 0, size = 44 }) => (
  <Chip x={x} y={y} r={r} size={size} bg={pop.red} fg={pop.white}>
    ???
  </Chip>
);

/** B안: 퀴즈형 — "이 신발 이름 아세요?" */
export const Shoe01ThumbQuiz: React.FC = () => (
  <AbsoluteFill style={{ background: pop.ink, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 610, top: -60, width: 800, height: 840, background: pop.lime, transform: "skewX(-8deg)", transformOrigin: "0% 0%" }} />
    <Halftone x={640} y={0} w={640} h={720} c={pop.ink} size={20} opacity={0.12} />
    {/* 큰 신발 3켤레 (오른쪽 아래 재생시간 자리는 비움) */}
    <ShoeCut src="m08-rhyton.png" x={985} y={165} w={600} r={-7} shadow={18} />
    <ShoeCut src="w03-ballerina.png" x={950} y={420} w={560} r={5} shadow={18} />
    <ShoeCut src="m06-lvtrainer.png" x={760} y={610} w={430} r={-4} shadow={18} />
    <QTag x={1185} y={60} r={6} />
    <QTag x={1180} y={340} r={-5} />
    <QTag x={950} y={560} r={4} />

    {/* 글자 */}
    <div style={{ position: "absolute", left: 56, top: 92, fontFamily: popFont.ko, fontWeight: 800, fontSize: 60, letterSpacing: "-0.05em", color: pop.white }}>
      길에서 <span style={{ color: pop.lime }}>자주</span> 보는데
    </div>
    <div style={{ position: "absolute", left: 48, top: 180, fontFamily: popFont.ko, fontWeight: 900, fontSize: 176, lineHeight: 1.02, letterSpacing: "-0.07em", color: pop.white, ...outline(0) }}>
      이 신발
      <br />
      <span style={{ color: pop.lime }}>이름</span>
      <br />
      아세요<span style={{ color: pop.red }}>?</span>
    </div>
  </AbsoluteFill>
);

/** C안: 도전형 — "20켤레 중 몇 개 알아?" */
export const Shoe01ThumbCount: React.FC = () => (
  <AbsoluteFill style={{ background: pop.cobalt, overflow: "hidden" }}>
    <Halftone x={0} y={0} w={1280} h={720} c={pop.white} size={22} opacity={0.14} />
    {/* 신발 4켤레 — 남2 · 여2, 크게 */}
    <ShoeCut src="m08-rhyton.png" x={900} y={130} w={470} r={-8} shadow={16} />
    <ShoeCut src="w04-chanel.png" x={1135} y={250} w={330} r={7} shadow={16} />
    <ShoeCut src="w03-ballerina.png" x={880} y={385} w={470} r={-3} shadow={16} />
    <ShoeCut src="m06-lvtrainer.png" x={830} y={590} w={400} r={5} shadow={16} />

    <div style={{ position: "absolute", left: 40, top: 40, display: "flex", alignItems: "flex-end", gap: 10 }}>
      <span style={{ fontFamily: popFont.display, fontSize: 330, lineHeight: 0.9, color: pop.lime, ...outline(10, pop.ink) }}>20</span>
      <span style={{ fontFamily: popFont.ko, fontWeight: 900, fontSize: 96, letterSpacing: "-0.06em", color: pop.white, marginBottom: 22, ...outline(8, pop.ink) }}>켤레 중</span>
    </div>
    <div style={{ position: "absolute", left: 40, top: 395, transform: "rotate(-3deg)", transformOrigin: "0 50%", background: pop.white, border: `7px solid ${pop.ink}`, boxShadow: "12px 13px 0 rgba(0,0,0,0.35)", padding: "4px 28px 12px", fontFamily: popFont.ko, fontWeight: 900, fontSize: 132, letterSpacing: "-0.07em", color: pop.ink, whiteSpace: "nowrap" }}>
      몇 개 <span style={{ color: pop.red }}>알아?</span>
    </div>
    <div style={{ position: "absolute", left: 52, top: 610, fontFamily: popFont.ko, fontWeight: 800, fontSize: 54, letterSpacing: "-0.05em", color: pop.white, ...outline(6, pop.ink) }}>
      길에서 자주 보이는 명품 신발
    </div>
  </AbsoluteFill>
);
