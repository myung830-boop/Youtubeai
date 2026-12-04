import React from "react";
import { pop } from "./pop";

/**
 * 사진을 받을 수 없는 신발의 플랫 일러스트 (사장님 결정: 레퍼런스 없으면 일러스트)
 * - 브랜드 로고는 그리지 않음 (로고 자리는 점선 상자 'LOGO'로만 표시)
 * - 모두 viewBox 1000×500, 앞코가 오른쪽
 * 화면에는 항상 "✏️ 일러스트" 표기
 */
export type IllId = "m04" | "m06" | "m08" | "w01" | "w03" | "w04" | "care";
export type IllProps = {
  /** M04 분해도 0~1 */
  explode?: number;
  /** W03 색칠 단계 (0 = 선만, 1 = 베이지, 2 = 검은 앞코, 3 = 리본) — 소수는 진행 중 */
  paint?: number;
  /** 관리 코너: 색 번짐 0~1 */
  bleed?: number;
  /** 반짝이 시계 (프레임) */
  t?: number;
  /** 물에 젖음 0~1 */
  wet?: number;
};

const K = pop.ink;
const SW = 7;

const Stitch: React.FC<{ d: string; c?: string }> = ({ d, c = "rgba(0,0,0,0.35)" }) => <path d={d} fill="none" stroke={c} strokeWidth={3} strokeDasharray="10 9" strokeLinecap="round" />;

const Sparkles: React.FC<{ t: number; pts: [number, number][]; c?: string }> = ({ t, pts, c = "#fff" }) => (
  <>
    {pts.map(([x, y], i) => {
      const s = Math.max(0, Math.sin(t / 5 + i * 1.7));
      return <path key={i} d={`M${x},${y - 26 * s} L${x + 6 * s},${y - 6 * s} L${x + 26 * s},${y} L${x + 6 * s},${y + 6 * s} L${x},${y + 26 * s} L${x - 6 * s},${y + 6 * s} L${x - 26 * s},${y} L${x - 6 * s},${y - 6 * s} Z`} fill={c} stroke={K} strokeWidth={2} opacity={s} />;
    })}
  </>
);

/* ── M04 발렌시아가 3XL: 겹겹이 패널 + 넓게 퍼진 밑창 ── */
const M04: React.FC<IllProps> = ({ explode = 0 }) => {
  const e = explode;
  return (
    <>
      <defs>
        <pattern id="mesh04" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="16" height="16" fill="#D9D9D6" />
          <circle cx="8" cy="8" r="3.2" fill="#B3B3AE" />
        </pattern>
      </defs>
      {/* 밑창 */}
      <g transform={`translate(0 ${e * 70})`}>
        <path d="M40,350 L960,350 Q995,358 985,402 L972,452 Q962,474 930,474 L80,474 Q42,474 36,442 L28,392 Q28,354 40,350 Z" fill="#EDE8DC" stroke={K} strokeWidth={SW} />
        <path d="M34,398 L986,398" stroke={K} strokeWidth={4} />
        <path d="M40,430 L978,430" stroke="#B9B2A2" strokeWidth={10} />
        {Array.from({ length: 16 }, (_, i) => (
          <rect key={i} x={70 + i * 56} y={454} width={30} height={20} fill="#B9B2A2" stroke={K} strokeWidth={3} />
        ))}
        <path d="M40,372 Q500,340 960,372" fill="none" stroke="#CFC7B4" strokeWidth={8} />
      </g>
      {/* 메시 바탕 */}
      <path d="M120,352 C96,282 118,208 196,176 L320,140 Q380,126 424,160 L600,236 Q768,276 890,310 Q944,326 950,352 Z" fill="url(#mesh04)" stroke={K} strokeWidth={SW} />
      {/* 겹친 패널들 */}
      <g transform={`translate(0 ${-e * 70})`}>
        <path d="M120,352 C104,290 126,228 196,196 L316,300 L290,352 Z" fill="#8E8E8A" stroke={K} strokeWidth={SW} />
        <path d="M300,352 L340,250 L560,288 L600,352 Z" fill="#B7B7B2" stroke={K} strokeWidth={SW} />
        <path d="M640,352 Q700,290 800,292 Q900,300 950,352 Z" fill="#CBBE9E" stroke={K} strokeWidth={SW} />
        <path d="M420,240 L640,262 L700,330 L600,330 Z" fill="#E6E4DE" stroke={K} strokeWidth={6} />
        <Stitch d="M138,320 C130,272 150,232 196,212" />
        <Stitch d="M660,340 Q720,304 800,306" />
      </g>
      <g transform={`translate(0 ${-e * 150})`}>
        {/* 패딩 칼라 */}
        <path d="M190,178 Q250,120 330,138 L350,196 Q270,186 214,226 Z" fill="#6F6F6B" stroke={K} strokeWidth={SW} />
        {/* 혀 + 끈 */}
        <path d="M380,160 L404,74 Q430,48 470,70 L494,196 Z" fill="#9C9C97" stroke={K} strokeWidth={SW} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${420 + i * 46},${150 + i * 22} q40,-26 70,-6`} fill="none" stroke="#F4F2EC" strokeWidth={14} strokeLinecap="round" />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${420 + i * 46},${150 + i * 22} q40,-26 70,-6`} fill="none" stroke={K} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
        ))}
        {/* 뒤꿈치 고리 */}
        <path d="M150,210 L118,168 Q110,150 130,150 L178,178" fill="#4B4B48" stroke={K} strokeWidth={6} />
      </g>
    </>
  );
};

