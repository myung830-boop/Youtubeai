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

export const Shoe01ThumbA: React.FC = () => (
  <AbsoluteFill style={{ background: pop.lime, overflow: "hidden" }}>
    <Halftone x={-40} y={430} w={620} h={360} c={pop.pink} size={22} opacity={0.5} />
    {/* 오른쪽 신발 판 (기울어진 코발트 패널) */}
    <div style={{ position: "absolute", left: 640, top: -80, width: 900, height: 900, background: pop.cobalt, transform: "rotate(6deg)", transformOrigin: "0% 0%", boxShadow: "-12px 0 0 rgba(0,0,0,0.25)" }} />
    <Halftone x={760} y={420} w={560} h={320} c={pop.white} size={20} opacity={0.18} />

    {/* 대표 신발 (남녀 섞어서) */}
    <ShoeCut src="w04-chanel.png" x={1130} y={130} w={300} r={8} />
    <ShoeCut src="m08-rhyton.png" x={905} y={245} w={470} r={-7} />
    <ShoeCut src="w02-oran.png" x={1150} y={330} w={260} r={10} />
    <ShoeCut src="w03-ballerina.png" x={990} y={465} w={470} r={4} />
    <ShoeCut src="m06-lvtrainer.png" x={890} y={630} w={370} r={-5} />
    <ShoeCut src="m02-superstar.png" x={1165} y={625} w={290} r={6} />

    {/* 브랜드 칩 (크게) */}
    <Chip x={780} y={140} r={-6} size={38}>GUCCI</Chip>
    <Chip x={1165} y={52} r={5} size={34}>CHANEL</Chip>
    <Chip x={1185} y={420} r={-4} size={32}>HERMÈS</Chip>
    <Chip x={1150} y={540} r={4} size={30} bg={pop.red}>GOLDEN GOOSE</Chip>
    <Chip x={850} y={545} r={-5} size={30} bg={pop.red}>LOUIS VUITTON</Chip>

    {/* 제목 */}
    <Chip x={225} y={78} r={-3} size={40} font={popFont.ko}>남자 10 · 여자 10</Chip>
    <div style={{ position: "absolute", left: 40, top: 120, fontFamily: popFont.ko, fontWeight: 900, fontSize: 140, lineHeight: 1, letterSpacing: "-0.06em", color: pop.ink, ...outline(14), filter: "drop-shadow(7px 8px 0 rgba(0,0,0,0.25))" }}>명품 신발</div>
    <div style={{ position: "absolute", left: 34, top: 262, fontFamily: popFont.ko, fontWeight: 900, fontSize: 250, lineHeight: 1, letterSpacing: "-0.07em", color: pop.red, ...outline(16), filter: "drop-shadow(9px 10px 0 rgba(0,0,0,0.3))", transform: "rotate(-3deg)", transformOrigin: "0% 50%" }}>도감</div>
    {/* 20켤레 도장 */}
    <div style={{ position: "absolute", left: 445, top: 300, width: 190, height: 190, borderRadius: "50%", background: pop.ink, border: `7px solid ${pop.white}`, boxShadow: "8px 9px 0 rgba(0,0,0,0.3)", transform: "rotate(10deg)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: pop.white }}>
      <div style={{ fontFamily: popFont.display, fontSize: 104, lineHeight: 0.9, color: pop.lime }}>20</div>
      <div style={{ fontFamily: popFont.ko, fontWeight: 900, fontSize: 36, letterSpacing: "-0.04em" }}>켤레</div>
    </div>
    <div style={{ position: "absolute", left: 44, top: 548, fontFamily: popFont.ko, fontWeight: 900, fontSize: 54, letterSpacing: "-0.05em", color: pop.ink, ...outline(8), filter: "drop-shadow(5px 6px 0 rgba(0,0,0,0.22))" }}>
      길에서 자주 보이는 명품
    </div>
    <Chip x={232} y={668} r={-2} size={40} bg={pop.pink} fg={pop.ink} font={popFont.ko}>+ 세탁소 관리 꿀팁</Chip>
  </AbsoluteFill>
);
