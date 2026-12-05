import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { CueCtx, ScCaption, SourceTag, lerp, useCueSec, useSince, useWordSec } from "./kit";
import { FullScenes, useFullCollects, useFullStart } from "./Shoe01Full";
import { BEAT_F, BigStamp, ColorFlash, Drench, DuoPhoto, HandArrow, Halftone, Marquee, Paper, PopBoard, Scribble, Shoe, Sticker, Tape, TornWipe, beatPulse, loadAnton, pop, popFont } from "./pop";

loadAnton();

/**
 * V03 '팝 도감' 버전 (사장님 피드백: "칙칙하다, 레퍼런스 섞어서 지루하지 않게")
 * 섞은 레퍼런스:
 *  A. 스니커즈 광고 — 신발 색에서 뽑은 단색 배경, 뒤로 흐르는 거대한 모델명, 박자(120BPM)에 맞춘 컷·줌 펀치
 *  B. 패션 매거진 콜라주 — 종이 질감, 하프톤, 스티커 이름표, 테이프, 손그림 동그라미·화살표, 찢어진 종이 전환
 *  C. 명품 톤 — 세리프 이탤릭 포인트, 도감 번호
 */
const FPS = 30;
const REF = "shoe01/ref";

/** 박자마다 살짝 튀는 화면 */
const Punch: React.FC<{ amt?: number; children: React.ReactNode }> = ({ amt = 0.018, children }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ transform: `scale(${1 + amt * beatPulse(frame)})` }}>{children}</AbsoluteFill>;
};

/** 흰 테두리 스티커처럼 오려낸 신발 */
const StickerShoe: React.FC<{ src: string; w: number; x: number; y: number; rot?: number }> = ({ src, w, x, y, rot = 0 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, transform: `translateY(-50%) rotate(${rot}deg)` }}>
    <Img
      src={staticFile(src)}
      style={{ width: "100%", display: "block", filter: "drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(10px 12px 0 rgba(0,0,0,0.3))" }}
    />
  </div>
);

/* ───────────────────────── 오프닝 ───────────────────────── */