/* ── M06 루이비통 LV 트레이너: 옛날 농구화 느낌 (큰 혀, 박음질 밑창) ── */
const M06: React.FC<IllProps> = () => (
  <>
    <path d="M70,360 L940,360 Q975,364 968,402 L960,430 Q952,452 922,452 L96,452 Q66,452 62,424 L58,394 Q58,362 70,360 Z" fill="#FAFAF6" stroke={K} strokeWidth={SW} />
    <Stitch d="M80,400 L950,400" c="rgba(0,0,0,0.45)" />
    <path d="M130,362 C112,300 124,220 186,170 L300,128 Q350,112 380,140 L560,232 Q760,272 880,306 Q935,322 940,362 Z" fill="#FAFAF6" stroke={K} strokeWidth={SW} />
    {/* 앞코·뒤축 덧댐 (색 패널) */}
    <path d="M680,280 Q840,292 930,330 Q940,345 940,362 L700,362 Q660,320 680,280 Z" fill="#3E5C76" stroke={K} strokeWidth={SW} />
    <path d="M130,362 C116,300 126,236 176,186 L262,300 L240,362 Z" fill="#3E5C76" stroke={K} strokeWidth={SW} />
    {/* 옆 큰 패널 */}
    <path d="M300,250 Q440,226 580,290 Q620,330 600,362 L300,362 Q270,300 300,250 Z" fill="#E7E2D6" stroke={K} strokeWidth={SW} />
    <Stitch d="M312,268 Q440,246 566,300" />
    {/* 큰 혀 */}
    <path d="M360,142 L380,40 Q420,14 470,36 L500,200 Z" fill="#FAFAF6" stroke={K} strokeWidth={SW} />
    <rect x={396} y={62} width={64} height={44} rx={8} fill="#E7E2D6" stroke={K} strokeWidth={4} />
    {[0, 1, 2, 3, 4].map((i) => (
      <path key={i} d={`M${430 + i * 42},${160 + i * 18} q34,-22 62,-4`} fill="none" stroke={K} strokeWidth={8} strokeLinecap="round" />
    ))}
    {/* 작은 장식(숨은 디테일 자리) */}
    <circle cx={204} cy={262} r={16} fill="#E7E2D6" stroke={K} strokeWidth={4} />
    <rect x={820} y={372} width={70} height={18} rx={6} fill="#E7E2D6" stroke={K} strokeWidth={3} />
  </>
);

