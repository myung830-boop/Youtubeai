import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Cue, norm } from "../lib/srt";
import { CueCtx, SourceTag, lerp } from "./kit";
import { BigStamp, ColorFlash, Drench, Marquee, Paper, Scribble, Sticker, Tape, TornWipe, pop, popFont } from "./pop";
import { SHOE01_WORDS } from "./shoe01Words";
import { Art, ArtBox, Brush, ExampleTag, FPS, Hero, Intro, Lay, Magnifier, OArrow, OScrib, OStamp, OSticker, Outfit, OutfitCard, Overlays, Punch, REF, Thumb, TypeSlam, Zoom, creditText, cut, ill, lay, photo } from "./popScenes";
import { Illust } from "./Illust";

/**
 * 명품 신발 도감 — M02 ~ 엔딩 (V03 '팝 도감' 스타일)
 * 장면은 자막 번호(녹음의 문장)와 그 안의 단어 시각(음성인식)에 맞춰 바뀐다.
 */
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const C = {
  ...pop,
  purple: "#8B5CF6",
  mint: "#5EE6B4",
  yellow: "#FFD23F",
  sky: "#7CC8FF",
  sand: "#D9C3A0",
  navy: "#1C2B5A",
  beige: "#E2C8A6",
  gold: "#F5C542",
};

/* ───────── 신발 그림 ───────── */
export const ART = {
  m01: cut("m01-side.png", 1800 / 735, "SSENSE"),
  m02: cut("m02-superstar.png", 826 / 425, "Golden Goose 공식"),
  m03: photo("m03-oversole.jpg", 1400 / 1167, "Alexander McQueen 공식"),
  m04: cut("m04-3xl.png", 800 / 400, "StockX"),
  m05: photo("m05-bouncing.jpg", 1, "Hermès 공식"),
  m06: cut("m06-lvtrainer.png", 800 / 418, "StockX"),
  m07: cut("m07-b27.png", 1400 / 711, "StockX"),
  m08: cut("m08-rhyton.png", 800 / 399, "StockX"),
  m09: cut("m09-summerwalk.png", 899 / 1105, "Clothbase"),
  m10: cut("m10-izmir.png", 889 / 352, "Hermès 공식"),
  w01: photo("w01-superstar.jpg", 960 / 560, "Golden Goose 공식"),
  w02: cut("w02-oran.png", 939 / 354, "1stDibs"),
  w03: cut("w03-ballerina.png", 1094 / 402, "Fashionphile"),
  w04: cut("w04-chanel.png", 1091 / 580, "Fashionphile"),
  w05: photo("w05-walk.jpg", 1400 / 1502, "Dior 공식"),
  w06: photo("w06-monolith.jpg", 1, "luxboy"),
  w07: cut("w07-miumiu.png", 1138 / 1153, "Yahoo 쇼핑"),
  w08: photo("w08-princetown.jpg", 1, "Cruise Fashion"),
  w09: cut("w09-slingback.png", 1243 / 560, "캉카스"),
  w10: photo("w10-dway.jpg", 1400 / 1502, "Dior 공식"),
};
const MEN = [ART.m01, ART.m02, ART.m03, ART.m04, ART.m05, ART.m06, ART.m07, ART.m08, ART.m09, ART.m10];
const WOMEN = [ART.w01, ART.w02, ART.w03, ART.w04, ART.w05, ART.w06, ART.w07, ART.w08, ART.w09, ART.w10];
const CARE: Art = { kind: "ill", id: "care", ar: 2, credit: "" };

/* ───────── 시간 ───────── */
/** 자막 번호 | [자막 번호, 단어] | [자막 번호, 단어, +초] */
type W = number | [number, string] | [number, string, number];
const wordSec = (cues: Cue[], i: number, word: string) => {
  const c = cues[i - 1];
  if (!c) return 0;
  const key = norm(word).slice(0, 2);
  const hit = SHOE01_WORDS.find(([t, s]) => t >= c.start - 0.25 && t <= c.end + 0.1 && norm(s).includes(key));
  if (hit) return hit[0];
  const tx = c.text.replace(/\s+/g, " ");
  const k = Math.max(0, tx.indexOf(word));
  return c.start + (c.end - c.start) * (k / Math.max(1, tx.length)) * 0.95;
};
const secOf = (cues: Cue[], w: W) => {
  if (typeof w === "number") return cues[w - 1]?.start ?? 0;
  return wordSec(cues, w[0], w[1]) + (w[2] ?? 0);
};

type TF = (w: W) => number;
type Ctx = { f: number; d: number; T: TF };
type OV = { st?: OSticker[]; sc?: OScrib[]; ar?: OArrow[]; sp?: OStamp[] };
type Beat = { at: W; r: (c: Ctx) => React.ReactNode; ov?: (T: TF) => OV; credit?: string | null; tear?: boolean };
type Prod = { no: number; ko: string; art: Art; collect: W; calm?: boolean; beats: Beat[] };

/* ───────── 작은 그래픽들 ───────── */
const HGlyph: React.FC<{ x: number; y: number; h: number; p: number; c?: string; w?: number }> = ({ x, y, h, p, c = C.gold, w = 20 }) => {
  const a = h * 0.36;
  const d = `M${x - a},${y - h / 2} L${x - a},${y + h / 2} M${x + a},${y - h / 2} L${x + a},${y + h / 2} M${x - a},${y} L${x + a},${y}`;
  const len = h * 2 + a * 2;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d={d} fill="none" stroke={pop.ink} strokeWidth={w + 10} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} opacity={0.35} />
      <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
    </svg>
  );
};

const Court: React.FC = () => (
  <AbsoluteFill style={{ background: "#D9A066" }}>
    {Array.from({ length: 16 }, (_, i) => (
      <div key={i} style={{ position: "absolute", left: i * 124, top: 0, bottom: 0, width: 4, background: "rgba(120,70,20,0.18)" }} />
    ))}
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <circle cx={960} cy={540} r={240} fill="none" stroke="#fff" strokeWidth={12} />
      <line x1={960} y1={0} x2={960} y2={1080} stroke="#fff" strokeWidth={12} />
      <rect x={-20} y={300} width={420} height={480} fill="rgba(43,75,238,0.35)" stroke="#fff" strokeWidth={12} />
      <rect x={1520} y={300} width={420} height={480} fill="rgba(43,75,238,0.35)" stroke="#fff" strokeWidth={12} />
    </svg>
  </AbsoluteFill>
);

const Sun: React.FC<{ f: number; x?: number; y?: number }> = ({ f, x = 1500, y = 260 }) => (
  <div style={{ position: "absolute", left: x - 260, top: y - 260, width: 520, height: 520, transform: `rotate(${f * 0.6}deg)` }}>
    <svg width={520} height={520} viewBox="-260 -260 520 520">
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return <line key={i} x1={Math.cos(a) * 160} y1={Math.sin(a) * 160} x2={Math.cos(a) * 240} y2={Math.sin(a) * 240} stroke={C.orange} strokeWidth={22} strokeLinecap="round" />;
      })}
      <circle r={130} fill={C.yellow} stroke={pop.ink} strokeWidth={8} />
    </svg>
  </div>
);

const Waves: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    {[0, 1, 2].map((i) => {
      const y = 760 + i * 90;
      const o = (f * (2 + i)) % 240;
      let d = `M${-240 - o},${y}`;
      for (let x = -240 - o; x < 2200; x += 120) d += ` q60,-40 120,0`;
      return <path key={i} d={`${d} L2200,1080 L-300,1080 Z`} fill={["#4FA3F7", "#2F7FD8", "#1F5FAF"][i]} opacity={0.9} />;
    })}
  </svg>
);

const Confetti: React.FC<{ f: number }> = ({ f }) => {
  if (f < 0) return null;
  const cols = [C.pink, C.lime, C.cobalt, C.yellow, C.orange, C.mint];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 70 }, (_, i) => {
        const sx = ((i * 137) % 1920) - 0;
        const vy = 6 + (i % 7);
        const y = -60 + f * vy - ((i * 53) % 400);
        const x = sx + Math.sin(f / 9 + i) * 40;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 30, background: cols[i % cols.length], transform: `rotate(${f * 8 + i * 30}deg)`, border: `2px solid ${pop.ink}` }} />;
      })}
    </AbsoluteFill>
  );
};

const Sheen: React.FC<{ f: number; L: Lay }> = ({ f, L }) => {
  const x = ((f * 14) % (L.w + 600)) - 300;
  return (
    <div style={{ position: "absolute", left: L.x, top: L.y, width: L.w, height: L.h, overflow: "hidden", mixBlendMode: "screen", pointerEvents: "none", WebkitMaskImage: `url(${staticFile(`${REF}/w07-miumiu.png`)})`, WebkitMaskSize: "100% 100%", maskImage: `url(${staticFile(`${REF}/w07-miumiu.png`)})`, maskSize: "100% 100%" }}>
      <div style={{ position: "absolute", top: -200, bottom: -200, left: x, width: 160, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.85), transparent)", transform: "rotate(20deg)" }} />
    </div>
  );
};

/** 평범한 로퍼 실루엣 (비교용 그래픽) */
const PlainLoafer: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w / 2} viewBox="0 0 1000 500" style={{ overflow: "visible", filter: "drop-shadow(14px 18px 0 rgba(0,0,0,0.25))" }}>
    <path d="M90,380 Q70,300 140,250 Q260,190 420,200 L640,230 Q860,250 930,330 Q960,370 930,392 L120,392 Q90,392 90,380 Z" fill="#2A2A2A" stroke={pop.ink} strokeWidth={7} />
    <path d="M90,392 L930,392 L926,412 L96,412 Z" fill="#3A3A3A" stroke={pop.ink} strokeWidth={5} />
    <path d="M520,232 Q640,236 720,262 L700,300 Q600,286 500,284 Z" fill="#3E3E3E" stroke="#555" strokeWidth={4} />
  </svg>
);
const ChunkySole: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w / 2} viewBox="0 0 1000 500" style={{ overflow: "visible", filter: "drop-shadow(14px 18px 0 rgba(0,0,0,0.25))" }}>
    <path d="M60,220 L940,220 Q975,226 970,270 L960,330 L40,330 L36,262 Q36,222 60,220 Z" fill="#1E1E1E" stroke={pop.ink} strokeWidth={7} />
    {Array.from({ length: 11 }, (_, i) => (
      <path key={i} d={`M${60 + i * 82},330 l20,70 l42,0 l20,-70 Z`} fill="#1E1E1E" stroke={pop.ink} strokeWidth={6} />
    ))}
  </svg>
);

const Sink: React.FC = () => (
  <svg width={760} height={620} viewBox="0 0 760 620" style={{ position: "absolute", left: 120, top: 200, filter: "drop-shadow(14px 18px 0 rgba(0,0,0,0.25))" }}>
    <rect x={300} y={20} width={60} height={160} rx={18} fill="#C9CED6" stroke={pop.ink} strokeWidth={7} />
    <path d="M330,40 Q330,0 420,0 L470,0 Q500,0 500,40 L500,70" fill="none" stroke="#C9CED6" strokeWidth={34} strokeLinecap="round" />
    <path d="M330,40 Q330,0 420,0 L470,0 Q500,0 500,40 L500,70" fill="none" stroke={pop.ink} strokeWidth={6} strokeLinecap="round" opacity={0.4} />
    <path d="M40,220 L720,220 L680,560 Q670,600 620,600 L140,600 Q90,600 80,560 Z" fill="#FFFFFF" stroke={pop.ink} strokeWidth={8} />
    <ellipse cx={380} cy={240} rx={320} ry={30} fill="#DDE7F2" stroke={pop.ink} strokeWidth={5} />
  </svg>
);

/** 이유 카드 (✕ / ✓) */
const RuleCard: React.FC<{ x: number; y: number; f: number; title: string; children: React.ReactNode; rot?: number; bg?: string }> = ({ x, y, f, title, children, rot = 0, bg = pop.white }) => {
  const a = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 140 } });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 680, height: 600, transform: `rotate(${rot}deg) translateY(${(1 - a) * 1000}px)` }}>
      <div style={{ position: "absolute", inset: 0, background: bg, border: `6px solid ${pop.ink}`, borderRadius: 30, boxShadow: "16px 18px 0 rgba(0,0,0,0.3)", overflow: "hidden" }}>{children}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: popFont.ko, fontWeight: 800, fontSize: 62, color: pop.ink, letterSpacing: "-0.04em" }}>{title}</div>
    </div>
  );
};