/** 첫 화면: 명품 신발 누끼 15장을 화면 가득 엇갈려 깐 '신발 벽' (사장님: 전체 화면 + 명품 여러 개) */
const WALL: { src: string; x: number; y: number; w: number; r: number }[] = [
  // 윗줄
  { src: "m07-b27.png", x: 150, y: 165, w: 470, r: -8 },
  { src: "w04-chanel.png", x: 590, y: 150, w: 420, r: 6 },
  { src: "m08-rhyton.png", x: 1020, y: 175, w: 450, r: -5 },
  { src: "w09-slingback.png", x: 1450, y: 150, w: 430, r: 7 },
  { src: "m04-3xl.png", x: 1860, y: 175, w: 450, r: -6 },
  // 가운데 줄 (반 칸 밀림)
  { src: "w07-miumiu.png", x: -10, y: 540, w: 300, r: 8 },
  { src: "m06-lvtrainer.png", x: 370, y: 535, w: 470, r: -4 },
  { src: "w03-ballerina.png", x: 810, y: 545, w: 470, r: 5 },
  { src: "m02-superstar.png", x: 1250, y: 530, w: 440, r: -7 },
  { src: "m10-izmir.png", x: 1680, y: 550, w: 430, r: 4 },
  // 아랫줄
  { src: "m09-summerwalk.png", x: 120, y: 905, w: 250, r: -6 },
  { src: "m01-side.png", x: 520, y: 915, w: 540, r: 4 },
  { src: "w02-oran.png", x: 980, y: 905, w: 430, r: -5 },
  { src: "m01-heel.png", x: 1390, y: 915, w: 360, r: 7 },
  { src: "w07-miumiu.png", x: 1800, y: 900, w: 300, r: -8 },
];
const O1: React.FC<{ f: number; w: { a: number; b: number; c: number } }> = ({ f, w }) => {
  const push = lerp(f, 0, 140, 1.0, 1.09, (x) => x);
  const pan = lerp(f, 0, 140, 0, -30, (x) => x);
  // 말에 맞춰 동그라미 치는 신발: 구찌 라이톤(자주) · LV 트레이너(눈에) · 샤넬 발레리나(띄는)
  const marks = [
    { i: 2, at: w.a },
    { i: 6, at: w.b },
    { i: 7, at: w.c },
  ];
  const dim = interpolate(f, [w.a - 4, w.a + 8], [0, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const word = (txt: string, at: number, y: number, c: string, rot: number) => {
    const p = spring({ frame: f - at, fps: FPS, config: { damping: 9, stiffness: 220 } });
    if (f < at) return null;
    return (
      <div style={{ position: "absolute", right: 120, top: y, fontFamily: popFont.ko, fontWeight: 900, fontSize: 190, color: c, letterSpacing: "-0.05em", lineHeight: 1, transform: `rotate(${rot}deg) scale(${0.4 + 0.6 * p}) translateY(${(1 - p) * 60}px)`, transformOrigin: "100% 50%", WebkitTextStroke: `16px ${pop.white}`, paintOrder: "stroke fill", filter: "drop-shadow(10px 12px 0 rgba(0,0,0,0.3))" }}>
        {txt}
      </div>
    );
  };
  return (
    <Paper>
      <Halftone x={-60} y={-40} w={2040} h={1160} c={pop.pink} size={30} opacity={0.22} />
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${pan}px) scale(${push}) rotate(-2deg)`, transformOrigin: "40% 50%" }}>
        {WALL.map((s, i) => {
          const a = spring({ frame: f - 1 - i * 1.2, fps: FPS, config: { damping: 11, stiffness: 170 } });
          const bob = Math.sin((f + i * 11) / 14) * 5;
          return (
            <div key={i} style={{ position: "absolute", left: s.x - s.w / 2, top: s.y + bob, width: s.w, transform: `translateY(-50%) rotate(${s.r + (1 - a) * -30}deg) scale(${a})` }}>
              <Img src={staticFile(`${REF}/${s.src}`)} style={{ width: "100%", display: "block", filter: "drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(14px 18px 0 rgba(0,0,0,0.22))" }} />
            </div>
          );
        })}
        <AbsoluteFill style={{ background: pop.ink, opacity: dim }} />
        {marks.map((m, k) => {
          const s = WALL[m.i];
          return <Scribble key={k} f={f - m.at} x={s.x} y={s.y} rx={s.w * 0.47} ry={s.w * 0.3} c={pop.red} w={13} />;
        })}
      </div>
      {word("자주", w.a, 150, pop.ink, -4)}
      {word("눈에", w.b, 380, pop.cobalt, 3)}
      {word("띄는!", w.c, 610, pop.red, -3)}
      <SourceTag corner="tl">제품 사진: SSENSE · StockX · Hermès · Fashionphile 외 (설명란)</SourceTag>
    </Paper>
  );
};

const O2: React.FC<{ f: number; sandalAt: number; heartAt: number }> = ({ f, sandalAt, heartAt }) => {
  const sneakers = [
    { src: `${REF}/m01-side.png`, bg: pop.cobalt, w: 1150 },
    { src: `${REF}/m02-superstar.png`, bg: pop.lime, w: 980 },
    { src: `${REF}/m07-b27.png`, bg: pop.orange, w: 1050 },
  ];
  const isSandal = f >= sandalAt;
  const cut = isSandal ? 0 : Math.min(sneakers.length - 1, Math.floor(f / Math.max(1, Math.floor(sandalAt / sneakers.length))));
  const cutStart = isSandal ? sandalAt : cut * Math.floor(sandalAt / sneakers.length);
  const lf = f - cutStart;
  const it = sneakers[cut];
  const sp = spring({ frame: lf, fps: FPS, config: { damping: 11, stiffness: 150 } });
  const float = Math.sin(f / 9) * 10;
  return (
    <>
      {!isSandal ? (
        <Drench c={it.bg}>
          <Punch>
            <Marquee text="SNEAKERS" y={110} size={300} speed={9} color={pop.ink} outline />
            <Marquee text="SNEAKERS" y={420} size={300} speed={-7} color={pop.ink} opacity={0.22} />
            <Marquee text="SNEAKERS" y={730} size={300} speed={9} color={pop.ink} outline />
            <Shoe src={it.src} w={it.w} cx={960} cy={540 + float} rot={(1 - sp) * -35 - 4} scale={0.3 + 0.7 * sp} />
          </Punch>
          <Sticker f={lf - 4} x={330} y={180} rot={-8} bg={pop.ink} fg={pop.white} size={64}>
            운동화
          </Sticker>
        </Drench>
      ) : (
        <Drench c={pop.pink}>
          <Punch>
            <Marquee text="SANDALS" y={110} size={300} speed={-9} color={pop.ink} outline />
            <Marquee text="SANDALS" y={420} size={300} speed={7} color={pop.white} opacity={0.5} />
            <Marquee text="SANDALS" y={730} size={300} speed={-9} color={pop.ink} outline />
            <Shoe src={`${REF}/w02-oran.png`} w={1100} cx={960} cy={560 + float} rot={(1 - sp) * 30 + 3} scale={0.3 + 0.7 * sp} />
          </Punch>
          <Sticker f={lf - 4} x={1560} y={190} rot={7} bg={pop.white} size={64}>
            샌들
          </Sticker>
          {[0, 1, 2, 3, 4].map((i) => {
            const hf = f - heartAt - i * 3;
            if (hf < 0 || f < heartAt) return null;
            const p = spring({ frame: hf, fps: FPS, config: { damping: 8, stiffness: 200 } });
            return (
              <div key={i} style={{ position: "absolute", left: 300 + i * 330, top: 820 - (i % 2) * 560 - hf * 1.2, fontSize: 90, transform: `scale(${p}) rotate(${(i - 2) * 12}deg)`, color: pop.red, textShadow: "4px 4px 0 #fff" }}>
                ♥
              </div>
            );
          })}
        </Drench>
      )}
      <ColorFlash f={lf} c={pop.white} dur={3} />
      <SourceTag>제품 사진: {isSandal ? "1stDibs" : ["SSENSE", "Golden Goose", "StockX"][cut]}</SourceTag>
    </>
  );
};

const O3: React.FC<{ f: number }> = ({ f }) => {
  const q = spring({ frame: f - 3, fps: FPS, config: { damping: 7, stiffness: 160 } });
  const orbit = [
    `${REF}/m01-side.png`,
    `${REF}/m02-superstar.png`,
    `${REF}/m07-b27.png`,
    `${REF}/w02-oran.png`,
    `${REF}/w07-miumiu.png`,
    `${REF}/w09-slingback.png`,
  ];
  return (
    <Drench c={pop.ink} light="rgba(215,247,91,0.18)" grain={0.25}>
      <Punch amt={0.03}>
        <Marquee text="WHICH ONE?" y={40} size={200} speed={8} color={pop.lime} outline />
        <Marquee text="WHICH ONE?" y={840} size={200} speed={-8} color={pop.lime} outline />
        <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: popFont.display, fontSize: 760, lineHeight: 1, color: pop.lime, transform: `scale(${q}) rotate(${Math.sin(f / 8) * 6}deg)`, textShadow: "18px 20px 0 rgba(255,95,162,0.9)" }}>?</div>
        {orbit.map((src, i) => {
          const a = (i / orbit.length) * Math.PI * 2 + f / 40;
          const d = spring({ frame: f - 6 - i * 3, fps: FPS, config: { damping: 12, stiffness: 140 } });
          return <StickerShoe key={i} src={src} w={300} x={960 + Math.cos(a) * 620 * d} y={500 + Math.sin(a) * 300 * d} rot={Math.sin(a) * 14} />;
        })}
      </Punch>
    </Drench>
  );
};

const O4: React.FC<{ f: number; menAt: number; womenAt: number; tenAt: number }> = ({ f, menAt, womenAt, tenAt }) => {
  const half = (side: "M" | "W") => {
    const at = side === "M" ? 0 : 5; // 장면 시작과 동시에 반반이 들어옴 (남자/여자 단어에선 글자가 튐)
    const wordAt = side === "M" ? menAt : womenAt;
    const bump = interpolate(f - wordAt, [0, 4, 8], [1, 1.25, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const p = spring({ frame: f - at, fps: FPS, config: { damping: 13, stiffness: 140 } });
    const ten = interpolate(f - tenAt - (side === "W" ? 4 : 0), [0, 4, 7, 10], [3, 0.9, 1.06, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const show10 = f >= tenAt + (side === "W" ? 4 : 0);
    return (
      <div style={{ position: "absolute", top: 0, bottom: 0, left: side === "M" ? 0 : 960, width: 960, overflow: "hidden", transform: `translateY(${(1 - p) * (side === "M" ? -1080 : 1080)}px)` }}>
        <Drench c={side === "M" ? pop.cobalt : pop.pink}>
          <Marquee text={side === "M" ? "MEN" : "WOMEN"} y={side === "M" ? -60 : 790} size={220} speed={side === "M" ? 6 : -6} color={pop.white} outline opacity={0.35} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", fontFamily: popFont.display, fontSize: 120, color: pop.white, letterSpacing: "0.04em", transform: `scale(${bump})` }}>{side === "M" ? "MEN" : "WOMEN"}</div>
          {show10 && (
            <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: popFont.display, fontSize: 420, lineHeight: 1, color: side === "M" ? pop.lime : pop.ink, transform: `scale(${ten}) rotate(${side === "M" ? -5 : 5}deg)`, textShadow: "14px 16px 0 rgba(0,0,0,0.25)" }}>
              10
            </div>
          )}
          <StickerShoe src={side === "M" ? `${REF}/m01-side.png` : `${REF}/w02-oran.png`} w={300} x={side === "M" ? 220 : 740} y={side === "M" ? 760 : 250} rot={side === "M" ? -10 : 12} />
        </Drench>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ background: pop.ink }}>
      <Punch>
        {half("M")}
        {half("W")}
      </Punch>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 186, textAlign: "center", opacity: lerp(f, tenAt + 10, tenAt + 20, 0, 1) }}>
        <span style={{ fontFamily: popFont.ko, fontWeight: 700, fontSize: 28, color: pop.ink, background: pop.white, border: `3px solid ${pop.ink}`, borderRadius: 30, padding: "8px 26px" }}>
          판매량 순위 아님 · 번호는 소개 순서 · 국내 리셀 거래·패션 자료 참고
        </span>
      </div>
    </AbsoluteFill>
  );
};

const Brush: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <svg width={360} height={200} viewBox="0 0 360 200" style={{ position: "absolute", left: x - 180, top: y - 170, transform: `rotate(${rot}deg)`, transformOrigin: "50% 85%", filter: "drop-shadow(10px 12px 0 rgba(0,0,0,0.25))" }}>
    <rect x={40} y={40} width={280} height={86} rx={40} fill="#B98654" stroke={pop.ink} strokeWidth={5} />
    <rect x={56} y={48} width={250} height={24} rx={12} fill="#D3A06C" opacity={0.8} />
    {Array.from({ length: 26 }, (_, i) => (
      <line key={i} x1={58 + i * 9.6} y1={126} x2={56 + i * 9.6 + ((i % 3) - 1) * 2} y2={186} stroke="#F1E6D0" strokeWidth={6} strokeLinecap="round" />
    ))}
  </svg>
);

const O5: React.FC<{ f: number }> = ({ f }) => {
  const sweep = Math.sin(f / 6) * 230;
  return (
    <Paper>
      <Halftone x={900} y={120} w={1000} h={760} c={pop.lime} size={26} opacity={0.95} />
      <Punch>
        <div style={{ position: "absolute", left: 820, top: 300, width: 1000, height: 560, transform: "rotate(3deg)" }}>
          <div style={{ position: "absolute", inset: 0, background: pop.white, boxShadow: "14px 16px 0 rgba(0,0,0,0.2)" }} />
          <Shoe src={`${REF}/m01-side.png`} w={880} cx={500} cy={330} shadow="rgba(0,0,0,0.12)" />
          <Brush x={500 + sweep} y={210 + Math.abs(Math.cos(f / 6)) * 24} rot={-8 + Math.cos(f / 6) * 8} />
          {Array.from({ length: 12 }, (_, i) => {
            const life = (f + i * 9) % 44;
            return <div key={i} style={{ position: "absolute", left: 180 + ((i * 113) % 640), top: 230 - life * 4, width: 20 + (i % 4) * 9, height: 20 + (i % 4) * 9, borderRadius: "50%", border: `3px solid ${pop.cobalt}`, background: "rgba(255,255,255,0.6)", opacity: 1 - life / 44 }} />;
          })}
          <Tape x={60} y={0} rot={-30} />
          <Tape x={950} y={540} rot={-20} />
        </div>
      </Punch>
      <Sticker f={f - 2} x={150} y={190} anchor="left" rot={-5} bg={pop.lime} size={48}>
        SHOECREAM TIP
      </Sticker>
      <div style={{ position: "absolute", left: 140, top: 300, fontFamily: popFont.ko, fontWeight: 800, fontSize: 132, lineHeight: 1.08, color: pop.ink, letterSpacing: "-0.05em", opacity: lerp(f, 6, 12, 0, 1), transform: `translateX(${lerp(f, 6, 16, -60, 0)}px)` }}>
        전문 세탁소의
        <br />
        <span style={{ color: pop.cobalt }}>관리 꿀팁</span>
      </div>
      <Scribble f={f - 20} x={420} y={512} rx={290} ry={86} c={pop.red} w={9} dur={12} />
      <Sticker f={f - 34} x={420} y={700} rot={4} bg={pop.ink} fg={pop.white} size={46}>
        영상 마지막에 공개!
      </Sticker>
    </Paper>
  );
};

const O6: React.FC<{ f: number }> = ({ f }) => {
  const t = interpolate(f, [2, 6, 9, 12], [2.4, 0.92, 1.05, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Drench c={pop.lime} grain={0.2}>
      <Punch amt={0.025}>
        {[-40, 230, 500, 770].map((y, i) => (
          <Marquee key={i} text="SHOE DEX" y={y} size={250} speed={i % 2 ? -10 : 10} color={pop.ink} outline={i % 2 === 0} rot={-8} opacity={0.9} />
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, top: 260, display: "flex", justifyContent: "center", transform: `scale(${t}) rotate(-3deg)`, opacity: f >= 2 ? 1 : 0 }}>
          <div style={{ background: pop.white, border: `8px solid ${pop.ink}`, borderRadius: 34, padding: "26px 70px 34px", boxShadow: "20px 22px 0 rgba(0,0,0,0.35)", textAlign: "center" }}>
            <div style={{ fontFamily: popFont.ko, fontWeight: 800, fontSize: 190, lineHeight: 1.05, color: pop.ink, letterSpacing: "-0.05em" }}>명품 신발 도감</div>
            <div style={{ fontFamily: popFont.serif, fontStyle: "italic", fontWeight: 600, fontSize: 64, color: pop.red, marginTop: 4 }}>Men 10 · Women 10</div>
          </div>
        </div>
      </Punch>
    </Drench>
  );
};

/* ───────────────────────── M01 마르지엘라 레플리카 ───────────────────────── */
type M01T = { detail: number; leather: number; suede: number; sole: number; plain: number; denim: number; heel: number; everyday: number; collect: number };

const M01Intro: React.FC<{ f: number }> = ({ f }) => {
  const sp = spring({ frame: f - 2, fps: FPS, config: { damping: 10, stiffness: 120 } });
  const float = Math.sin(f / 10) * 12;
  const num = interpolate(f, [6, 10, 13, 16], [3, 0.9, 1.06, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Drench c={pop.gum} light="rgba(255,240,210,0.4)">
      <Punch>
        <Marquee text="REPLICA" y={60} size={300} speed={8} color={pop.gumDark} outline rot={-6} />
        <Marquee text="REPLICA" y={370} size={300} speed={-6} color={pop.paper} rot={-6} />
        <Marquee text="REPLICA" y={680} size={300} speed={8} color={pop.gumDark} outline rot={-6} />
        <Shoe src={`${REF}/m01-side.png`} w={1250} cx={1010} cy={560 + float} rot={(1 - sp) * -40 - 3} scale={0.2 + 0.8 * sp} shadow="rgba(90,45,10,0.45)" />
      </Punch>
      {f >= 6 && (
        <div style={{ position: "absolute", left: 70, top: 40, transform: `scale(${num}) rotate(-6deg)`, transformOrigin: "20% 40%" }}>
          <span style={{ fontFamily: popFont.serif, fontStyle: "italic", fontWeight: 600, fontSize: 90, color: pop.ink }}>No.</span>
          <span style={{ fontFamily: popFont.display, fontSize: 300, lineHeight: 1, color: pop.ink, textShadow: `12px 12px 0 ${pop.paper}` }}>01</span>
        </div>
      )}
      <Sticker f={f - 14} x={110} y={840} anchor="left" rot={-4} bg={pop.ink} fg={pop.paper} size={46}>
        MAISON MARGIELA
      </Sticker>
      <Sticker f={f - 20} x={130} y={950} anchor="left" rot={3} bg={pop.white} size={60} sub="Replica">
        마르지엘라 레플리카
      </Sticker>
    </Drench>
  );
};

const M01Detail: React.FC<{ f: number; t: M01T }> = ({ f, t }) => {
  // 신발 (paper 위, 폭 1300, 가운데)
  const W = 1300;
  const H = (W * 735) / 1800;
  const L = 960 - W / 2;
  const T = 540 - H / 2;
  const P = (nx: number, ny: number) => ({ x: L + nx * W, y: T + ny * H });
  const parts = [
    { at: t.leather, p: P(0.22, 0.55), z: 1.9, label: "흰 가죽", sub: "white leather", c: pop.white },
    { at: t.suede, p: P(0.37, 0.5), z: 1.9, label: "회색 스웨이드", sub: "grey suede", c: pop.concrete },
    { at: t.sole, p: P(0.55, 0.9), z: 1.7, label: "고무 밑창", sub: "gum sole", c: pop.gum },
  ];
  const plain = f >= t.plain;
  let idx = -1;
  parts.forEach((q, i) => {
    if (f >= q.at) idx = i;
  });
  const cur = !plain && idx >= 0 ? parts[idx] : null;
  const lf = cur ? f - cur.at : f - t.plain;
  const push = 1 + lf * 0.0016;
  const cx = 860;
  const cy = 500;
  const tr = cur ? `translate(${cx - cur.p.x}px, ${cy - cur.p.y}px) scale(${cur.z * push})` : `scale(${0.92 + lf * 0.001})`;
  const origin = cur ? `${cur.p.x}px ${cur.p.y}px` : "50% 50%";
  return (
    <Paper>
      <Halftone x={1100} y={560} w={820} h={520} c={pop.gum} size={24} opacity={0.8} />
      <Halftone x={-80} y={-40} w={700} h={460} c={pop.cobalt} size={20} opacity={0.45} />
      <div style={{ position: "absolute", inset: 0, transformOrigin: origin, transform: tr }}>
        <Shoe src={`${REF}/m01-side.png`} w={W} cx={960} cy={540} shadow="rgba(0,0,0,0.14)" />
      </div>
      {cur && (
        <>
          <Scribble f={lf - 2} x={cx} y={cy} rx={150} ry={110} c={pop.red} w={11} />
          <HandArrow f={lf - 6} x1={1370} y1={300} x2={cx + 150} y2={cy - 70} c={pop.ink} />
          <Sticker f={lf - 8} x={1480} y={250} rot={idx % 2 ? 5 : -5} bg={cur.c} size={78} sub={cur.sub}>
            {cur.label}
          </Sticker>
          <div style={{ position: "absolute", left: 70, top: 64, fontFamily: popFont.display, fontSize: 64, color: pop.ink }}>
            {idx + 1}
            <span style={{ opacity: 0.35 }}>/3</span>
          </div>
        </>
      )}
      {plain && (
        <>
          <Sticker f={lf - 2} x={330} y={190} rot={-6} bg={pop.white} size={44}>
            흰 가죽 + 회색 스웨이드 + 고무 밑창
          </Sticker>
          <BigStamp f={lf - 8} x={1330} y={330} text="SIMPLE" sub="참 담백하죠?" c={pop.red} size={170} />
        </>
      )}
      <ColorFlash f={lf} c={pop.white} dur={3} />
    </Paper>
  );
};

const M01Denim: React.FC<{ f: number }> = ({ f }) => {
  const a = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 140 } });
  const b = spring({ frame: f - 8, fps: FPS, config: { damping: 12, stiffness: 140 } });
  return (
    <Drench c={pop.orange}>
      <Punch>
        <Marquee text="STYLE IT" y={760} size={280} speed={-8} color={pop.ink} outline />
        {/* 청바지: 실제 착용 사진 (색 보정 없음) */}
        <div style={{ position: "absolute", left: 170, top: 110, width: 720, height: 640, transform: `rotate(-4deg) translateY(${(1 - a) * 900}px)` }}>
          <div style={{ position: "absolute", inset: -14, background: pop.white, boxShadow: "14px 16px 0 rgba(0,0,0,0.3)" }} />
          <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#fff" }}>
            <Img src={staticFile(`${REF}/m01-worn.jpg`)} style={{ position: "absolute", width: 1100, left: -190, top: -1990 + Math.min(30, f * 0.6), maxWidth: "none" }} />
          </div>
          <Tape x={360} y={-14} rot={3} w={220} />
        </div>
        {/* 슬랙스: 코디 그래픽 */}
        <div style={{ position: "absolute", left: 1030, top: 130, width: 720, height: 640, transform: `rotate(3deg) translateY(${(1 - b) * 900}px)` }}>
          <div style={{ position: "absolute", inset: -14, background: pop.white, boxShadow: "14px 16px 0 rgba(0,0,0,0.3)" }} />
          <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: pop.concrete }}>
            <Shoe src={`${REF}/m01-side.png`} w={560} cx={380} cy={520} shadow="rgba(0,0,0,0.15)" />
            <svg width={720} height={640} style={{ position: "absolute", inset: 0 }}>
              <path d="M210,-10 L470,-10 L462,520 Q340,546 196,520 Z" fill="#45474D" stroke={pop.ink} strokeWidth={5} />
              <path d="M335,-10 L330,530" stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
            </svg>
            <div style={{ position: "absolute", right: 16, top: 12, fontFamily: popFont.ko, fontWeight: 600, fontSize: 22, color: pop.ink, opacity: 0.6 }}>※ 코디 그래픽</div>
          </div>
          <Tape x={360} y={-14} rot={-4} w={220} />
        </div>
      </Punch>
      <Sticker f={f - 6} x={300} y={160} rot={-8} bg={pop.cobalt} fg={pop.white} size={70}>
        ✓ 청바지
      </Sticker>
      <Sticker f={f - 14} x={1560} y={820} rot={7} bg={pop.ink} fg={pop.white} size={70}>
        ✓ 슬랙스
      </Sticker>
    </Drench>
  );
};

const M01Heel: React.FC<{ f: number; everyday: number; collect: number }> = ({ f, everyday, collect }) => {
  const sp = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 120 } });
  const hw = 820;
  const hh = (hw * 1114) / 1800;
  const hx = 1010 - hw / 2;
  const hy = 560 - hh / 2;
  const fx = 0.278;
  const fy = 0.117;
  const px = hx + fx * hw;
  const py = hy + fy * hh;
  const mp = spring({ frame: f - 10, fps: FPS, config: { damping: 10, stiffness: 160 } });
  const r = 175;
  const mcx = 360;
  const mcy = 470;
  const Z = 3.4;
  return (
    <Drench c={pop.concrete} light="rgba(255,255,255,0.45)">
      <Punch>
        <Marquee text="EVERYDAY" y={60} size={280} speed={7} color={pop.gum} rot={-4} opacity={f >= everyday ? 1 : 0.25} />
        <Marquee text="EVERYDAY" y={720} size={280} speed={-7} color={pop.gum} outline rot={-4} />
        <div style={{ transform: `translateX(${(1 - sp) * 700}px)` }}>
          <Shoe src={`${REF}/m01-heel.png`} w={hw} cx={1010} cy={560} shadow="rgba(0,0,0,0.25)" />
        </div>
      </Punch>
      {f >= 10 && (
        <>
          <HandArrow f={f - 16} x1={mcx + r * 0.75} y1={mcy - r * 0.6} x2={px - 24} y2={py - 10} c={pop.red} />
          <div style={{ position: "absolute", left: mcx - r, top: mcy - r, width: r * 2, height: r * 2, borderRadius: "50%", overflow: "hidden", border: `10px solid ${pop.white}`, outline: `4px solid ${pop.ink}`, boxShadow: "12px 14px 0 rgba(0,0,0,0.3)", transform: `scale(${mp})`, background: "#ddd" }}>
            <Img src={staticFile(`${REF}/m01-heel.png`)} style={{ position: "absolute", width: hw * Z, left: r - fx * hw * Z, top: r - fy * hh * Z, maxWidth: "none" }} />
          </div>
        </>
      )}
      <Sticker f={f - 22} x={mcx} y={720} rot={-4} bg={pop.white} size={46} sub="tiny white stitch">
        큰 로고 대신 작은 흰 스티치
      </Sticker>
      <Sticker f={f - everyday} x={1560} y={330} rot={6} bg={pop.cobalt} fg={pop.white} size={64}>
        매일 신기 좋은 신발
      </Sticker>
      <BigStamp f={f - collect} x={1540} y={640} text="COLLECTED" sub="No.01 마르지엘라 레플리카" c={pop.red} size={110} rot={-12} />
    </Drench>
  );
};

/* ───────────────────────── 효과음 ───────────────────────── */
const Sfx: React.FC<{ sec: number; name: string; vol?: number }> = ({ sec, name, vol = 0.22 }) => (
  <Sequence from={Math.max(0, Math.round(sec * FPS))} durationInFrames={60} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
  </Sequence>
);

/* ───────────────────────── 조립 ───────────────────────── */
export const BodyPop: React.FC<{ endSec: number }> = ({ endSec }) => {
  const frame = useCurrentFrame();
  const cues = React.useContext(CueCtx);
  const s = {
    w1: useWordSec("길을 걷다 보면", "자주"),
    w2: useWordSec("길을 걷다 보면", "눈에"),
    w3: useWordSec("길을 걷다 보면", "띄는"),
    o2: useCueSec("몇 년이 지나도"),
    sandal: useCueSec("심플한 디자인 하나로"),
    heart: useWordSec("심플한 디자인 하나로", "마음을"),
    o3: useCueSec("그렇다면 사람들은"),
    o4: useCueSec("오늘은 남자와 여자들이"),
    men: useWordSec("오늘은 남자와 여자들이", "남자"),
    women: useWordSec("오늘은 남자와 여자들이", "여자"),
    ten: useCueSec("각각 10가지씩"),
    o5: useCueSec("그리고 소중한 명품 신발"),
    o6: useCueSec("지금 바로 만나보시죠"),
    m01: useCueSec("첫 번째, 마르지엘라"),
    detail: useCueSec("흰 가죽에 회색 스웨이드"),
    leather: useWordSec("흰 가죽에 회색 스웨이드", "흰 가죽"),
    suede: useWordSec("흰 가죽에 회색 스웨이드", "회색"),
    sole: useWordSec("흰 가죽에 회색 스웨이드", "고무"),
    plain: useWordSec("흰 가죽에 회색 스웨이드", "참 담백"),
    denim: useCueSec("청바지에도, 슬랙스에도"),
    heel: useCueSec("로고가 크지 않아도"),
    everyday: useWordSec("로고가 크지 않아도", "매일"),
  };
  const fullStart = useFullStart();
  const fullCollects = useFullCollects();
  const endingSec = useCueSec("마음에 드는 신발");
  const F = (x: number) => Math.round(x * FPS);
  const seq = (from: number, to: number, el: (f: number) => React.ReactNode) => {
    const f = frame - F(from);
    return f >= 0 && frame < F(to) ? el(f) : null;
  };
  const cue = cues.find((c) => frame / FPS >= c.start && frame / FPS < c.end && c.start < endSec);
  const capF = useSince(cue?.start ?? 0);
  const collect = s.everyday + 1.5;
  const endF = F(endSec);
  const fadeOut = interpolate(frame, [endF - 14, endF], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // 장면 전환 순간들 (찢어진 종이)
  const tears = [s.o5, s.detail, s.heel];
  return (
    <AbsoluteFill style={{ background: pop.ink }}>
      {seq(0, s.o2, (f) => <O1 f={f} w={{ a: F(s.w1), b: F(s.w2), c: F(s.w3) }} />)}
      {seq(s.o2, s.o3, (f) => <O2 f={f} sandalAt={F(s.sandal - s.o2)} heartAt={F(s.heart - s.o2)} />)}
      {seq(s.o3, s.o4, (f) => <O3 f={f} />)}
      {seq(s.o4, s.o5, (f) => <O4 f={f} menAt={F(s.men - s.o4)} womenAt={F(s.women - s.o4)} tenAt={F(s.ten - s.o4)} />)}
      {seq(s.o5, s.o6, (f) => <O5 f={f} />)}
      {seq(s.o6, s.m01, (f) => <O6 f={f} />)}
      {seq(s.m01, s.detail, (f) => <M01Intro f={f} />)}
      {seq(s.detail, s.denim, (f) => (
        <M01Detail f={f} t={{ detail: 0, leather: F(s.leather - s.detail), suede: F(s.suede - s.detail), sole: F(s.sole - s.detail), plain: F(s.plain - s.detail), denim: 0, heel: 0, everyday: 0, collect: 0 }} />
      ))}
      {seq(s.denim, s.heel, (f) => <M01Denim f={f} />)}
      {seq(s.heel, Math.min(endSec + 1, fullStart), (f) => <M01Heel f={f} everyday={F(s.everyday - s.heel)} collect={F(collect - s.heel)} />)}
      {frame >= F(fullStart) && <FullScenes endSec={endSec} />}
      {frame >= F(s.m01) &&
        (endingSec <= 0 || frame < F(endingSec)) &&
        (() => {
          const fills = [collect, ...fullCollects].map((c) => F(c) + 12);
          const filled = fills.filter((x) => frame >= x).length;
          const last = filled ? fills[filled - 1] : 0;
          return <PopBoard f={frame - F(s.m01) - 10} filled={filled} flashAt={last - F(s.m01) - 10} />;
        })()}
      {[s.o2, s.o3, s.o4, s.o6, s.m01, s.denim].map((x, i) => (
        <ColorFlash key={i} f={frame - F(x)} c={pop.white} dur={3} />
      ))}
      {tears.map((x, i) => (
        <TornWipe key={i} f={frame - F(x) + 7} seed={i + 1} />
      ))}
      {cue && <ScCaption text={cue.text} f={capF} />}
      {frame >= F(s.detail) && frame < F(s.denim) && <SourceTag>제품 사진: SSENSE</SourceTag>}
      {frame >= F(s.m01) && frame < F(s.detail) && <SourceTag>제품 사진: SSENSE</SourceTag>}
      {frame >= F(s.denim) && frame < F(s.heel) && <SourceTag>착용 사진: SSENSE · 오른쪽은 코디 그래픽</SourceTag>}
      {frame >= F(s.heel) && frame < F(fullStart) && <SourceTag>제품 사진: SSENSE</SourceTag>}
      <AbsoluteFill style={{ background: "#000", opacity: fadeOut, pointerEvents: "none" }} />

      {/* 효과음: 컷마다 휙, 스티커마다 톡, 도장 쾅 */}
      {[s.o2, s.o3, s.o4, s.o5, s.o6, s.m01, s.detail, s.denim, s.heel, s.sandal].map((x, i) => (
        <Sfx key={`w${i}`} sec={x - 0.1} name="whoosh" vol={0.2} />
      ))}
      {[s.w1, s.w2, s.w3, s.leather, s.suede, s.sole, s.men, s.women, s.everyday].map((x, i) => (
        <Sfx key={`p${i}`} sec={x + 0.05} name="pop" vol={0.2} />
      ))}
      {[0.6, 1.1, 1.6].map((x, i) => (
        <Sfx key={`s${i}`} sec={x} name="click" vol={0.16} />
      ))}
      <Sfx sec={s.ten} name="stamp" vol={0.22} />
      <Sfx sec={s.o6 + 0.07} name="stamp" vol={0.24} />
      <Sfx sec={s.m01 + 0.2} name="rise" vol={0.16} />
      <Sfx sec={s.plain + 0.27} name="stamp" vol={0.26} />
      <Sfx sec={collect} name="stamp" vol={0.28} />
      <Sfx sec={collect + 0.4} name="ding" vol={0.18} />
    </AbsoluteFill>
  );
};

export { BEAT_F };