/* ── M08 구찌 라이톤: 둥글둥글 + 두툼한 밑창 + 큼직한 로고 자리 ── */
const M08: React.FC<IllProps> = () => (
  <>
    <path d="M60,340 Q60,320 90,318 L900,318 Q968,322 970,380 Q970,456 900,462 L120,462 Q60,460 56,400 Z" fill="#EFE6D2" stroke={K} strokeWidth={SW} />
    <path d="M70,372 Q500,352 962,372" fill="none" stroke="#D7C9AA" strokeWidth={8} />
    <path d="M120,330 C80,240 120,150 220,120 L330,100 Q410,92 450,130 L620,210 Q800,240 900,290 Q950,312 950,336 Z" fill="#F6F0E2" stroke={K} strokeWidth={SW} />
    <path d="M700,236 Q860,250 940,320 L720,320 Q690,280 700,236 Z" fill="#EDE3CB" stroke={K} strokeWidth={6} />
    <path d="M140,330 C110,260 140,190 210,160 L250,320 Z" fill="#EDE3CB" stroke={K} strokeWidth={6} />
    {/* 로고 자리 (실제 로고는 그리지 않음) */}
    <rect x={330} y={196} width={330} height={96} rx={12} fill="rgba(255,255,255,0.6)" stroke={K} strokeWidth={4} strokeDasharray="14 10" />
    <text x={495} y={262} textAnchor="middle" fontFamily="Anton, sans-serif" fontSize={60} fill="rgba(0,0,0,0.45)" letterSpacing="6">
      LOGO
    </text>
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M${460 + i * 42},${126 + i * 18} q34,-22 62,-4`} fill="none" stroke={K} strokeWidth={8} strokeLinecap="round" />
    ))}
  </>
);

/* ── W01 골든구스 (여성): 흰색 + 별 + 낡은 가공 + 실버 뒤축 ── */
const W01: React.FC<IllProps> = ({ t = 0 }) => (
  <>
    <defs>
      <linearGradient id="silver01" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F4F6FA" />
        <stop offset="0.45" stopColor="#A9B0BB" />
        <stop offset="0.7" stopColor="#E8ECF2" />
        <stop offset="1" stopColor="#8D95A1" />
      </linearGradient>
    </defs>
    <path d="M70,370 L930,370 Q962,374 956,404 L950,420 Q944,438 916,438 L96,438 Q68,438 64,414 Q62,372 70,370 Z" fill="#EFE3C8" stroke={K} strokeWidth={SW} />
    {/* 낡은 얼룩 */}
    {[[160, 400], [330, 414], [610, 398], [840, 412], [470, 420]].map(([x, y], i) => (
      <ellipse key={i} cx={x} cy={y} rx={46 - (i % 3) * 8} ry={10} fill="#C8B48C" opacity={0.7} />
    ))}
    <path d="M130,372 C116,300 130,230 190,190 L300,160 Q350,150 380,176 L560,250 Q760,286 880,320 Q930,334 935,372 Z" fill="#FBFBF8" stroke={K} strokeWidth={SW} />
    <path d="M120,372 C108,300 120,240 170,200 L240,280 L220,372 Z" fill="url(#silver01)" stroke={K} strokeWidth={SW} />
    <path d="M700,300 Q850,310 930,350 L935,372 L720,372 Z" fill="#EDEAE2" stroke={K} strokeWidth={5} />
    {/* 별 */}
    <path d="M470,232 L496,296 L566,298 L512,338 L532,404 L470,366 L412,404 L430,338 L376,298 L446,296 Z" transform="translate(0 -40) scale(1 0.92)" fill="#C9CCD2" stroke={K} strokeWidth={6} strokeLinejoin="round" />
    {/* 빈티지 긁힘 */}
    {[[260, 250], [640, 300], [820, 340], [350, 330]].map(([x, y], i) => (
      <path key={i} d={`M${x},${y} l30,-6 m-22,14 l26,-5`} stroke="rgba(120,100,70,0.55)" strokeWidth={4} strokeLinecap="round" />
    ))}
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M${420 + i * 44},${184 + i * 20} q34,-22 62,-4`} fill="none" stroke="#B8BCC4" strokeWidth={9} strokeLinecap="round" />
    ))}
    <Sparkles t={t} pts={[[150, 250], [200, 330]]} />
  </>
);