const Bubbles: React.FC<{ f: number; x: number; y: number; w: number; n?: number }> = ({ f, x, y, w, n = 14 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const life = (f + i * 9) % 44;
      const s = 20 + (i % 4) * 12;
      return <div key={i} style={{ position: "absolute", left: x + ((i * 113) % w), top: y - life * 4, width: s, height: s, borderRadius: "50%", border: `3px solid ${C.cobalt}`, background: "rgba(255,255,255,0.7)", opacity: 1 - life / 44 }} />;
    })}
  </>
);

/* ───────── 제품 20켤레 중 M02 ~ W10 ───────── */
const ZP = (art: Art) => lay(art, 960, 540, 1300, 700); // Zoom 안의 배치와 같음

const PRODUCTS: Prod[] = [
  /* M02 골든구스 슈퍼스타 */
  {
    no: 2,
    ko: "골든구스 슈퍼스타",
    art: ART.m02,
    collect: [18, "빠져들"],
    beats: [
      { at: 13, r: ({ f }) => <Intro f={f} no={2} brand="GOLDEN GOOSE" ko="골든구스 슈퍼스타" en="Super-Star" c={C.lime} mq="SUPER-STAR" art={ART.m02} />, tear: true },
      {
        at: 14,
        r: ({ f, T }) => <Zoom f={f} art={ART.m02} pts={[{ at: T([14, "별"]), nx: 0.4, ny: 0.62, label: "옆면의 별 하나", sub: "star", c: C.lime }]} after={T([14, "눈에"])} />,
        ov: (T) => ({ st: [{ at: T([14, "눈에"]) + 4, x: 960, y: 190, text: "눈에 익으시죠?", bg: pop.ink, fg: pop.white, size: 64 }] }),
      },
      {
        at: 15,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.concrete} art={ART.m02} L={lay(ART.m02, 960, 580, 1150)} cam="low" enter="drop" mq="NEW?" mqc="rgba(0,0,0,0.25)" />,
        ov: (T) => {
          const L = lay(ART.m02, 960, 580, 1150);
          const [tx, ty] = L.p(0.86, 0.82);
          return {
            st: [{ at: T(15) + 6, x: 430, y: 200, text: "새 신발인데…", bg: pop.white, size: 64 }],
            sc: [{ at: T([15, "낡아"]), x: tx, y: ty, rx: 120, ry: 70 }],
            sp: [{ at: T([15, "낡아"]) + 6, x: 1330, y: 330, text: "VINTAGE", sub: "일부러 낡게 가공", size: 130, rot: 8 }],
          };
        },
      },
      { at: 16, r: ({ f, T }) => <Outfit f={f} c={C.lime} art={ART.m02} cards={[{ g: "jeans", label: "청바지에 툭", at: T([16, "청바지"]) }]} /> },
      {
        at: 17,
        r: ({ f, d }) => <Hero f={f} d={d} bg="paper" halftone={C.lime} art={ART.m02} L={lay(ART.m02, 700, 560, 1050)} cam="orbit" enter="left" />,
        ov: (T) => ({
          st: [
            { at: T(17) + 6, x: 1440, y: 330, text: "오래 신은 듯한 느낌", size: 58 },
            { at: T([17, "디자인"]), x: 1440, y: 470, text: "= 디자인", bg: pop.red, fg: pop.white, size: 76 },
          ],
        }),
      },
      {
        at: 18,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.lime} art={ART.m02} L={lay(ART.m02, 640, 560, 1000)} cam="push" enter="spin" mq="VINTAGE" white />,
        ov: (T) => ({ st: [{ at: T(18) + 4, x: 1400, y: 300, text: "빈티지 좋아한다면 ♥", bg: pop.ink, fg: pop.white, size: 58 }] }),
      },
    ],
  },
  /* M03 맥퀸 오버솔 */
  {
    no: 3,
    ko: "알렉산더 맥퀸 오버솔",
    art: ART.m03,
    collect: [22, "신발입"],
    beats: [
      { at: 19, r: ({ f }) => <Intro f={f} no={3} brand="ALEXANDER McQUEEN" ko="맥퀸 오버솔" en="Oversized Sneaker" c={C.cobalt} mq="OVERSOLE" mqc="rgba(255,255,255,0.55)" numC={pop.white} art={ART.m03} />, tear: true },
      {
        at: 20,
        r: ({ f, T }) => {
          // 위 → 아래로 카메라 틸트 (사진을 크게 깔고 위아래로 이동)
          const W0 = 1500;
          const H0 = W0 / ART.m03.ar;
          const down = T([20, "아래를"]);
          const p = interpolate(f - down, [0, 18], [0, 1], { ...CL, easing: (x) => 1 - Math.pow(1 - x, 3) });
          const ty = lerp(p, 0, 1, 540 - 0.5 * H0, 540 - 0.78 * H0, (x) => x);
          return (
            <Paper>
              <div style={{ position: "absolute", left: 960 - W0 / 2, top: ty, width: W0, height: H0, transform: `perspective(1600px) rotateX(${lerp(p, 0, 1, -14, 14, (x) => x)}deg)` }}>
                <div style={{ position: "absolute", inset: -18, background: pop.white, boxShadow: "16px 20px 0 rgba(0,0,0,0.25)" }} />
                <Img src={staticFile(`${REF}/m03-oversole.jpg`)} style={{ position: "absolute", inset: 0, width: W0, height: H0 }} />
              </div>
              <ColorFlash f={f} c={pop.white} dur={3} />
            </Paper>
          );
        },
        ov: (T) => {
          const H0 = 1500 / ART.m03.ar;
          const top = 540 - 0.78 * H0;
          const y1 = top + 0.7 * H0;
          const y2 = top + 0.84 * H0;
          return {
            st: [
              { at: T(20) + 6, x: 960, y: 170, text: "위에서 보면: 깔끔한 흰 운동화", size: 56 },
              { at: T([20, "두툼"]), x: 1620, y: (y1 + y2) / 2 - 150, text: "두툼!", bg: C.lime, size: 80, rot: 8 },
            ],
            ar: [
              { at: T([20, "두툼"]), x1: 1560, y1: (y1 + y2) / 2, x2: 1560, y2: y1 - 6, c: pop.red, bend: 0 },
              { at: T([20, "두툼"]), x1: 1560, y1: (y1 + y2) / 2, x2: 1560, y2: y2 + 6, c: pop.red, bend: 0 },
            ],
          };
        },
      },
      {
        at: 21,
        r: ({ f, T }) => (
          <Drench c={C.cobalt}>
            <Punch>
              <Marquee text="TALLER" y={760} size={280} speed={-8} color="rgba(255,255,255,0.4)" outline />
              <OutfitCard g="slacks" art={ART.m03} x={420} y={130} rot={-3} f={f} />
            </Punch>
            <ColorFlash f={f} c={pop.white} dur={3} />
          </Drench>
        ),
        ov: (T) => ({
          st: [
            { at: T(21) + 8, x: 380, y: 170, text: "✓ 단정한 옷", size: 64 },
            { at: T([21, "키가"]), x: 1500, y: 520, text: "키가 커 보이는 효과", bg: C.lime, size: 60, rot: 6 },
          ],
          ar: [{ at: T([21, "키가"]) + 4, x1: 1300, y1: 840, x2: 1300, y2: 330, c: C.lime, bend: 0 }],
        }),
      },
      {
        at: 22,
        r: ({ f, d }) => <Hero f={f} d={d} bg="paper" halftone={C.cobalt} art={ART.m03} L={lay(ART.m03, 640, 540, 760, 560)} cam="push" enter="left" />,
        ov: (T) => ({
          st: [
            { at: T([22, "깔끔"]), x: 1420, y: 280, text: "깔끔하면서", size: 62 },
            { at: T([22, "존재감"]), x: 1440, y: 420, text: "존재감 있게", bg: C.cobalt, fg: pop.white, size: 70 },
          ],
        }),
      },
    ],
  },
  /* M04 발렌시아가 3XL */
  {
    no: 4,
    ko: "발렌시아가 3XL",
    art: ART.m04,
    collect: [26, "매력"],
    beats: [
      { at: 23, r: ({ f }) => <Intro f={f} no={4} brand="BALENCIAGA" ko="발렌시아가 3XL" en="3XL" c={C.orange} mq="3XL" art={ART.m04} />, tear: true },
      {
        at: 24,
        r: ({ f, T }) => (
          <Zoom
            f={f}
            art={ART.m04}
            hl={C.orange}
            pts={[
              { at: T([24, "메시"]), nx: 0.45, ny: 0.4, label: "겹겹이 메시", sub: "mesh", c: pop.white },
              { at: T([24, "패널"]), nx: 0.22, ny: 0.44, label: "여러 겹 패널", sub: "panels", c: C.orange },
            ]}
            after={T([24, "옆으로"]) - 4}
          />
        ),
        ov: (T) => {
          const L = ZP(ART.m04);
          const sy = 540 + (L.p(0.5, 0.88)[1] - 540) * 0.92;
          return {
            st: [{ at: T([24, "밑창"]), x: 960, y: 930, text: "↔ 옆으로 넓게 퍼진 밑창", bg: pop.ink, fg: pop.white, size: 50 }],
            ar: [
              { at: T([24, "옆으로"]) + 4, x1: 760, y1: sy, x2: 330, y2: sy, c: pop.red, bend: 0 },
              { at: T([24, "옆으로"]) + 4, x1: 1160, y1: sy, x2: 1590, y2: sy, c: pop.red, bend: 0 },
            ],
          };
        },
      },
      { at: 25, r: ({ f, T }) => <Outfit f={f} c={C.orange} art={ART.m04} cards={[{ g: "wide", label: "넓은 바지", at: T([25, "넓은"]) }]} /> },
      {
        at: 26,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.lime} art={ART.m04} L={lay(ART.m04, 640, 560, 1000)} cam="low" enter="spin" mq="BIG & BOLD" />,
        ov: (T) => ({
          st: [
            { at: T([26, "크고"]), x: 1400, y: 250, text: "크고", size: 70, rot: -6 },
            { at: T([26, "독특"]), x: 1500, y: 400, text: "독특한데", bg: C.orange, size: 70, rot: 5 },
          ],
        }),
      },
    ],
  },
  /* M05 에르메스 바운싱 */
  {
    no: 5,
    ko: "에르메스 바운싱",
    art: ART.m05,
    collect: [32, "신기"],
    beats: [
      {
        at: 27,
        r: ({ f }) => <Intro f={f} no={5} brand="HERMÈS" ko="에르메스 바운싱" en="Bouncing" c={C.pink} mq="BOUNCING" art={ART.m05} />,
        ov: (T) => ({ st: [{ at: T(27) + 5, x: 1100, y: 150, text: "에르메스가 운동화를?!", bg: C.lime, size: 56, rot: 4 }] }),
        tear: true,
      },
      {
        at: 28,
        r: ({ f, T }) => (
          <Zoom
            f={f}
            art={ART.m05}
            hl={C.pink}
            pts={[
              { at: T([28, "스웨이드"]), nx: 0.8, ny: 0.55, label: "스웨이드", sub: "suede", c: C.concrete, z: 1.6 },
              { at: T([28, "다른"]), nx: 0.45, ny: 0.72, label: "다른 소재와 어우러짐", c: pop.white, z: 1.6 },
            ]}
          />
        ),
      },
      {
        at: 29,
        r: ({ f, d, T }) => (
          <Hero f={f} d={d} bg="paper" halftone={C.pink} art={ART.m05} L={lay(ART.m05, 1200, 540, 680, 680)} cam="still" enter="right">
            <Magnifier f={f - T([29, "밑창"])} art={ART.m05} L={lay(ART.m05, 1200, 540, 680, 680)} nx={0.79} ny={0.76} x={470} y={450} r={200} z={3} />
          </Hero>
        ),
        ov: (T) => ({ st: [{ at: T([29, "디테일"]), x: 430, y: 780, text: "밑창 디테일", sub: "sole detail", bg: C.pink, size: 64 }] }),
      },
      { at: 30, r: ({ f, T }) => <Outfit f={f} c={C.pink} art={ART.m05} cards={[{ g: "slacks", label: "단정한 느낌", at: T([30, "단정"]) }]} /> },
      {
        at: 31,
        r: ({ f, T }) => (
          <Drench c={pop.ink} light="rgba(255,95,162,0.25)">
            <TypeSlam
              f={f}
              lines={[
                { at: T(31) + 2, text: "로고만으로 승부?", c: pop.white, size: 140, y: 260 },
                { at: T([31, "아닙니다"]), text: "NO!", c: C.pink, size: 330, y: 440, font: "display", rot: -4 },
              ]}
            />
            <ColorFlash f={f} c={pop.white} dur={3} />
          </Drench>
        ),
      },
      {
        at: 32,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.pink} art={ART.m05} L={lay(ART.m05, 620, 520, 620, 600)} cam="driftR" enter="up" mq="EASY CHIC" />,
        ov: (T) => ({
          st: [
            { at: T(32) + 2, x: 1330, y: 270, text: "꾸민 듯", size: 70, rot: -6 },
            { at: T([32, "안"]), x: 1460, y: 410, text: "안 꾸민 듯", bg: pop.ink, fg: pop.white, size: 70, rot: 5 },
          ],
        }),
      },
    ],
  },
  /* M06 루이비통 LV 트레이너 */
  {
    no: 6,
    ko: "루이비통 LV 트레이너",
    art: ART.m06,
    collect: [38, "명품"],
    beats: [
      { at: 33, r: ({ f }) => <Intro f={f} no={6} brand="LOUIS VUITTON" ko="LV 트레이너" en="LV Trainer" c={C.yellow} mq="LV TRAINER" art={ART.m06} />, tear: true },
      {
        at: 34,
        r: ({ f, d }) => <Hero f={f} d={d} bg="paper" under={<Court />} art={ART.m06} L={lay(ART.m06, 960, 560, 1200)} cam="low" enter="drop" white />,
        ov: (T) => ({ st: [{ at: T([34, "농구화"]), x: 520, y: 190, text: "OLD SCHOOL 농구화", bg: C.cobalt, fg: pop.white, size: 64 }] }),
      },
      {
        at: 35,
        r: ({ f, d }) => <Hero f={f} d={d} bg="paper" halftone={C.yellow} art={ART.m06} L={lay(ART.m06, 960, 560, 1300)} cam="still" enter="none" />,
        ov: (T) => {
          const L = lay(ART.m06, 960, 560, 1300);
          const pts: [number, number][] = [
            [0.37, 0.37],
            [0.3, 0.62],
            [0.61, 0.6],
            [0.15, 0.88],
          ];
          const t0 = T([35, "디테일"]);
          return {
            sc: pts.map(([nx, ny], i) => {
              const [x, y] = L.p(nx, ny);
              return { at: t0 + i * 6, x, y, rx: 70, ry: 56 };
            }),
            st: [{ at: T([35, "숨어"]), x: 960, y: 900, text: "곳곳에 숨은 디테일 찾기", bg: pop.ink, fg: pop.white, size: 50 }],
          };
        },
      },
      {
        at: 36,
        r: ({ f, T }) => (
          <Outfit
            f={f}
            c={C.yellow}
            art={ART.m06}
            cards={[
              { g: "jeans", label: "청바지", at: T([36, "청바지"]) },
              { g: "street", label: "스트리트 룩", at: T([36, "스트리트"]) },
            ]}
          />
        ),
      },
      {
        at: 37,
        r: ({ f, T }) => {
          const fin = T([37, "달라"]);
          const alt = f < fin ? Math.floor(f / 10) % 2 === 0 : false;
          return (
            <Drench c={C.cobalt}>
              <Punch>
                <Marquee text="SWAP" y={760} size={280} speed={-8} color="rgba(255,255,255,0.4)" outline />
                <OutfitCard g="jeans" art={alt ? CARE : ART.m06} x={660} y={130} rot={-2} f={f + 20} ill={alt ? { bleed: 0 } : undefined} />
              </Punch>
              <ColorFlash f={f} c={pop.white} dur={3} />
            </Drench>
          );
        },
        ov: (T) => ({
          st: [
            { at: T(37) + 4, x: 390, y: 200, text: "신발만 바꿔도", size: 64 },
            { at: T([37, "달라"]), x: 1540, y: 560, text: "느낌 UP!", bg: C.lime, size: 80, rot: 8 },
          ],
        }),
      },
      {
        at: 38,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.yellow} art={ART.m06} L={lay(ART.m06, 640, 560, 1000)} cam="push" enter="spin" mq="FUN" />,
        ov: (T) => ({ st: [{ at: T([38, "재미"]), x: 1400, y: 300, text: "운동화의 재미 ✓", bg: pop.ink, fg: pop.white, size: 60 }] }),
      },
    ],
  },
  /* M07 디올 B27 */
  {
    no: 7,
    ko: "디올 B27",
    art: ART.m07,
    collect: [43, "이런"],
    beats: [
      { at: 39, r: ({ f }) => <Intro f={f} no={7} brand="DIOR" ko="디올 B27" en="B27" c={C.sky} mq="B27" art={ART.m07} />, tear: true },
      {
        at: 40,
        r: ({ f, d, T }) => (
          <Hero f={f} d={d} bg="paper" halftone={C.sky} art={ART.m07} L={lay(ART.m07, 1120, 560, 1100)} cam="still" enter="right">
            <Magnifier f={f - T([40, "자세히"])} art={ART.m07} L={lay(ART.m07, 1120, 560, 1100)} nx={0.55} ny={0.45} x={400} y={600} r={210} z={2.5} c={C.cobalt} />
          </Hero>
        ),
        ov: (T) => ({
          st: [
            { at: T(40) + 6, x: 440, y: 190, text: "익숙한 스포츠화 모양", size: 56 },
            { at: T([40, "패턴"]), x: 1300, y: 860, text: "자세히 보면… 패턴!", bg: C.sky, size: 56 },
          ],
        }),
      },
      {
        at: 41,
        r: ({ f, T }) => (
          <Zoom
            f={f}
            art={ART.m07}
            hl={C.sky}
            pts={[
              { at: T([41, "가죽"]), nx: 0.82, ny: 0.62, label: "가죽", sub: "leather", c: pop.white },
              { at: T([41, "패턴"]), nx: 0.55, ny: 0.45, label: "패턴", sub: "pattern", c: C.sky },
            ]}
            after={T([41, "근사"])}
            afterNode={(lf) => <Sticker f={lf - 2} x={960} y={180} rot={-4} bg={pop.ink} fg={pop.white} size={64}>가죽 + 패턴 = 근사!</Sticker>}
          />
        ),
      },
      { at: 42, r: ({ f, T }) => <Outfit f={f} c={C.sky} art={ART.m07} cards={[{ g: "simple", label: "깔끔한 캐주얼", at: T([42, "깔끔"]) }]} /> },
      {
        at: 43,
        r: ({ f, T }) => (
          <Drench c={C.sky}>
            <Punch>
              <TypeSlam
                f={f}
                lines={[
                  { at: T(43) + 2, text: "SPORT", c: pop.white, size: 230, y: 40, font: "display", x: 120 },
                  { at: T([43, "명품"]), text: "× LUXURY", c: pop.ink, size: 230, y: 270, font: "display", x: 560 },
                ]}
              />
              <ArtBox art={ART.m07} L={lay(ART.m07, 760, 760, 860)} white />
            </Punch>
            <ColorFlash f={f} c={pop.white} dur={3} />
          </Drench>
        ),
      },
    ],
  },
  /* M08 구찌 라이톤 */
  {
    no: 8,
    ko: "구찌 라이톤",
    art: ART.m08,
    collect: [49, "주목", 0.6],
    beats: [
      { at: 44, r: ({ f }) => <Intro f={f} no={8} brand="GUCCI" ko="구찌 라이톤" en="Rhyton" c={C.purple} mq="RHYTON" mqc="rgba(255,255,255,0.5)" numC={pop.white} art={ART.m08} />, tear: true },
      { at: 45, r: ({ f, T }) => <Zoom f={f} art={ART.m08} hl={C.purple} pts={[{ at: T([45, "로고"]), nx: 0.41, ny: 0.5, label: "큼직한 로고", sub: "GUCCI vintage logo", c: C.lime, z: 1.45 }]} /> },
      {
        at: 46,
        r: ({ f, d }) => <Hero f={f} d={d} bg="paper" halftone={C.purple} art={ART.m08} L={lay(ART.m08, 960, 560, 1200)} cam="push" enter="none" />,
        ov: (T) => {
          const L = lay(ART.m08, 960, 560, 1200);
          const [sx, sy] = L.p(0.5, 0.88);
          return {
            sc: [
              { at: T([46, "밑창"]), x: sx, y: sy, rx: 520, ry: 60, c: C.purple },
              { at: T([46, "둥글"]), x: 960, y: 560, rx: 660, ry: 330 },
            ],
            st: [
              { at: T([46, "밑창"]), x: 330, y: 200, text: "두툼한 밑창", bg: C.purple, fg: pop.white, size: 60 },
              { at: T([46, "둥글"]) + 4, x: 1320, y: 210, text: "둥글둥글", bg: C.lime, size: 70, rot: 6 },
            ],
          };
        },
      },
      {
        at: 47,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.purple} art={ART.m08} L={lay(ART.m08, 960, 600, 1100)} cam="orbit" enter="up" mq="RETRO" mqc="rgba(255,255,255,0.5)" mqY={[40, 360, 690]} />,
        ov: (T) => ({ st: [{ at: T([47, "레트로"]), x: 900, y: 190, text: "옛날 운동화 같은 레트로 감성", bg: pop.white, size: 56 }] }),
      },
      { at: 48, r: ({ f, T }) => <Outfit f={f} c={C.purple} art={ART.m08} cards={[{ g: "simple", label: "심플한 옷 + 눈에 띄는 신발", at: T([48, "심플"]) }]} /> },
      {
        at: 49,
        r: ({ f, d }) => <Hero f={f} d={d} bg="paper" halftone={C.lime} art={ART.m08} L={lay(ART.m08, 640, 540, 1000)} cam="push" enter="spin" />,
        ov: (T) => ({
          st: [{ at: T([49, "존재감"]), x: 1400, y: 260, text: "존재감 MAX", bg: C.purple, fg: pop.white, size: 66 }],
          sp: [{ at: T([49, "주목"]), x: 1380, y: 430, text: "주목!", size: 120, rot: 8, c: C.purple }],
        }),
      },
    ],
  },
  /* M09 로로피아나 서머 워크 — '조용한 명품' = 조용한 화면 (효과음·펀치 뺌) */
  {
    no: 9,
    ko: "로로피아나 서머 워크",
    art: ART.m09,
    collect: [55, "딱"],
    calm: true,
    beats: [
      { at: 50, r: ({ f }) => <Intro f={f} no={9} brand="LORO PIANA" ko="로로피아나 서머 워크" en="Summer Walk" c={C.sand} mq="SUMMER WALK" mqc="rgba(90,70,40,0.3)" art={ART.m09} calm />, tear: true },
      {
        at: 51,
        r: ({ f, d, T }) => (
          <Hero f={f} d={d} bg="paper" art={ART.m09} L={lay(ART.m09, 1200, 540, 700, 760)} cam="still" enter="none" calm>
            <Magnifier f={f - T([51, "스웨이드"])} art={ART.m09} L={lay(ART.m09, 1200, 540, 700, 760)} nx={0.3} ny={0.25} x={470} y={440} r={200} z={2.6} c={pop.ink} />
          </Hero>
        ),
        ov: (T) => ({ st: [{ at: T([51, "스웨이드"]) + 8, x: 470, y: 770, text: "부드러운 스웨이드", sub: "suede", bg: C.sand, size: 60 }] }),
      },
      {
        at: 52,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.sand} art={ART.m09} L={lay(ART.m09, 760, 540, 700, 780)} cam="pull" enter="none" calm mq="CALM" mqc="rgba(90,70,40,0.25)" />,
        ov: (T) => ({
          st: [
            { at: T([52, "밝은"]), x: 1400, y: 320, text: "밝은 밑창", size: 64 },
            { at: T([52, "차분"]), x: 1420, y: 470, text: "참 차분해요", sub: "calm", bg: pop.paper, size: 64 },
          ],
        }),
      },
      { at: 53, r: ({ f, T }) => <Outfit f={f} c="#BFD8D2" art={ART.m09} cards={[{ g: "linen", label: "린넨 바지 = 휴양지 느낌", at: T([53, "린넨"]) }]} mq="RESORT" calm /> },
      {
        at: 54,
        r: ({ f, d }) => <Hero f={f} d={d} bg="paper" art={ART.m09} L={lay(ART.m09, 1150, 540, 700, 760)} cam="driftL" enter="none" calm />,
        ov: (T) => ({ st: [{ at: T([54, "로고"]), x: 480, y: 330, text: "큼직한 로고 ✕", size: 64 }] }),
      },
      {
        at: 55,
        r: ({ f, T }) => (
          <Drench c={C.sand} light="rgba(255,255,255,0.4)">
            <TypeSlam f={f} lines={[{ at: T(55) + 4, text: "Quiet Luxury", c: pop.ink, size: 150, y: 120, font: "serif", x: 120 }]} />
            <ArtBox art={ART.m09} L={lay(ART.m09, 640, 640, 500, 520)} />
          </Drench>
        ),
        ov: (T) => ({ st: [{ at: T([55, "조용한"]), x: 1300, y: 420, text: "조용한 명품", bg: pop.paper, size: 70 }] }),
      },
    ],
  },
  /* M10 에르메스 이즈미르 */
  {
    no: 10,
    ko: "에르메스 이즈미르",
    art: ART.m10,
    collect: [61, "매력"],
    beats: [
      {
        at: 56,
        r: ({ f }) => <Intro f={f} no={10} brand="HERMÈS" ko="에르메스 이즈미르" en="Izmir" c={C.mint} mq="IZMIR" art={ART.m10} />,
        ov: (T) => ({ st: [{ at: T(56) + 3, x: 1120, y: 150, text: "남성편 LAST!", bg: pop.ink, fg: pop.white, size: 52, rot: 5 }] }),
        tear: true,
      },
      {
        at: 57,
        r: ({ f, d, T }) => {
          const L = lay(ART.m10, 960, 540, 1400);
          const [hx, hy] = L.p(0.33, 0.48);
          const p = interpolate(f - T([57, "H"]), [0, 16], [0, 1], CL);
          return (
            <>
              <Hero f={f} d={d} bg="paper" halftone={C.mint} art={ART.m10} L={L} cam="still" enter="none" />
              <HGlyph x={hx} y={hy} h={L.h * 0.5} p={p} />
            </>
          );
        },
        ov: (T) => ({ st: [{ at: T([57, "알아"]), x: 960, y: 180, text: "발등의 H자, 바로 알아보셨죠?", bg: pop.ink, fg: pop.white, size: 58 }] }),
      },
      {
        at: 58,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.mint} art={ART.m10} L={lay(ART.m10, 960, 560, 1300)} cam="driftL" enter="up" mq="LESS IS MORE" />,
        ov: (T) => ({
          st: [
            { at: T([58, "필요한"]), x: 560, y: 200, text: "딱 필요한 만큼만", size: 64 },
            { at: T([58, "가죽"]), x: 1300, y: 830, text: "가죽 샌들", bg: pop.ink, fg: pop.white, size: 60 },
          ],
        }),
      },
      {
        at: 59,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.sky} under={<Sun f={f} />} art={ART.m10} L={lay(ART.m10, 860, 640, 1000)} cam="push" enter="up" />,
        ov: (T) => ({ st: [{ at: T([59, "여름"]), x: 600, y: 220, text: "SUMMER = 가벼운 옷차림", bg: C.yellow, size: 60 }] }),
      },
      { at: 60, r: ({ f, T }) => <Outfit f={f} c={C.mint} art={ART.m10} cards={[{ g: "shorts", label: "신발 하나로 포인트", at: T([60, "신발"]) }]} mq="POINT" /> },
      {
        at: 61,
        r: ({ f, d }) => <Hero f={f} d={d} bg="paper" halftone={C.mint} art={ART.m10} L={lay(ART.m10, 700, 560, 1100)} cam="push" enter="left" />,
        ov: (T) => ({ sp: [{ at: T([61, "심플"]), x: 1400, y: 300, text: "SIMPLE", sub: "심플한 디자인이 매력", size: 150, rot: 8, c: C.cobalt }] }),
      },
    ],
  },
  /* W01 골든구스 (여성) */
  {
    no: 11,
    ko: "골든구스 (여성)",
    art: ART.w01,
    collect: [68, "멋스럽"],
    beats: [
      { at: 65, r: ({ f }) => <Intro f={f} no={11} brand="GOLDEN GOOSE" ko="골든구스 슈퍼스타" en="Super-Star · Women" c={C.pink} mq="SUPER-STAR" art={ART.w01} />, tear: true },
      {
        at: 66,
        r: ({ f, T }) => (
          <Zoom
            f={f}
            art={ART.w01}
            hl={C.pink}
            pts={[
              { at: T([66, "별"]), nx: 0.37, ny: 0.62, label: "별 로고", sub: "star", c: pop.white },
              { at: T([66, "낡은"]), nx: 0.3, ny: 0.86, label: "빈티지 가공", sub: "distressed", c: C.sand },
              { at: T([66, "실버"]), nx: 0.11, ny: 0.4, label: "흰색 + 실버 뒤축", sub: "silver heel", c: C.concrete },
            ]}
          />
        ),
      },
      {
        at: 67,
        r: ({ f, T }) => (
          <Outfit
            f={f}
            c={C.pink}
            art={ART.w01}
            cards={[
              { g: "jeans", label: "청바지", at: T([67, "청바지"]) },
              { g: "skirt", label: "스커트", at: T([67, "스커트"]) },
            ]}
          />
        ),
      },
      {
        at: 68,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.lime} art={ART.w01} L={lay(ART.w01, 640, 560, 1000)} cam="driftR" enter="spin" mq="NO FUSS" />,
        ov: (T) => ({
          st: [
            { at: T([68, "차려"]), x: 1400, y: 250, text: "차려입은 느낌 ✕", size: 60, rot: -5 },
            { at: T([68, "운동화"]), x: 1450, y: 400, text: "운동화 하나로 멋스럽게", bg: C.pink, size: 52, rot: 4 },
          ],
        }),
      },
    ],
  },
  /* W02 에르메스 오란 */
  {
    no: 12,
    ko: "에르메스 오란",
    art: ART.w02,
    collect: [74, "눈에"],
    beats: [
      { at: 69, r: ({ f }) => <Intro f={f} no={12} brand="HERMÈS" ko="에르메스 오란" en="Oran" c={C.yellow} mq="ORAN" art={ART.w02} />, tear: true },
      {
        at: 70,
        r: ({ f }) => {
          // 남성편 이즈미르의 H가 날아와 오란에 겹침 (매치컷)
          const LI = lay(ART.m10, 470, 600, 700);
          const LO = lay(ART.w02, 1330, 600, 980);
          const [ax, ay] = LI.p(0.33, 0.48);
          const [bx, by] = LO.p(0.46, 0.5);
          const fly = interpolate(f, [10, 30], [0, 1], { ...CL, easing: (x) => 1 - Math.pow(1 - x, 3) });
          const draw = interpolate(f, [0, 10], [0, 1], CL);
          const x = lerp(fly, 0, 1, ax, bx, (v) => v);
          const y = lerp(fly, 0, 1, ay, by, (v) => v) - Math.sin(fly * Math.PI) * 220;
          const h = lerp(fly, 0, 1, LI.h * 0.5, LO.h * 0.55, (v) => v);
          return (
            <Paper>
              <ArtBox art={ART.m10} L={LI} style={{ opacity: 0.85 }} />
              <ArtBox art={ART.w02} L={LO} />
              <HGlyph x={x} y={y} h={h} p={draw} />
              <ColorFlash f={f} c={pop.white} dur={3} />
            </Paper>
          );
        },
        ov: (T) => ({
          st: [
            { at: T(70) + 2, x: 470, y: 830, text: "No.10 이즈미르 (남성)", size: 44, bg: C.mint },
            { at: T(70) + 30, x: 1330, y: 830, text: "No.12 오란 (여성)", size: 44, bg: C.yellow },
            { at: T([70, "어디서"]), x: 960, y: 190, text: "이 H자, 어디서 많이 보셨죠?", bg: pop.ink, fg: pop.white, size: 56 },
          ],
        }),
        credit: "제품 사진: Hermès 공식 · 1stDibs",
      },
      {
        at: 71,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.yellow} art={ART.w02} L={lay(ART.w02, 960, 560, 1300)} cam="low" enter="up" mq="FLAT & SIMPLE" />,
        ov: (T) => ({
          st: [
            { at: T([71, "낮고"]), x: 430, y: 210, text: "낮고", size: 70, rot: -6 },
            { at: T([71, "단순"]), x: 1180, y: 220, text: "단순한 형태", bg: pop.ink, fg: pop.white, size: 64 },
            { at: T([71, "가죽"]), x: 960, y: 840, text: "가죽 샌들", size: 56 },
          ],
        }),
      },
      {
        at: 72,
        r: ({ f, T }) => (
          <Outfit
            f={f}
            c={C.orange}
            art={ART.w02}
            cards={[
              { g: "dress", label: "원피스", at: T([72, "원피스"]) },
              { g: "jeans", label: "청바지", at: T([72, "청바지"]) },
            ]}
          />
        ),
      },
      {
        at: 73,
        r: ({ f, T }) => (
          <Drench c={C.concrete}>
            <Punch>
              <TypeSlam
                f={f}
                lines={[
                  { at: T(73) + 2, text: "옷차림이 심심할 때", c: "#6A6A6A", size: 110, y: 230, x: 110 },
                  { at: T([73, "포인트"]), text: "POINT!", c: pop.red, size: 270, y: 380, x: 120, font: "display", rot: -4 },
                ]}
              />
              <ArtBox art={ART.w02} L={lay(ART.w02, 1400, 720, 820)} white />
            </Punch>
            <ColorFlash f={f} c={pop.white} dur={3} />
          </Drench>
        ),
      },
      {
        at: 74,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.cobalt} art={ART.w02} L={lay(ART.w02, 700, 560, 1100)} cam="push" enter="spin" white mq="ORAN" mqc="rgba(255,255,255,0.45)" />,
        ov: (T) => ({ st: [{ at: T([74, "단순"]), x: 1400, y: 300, text: "단순해서 오히려 눈에 띔", bg: C.yellow, size: 54 }] }),
      },
    ],
  },
  /* W03 샤넬 발레리나 플랫 */
  {
    no: 13,
    ko: "샤넬 발레리나 플랫",
    art: ART.w03,
    collect: [78, "오래"],
    beats: [
      { at: 75, r: ({ f }) => <Intro f={f} no={13} brand="CHANEL" ko="샤넬 발레리나 플랫" en="Ballerina Flat" c={C.mint} mq="BALLERINA" art={ART.w03} />, tear: true },
      {
        at: 76,
        r: ({ f, d }) => <Hero f={f} d={d} bg="paper" halftone={C.mint} art={ART.w03} L={lay(ART.w03, 960, 560, 1300)} cam="still" enter="none" />,
        ov: (T) => {
          const L = lay(ART.w03, 960, 560, 1300);
          const [bx, by] = L.p(0.62, 0.62);
          const [tx, ty] = L.p(0.07, 0.66);
          const [rx, ry] = L.p(0.22, 0.34);
          return {
            sc: [
              { at: T([76, "베이지"]), x: bx, y: by, rx: 260, ry: 110, c: C.beige },
              { at: T([76, "검은"]), x: tx, y: ty, rx: 90, ry: 80 },
              { at: T([76, "리본"]), x: rx, y: ry, rx: 70, ry: 50 },
            ],
            st: [
              { at: T([76, "베이지"]), x: 1330, y: 230, text: "베이지 바탕", bg: C.beige, size: 64 },
              { at: T([76, "검은"]), x: 360, y: 250, text: "검은 앞코", bg: pop.ink, fg: pop.white, size: 64 },
              { at: T([76, "리본"]), x: 800, y: 230, text: "조그만 리본", size: 56 },
              { at: T([76, "귀엽"]), x: 1450, y: 840, text: "귀엽죠? ♥", bg: C.pink, size: 64, rot: -8 },
            ],
          };
        },
      },
      {
        at: 77,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.mint} art={ART.w03} L={lay(ART.w03, 960, 600, 1200)} cam="low" enter="up" mq="NO HEEL" />,
        ov: (T) => ({
          st: [
            { at: T([77, "높은"]), x: 430, y: 220, text: "높은 굽 ✕", size: 66, rot: -5 },
            { at: T([77, "단정"]), x: 1250, y: 230, text: "단정한 느낌 ✓", bg: pop.ink, fg: pop.white, size: 66, rot: 4 },
          ],
        }),
      },
      {
        at: 78,
        r: ({ f, T }) => (
          <Outfit
            f={f}
            c={C.cobalt}
            art={ART.w03}
            cards={[
              { g: "suit", label: "정장", at: T([78, "정장"]) },
              { g: "jeans", label: "데님", at: T([78, "데님"]) },
            ]}
          />
        ),
      },
    ],
  },
  /* W04 샤넬 화이트·실버 운동화 */
  {
    no: 14,
    ko: "샤넬 화이트·실버 운동화",
    art: ART.w04,
    collect: [83, "좋겠"],
    beats: [
      { at: 79, r: ({ f }) => <Intro f={f} no={14} brand="CHANEL" ko="샤넬 화이트·실버 운동화" en="Sneakers" c={C.purple} mq="WHITE & SILVER" mqc="rgba(255,255,255,0.5)" numC={pop.white} art={ART.w04} />, tear: true },
      {
        at: 80,
        r: ({ f, T }) => {
          const L = ZP(ART.w04);
          const spots: [number, number][] = [
            [0.6, 0.42],
            [0.92, 0.4],
            [0.4, 0.18],
          ];
          return (
            <Zoom
              f={f}
              art={ART.w04}
              hl={C.purple}
              pts={[
                { at: T([80, "직물"]), nx: 0.27, ny: 0.38, label: "직물 (패브릭)", sub: "fabric", c: pop.white },
                { at: T([80, "은빛"]), nx: 0.42, ny: 0.62, label: "은빛 소재", sub: "silver", c: C.concrete },
              ]}
              after={T([80, "곳곳"])}
              afterNode={(lf) => (
                <>
                  {spots.map(([nx, ny], i) => {
                    const [x, y] = L.p(nx, ny);
                    return <Scribble key={i} f={lf - i * 5} x={960 + (x - 960) * 0.92} y={540 + (y - 540) * 0.92} rx={80} ry={60} c={pop.red} w={10} />;
                  })}
                  <Sticker f={lf - 6} x={960} y={170} bg={pop.ink} fg={pop.white} size={60}>
                    곳곳에 드러나는 개성
                  </Sticker>
                </>
              )}
            />
          );
        },
      },
      { at: 81, r: ({ f, T }) => <Outfit f={f} c={C.purple} art={ART.w04} cards={[{ g: "jeans", label: "평범한 코디도 화려하게", at: T([81, "평범"]) }]} mq="SPARKLE" /> },
      {
        at: 82,
        r: ({ f, T }) => {
          const chips = [
            { c: "#FFFFFF", n: "화이트" },
            { c: "#B8BEC8", n: "실버" },
            { c: "#1E1E1E", n: "블랙" },
            { c: "#F4B6C8", n: "핑크" },
            { c: "#E2C8A6", n: "베이지" },
          ];
          const t0 = T([82, "색상"]);
          return (
            <Paper>
              <ArtBox art={ART.w04} L={lay(ART.w04, 960, 330, 860)} />
              {chips.map((ch, i) => {
                const lf = f - t0 - i * 4;
                const a = spring({ frame: lf, fps: FPS, config: { damping: 10, stiffness: 160 } });
                if (lf < 0) return null;
                return (
                  <div key={i} style={{ position: "absolute", left: 330 + i * 270, top: 600, width: 200, height: 250, background: pop.white, border: `5px solid ${pop.ink}`, borderRadius: 16, boxShadow: "10px 12px 0 rgba(0,0,0,0.25)", transform: `perspective(800px) rotateY(${(1 - a) * 90}deg) rotate(${(i - 2) * 3}deg)` }}>
                    <div style={{ position: "absolute", left: 14, right: 14, top: 14, height: 160, background: ch.c, border: `3px solid ${pop.ink}`, borderRadius: 10 }} />
                    <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontFamily: popFont.ko, fontWeight: 800, fontSize: 36 }}>{ch.n}</div>
                  </div>
                );
              })}
              <div style={{ position: "absolute", left: 330, top: 880, fontFamily: popFont.ko, fontWeight: 600, fontSize: 24, color: pop.ink, opacity: 0.65 }}>※ 색 견본은 예시 — 실제 판매 색상은 공식 페이지 확인</div>
              <ColorFlash f={f} c={pop.white} dur={3} />
            </Paper>
          );
        },
        ov: (T) => ({ st: [{ at: T([82, "느낌"]), x: 1500, y: 300, text: "느낌이 또 달라져요", bg: C.purple, fg: pop.white, size: 50, rot: 6 }] }),
      },
      {
        at: 83,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.orange} art={ART.w04} L={lay(ART.w04, 640, 560, 1000)} cam="push" enter="spin" mq="EASY" white />,
        ov: (T) => ({ st: [{ at: T([83, "편한"]), x: 1400, y: 290, text: "편한 옷 + 멋 한 스푼", size: 56 }] }),
      },
    ],
  },
  /* W05 디올 워크 앤 디올 */
  {
    no: 15,
    ko: "디올 워크 앤 디올",
    art: ART.w05,
    collect: [89, "방법"],
    beats: [
      { at: 84, r: ({ f }) => <Intro f={f} no={15} brand="DIOR" ko="워크 앤 디올" en="Walk'n'Dior" c={C.lime} mq="WALK'N'DIOR" art={ART.w05} />, tear: true },
      {
        at: 85,
        r: ({ f, T }) => {
          // 패턴이 화면을 덮었다가 → 신발로 줌아웃
          const L = lay(ART.w05, 960, 540, 700, 700);
          const [px, py] = L.p(0.25, 0.73);
          const out = T([85, "눈에"]);
          const z = interpolate(f, [0, out, out + 16], [6, 5, 1], { ...CL, easing: (x) => x * x * (3 - 2 * x) });
          const tx = (960 - px) * (z > 1 ? (z - 1) / 5 : 0);
          const ty = (540 - py) * (z > 1 ? (z - 1) / 5 : 0);
          return (
            <Paper>
              <div style={{ position: "absolute", inset: 0, transformOrigin: `${px}px ${py}px`, transform: `translate(${tx}px, ${ty}px) scale(${z})` }}>
                <ArtBox art={ART.w05} L={L} tape={false} />
              </div>
              <ColorFlash f={f} c={pop.white} dur={3} />
            </Paper>
          );
        },
        ov: (T) => ({ st: [{ at: T([85, "패턴"]), x: 420, y: 200, text: "오블리크 패턴", sub: "oblique", bg: C.lime, size: 64 }] }),
      },
      {
        at: 86,
        r: ({ f }) => {
          const a = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 140 } });
          const b = spring({ frame: f - 8, fps: FPS, config: { damping: 12, stiffness: 140 } });
          return (
            <Paper>
              <div style={{ position: "absolute", left: 120, top: 330, transform: `translateX(${(1 - a) * -900}px) rotate(-4deg)` }}>
                <Illust id="care" w={640} bleed={0} />
              </div>
              <div style={{ position: "absolute", left: 870, top: 300, fontFamily: popFont.display, fontSize: 200, color: pop.red, transform: `scale(${b})` }}>VS</div>
              <ArtBox art={ART.w05} L={lay(ART.w05, 1450, 520, 520, 560)} style={{ transform: `translateX(${(1 - b) * 900}px) rotate(3deg)` }} />
              <ColorFlash f={f} c={pop.white} dur={3} />
            </Paper>
          );
        },
        ov: (T) => ({
          st: [
            { at: T(86) + 4, x: 440, y: 780, text: "평범한 운동화 (예시 그림)", size: 44 },
            { at: T([86, "다릅"]), x: 1450, y: 880, text: "느낌이 꽤 달라요", bg: C.lime, size: 50 },
          ],
        }),
      },
      {
        at: 87,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.cobalt} art={ART.w05} L={lay(ART.w05, 700, 540, 660, 700)} cam="push" enter="left" mq="DENIM" mqc="rgba(255,255,255,0.4)" />,
        ov: (T) => ({
          st: [{ at: T([87, "청바지"]), x: 1400, y: 300, text: "✓ 청바지에 가볍게", size: 64 }],
          sp: [{ at: T([87, "포인트"]), x: 1400, y: 520, text: "POINT", size: 140, rot: 8, c: C.lime }],
        }),
      },
      {
        at: 88,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.lime} art={ART.w05} L={lay(ART.w05, 1250, 540, 640, 680)} cam="orbit" enter="right" mq="CASUAL" />,
        ov: (T) => ({ st: [{ at: T([88, "캐주얼"]), x: 520, y: 330, text: "운동화 특유의 캐주얼함", bg: pop.ink, fg: pop.white, size: 52 }] }),
      },
      {
        at: 89,
        r: ({ f, d, T }) => (
          <>
            <Hero f={f} d={d} bg="paper" halftone={C.lime} art={ART.w05} L={lay(ART.w05, 600, 560, 560, 600)} cam="push" enter="up" />
            <TypeSlam f={f} lines={[{ at: T(89) + 3, text: "EVERYDAY", c: C.cobalt, size: 180, y: 120, x: 980, font: "display", rot: -3 }]} />
          </>
        ),
        ov: (T) => ({ st: [{ at: T([89, "일상"]), x: 1340, y: 420, text: "일상에서 즐기는 디올", size: 56 }] }),
      },
    ],
  },
  /* W06 프라다 모놀리스 */
  {
    no: 16,
    ko: "프라다 모놀리스",
    art: ART.w06,
    collect: [94, "강하게", 0.5],
    beats: [
      { at: 90, r: ({ f }) => <Intro f={f} no={16} brand="PRADA" ko="프라다 모놀리스 로퍼" en="Monolith" c={C.red} mq="MONOLITH" art={ART.w06} />, tear: true },
      {
        at: 91,
        r: ({ f, T }) => (
          <Zoom
            f={f}
            art={ART.w06}
            hl={C.red}
            pts={[
              { at: T([91, "반짝"]), nx: 0.45, ny: 0.55, label: "반짝이는 검은 가죽", c: pop.white, z: 1.5 },
              { at: T([91, "두툼"]), nx: 0.45, ny: 0.86, label: "두툼한 밑창", c: C.red, z: 1.5 },
            ]}
            after={T([91, "재미"])}
            afterNode={(lf) => <Sticker f={lf - 2} x={1500} y={760} rot={6} bg={C.lime} size={70}>재미있죠?</Sticker>}
          />
        ),
      },
      { at: 92, r: ({ f, T }) => <Outfit f={f} c={C.red} art={ART.w06} cards={[{ g: "skirt", label: "스커트 + 모놀리스", at: T([92, "스커트"]) }]} /> },
      {
        at: 93,
        r: ({ f, T }) => {
          const a = T([93, "로퍼"]);
          const b = T([93, "과감"]);
          const c = T([93, "붙인"]);
          const pin = (at: number) => spring({ frame: f - at, fps: FPS, config: { damping: 11, stiffness: 150 } });
          return (
            <Paper>
              <div style={{ position: "absolute", left: 60, top: 330, transform: `scale(${pin(a)})` }}>
                <PlainLoafer w={480} />
              </div>
              <div style={{ position: "absolute", left: 560, top: 360, fontFamily: popFont.display, fontSize: 200, color: pop.ink, opacity: pin(b) }}>+</div>
              <div style={{ position: "absolute", left: 700, top: 300, transform: `scale(${pin(b)})` }}>
                <ChunkySole w={460} />
              </div>
              <div style={{ position: "absolute", left: 1180, top: 360, fontFamily: popFont.display, fontSize: 200, color: pop.red, opacity: pin(c) }}>=</div>
              <ArtBox art={ART.w06} L={lay(ART.w06, 1590, 500, 440, 440)} style={{ transform: `scale(${pin(c)}) rotate(4deg)` }} />
              <ColorFlash f={f} c={pop.white} dur={3} />
            </Paper>
          );
        },
        ov: (T) => ({
          st: [
            { at: T([93, "로퍼"]), x: 300, y: 690, text: "단정한 로퍼", size: 50 },
            { at: T([93, "과감"]), x: 930, y: 690, text: "과감한 밑창", bg: pop.ink, fg: pop.white, size: 50 },
            { at: T([93, "붙인"]), x: 1590, y: 800, text: "모놀리스", bg: C.red, fg: pop.white, size: 50 },
          ],
        }),
      },
      {
        at: 94,
        r: ({ f, T }) => (
          <Drench c={pop.ink} light="rgba(255,59,48,0.2)">
            <TypeSlam
              f={f}
              lines={[
                { at: T(94) + 1, text: "옷은 심플하게,", c: pop.white, size: 140, y: 250, x: 120 },
                { at: T([94, "신발은"]), text: "신발은 강하게!", c: C.red, size: 170, y: 440, x: 120 },
              ]}
            />
            <ColorFlash f={f} c={pop.white} dur={3} />
          </Drench>
        ),
      },
    ],
  },
  /* W07 미우미우 새틴 발레리나 */
  {
    no: 17,
    ko: "미우미우 새틴 발레리나",
    art: ART.w07,
    collect: [99, "듯하"],
    beats: [
      { at: 95, r: ({ f }) => <Intro f={f} no={17} brand="MIU MIU" ko="미우미우 새틴 발레리나" en="Satin Ballerina" c={C.sky} mq="SATIN" art={ART.w07} />, tear: true },
      {
        at: 96,
        r: ({ f, T }) => (
          <Zoom
            f={f}
            art={ART.w07}
            hl={C.pink}
            pts={[
              { at: T([96, "새틴"]), nx: 0.62, ny: 0.86, label: "은은한 새틴", sub: "satin", c: "#F6D3DE", z: 1.6 },
              { at: T([96, "리본"]), nx: 0.8, ny: 0.7, label: "작은 리본", sub: "ribbon", c: pop.white, z: 1.8 },
              { at: T([96, "로고"]), nx: 0.3, ny: 0.42, label: "발등 로고 밴드", sub: "logo band", c: C.sky, z: 1.6 },
            ]}
          />
        ),
      },
      {
        at: 97,
        r: ({ f, T }) => (
          <Outfit
            f={f}
            c={C.sky}
            art={ART.w07}
            cards={[
              { g: "socks", label: "양말 = 발레 느낌", at: T([97, "양말"]) },
              { g: "jeans", label: "청바지 = 색다르게", at: T([98, "청바지"]) },
            ]}
            mq="BALLET"
          />
        ),
      },
      {
        at: 99,
        r: ({ f, d }) => {
          const L = lay(ART.w07, 640, 540, 680, 680);
          return (
            <>
              <Hero f={f} d={d} bg={C.pink} art={ART.w07} L={L} cam="still" enter="up" mq="DAILY BALLET" />
              <Sheen f={f} L={L} />
            </>
          );
        },
        ov: (T) => ({ st: [{ at: T([99, "발레"]), x: 1380, y: 300, text: "발레 슈즈 → 일상으로", bg: pop.white, size: 56 }] }),
      },
    ],
  },
  /* W08 구찌 프린스타운 */
  {
    no: 18,
    ko: "구찌 프린스타운",
    art: ART.w08,
    collect: [104, "좋은"],
    beats: [
      { at: 100, r: ({ f }) => <Intro f={f} no={18} brand="GUCCI" ko="구찌 프린스타운" en="Princetown" c={C.orange} mq="PRINCETOWN" art={ART.w08} />, tear: true },
      {
        at: 101,
        r: ({ f, T }) => {
          const L = lay(ART.w08, 960, 540, 1400, 1400);
          const back = T([101, "뒤를"]);
          const [fx, fy] = L.p(0.3, 0.4);
          const [bx, by] = L.p(0.8, 0.72);
          const isBack = f >= back + 7;
          const flip = interpolate(f - back, [0, 7, 14], [0, 90, 0], CL);
          const [px, py] = isBack ? [bx, by] : [fx, fy];
          return (
            <Paper>
              <div style={{ position: "absolute", inset: 0, transform: `perspective(1600px) rotateY(${flip}deg) translate(${960 - px}px, ${540 - py}px)` }}>
                <ArtBox art={ART.w08} L={L} tape={false} />
              </div>
              <ColorFlash f={f} c={pop.white} dur={3} />
            </Paper>
          );
        },
        ov: (T) => ({
          sc: [
            { at: T([101, "홀스빗"]), x: 960, y: 540, rx: 230, ry: 110 },
            { at: T([101, "뒤축"]), x: 960, y: 540, rx: 300, ry: 200, c: C.cobalt },
          ],
          st: [
            { at: T([101, "앞쪽"]), x: 470, y: 190, text: "앞: 클래식 홀스빗 로퍼", size: 54 },
            { at: T([101, "뒤축"]), x: 1300, y: 860, text: "뒤: 뒤축이 없어요!", bg: C.orange, size: 60 },
          ],
        }),
      },
      {
        at: 102,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.lime} art={ART.w08} L={lay(ART.w08, 1250, 540, 620, 620)} cam="driftL" enter="right" mq="SLIP ON" />,
        ov: (T) => ({ st: [{ at: T([102, "슬리퍼"]), x: 520, y: 330, text: "슬리퍼처럼 툭!", bg: pop.ink, fg: pop.white, size: 70 }] }),
      },
      {
        at: 103,
        r: ({ f, d, T }) => (
          <Hero f={f} d={d} bg="paper" halftone={C.orange} art={ART.w08} L={lay(ART.w08, 1200, 540, 680, 680)} cam="still" enter="none">
            <Magnifier f={f - T([103, "금속"])} art={ART.w08} L={lay(ART.w08, 1200, 540, 680, 680)} nx={0.3} ny={0.37} x={470} y={440} r={210} z={2.2} />
          </Hero>
        ),
        ov: (T) => ({ st: [{ at: T([103, "금속"]) + 6, x: 470, y: 780, text: "금속 장식 (홀스빗)", sub: "horsebit", bg: C.gold, size: 56 }] }),
      },
      {
        at: 104,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.orange} art={ART.w08} L={lay(ART.w08, 640, 540, 600, 600)} cam="push" enter="spin" mq="EASY & CHIC" />,
        ov: (T) => ({
          st: [
            { at: T([104, "편하게"]), x: 1330, y: 250, text: "편하게 ✓", size: 70, rot: -5 },
            { at: T([104, "멋도"]), x: 1460, y: 400, text: "멋도 ✓", bg: pop.ink, fg: pop.white, size: 70, rot: 5 },
          ],
        }),
      },
    ],
  },
  /* W09 샤넬 투톤 슬링백 */
  {
    no: 19,
    ko: "샤넬 투톤 슬링백",
    art: ART.w09,
    collect: [110, "디자인"],
    beats: [
      { at: 105, r: ({ f }) => <Intro f={f} no={19} brand="CHANEL" ko="샤넬 투톤 슬링백" en="Two-tone Slingback" c={C.pink} mq="SLINGBACK" art={ART.w09} />, tear: true },
      {
        at: 106,
        r: ({ f, T }) => {
          const a = spring({ frame: f - T([106, "베이지"]), fps: FPS, config: { damping: 14, stiffness: 120 } });
          const b = spring({ frame: f - T([106, "검정"]), fps: FPS, config: { damping: 14, stiffness: 120 } });
          return (
            <AbsoluteFill style={{ background: pop.paper }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 960, background: C.beige, transform: `translateY(${(1 - a) * -1080}px)` }} />
              <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 960, background: "#161616", transform: `translateY(${(1 - b) * 1080}px)` }} />
              <ArtBox art={ART.w09} L={lay(ART.w09, 960, 560, 1300)} white />
              <ColorFlash f={f} c={pop.white} dur={3} />
            </AbsoluteFill>
          );
        },
        ov: (T) => ({
          st: [
            { at: T([106, "베이지"]), x: 480, y: 200, text: "BEIGE", bg: pop.white, size: 70 },
            { at: T([106, "검정"]), x: 1320, y: 210, text: "BLACK", bg: pop.ink, fg: pop.white, size: 70 },
            { at: T([106, "익숙"]), x: 960, y: 860, text: "익숙한 조합이죠?", bg: C.pink, size: 56 },
          ],
        }),
      },
      {
        at: 107,
        r: ({ f, d, T }) => {
          const L = lay(ART.w09, 960, 560, 1300);
          const [sx, sy] = L.p(0.76, 0.3);
          const on = interpolate(f - T([107, "스트랩"]), [0, 8], [0, 1], CL);
          return (
            <>
              <Hero f={f} d={d} bg="paper" halftone={C.pink} art={ART.w09} L={L} cam="still" enter="none" />
              <AbsoluteFill style={{ background: `radial-gradient(circle 220px at ${sx}px ${sy}px, transparent 60%, rgba(10,10,10,0.72) 100%)`, opacity: on }} />
            </>
          );
        },
        ov: (T) => ({ st: [{ at: T([107, "스트랩"]) + 4, x: 520, y: 220, text: "뒤꿈치를 감싸는 스트랩", bg: C.lime, size: 56 }] }),
      },
      {
        at: 108,
        r: ({ f, T }) => (
          <Outfit
            f={f}
            c={C.lime}
            art={ART.w09}
            cards={[
              { g: "suit", label: "정장", at: T([108, "정장"]) },
              { g: "jeans", label: "청바지", at: T([108, "청바지"]) },
            ]}
          />
        ),
      },
      {
        at: 109,
        r: ({ f, d }) => <Hero f={f} d={d} bg="paper" halftone={C.pink} art={ART.w09} L={lay(ART.w09, 960, 560, 1300)} cam="push" enter="none" />,
        ov: (T) => {
          const L = lay(ART.w09, 960, 560, 1300);
          const [tx, ty] = L.p(0.07, 0.76);
          return {
            sc: [{ at: T([109, "앞코"]), x: tx, y: ty, rx: 130, ry: 90 }],
            ar: [
              { at: T([109, "작아"]), x1: tx - 160, y1: ty - 260, x2: tx - 20, y2: ty - 100, c: pop.red, bend: 0 },
              { at: T([109, "작아"]), x1: tx + 330, y1: ty + 20, x2: tx + 140, y2: ty + 10, c: pop.red, bend: 0 },
            ],
            st: [
              { at: T([109, "앞코"]), x: 520, y: 220, text: "검은 앞코", bg: pop.ink, fg: pop.white, size: 64 },
              { at: T([109, "작아"]), x: 1200, y: 250, text: "발이 작아 보이는 효과", size: 56 },
            ],
          };
        },
      },
      {
        at: 110,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.pink} art={ART.w09} L={lay(ART.w09, 700, 560, 1100)} cam="orbit" enter="spin" mq="CLASSIC" />,
        ov: (T) => ({ st: [{ at: T([110, "꾸준히"]), x: 1380, y: 280, text: "꾸준히 사랑받는 클래식", bg: pop.white, size: 54 }] }),
      },
    ],
  },
  /* W10 디올 디웨이 */
  {
    no: 20,
    ko: "디올 디웨이",
    art: ART.w10,
    collect: [115, "신발이"],
    beats: [
      {
        at: 111,
        r: ({ f }) => <Intro f={f} no={20} brand="DIOR" ko="디올 디웨이" en="Dway" c={C.cobalt} mq="DWAY" mqc="rgba(255,255,255,0.5)" numC={pop.white} art={ART.w10} />,
        ov: (T) => ({ st: [{ at: T(111) + 3, x: 1150, y: 150, text: "마지막 20번째!", bg: C.lime, size: 54, rot: 5 }] }),
        tear: true,
      },
      {
        at: 112,
        r: ({ f, d, T }) => {
          const L = lay(ART.w10, 960, 540, 640, 700);
          const t0 = T([112, "자수"]);
          const lines = [0, 1, 2].map((i) => {
            const [x1, y1] = L.p(0.24, 0.62 + i * 0.05);
            const [x2, y2] = L.p(0.86, 0.47 + i * 0.05);
            return { x1, y1, x2, y2 };
          });
          return (
            <>
              <Hero f={f} d={d} bg="paper" halftone={C.cobalt} art={ART.w10} L={L} cam="push" enter="none" />
              <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
                {lines.map((l, i) => {
                  const len = Math.hypot(l.x2 - l.x1, l.y2 - l.y1);
                  const p = interpolate(f - t0 - i * 5, [0, 20], [0, 1], CL);
                  return <line key={i} x1={l.x1} y1={l.y1} x2={l.x1 + (l.x2 - l.x1) * p} y2={l.y1 + (l.y2 - l.y1) * p} stroke={C.gold} strokeWidth={8} strokeDasharray="18 12" strokeLinecap="round" opacity={len > 0 ? 1 : 0} />;
                })}
              </svg>
            </>
          );
        },
        ov: (T) => ({
          st: [
            { at: T([112, "자수"]), x: 1500, y: 330, text: "큼직한 자수", sub: "embroidery", bg: C.gold, size: 64 },
            { at: T([112, "딱"]), x: 1480, y: 520, text: "딱 봐도 디올", bg: pop.ink, fg: pop.white, size: 60 },
          ],
        }),
      },
      { at: 113, r: ({ f, T }) => <Outfit f={f} c={C.cobalt} art={ART.w10} cards={[{ g: "dress", label: "여름 원피스", at: T([113, "원피스"]) }]} mq="SUMMER" /> },
      {
        at: 114,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.yellow} art={ART.w10} L={lay(ART.w10, 640, 540, 600, 640)} cam="driftR" enter="up" mq="NO ACCESSORY" />,
        ov: (T) => ({
          st: [
            { at: T([114, "액세서리"]), x: 1360, y: 270, text: "화려한 액세서리 ✕", size: 60, rot: -4 },
            { at: T([114, "눈에"]), x: 1440, y: 420, text: "그래도 눈에 띔 ✓", bg: pop.ink, fg: pop.white, size: 60, rot: 4 },
          ],
        }),
      },
      {
        at: 115,
        r: ({ f, d }) => <Hero f={f} d={d} bg={C.sky} under={<><Sun f={f} x={1640} y={500} /><Waves f={f} /></>} art={ART.w10} L={lay(ART.w10, 640, 500, 520, 560)} cam="push" enter="drop" />,
        ov: (T) => ({ st: [{ at: T([115, "휴양지"]), x: 1240, y: 330, text: "휴양지에 가져가고 싶은 신발", bg: pop.white, size: 52 }] }),
      },
    ],
  },
];