/* ── W03 샤넬 발레리나 플랫: 베이지 바탕 → 검은 앞코 → 리본 (색칠 단계) ── */
const W03: React.FC<IllProps> = ({ paint = 3 }) => {
  const p1 = Math.max(0, Math.min(1, paint));
  const p2 = Math.max(0, Math.min(1, paint - 1));
  const p3 = Math.max(0, Math.min(1, paint - 2));
  const body = "M90,380 Q70,330 110,300 Q200,256 330,262 Q520,276 700,270 Q860,262 930,320 Q960,350 930,384 Q900,404 820,404 L170,404 Q100,404 90,380 Z";
  return (
    <>
      <defs>
        <clipPath id="w03a">
          <rect x={0} y={0} width={1000 * p1} height={500} />
        </clipPath>
        <clipPath id="w03b">
          <rect x={1000 - 400 * p2} y={0} width={400} height={500} />
        </clipPath>
        <clipPath id="w03body">
          <path d={body} />
        </clipPath>
      </defs>
      <path d={body} fill="#FFFFFF" />
      <g clipPath="url(#w03a)">
        <path d={body} fill="#E5CDAE" />
        <path d="M170,300 Q340,330 560,312" fill="none" stroke="#C9AE8C" strokeWidth={6} />
      </g>
      <g clipPath="url(#w03body)">
        <g clipPath="url(#w03b)">
          <path d="M720,240 Q690,330 730,420 L1000,420 L1000,240 Z" fill="#1B1B1B" />
        </g>
      </g>
      {/* 발 들어가는 입구 */}
      <path d="M170,300 Q340,236 600,282 Q560,300 520,302 Q330,290 170,300 Z" fill="#B99A78" stroke={K} strokeWidth={5} />
      <path d={body} fill="none" stroke={K} strokeWidth={SW} />
      <path d="M100,392 L920,392" stroke={K} strokeWidth={4} opacity={0.5} />
      <path d="M720,268 Q690,330 724,404" fill="none" stroke={K} strokeWidth={5} opacity={p2} />
      {/* 리본 */}
      <g transform={`translate(612 290) scale(${p3})`}>
        <path d="M0,0 L-46,-24 L-46,24 Z M0,0 L46,-24 L46,24 Z" fill="#1B1B1B" stroke={K} strokeWidth={4} strokeLinejoin="round" />
        <circle r={10} fill="#1B1B1B" stroke="#fff" strokeWidth={3} />
      </g>
    </>
  );
};

/* ── W04 샤넬 화이트·실버 운동화: 직물 + 은빛 소재 ── */
const W04: React.FC<IllProps> = ({ t = 0 }) => (
  <>
    <defs>
      <pattern id="tweed04" width="18" height="18" patternUnits="userSpaceOnUse">
        <rect width="18" height="18" fill="#F7F5F0" />
        <path d="M0,4 L18,4 M0,12 L18,12" stroke="#DAD5CA" strokeWidth={3} />
        <path d="M4,0 L4,18 M12,0 L12,18" stroke="#E6E1D7" strokeWidth={2} />
      </pattern>
      <linearGradient id="silver04" x1="0" y1="0" x2="1" y2="0.6">
        <stop offset="0" stopColor="#F5F7FB" />
        <stop offset="0.35" stopColor="#A3AAB6" />
        <stop offset="0.6" stopColor="#EEF1F6" />
        <stop offset="1" stopColor="#8E96A3" />
      </linearGradient>
    </defs>
    <path d="M70,368 L930,368 Q962,372 956,404 L950,424 Q944,444 914,444 L96,444 Q66,444 62,420 Q60,370 70,368 Z" fill="#FFFFFF" stroke={K} strokeWidth={SW} />
    <path d="M70,400 L950,400" stroke="#CFCFCF" strokeWidth={6} />
    <path d="M130,370 C112,300 128,226 190,186 L300,154 Q350,144 380,170 L560,246 Q760,282 880,316 Q930,330 935,370 Z" fill="url(#tweed04)" stroke={K} strokeWidth={SW} />
    <path d="M126,370 C112,304 124,244 176,200 L270,290 L250,370 Z" fill="url(#silver04)" stroke={K} strokeWidth={SW} />
    <path d="M340,300 Q470,262 600,300 L640,370 L320,370 Z" fill="url(#silver04)" stroke={K} strokeWidth={SW} />
    <path d="M700,296 Q850,306 930,346 L935,370 L720,370 Z" fill="url(#silver04)" stroke={K} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M${420 + i * 44},${180 + i * 20} q34,-22 62,-4`} fill="none" stroke="#C7CBD2" strokeWidth={9} strokeLinecap="round" />
    ))}
    <Sparkles t={t} pts={[[190, 270], [470, 300], [610, 330], [820, 330], [240, 330]]} />
  </>
);

/* ── 관리 코너용 예시 신발 (흰 가죽 + 남색 스웨이드) — 색 번짐 ── */
const Care: React.FC<IllProps> = ({ bleed = 0, wet = 0 }) => (
  <>
    <defs>
      <filter id="blur" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation={18} />
      </filter>
      <clipPath id="careUpper">
        <path d="M130,370 C112,300 128,226 190,186 L300,154 Q350,144 380,170 L560,246 Q760,282 880,316 Q930,330 935,370 Z" />
      </clipPath>
    </defs>
    <path d="M70,368 L930,368 Q962,372 956,404 L950,424 Q944,444 914,444 L96,444 Q66,444 62,420 Q60,370 70,368 Z" fill="#FFFFFF" stroke={K} strokeWidth={SW} />
    <path d="M130,370 C112,300 128,226 190,186 L300,154 Q350,144 380,170 L560,246 Q760,282 880,316 Q930,330 935,370 Z" fill="#FFFFFF" stroke={K} strokeWidth={SW} />
    <g clipPath="url(#careUpper)">
      {/* 번지는 남색 물 */}
      <g filter="url(#blur)" opacity={0.85 * bleed}>
        <ellipse cx={300} cy={300} rx={60 + 200 * bleed} ry={40 + 110 * bleed} fill="#2B3F8F" />
        <ellipse cx={760} cy={330} rx={40 + 170 * bleed} ry={30 + 80 * bleed} fill="#2B3F8F" />
      </g>
      <rect x={0} y={0} width={1000} height={500} fill="#7FB2E6" opacity={0.25 * wet} />
    </g>
    <path d="M126,370 C112,304 124,244 176,200 L270,290 L250,370 Z" fill="#2B3F8F" stroke={K} strokeWidth={SW} />
    <path d="M700,296 Q850,306 930,346 L935,370 L720,370 Z" fill="#2B3F8F" stroke={K} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M${420 + i * 44},${180 + i * 20} q34,-22 62,-4`} fill="none" stroke={K} strokeWidth={8} strokeLinecap="round" />
    ))}
  </>
);

const MAP: Record<IllId, React.FC<IllProps>> = { m04: M04, m06: M06, m08: M08, w01: W01, w03: W03, w04: W04, care: Care };

export const Illust: React.FC<{ id: IllId; w: number; style?: React.CSSProperties; shadow?: string } & IllProps> = ({ id, w, style, shadow = "rgba(0,0,0,0.3)", ...p }) => {
  const C = MAP[id];
  return (
    <svg width={w} height={w / 2} viewBox="0 0 1000 500" style={{ display: "block", overflow: "visible", filter: `drop-shadow(${w * 0.018}px ${w * 0.024}px 0 ${shadow})`, ...style }}>
      <C {...p} />
    </svg>
  );
};