/* ───────── 남성편 → 여성편 전환, 관리 꿀팁, 엔딩 ───────── */
const GridThumbs: React.FC<{ f: number; arts: Art[]; cols: number; x0: number; y0: number; dx: number; dy: number; w: number; stagger?: number }> = ({ f, arts, cols, x0, y0, dx, dy, w, stagger = 3 }) => (
  <>
    {arts.map((a, i) => {
      const s = spring({ frame: f - i * stagger, fps: FPS, config: { damping: 11, stiffness: 170 } });
      if (f - i * stagger < 0) return null;
      return <Thumb key={i} art={a} cx={x0 + (i % cols) * dx} cy={y0 + Math.floor(i / cols) * dy} w={w} rot={((i * 7) % 11) - 5} scale={s} />;
    })}
  </>
);

const FREE: Beat[] = [
  {
    at: 62,
    credit: null,
    tear: true,
    r: ({ f }) => (
      <Drench c={C.cobalt}>
        <Marquee text="MEN 10/10" y={-20} size={200} speed={6} color="rgba(255,255,255,0.35)" outline />
        <GridThumbs f={f} arts={MEN} cols={5} x0={330} y0={400} dx={315} dy={300} w={250} />
        <BigStamp f={f - 40} x={960} y={560} text="COMPLETE" sub="남성편 10켤레 수집 완료" size={170} c={C.lime} rot={-8} />
      </Drench>
    ),
  },
  {
    at: 63,
    credit: null,
    r: ({ f, T }) => {
      const flip = interpolate(f, [0, 12], [0, 180], CL);
      const types = [
        { a: ART.w02, n: "샌들" },
        { a: ART.w03, n: "플랫" },
        { a: ART.w06, n: "로퍼" },
        { a: ART.w09, n: "슬링백" },
        { a: ART.w08, n: "뮬" },
      ];
      const t0 = T([63, "재미"]);
      return (
        <AbsoluteFill style={{ background: pop.ink }}>
          <AbsoluteFill style={{ transform: `perspective(2200px) rotateY(${-flip}deg)`, transformOrigin: "0% 50%", backfaceVisibility: "hidden" }}>
            <Drench c={C.cobalt}>
              <GridThumbs f={99} arts={MEN} cols={5} x0={330} y0={400} dx={315} dy={300} w={250} />
            </Drench>
          </AbsoluteFill>
          {flip >= 90 && (
            <Drench c={C.pink}>
              <Marquee text="WOMEN" y={-20} size={220} speed={-6} color="rgba(255,255,255,0.45)" outline />
              <Marquee text="WOMEN" y={790} size={220} speed={6} color="rgba(0,0,0,0.25)" outline />
              {types.map((t, i) => {
                const lf = f - t0 - i * 4;
                const s = spring({ frame: lf, fps: FPS, config: { damping: 10, stiffness: 170 } });
                if (lf < 0) return null;
                return (
                  <React.Fragment key={i}>
                    <Thumb art={t.a} cx={250 + i * 355} cy={520} w={300} rot={(i % 2 ? 5 : -5)} scale={s} />
                    <Sticker f={lf - 3} x={250 + i * 355} y={720} rot={i % 2 ? 4 : -4} bg={pop.white} size={48}>
                      {t.n}
                    </Sticker>
                  </React.Fragment>
                );
              })}
            </Drench>
          )}
        </AbsoluteFill>
      );
    },
    ov: (T) => ({ st: [{ at: T([63, "운동화"]), x: 960, y: 250, text: "운동화 외에도!", bg: C.lime, size: 64 }] }),
  },
  {
    at: 64,
    credit: null,
    r: ({ f }) => {
      const q = spring({ frame: f - 3, fps: FPS, config: { damping: 7, stiffness: 160 } });
      return (
        <Drench c={pop.ink} light="rgba(255,95,162,0.22)" grain={0.25}>
          <Punch amt={0.03}>
            <Marquee text="WHICH ONE?" y={40} size={200} speed={8} color={C.pink} outline />
            <Marquee text="WHICH ONE?" y={840} size={200} speed={-8} color={C.pink} outline />
            <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: popFont.display, fontSize: 760, lineHeight: 1, color: C.pink, transform: `scale(${q}) rotate(${Math.sin(f / 8) * 6}deg)`, textShadow: `18px 20px 0 ${C.lime}` }}>?</div>
            {WOMEN.map((a, i) => {
              const ang = (i / WOMEN.length) * Math.PI * 2 + f / 45;
              const dd = spring({ frame: f - 4 - i * 2, fps: FPS, config: { damping: 12, stiffness: 140 } });
              return <Thumb key={i} art={a} cx={960 + Math.cos(ang) * 660 * dd} cy={520 + Math.sin(ang) * 300 * dd} w={230} rot={Math.sin(ang) * 12} />;
            })}
          </Punch>
        </Drench>
      );
    },
  },
];