/* ───────── 코디 그래픽: 옷 (다리 부분) ───────── */
export type Garment = "shorts" | "jeans" | "slacks" | "wide" | "skirt" | "dress" | "linen" | "socks" | "suit" | "street" | "simple" | "denimSkirt";
const SKIN = "#E8C2A2";
/** 600×620 상자 안에 그림. 신발 자리는 아래쪽 y≈470~600 */
export const GarmentArt: React.FC<{ g: Garment }> = ({ g }) => {
  const legs = (c: string) => (
    <>
      <path d="M190,-10 L300,-10 L292,500 L214,500 Z" fill={c} stroke={K} strokeWidth={5} />
      <path d="M310,-10 L420,-10 L398,500 L322,500 Z" fill={c} stroke={K} strokeWidth={5} />
    </>
  );
  switch (g) {
    case "jeans":
      return (
        <>
          <path d="M170,-10 L430,-10 L428,500 L326,500 L302,140 L280,500 L172,500 Z" fill="#3F64A0" stroke={K} strokeWidth={5} />
          <path d="M226,-10 L222,500 M380,-10 L384,500" stroke="#F0C060" strokeWidth={3} strokeDasharray="10 8" />
          <path d="M172,470 L280,470 M326,470 L428,470" stroke="#2C4A7E" strokeWidth={10} />
        </>
      );
    case "slacks":
    case "suit":
      return (
        <>
          <path d="M180,-10 L424,-10 L414,500 L322,500 L302,120 L282,500 L190,500 Z" fill={g === "suit" ? "#2B3346" : "#55585F"} stroke={K} strokeWidth={5} />
          <path d="M236,-10 L236,500 M368,-10 L368,500" stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
        </>
      );
    case "wide":
      return <path d="M150,-10 L450,-10 L520,500 L320,500 L302,160 L284,500 L80,500 Z" fill="#B9A27C" stroke={K} strokeWidth={5} />;
    case "linen":
      return (
        <>
          <path d="M160,-10 L440,-10 L480,500 L320,500 L302,150 L284,500 L120,500 Z" fill="#F1EADB" stroke={K} strokeWidth={5} />
          <path d="M210,40 Q230,260 200,480 M400,40 Q380,260 410,480" stroke="#D8CDB6" strokeWidth={4} fill="none" />
        </>
      );
    case "street":
      return (
        <>
          <path d="M150,-10 L450,-10 L470,500 L318,500 L302,150 L286,500 L130,500 Z" fill="#6F7A55" stroke={K} strokeWidth={5} />
          <rect x={150} y={200} width={90} height={110} rx={8} fill="#5E6847" stroke={K} strokeWidth={4} />
          <rect x={362} y={200} width={90} height={110} rx={8} fill="#5E6847" stroke={K} strokeWidth={4} />
        </>
      );
    case "shorts":
      return (
        <>
          {legs(SKIN)}
          <path d="M170,-10 L430,-10 L446,210 L318,224 L302,120 L286,224 L154,210 Z" fill="#E9E3D3" stroke={K} strokeWidth={5} />
        </>
      );
    case "simple":
      return <path d="M180,-10 L424,-10 L414,500 L322,500 L302,120 L282,500 L190,500 Z" fill="#1E1E1E" stroke={K} strokeWidth={5} />;
    case "skirt":
    case "denimSkirt":
      return (
        <>
          {legs(SKIN)}
          <path d="M170,-10 L430,-10 L500,300 Q300,330 100,300 Z" fill={g === "skirt" ? "#C58FA8" : "#3F64A0"} stroke={K} strokeWidth={5} />
          {g === "skirt" && [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${200 + i * 50},0 L${160 + i * 70},305`} stroke="rgba(0,0,0,0.18)" strokeWidth={4} />)}
        </>
      );
    case "dress":
      return (
        <>
          {legs(SKIN)}
          <path d="M190,-10 L410,-10 Q520,200 540,330 Q300,370 60,330 Q80,200 190,-10 Z" fill="#F7D46B" stroke={K} strokeWidth={5} />
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx={150 + ((i * 97) % 320)} cy={60 + ((i * 53) % 240)} r={12} fill="#fff" stroke={K} strokeWidth={2} />
          ))}
        </>
      );
    case "socks":
      return (
        <>
          {legs(SKIN)}
          <path d="M210,330 L296,330 L292,500 L214,500 Z M318,330 L404,330 L398,500 L322,500 Z" fill="#FFFFFF" stroke={K} strokeWidth={5} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${226 + i * 12},336 L${226 + i * 12},420 M${334 + i * 12},336 L${334 + i * 12},420`} stroke="#DDD" strokeWidth={3} />
          ))}
          <path d="M170,-10 L430,-10 L470,200 Q300,220 130,200 Z" fill="#3B3B46" stroke={K} strokeWidth={5} />
        </>
      );
  }
};