/* 관리 꿀팁 (모두 예시 그래픽) */
const CARE_BEATS: Beat[] = [
  {
    at: 116,
    credit: null,
    tear: true,
    r: ({ f, T }) => {
      const q = spring({ frame: f - T([116, "튼튼"]), fps: FPS, config: { damping: 7, stiffness: 160 } });
      return (
        <Drench c={pop.ink} light="rgba(215,247,91,0.15)">
          <GridThumbs f={f} arts={[...MEN, ...WOMEN]} cols={5} x0={330} y0={200} dx={315} dy={200} w={190} stagger={1} />
          {f >= T([116, "튼튼"]) && <div style={{ position: "absolute", left: 0, right: 0, top: 80, textAlign: "center", fontFamily: popFont.display, fontSize: 800, lineHeight: 1, color: C.lime, transform: `scale(${q})`, textShadow: `18px 20px 0 ${C.pink}` }}>?</div>}
        </Drench>
      );
    },
    ov: (T) => ({ st: [{ at: T([116, "비싼"]), x: 960, y: 880, text: "비싼 신발 = 더 튼튼?", bg: pop.white, size: 60 }] }),
  },
  {
    at: 117,
    credit: null,
    r: ({ f, T }) => {
      const mats: { a: Art; nx: number; ny: number; n: string }[] = [
        { a: ART.m09, nx: 0.3, ny: 0.25, n: "스웨이드" },
        { a: ART.w07, nx: 0.62, ny: 0.86, n: "새틴" },
        { a: ART.w10, nx: 0.55, ny: 0.62, n: "자수" },
        { a: ART.w06, nx: 0.42, ny: 0.5, n: "광택 가죽" },
      ];
      const t0 = T([117, "섬세"]);
      return (
        <Paper>
          {mats.map((m, i) => (
            <React.Fragment key={i}>
              <Magnifier f={f - t0 - i * 5} art={m.a} L={lay(m.a, 960, 540, 600, 600)} nx={m.nx} ny={m.ny} x={330 + i * 420} y={520} r={170} z={2.4} arrow={false} />
              <Sticker f={f - t0 - i * 5 - 4} x={330 + i * 420} y={760} rot={i % 2 ? 4 : -4} bg={[C.sand, "#F6D3DE", C.gold, C.concrete][i]} size={50}>
                {m.n}
              </Sticker>
            </React.Fragment>
          ))}
          <ColorFlash f={f} c={pop.white} dur={3} />
        </Paper>
      );
    },
    ov: (T) => ({ st: [{ at: T(117) + 2, x: 960, y: 190, text: "꼭 그렇지는 않아요 — 섬세한 소재가 많거든요", bg: pop.ink, fg: pop.white, size: 52 }] }),
  },
  {
    at: 118,
    credit: null,
    r: ({ f, T }) => {
      const t0 = T([118, "번지"]);
      const wet = interpolate(f, [0, 12], [0, 1], CL);
      const bleed = interpolate(f, [t0 - 10, t0 + 30], [0, 1], CL);
      return (
        <Drench c="#BFE3FF">
          {Array.from({ length: 16 }, (_, i) => {
            const y = ((f * 14 + i * 97) % 700) - 100;
            return <div key={i} style={{ position: "absolute", left: 360 + ((i * 151) % 1200), top: y, width: 22, height: 34, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: "#4FA3F7", border: `3px solid ${pop.ink}`, opacity: 0.8 }} />;
          })}
          <ArtBox art={CARE} L={lay(CARE, 960, 560, 1300)} ill={{ bleed, wet }} />
          <ExampleTag />
          <ColorFlash f={f} c={pop.white} dur={3} />
        </Drench>
      );
    },
    ov: (T) => ({ st: [{ at: T([118, "번지"]) + 6, x: 1330, y: 220, text: "색 번짐 (이염)", bg: pop.red, fg: pop.white, size: 64 }] }),
  },
  {
    at: 119,
    credit: null,
    r: ({ f, d }) => {
      const L = lay(CARE, 1150, 540, 1100);
      const [sx, sy] = L.p(0.62, 0.62);
      return (
        <>
          <Hero f={f} d={d} bg="paper" halftone={C.sky} art={CARE} L={L} cam="push" enter="none" ill={{ bleed: 0 }} />
          <div style={{ position: "absolute", left: sx - 22, top: sy - 14, width: 44, height: 28, borderRadius: "50%", background: "#8A6A3A", opacity: 0.8 }} />
          <ExampleTag />
        </>
      );
    },
    ov: (T) => {
      const L = lay(CARE, 1150, 540, 1100);
      const [sx, sy] = L.p(0.62, 0.62);
      return {
        sc: [{ at: T([119, "얼룩"]), x: sx, y: sy, rx: 70, ry: 50 }],
        ar: [{ at: T([119, "얼룩"]) + 4, x1: 560, y1: 380, x2: sx - 70, y2: sy - 20, c: pop.red }],
        st: [{ at: T([119, "얼룩"]), x: 420, y: 300, text: "작은 얼룩 하나도…", size: 60 }],
      };
    },
  },
  {
    at: 120,
    credit: null,
    r: ({ f, d, T }) => {
      const bleed = interpolate(f, [T([120, "색이"]), T([120, "색이"]) + 20], [0, 0.55], CL);
      return (
        <>
          <Hero f={f} d={d} bg={C.concrete} art={CARE} L={lay(CARE, 960, 560, 1200)} cam="high" enter="none" ill={{ bleed }} />
          <ExampleTag />
        </>
      );
    },
    ov: (T) => ({
      st: [
        { at: T([120, "깨끗"]), x: 480, y: 200, text: "깨끗하게 하려다…", size: 60, rot: -6 },
        { at: T([120, "어떡"]), x: 1400, y: 760, text: "색이 변하면 어떡하죠?!", bg: pop.red, fg: pop.white, size: 56, rot: 5 },
      ],
    }),
  },
  {
    at: 121,
    credit: null,
    r: ({ f, T }) => {
      const t0 = T([121, "내려"]);
      const g = interpolate(f, [t0, t0 + 18], [1, 0.3], CL);
      return (
        <Paper>
          <Sink />
          <div style={{ position: "absolute", left: 360, top: 330, transform: "rotate(-6deg)" }}>
            <Illust id="care" w={300} bleed={0} />
          </div>
          {/* 욕심 게이지 */}
          <div style={{ position: "absolute", left: 1240, top: 230, width: 160, height: 560, border: `6px solid ${pop.ink}`, borderRadius: 30, background: pop.white, overflow: "hidden", boxShadow: "12px 14px 0 rgba(0,0,0,0.25)" }}>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${g * 100}%`, background: g > 0.6 ? pop.red : C.lime, transition: "none" }} />
          </div>
          <div style={{ position: "absolute", left: 1450, top: 230 + (1 - g) * 520, fontFamily: popFont.ko, fontWeight: 800, fontSize: 64, color: pop.ink }}>{g > 0.6 ? "욕심 MAX" : "욕심 ↓"}</div>
          <ExampleTag />
          <ColorFlash f={f} c={pop.white} dur={3} />
        </Paper>
      );
    },
    ov: (T) => ({ st: [{ at: T([121, "집에서"]), x: 1320, y: 140, text: "집에서는", bg: C.sky, size: 56 }] }),
  },
  {
    at: 122,
    credit: null,
    r: ({ f, T }) => (
      <Drench c={pop.ink} light="rgba(255,59,48,0.2)">
        <RuleCard x={170} y={140} f={f} title="물에 푹 담그기" rot={-3}>
          <svg width={680} height={460} viewBox="0 0 680 460">
            <path d="M80,160 L600,160 L560,420 L120,420 Z" fill="#CFE8FF" stroke={pop.ink} strokeWidth={7} />
            <path d="M92,230 Q200,210 340,232 T588,230 L560,420 L120,420 Z" fill="#7FB8F0" opacity={0.85} />
          </svg>
          <div style={{ position: "absolute", left: 170, top: 150 }}>
            <Illust id="care" w={340} wet={1} bleed={0.3} />
          </div>
        </RuleCard>
        <RuleCard x={1070} y={160} f={f - T([122, "세제"])} title="세제로 박박" rot={3}>
          <div style={{ position: "absolute", left: 160, top: 170 }}>
            <Illust id="care" w={360} />
          </div>
          <div style={{ position: "absolute", left: 260 + Math.sin(f / 2) * 70, top: 110, width: 170, height: 100, borderRadius: 26, background: "#FFD23F", border: `6px solid ${pop.ink}` }} />
          <Bubbles f={f} x={140} y={260} w={400} />
        </RuleCard>
      </Drench>
    ),
    ov: (T) => ({
      sp: [
        { at: T([122, "피하"]), x: 510, y: 400, text: "✕", size: 300, rot: -8 },
        { at: T([122, "금물"]), x: 1410, y: 420, text: "✕", size: 300, rot: 6 },
      ],
      st: [{ at: T([122, "금물"]) + 4, x: 960, y: 880, text: "금물!", bg: pop.red, fg: pop.white, size: 64 }],
    }),
  },
  {
    at: 123,
    credit: null,
    r: ({ f }) => (
      <Drench c={C.mint}>
        <RuleCard x={620} y={150} f={f} title="부드러운 천·솔로 살살">
          <div style={{ position: "absolute", left: 120, top: 160 }}>
            <Illust id="care" w={440} />
          </div>
          <Brush x={340 + Math.sin(f / 7) * 110} y={210} rot={-8 + Math.cos(f / 7) * 6} s={0.8} />
          <Bubbles f={f} x={150} y={250} w={380} n={8} />
        </RuleCard>
        <ExampleTag />
      </Drench>
    ),
    ov: (T) => ({
      sp: [{ at: T(123) + 6, x: 330, y: 560, text: "✓", size: 220, c: C.cobalt, rot: -6 }],
      st: [{ at: T([123, "가벼운"]), x: 1530, y: 640, text: "가벼운 오염만!", bg: pop.white, size: 60, rot: 6 }],
    }),
  },
  {
    at: 124,
    credit: null,
    r: ({ f, T }) => {
      const stop = T([124, "문지르"]);
      const bx = f < stop ? Math.sin(f / 3) * 120 : Math.sin(stop / 3) * 120;
      return (
        <Paper>
          <div style={{ position: "absolute", left: 460, top: 360 }}>
            <Illust id="care" w={1000} bleed={0.15} />
          </div>
          <Brush x={960 + bx} y={420} rot={-6} s={1.3} />
          <ExampleTag />
          <ColorFlash f={f} c={pop.white} dur={3} />
        </Paper>
      );
    },
    ov: (T) => ({
      st: [{ at: T([124, "안"]), x: 480, y: 200, text: "잘 안 지워진다면?", size: 60 }],
      sp: [{ at: T([124, "문지르"]), x: 1450, y: 290, text: "STOP", sub: "더 문지르지 마세요", size: 170, rot: 8 }],
    }),
  },
  {
    at: 125,
    credit: null,
    r: ({ f, T }) => {
      const drop = T([125, "맡겨"]);
      const p = interpolate(f, [drop - 4, drop + 14], [0, 1], { ...CL, easing: (x) => x * x });
      return (
        <Drench c={C.yellow}>
          <AbsoluteFill style={{ transform: "perspective(1600px) rotateX(10deg) scale(1.04)" }}>
            {/* 신발이 '전문 세탁소' 상자로 쏙 */}
            <div style={{ position: "absolute", left: 660, top: lerp(p, 0, 1, 150, 520, (x) => x), transform: `rotate(${p * 20}deg) scale(${1 - p * 0.4})`, opacity: p < 0.95 ? 1 : 0 }}>
              <Illust id="care" w={600} />
            </div>
            <svg width={900} height={520} viewBox="0 0 900 520" style={{ position: "absolute", left: 510, top: 470, filter: "drop-shadow(16px 18px 0 rgba(0,0,0,0.3))" }}>
              <path d="M60,120 L840,120 L800,500 L100,500 Z" fill={pop.paper} stroke={pop.ink} strokeWidth={8} />
              <path d="M60,120 L0,40 L360,40 L450,120 Z M840,120 L900,40 L540,40 L450,120 Z" fill="#EADFC8" stroke={pop.ink} strokeWidth={7} />
              <text x={450} y={300} textAnchor="middle" fontFamily="Pretendard, sans-serif" fontWeight={800} fontSize={64} fill={pop.ink}>
                명품 신발
              </text>
              <text x={450} y={390} textAnchor="middle" fontFamily="Pretendard, sans-serif" fontWeight={800} fontSize={64} fill={C.cobalt}>
                전문 세탁소
              </text>
            </svg>
          </AbsoluteFill>
          <ExampleTag />
          <ColorFlash f={f} c={pop.white} dur={3} />
        </Drench>
      );
    },
    ov: (T) => ({ st: [{ at: T([125, "맡겨"]) + 10, x: 1520, y: 300, text: "전문 세탁소에 ✓", bg: C.cobalt, fg: pop.white, size: 60, rot: 6 }] }),
  },
];

const END_BEATS: Beat[] = [
  {
    at: 126,
    credit: null,
    tear: true,
    r: ({ f, d }) => {
      const close = interpolate(f, [d - 14, d], [1, 0.2], CL);
      return (
        <Drench c={C.lime}>
          <Marquee text="SHOE DEX 20/20" y={-30} size={180} speed={6} color="rgba(0,0,0,0.35)" outline />
          <AbsoluteFill style={{ transform: `scale(${close})` }}>
            <GridThumbs f={f} arts={[...MEN, ...WOMEN]} cols={5} x0={330} y0={250} dx={315} dy={190} w={200} stagger={1} />
          </AbsoluteFill>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const hf = f - 20 - i * 6;
            if (hf < 0) return null;
            const p = spring({ frame: hf, fps: FPS, config: { damping: 8, stiffness: 200 } });
            return (
              <div key={i} style={{ position: "absolute", left: 200 + i * 300, top: 900 - (i % 2) * 760 - hf * 1.4, fontSize: 90, transform: `scale(${p}) rotate(${(i - 2) * 12}deg)`, color: pop.red, textShadow: "4px 4px 0 #fff" }}>
                ♥
              </div>
            );
          })}
        </Drench>
      );
    },
  },
  {
    at: 127,
    credit: null,
    r: ({ f }) => {
      const a = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 110 } });
      return (
        <Drench c={C.pink}>
          <Marquee text="SHOECREAM" y={40} size={220} speed={5} color="rgba(255,255,255,0.4)" outline />
          <Marquee text="SHOECREAM" y={800} size={220} speed={-5} color="rgba(0,0,0,0.2)" outline />
          <div style={{ position: "absolute", left: 960 - 560, top: 540 - 330, width: 1120, height: 660, transform: `scale(${0.6 + 0.4 * a}) rotate(${(1 - a) * -6}deg)`, opacity: Math.min(1, a * 2) }}>
            <div style={{ position: "absolute", inset: 0, background: "#F6EEDF", borderRadius: 40, border: `8px solid ${pop.ink}`, boxShadow: "20px 24px 0 rgba(0,0,0,0.3)" }} />
            <Img src={staticFile("shoe01/shoecream-logo.png")} style={{ position: "absolute", left: 110, top: 70, width: 900 }} />
          </div>
          <Confetti f={f - 4} />
        </Drench>
      );
    },
  },
];

/* ───────── 타임라인 조립 ───────── */
type Item = { start: number; beat: Beat; prod?: Prod };
const buildItems = (cues: Cue[]): Item[] => {
  const items: Item[] = [];
  PRODUCTS.forEach((p) => p.beats.forEach((b) => items.push({ start: secOf(cues, b.at), beat: b, prod: p })));
  [...FREE, ...CARE_BEATS, ...END_BEATS].forEach((b) => items.push({ start: secOf(cues, b.at), beat: b }));
  return items.sort((a, b) => a.start - b.start);
};

/** M02~W10 '수집' 시각 (도감판 채우기용) */
export const useFullCollects = () => {
  const cues = React.useContext(CueCtx);
  return PRODUCTS.map((p) => secOf(cues, p.collect));
};
export const useFullStart = () => {
  const cues = React.useContext(CueCtx);
  return secOf(cues, 13);
};

const Sfx: React.FC<{ sec: number; name: string; vol?: number }> = ({ sec, name, vol = 0.22 }) => (
  <Sequence from={Math.max(0, Math.round(sec * FPS))} durationInFrames={60} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
  </Sequence>
);

export const FullScenes: React.FC<{ endSec: number }> = ({ endSec }) => {
  const frame = useCurrentFrame();
  const cues = React.useContext(CueCtx);
  const items = React.useMemo(() => buildItems(cues), [cues]);
  const t = frame / FPS;
  const F = (x: number) => Math.round(x * FPS);
  let k = -1;
  items.forEach((it, i) => {
    if (t >= it.start) k = i;
  });
  const mkT = (start: number): TF => (w) => F(secOf(cues, w) - start);

  // 화면
  let scene: React.ReactNode = null;
  let ov: OV = {};
  let credit: string | null = null;
  let beatF = 0;
  if (k >= 0) {
    const it = items[k];
    const end = items[k + 1]?.start ?? endSec;
    const T = mkT(it.start);
    const f = frame - F(it.start);
    const d = F(end) - F(it.start);
    scene = it.beat.r({ f, d, T });
    ov = it.beat.ov ? it.beat.ov(T) : {};
    credit = it.beat.credit !== undefined ? it.beat.credit : it.prod ? creditText(it.prod.art) : null;
    beatF = f;
  }
  // 수집 도장 (그 제품이 끝날 때까지 남음)
  const collectEls = PRODUCTS.map((p, i) => {
    const cs = secOf(cues, p.collect);
    const nextStart = PRODUCTS[i + 1] ? secOf(cues, PRODUCTS[i + 1].beats[0].at) : secOf(cues, 116);
    const firstFree = items.find((it) => !it.prod && it.start > cs)?.start ?? 9999;
    const until = Math.min(nextStart, firstFree);
    if (t < cs || t >= until) return null;
    return <BigStamp key={i} f={frame - F(cs)} x={1480} y={690} text="COLLECTED" sub={`No.${String(p.no).padStart(2, "0")} ${p.ko}`} c={pop.red} size={110} rot={-12} />;
  });
  // 마지막 20번째 수집 → 꽃가루
  const lastC = secOf(cues, PRODUCTS[PRODUCTS.length - 1].collect);

  // 효과음 (장면마다 휙, 스티커마다 톡, 도장 쾅) — M09는 조용히
  const sfx = React.useMemo(() => {
    const out: { sec: number; name: string; vol: number }[] = [];
    items.forEach((it) => {
      const calm = it.prod?.calm;
      const T = mkT(it.start);
      if (!calm) out.push({ sec: it.start - 0.1, name: "whoosh", vol: 0.16 });
      const o = it.beat.ov ? it.beat.ov(T) : {};
      const at = (fr: number) => it.start + fr / FPS;
      if (!calm) (o.st ?? []).forEach((s) => out.push({ sec: at(s.at) + 0.05, name: "pop", vol: 0.16 }));
      (o.sp ?? []).forEach((s) => out.push({ sec: at(s.at) + 0.08, name: "stamp", vol: 0.2 }));
    });
    PRODUCTS.forEach((p) => {
      const cs = secOf(cues, p.collect);
      out.push({ sec: cs, name: "stamp", vol: 0.24 });
      out.push({ sec: cs + 0.4, name: "ding", vol: 0.16 });
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, cues]);

  return (
    <AbsoluteFill>
      {scene}
      <Overlays f={beatF} st={ov.st} sc={ov.sc} ar={ov.ar} sp={ov.sp} />
      {collectEls}
      {t >= lastC && t < lastC + 3 && <Confetti f={frame - F(lastC) - 6} />}
      {items
        .filter((it) => it.beat.tear)
        .map((it, i) => (
          <TornWipe key={i} f={frame - F(it.start) + 7} seed={i + 3} />
        ))}
      {credit && <SourceTag>{credit}</SourceTag>}
      {sfx.map((s, i) => (
        <Sfx key={i} sec={s.sec} name={s.name} vol={s.vol} />
      ))}
    </AbsoluteFill>
  );
};
