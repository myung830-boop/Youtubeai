import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Cue, parseSrt } from "../lib/srt";
import { noise } from "../motion/core";
import { loadFonts } from "../styles/fonts";
import { Callout, CollectStamp, CueCtx, DexBoard, DexHeader, Magnifier, Product, ScCaption, SourceTag, Studio, fadeIO, lerp, loadSerif, useCueSec, useSince, useWordSec } from "./kit";
import { sc, scFont } from "./theme";
import { BodyPop } from "./Shoe01Pop";

loadFonts();
loadSerif();

/**
 * 슈크림 특집 '명품 신발 도감' (shoe01).
 * 녹음 public/shoe01/voice.mp3 + 자막 voice.srt. 장면은 자막 '시작 문구'로 자동 배치.
 * Shoe01Sample = 앞 49.5초 시안 (오프닝 + M01 마르지엘라).
 */
export type Shoe01Props = { srt: string; audio?: string; bgm?: string; cues?: Cue[]; endSec?: number; look?: "dark" | "pop" };

const FPS = 30;
const REF = "shoe01/ref";

/* ───────────────────────── 오프닝 ───────────────────────── */

/** O1: 진열장 와이드, 눈에 띄는 신발에 동그라미 톡톡 */
const O1Boutique: React.FC<{ f: number; len: number }> = ({ f, len }) => {
  const pan = lerp(f, 0, len + 20, 0, 1, (x) => x);
  const marks = [
    { x: 0.205, y: 0.47, d: 22 },
    { x: 0.52, y: 0.46, d: 40 },
    { x: 0.79, y: 0.66, d: 58 },
  ];
  return (
    <AbsoluteFill style={{ opacity: fadeIO(f, len, 12, 8), background: sc.bg }}>
      <div style={{ position: "absolute", left: -120, top: -80, width: 2160, height: 1440, transform: `translateX(${-90 * pan}px) scale(${1.04 + 0.05 * pan})`, transformOrigin: "50% 45%" }}>
        <Img src={staticFile("stock/boutique.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.62) saturate(0.85) sepia(0.15)" }} />
        {marks.map((m, i) => {
          const p = spring({ frame: f - m.d, fps: FPS, config: { damping: 9, stiffness: 200 } });
          if (f < m.d) return null;
          return (
            <div key={i} style={{ position: "absolute", left: m.x * 2160 - 90, top: m.y * 1440 - 90, width: 180, height: 180, borderRadius: "50%", border: `5px solid ${sc.goldLight}`, transform: `scale(${p})`, boxShadow: `0 0 40px ${sc.gold}88` }} />
          );
        })}
      </div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 70% at 50% 50%, transparent 50%, rgba(0,0,0,0.7) 100%)" }} />
      <SourceTag corner="tl">📷 참고 사진 (스톡 이미지)</SourceTag>
    </AbsoluteFill>
  );
};

/** O2: 운동화 → 샌들 매치컷 (회전대 위에서 모양이 바뀜) */
const O2SneakerToSandal: React.FC<{ f: number; len: number; swapAt: number }> = ({ f, len, swapAt }) => {
  const ry = Math.sin(f / 40) * 14;
  const k = interpolate(f, [swapAt - 8, swapAt + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const label = (txt: string, ko: string, o: number, dy: number) => (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150 + dy, textAlign: "center", opacity: o }}>
      <div style={{ fontFamily: scFont.serif, fontStyle: "italic", fontWeight: 600, fontSize: 120, color: sc.cream, letterSpacing: "0.04em" }}>{txt}</div>
      <div style={{ fontFamily: scFont.ko, fontWeight: 700, fontSize: 34, color: sc.gold, letterSpacing: "0.3em", marginTop: -6 }}>{ko}</div>
    </div>
  );
  const drop = spring({ frame: f, fps: FPS, config: { damping: 14, stiffness: 110 } });
  return (
    <AbsoluteFill style={{ opacity: fadeIO(f, len, 10, 8) }}>
      <Studio spot={{ x: 50, y: 55 }} floor={800}>
        {/* 회전대 */}
        <div style={{ position: "absolute", left: 960 - 420, top: 790, width: 840, height: 70, borderRadius: "50%", background: `radial-gradient(ellipse at 50% 40%, #2C2925, #141312 70%)`, border: `2px solid ${sc.gold}55` }} />
        <div style={{ opacity: 1 - k, transform: `translateY(${(1 - drop) * -260}px) scale(${1 - 0.25 * k})`, transformOrigin: "50% 80%" }}>
          <Product src={`${REF}/m01-side.png`} width={900} x={960} floorY={812} ry={ry} />
        </div>
        <div style={{ opacity: k, transform: `scale(${0.75 + 0.25 * k})`, transformOrigin: "50% 80%" }}>
          <Product src={`${REF}/w02-oran.png`} width={820} x={960} floorY={812} ry={ry} />
        </div>
        {label("Sneakers", "운동화", 1 - k, (1 - drop) * 30)}
        {label("Sandals", "샌들", k, (1 - k) * 30)}
      </Studio>
      <SourceTag>제품 사진: SSENSE · 1stDibs</SourceTag>
    </AbsoluteFill>
  );
};

/** 20칸 도감 격자 — 카드 한 장 */
const Slot: React.FC<{ f: number; delay: number; src?: string; tint: string; label: string }> = ({ f, delay, src, tint, label }) => {
  const p = spring({ frame: f - delay, fps: FPS, config: { damping: 13, stiffness: 150 } });
  return (
    <div style={{ width: 240, height: 170, borderRadius: 18, border: `2px solid ${tint}66`, background: "linear-gradient(160deg, #201E1B, #121110)", position: "relative", opacity: f < delay ? 0 : 1, transform: `perspective(900px) rotateY(${(1 - p) * 90}deg)`, overflow: "hidden" }}>
      {src ? (
        <Img src={staticFile(src)} style={{ position: "absolute", left: 20, right: 20, top: 30, width: 200, objectFit: "contain" }} />
      ) : (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: scFont.serif, fontWeight: 600, fontSize: 90, color: `${tint}55` }}>?</div>
      )}
      <div style={{ position: "absolute", left: 12, top: 8, fontFamily: scFont.serif, fontSize: 20, letterSpacing: "0.2em", color: tint }}>{label}</div>
    </div>
  );
};

/** O3: 탑다운으로 본 20칸 '?' 도감판 → O4: MEN 10 / WOMEN 10 으로 갈라짐 */
const O3O4Grid: React.FC<{ f: number; len: number; splitAt: number }> = ({ f, len, splitAt }) => {
  const sp = interpolate(f, [splitAt, splitAt + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const tilt = interpolate(f, [0, splitAt], [38, 18], { extrapolateRight: "clamp" }) * (1 - sp);
  const zoom = 0.58 + 0.04 * lerp(f, 0, splitAt, 0, 1) + 0.06 * sp;
  const grid = (side: "M" | "W") => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 240px)", gap: 18 }}>
      {Array.from({ length: 10 }, (_, i) => {
        const tint = side === "M" ? sc.men : sc.women;
        const src = sp > 0.5 && i === 0 ? (side === "M" ? `${REF}/m01-side.png` : `${REF}/w02-oran.png`) : undefined;
        return <Slot key={i} f={f} delay={(side === "M" ? 0 : 5) + i * 2.2} src={src} tint={tint} label={`${side}${String(i + 1).padStart(2, "0")}`} />;
      })}
    </div>
  );
  const title = (side: "M" | "W") => (
    <div style={{ opacity: sp, textAlign: "center", marginBottom: 18 }}>
      <span style={{ fontFamily: scFont.serif, fontStyle: "italic", fontWeight: 600, fontSize: 84, color: side === "M" ? sc.men : sc.women }}>{side === "M" ? "Men" : "Women"} </span>
      <span style={{ fontFamily: scFont.ko, fontWeight: 800, fontSize: 64, color: sc.cream }}>10</span>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: fadeIO(f, len, 10, 8) }}>
      <Studio spot={{ x: 50, y: 45 }} floor={1200}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 30, bottom: 0, display: "flex", justifyContent: "center", alignItems: "center", transform: `scale(${zoom}) perspective(1600px) rotateX(${tilt}deg)` }}>
          <div style={{ display: "flex", gap: 40 + 60 * sp }}>
            <div style={{ transform: `translateX(${-40 * sp}px)` }}>
              {title("M")}
              {grid("M")}
            </div>
            <div style={{ transform: `translateX(${40 * sp}px)` }}>
              {title("W")}
              {grid("W")}
            </div>
          </div>
        </div>
        {/* 큰 물음표 (분할 전) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: scFont.serif, fontWeight: 700, fontSize: 420, color: sc.gold, opacity: (1 - sp) * lerp(f, 20, 34, 0, 0.9), transform: `scale(${0.8 + 0.2 * lerp(f, 20, 40, 0, 1)})`, textShadow: "0 20px 60px rgba(0,0,0,0.8)" }}>?</div>
        {/* 순위가 아님을 분명히 */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 190, textAlign: "center", opacity: lerp(f, splitAt + 14, splitAt + 26, 0, 1) }}>
          <span style={{ fontFamily: scFont.ko, fontWeight: 600, fontSize: 28, color: sc.text, background: "rgba(0,0,0,0.55)", border: `1px solid ${sc.line}`, borderRadius: 30, padding: "8px 26px" }}>
            판매량 순위 아님 · 번호는 소개 순서 · 국내 리셀 거래·패션 자료 참고
          </span>
        </div>
      </Studio>
    </AbsoluteFill>
  );
};

/** O5: 관리 꿀팁 예고 — 부드러운 솔이 신발을 살살 (일러스트) */
const Brush: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <svg width={360} height={200} viewBox="0 0 360 200" style={{ position: "absolute", left: x - 180, top: y - 170, transform: `rotate(${rot}deg)`, transformOrigin: "50% 85%", filter: "drop-shadow(0 16px 20px rgba(0,0,0,0.6))" }}>
    <rect x={40} y={40} width={280} height={86} rx={40} fill="#B98654" />
    <rect x={40} y={40} width={280} height={30} rx={15} fill="#D3A06C" opacity={0.7} />
    {Array.from({ length: 26 }, (_, i) => (
      <line key={i} x1={58 + i * 9.6} y1={124} x2={56 + i * 9.6 + ((i % 3) - 1) * 2} y2={186} stroke="#E9DCC3" strokeWidth={6} strokeLinecap="round" />
    ))}
  </svg>
);

const O5CareTeaser: React.FC<{ f: number; len: number }> = ({ f, len }) => {
  const sweep = Math.sin(f / 7) * 220;
  const bubbles = Array.from({ length: 14 }, (_, i) => i);
  return (
    <AbsoluteFill style={{ opacity: fadeIO(f, len, 10, 8) }}>
      <Studio tint={sc.cream} spot={{ x: 55, y: 48 }} floor={820}>
        <div style={{ transform: `scale(${1 + 0.06 * lerp(f, 0, len, 0, 1)})`, transformOrigin: "55% 60%" }}>
          <Product src={`${REF}/m01-side.png`} width={1100} x={1060} floorY={832} />
          <Brush x={1060 + sweep} y={420 + Math.abs(Math.cos(f / 7)) * 20} rot={-8 + Math.cos(f / 7) * 6} />
          {bubbles.map((i) => {
            const life = (f + i * 9) % 50;
            const bx = 760 + ((i * 97) % 600);
            const by = 520 - life * 4;
            return <div key={i} style={{ position: "absolute", left: bx, top: by, width: 18 + (i % 4) * 8, height: 18 + (i % 4) * 8, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.7)", background: "rgba(255,255,255,0.12)", opacity: (1 - life / 50) * (f > 6 ? 1 : 0) }} />;
          })}
        </div>
        {/* 왼쪽 예고 카드 */}
        <div style={{ position: "absolute", left: 110, top: 200, opacity: lerp(f, 6, 18, 0, 1), transform: `translateX(${lerp(f, 6, 22, -40, 0)}px)` }}>
          <div style={{ fontFamily: scFont.serif, fontSize: 30, letterSpacing: "0.3em", color: sc.gold }}>SHOECREAM TIP</div>
          <div style={{ fontFamily: scFont.ko, fontWeight: 800, fontSize: 76, color: sc.cream, lineHeight: 1.15, marginTop: 10 }}>
            전문 세탁소의
            <br />
            관리 꿀팁
          </div>
          <div style={{ fontFamily: scFont.ko, fontWeight: 600, fontSize: 30, color: sc.dim, marginTop: 18 }}>영상 마지막에 알려드려요</div>
        </div>
      </Studio>
    </AbsoluteFill>
  );
};

/** O6: 도감 표지 "명품 신발 도감" → 표지가 열리며 첫 장으로 */
const O6Title: React.FC<{ f: number; len: number }> = ({ f, len }) => {
  const inP = spring({ frame: f, fps: FPS, config: { damping: 14, stiffness: 100 } });
  const open = interpolate(f, [len - 16, len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => x * x });
  const shine = lerp(f, 8, 40, -40, 140, (x) => x);
  return (
    <AbsoluteFill style={{ background: sc.bg, perspective: 2200 }}>
      <Studio spot={{ x: 50, y: 50 }} floor={1200} />
      <div
        style={{
          position: "absolute",
          left: 560,
          top: 150,
          width: 800,
          height: 780,
          borderRadius: 18,
          background: `linear-gradient(145deg, #F6EEDD, #E4D6BA)`,
          boxShadow: "0 40px 90px rgba(0,0,0,0.75)",
          transformOrigin: "0% 50%",
          transform: `scale(${0.82 + 0.18 * inP}) rotateY(${-100 * open}deg)`,
          opacity: Math.min(1, inP * 1.5),
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", inset: 30, border: `3px solid ${sc.gold}`, borderRadius: 10 }} />
        <div style={{ position: "absolute", inset: 42, border: `1px solid ${sc.gold}`, borderRadius: 6 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center" }}>
          <div style={{ fontFamily: scFont.serif, fontWeight: 600, fontSize: 34, letterSpacing: "0.5em", color: "#8A6A35" }}>SHOE DEX</div>
          <div style={{ fontFamily: scFont.ko, fontWeight: 800, fontSize: 118, color: "#2A2218", letterSpacing: "-0.03em", lineHeight: 1.12, marginTop: 40 }}>
            명품 신발
            <br />
            도감
          </div>
          <div style={{ width: 160, height: 2, background: sc.gold, margin: "40px auto 28px" }} />
          <div style={{ fontFamily: scFont.serif, fontStyle: "italic", fontWeight: 600, fontSize: 44, color: "#6B5532" }}>Men 10 · Women 10</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: scFont.serif, fontSize: 24, letterSpacing: "0.35em", color: "#8A6A35" }}>SHOECREAM · 2026</div>
        {/* 금박 반짝 */}
        <div style={{ position: "absolute", top: -200, bottom: -200, width: 140, left: `${shine}%`, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)", transform: "rotate(18deg)" }} />
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── M01 마르지엘라 레플리카 ───────────────────────── */
const M01: React.FC<{ f: number; len: number; t: { detail: number; leather: number; suede: number; sole: number; plain: number; denim: number; heel: number; everyday: number; collect: number } }> = ({ f, len, t }) => {
  const { fps } = useVideoConfig();
  // 단계별 진행
  const toDetail = interpolate(f, [t.detail, t.detail + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const drop = spring({ frame: f - 4, fps, config: { damping: 12, stiffness: 120 } });
  const orbit = Math.sin(f / 34) * 12 * (1 - toDetail) + Math.sin(f / 60) * 3 * toDetail;
  // 제품 크기·위치: 회전대(오른쪽) → 디테일(가운데 크게)
  const w = 1150 + 250 * toDetail;
  const cx = 1180 - 220 * toDetail;
  const floorY = 790 + 10 * toDetail;
  const inDenim = f >= t.denim && f < t.heel;
  const inHeel = f >= t.heel;
  const denimP = spring({ frame: f - t.denim, fps, config: { damping: 15, stiffness: 120 } });
  const heelP = spring({ frame: f - t.heel, fps, config: { damping: 14, stiffness: 110 } });
  const handheld = { x: noise(f / 30, 2) * 4, y: noise(f / 30, 5) * 3 };

  // 디테일 단계 콜아웃 좌표 (m01-side 1800×735, 화면 폭 1400 기준)
  const L = 960 - 700;
  const T = 800 - (1400 * 735) / 1800;
  const pt = (nx: number, ny: number) => ({ x: L + nx * 1400, y: T + ny * ((1400 * 735) / 1800) });
  const leather = pt(0.22, 0.55);
  const suede = pt(0.37, 0.5);
  const sole = pt(0.55, 0.9);

  // 뒤축 컷 (m01-heel 1800×1114)
  const hw = 820;
  const hh = (hw * 1114) / 1800;
  const hx = 1000 - hw / 2;
  const hy = 830 - hh;

  return (
    <AbsoluteFill style={{ opacity: fadeIO(f, len, 1, 14) }}>
      <Studio tint={sc.men} spot={{ x: 58, y: 46 }} floor={800}>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${handheld.x}px, ${handheld.y}px)` }}>
          {/* 회전대 + 제품 (옆모습) */}
          {!inHeel && (
            <div style={{ opacity: inDenim ? 1 - denimP : 1 }}>
              <div style={{ position: "absolute", left: cx - w * 0.42, top: floorY - 12, width: w * 0.84, height: 64, borderRadius: "50%", background: "radial-gradient(ellipse at 50% 40%, #2A2A2D, #121213 70%)", border: `2px solid ${sc.men}44`, opacity: 1 - toDetail }} />
              <div style={{ transform: `translateY(${(1 - drop) * -320}px)` }}>
                <Product src={`${REF}/m01-side.png`} width={w} x={cx} floorY={floorY} ry={orbit} />
              </div>
            </div>
          )}
          {/* 뒤축 컷 */}
          {inHeel && (
            <div style={{ opacity: heelP, transform: `translateX(${(1 - heelP) * 120}px)` }}>
              <Product src={`${REF}/m01-heel.png`} width={hw} x={1000} floorY={830} />
            </div>
          )}
        </div>

        {/* 머리말 (디테일 단계에선 작게 비켜남) */}
        <div style={{ opacity: inHeel ? 0.9 : 1 - 0.75 * toDetail, transform: `scale(${1 - 0.35 * toDetail})`, transformOrigin: "0% 0%" }}>
          <DexHeader f={f} no="M01" brand="MAISON MARGIELA" model="Replica" ko="마르지엘라 레플리카" tint={sc.gold} />
        </div>

        {/* 디테일: 말하는 순서대로 콜아웃 */}
        {!inDenim && !inHeel && (
          <>
            <Callout f={f - t.leather} x={leather.x} y={leather.y} lx={400} ly={640} label="흰 가죽" sub="white leather" out={t.plain - t.leather + 10} />
            <Callout f={f - t.suede} x={suede.x} y={suede.y} lx={960} ly={210} label="회색 스웨이드" sub="grey suede" out={t.plain - t.suede + 10} />
            <Callout f={f - t.sole} x={sole.x} y={sole.y} lx={1300} ly={872} label="고무 밑창" sub="gum sole" out={t.plain - t.sole + 10} />
            {f >= t.plain && (
              <div style={{ position: "absolute", left: 0, right: 0, top: 170, textAlign: "center", opacity: lerp(f, t.plain + 6, t.plain + 16, 0, 1) * (1 - lerp(f, t.denim - 8, t.denim, 0, 1)) }}>
                <span style={{ fontFamily: scFont.serif, fontStyle: "italic", fontWeight: 600, fontSize: 110, color: sc.cream }}>Simple.</span>
              </div>
            )}
          </>
        )}

        {/* 코디: 청바지 | 슬랙스 반반 */}
        {inDenim && (
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 1080, overflow: "hidden", background: "#FFFFFF", transform: `translateX(${(1 - denimP) * -960}px)`, borderRight: `3px solid ${sc.gold}` }}>
              <Img src={staticFile(`${REF}/m01-worn.jpg`)} style={{ position: "absolute", width: 1500, left: (960 - 1500) / 2 - 40, top: Math.max(-2780, -2600 - (f - t.denim) * 2.2), maxWidth: "none" }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.15), rgba(0,0,0,0.45))" }} />
              <Chip x={60} y={110} label="청바지" en="with denim" ok />
            </div>
            <div style={{ position: "absolute", left: 960, top: 0, width: 960, height: 1080, overflow: "hidden", transform: `translateX(${(1 - denimP) * 960}px)`, background: "linear-gradient(160deg, #3A3B3F, #232427)" }}>
              {/* 울 슬랙스 원단 결 (그래픽) */}
              <div style={{ position: "absolute", inset: 0, opacity: 0.25, background: "repeating-linear-gradient(115deg, rgba(255,255,255,0.08) 0 2px, transparent 2px 7px)" }} />
              <Product src={`${REF}/m01-side.png`} width={680} x={500} floorY={900} reflect={false} />
              <svg width={960} height={1080} style={{ position: "absolute", inset: 0 }}>
                <defs>
                  <linearGradient id="slk" x1="0" x2="1">
                    <stop offset="0" stopColor="#2A2B2F" />
                    <stop offset="0.5" stopColor="#4A4C52" />
                    <stop offset="1" stopColor="#2A2B2F" />
                  </linearGradient>
                </defs>
                <path d="M250,-10 L530,-10 L520,700 Q400,724 236,700 Z" fill="url(#slk)" />
                <path d="M392,-10 L388,708" stroke="rgba(255,255,255,0.18)" strokeWidth={3} />
                <path d="M236,700 Q400,724 520,700" stroke="#1E1F22" strokeWidth={6} fill="none" />
              </svg>
              <Chip x={60} y={110} label="슬랙스" en="with slacks" ok />
              <div style={{ position: "absolute", left: 60, top: 250, fontFamily: scFont.ko, fontSize: 22, color: "rgba(237,230,218,0.55)" }}>※ 코디 그래픽</div>
            </div>
          </div>
        )}

        {/* 뒤축: 로고 대신 작은 스티치 */}
        {inHeel && (
          <>
            <Magnifier f={f - t.heel - 12} src={`${REF}/m01-heel.png`} imgW={1800} imgH={1114} boxX={hx} boxY={hy} boxW={hw} fx={0.278} fy={0.117} cx={360} cy={560} r={170} zoom={3.4} />
            {f >= t.heel + 24 && (
              <div style={{ position: "absolute", left: 170, top: 750, width: 380, textAlign: "center", opacity: lerp(f, t.heel + 24, t.heel + 34, 0, 1) }}>
                <div style={{ fontFamily: scFont.ko, fontWeight: 800, fontSize: 36, color: sc.cream }}>큰 로고 대신</div>
                <div style={{ fontFamily: scFont.ko, fontWeight: 600, fontSize: 30, color: sc.gold }}>뒤축의 작은 흰 스티치</div>
              </div>
            )}
            {f >= t.everyday && (
              <div style={{ position: "absolute", right: 70, top: 300, textAlign: "right", opacity: lerp(f, t.everyday, t.everyday + 12, 0, 1), transform: `translateY(${lerp(f, t.everyday, t.everyday + 16, 20, 0)}px)` }}>
                <div style={{ fontFamily: scFont.serif, fontStyle: "italic", fontWeight: 600, fontSize: 104, color: sc.cream }}>Everyday.</div>
                <div style={{ fontFamily: scFont.ko, fontWeight: 700, fontSize: 36, color: sc.gold }}>매일 신기 좋은 신발</div>
              </div>
            )}
            <CollectStamp f={f - t.collect} no="M01" x={1630} y={700} />
          </>
        )}

        <DexBoard f={f - 18} filled={f >= t.collect + 14 ? 1 : 0} flashAt={t.collect + 14 - 18} />
      </Studio>
      <SourceTag>{inDenim ? "착용 사진: SSENSE · 오른쪽은 코디 그래픽" : "제품 사진: SSENSE"}</SourceTag>
    </AbsoluteFill>
  );
};

const Chip: React.FC<{ x: number; y: number; label: string; en: string; ok?: boolean }> = ({ x, y, label, en, ok }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 16, background: "rgba(14,14,15,0.8)", border: `2px solid ${sc.gold}`, borderRadius: 16, padding: "12px 26px" }}>
    {ok && <span style={{ fontSize: 40, color: sc.ok, fontWeight: 900, fontFamily: scFont.ko }}>✓</span>}
    <div>
      <div style={{ fontFamily: scFont.ko, fontWeight: 800, fontSize: 48, color: sc.cream, lineHeight: 1.1 }}>{label}</div>
      <div style={{ fontFamily: scFont.serif, fontStyle: "italic", fontSize: 26, color: sc.gold }}>{en}</div>
    </div>
  </div>
);

/* ───────────────────────── 효과음 ───────────────────────── */
const Sfx: React.FC<{ sec: number; name: string; vol?: number }> = ({ sec, name, vol = 0.22 }) => (
  <Sequence from={Math.max(0, Math.round(sec * FPS))} durationInFrames={60} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
  </Sequence>
);

/* ───────────────────────── 영상 ───────────────────────── */
const Body: React.FC<{ endSec: number }> = ({ endSec }) => {
  const frame = useCurrentFrame();
  const cues = React.useContext(CueCtx);
  const s = {
    o2: useCueSec("몇 년이 지나도"),
    sandal: useWordSec("심플한 디자인 하나로", "샌들"),
    o3: useCueSec("그렇다면 사람들은"),
    o4: useCueSec("오늘은 남자와 여자들이"),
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
  const F = (x: number) => Math.round(x * FPS);
  const seq = (from: number, to: number, el: (f: number, len: number) => React.ReactNode) => {
    const a = F(from);
    const len = F(to) - a;
    const f = frame - a;
    if (f < 0 || f >= len) return null;
    return el(f, len);
  };
  const cue = cues.find((c) => frame / FPS >= c.start && frame / FPS < c.end && c.start < endSec);
  const capF = useSince(cue?.start ?? 0);
  const rel = (x: number) => F(x - s.m01);
  return (
    <AbsoluteFill style={{ background: sc.bg }}>
      {seq(0, s.o2 + 0.2, (f, len) => <O1Boutique f={f} len={len} />)}
      {seq(s.o2, s.o3 + 0.2, (f, len) => <O2SneakerToSandal f={f} len={len} swapAt={F(s.sandal - s.o2)} />)}
      {seq(s.o3, s.o5 + 0.2, (f, len) => <O3O4Grid f={f} len={len} splitAt={F(s.o4 - s.o3)} />)}
      {seq(s.o5, s.o6 + 0.15, (f, len) => <O5CareTeaser f={f} len={len} />)}
      {seq(s.o6, s.m01 + 0.1, (f, len) => <O6Title f={f} len={len} />)}
      {seq(s.m01, endSec, (f, len) => (
        <M01
          f={f}
          len={len}
          t={{
            detail: rel(s.detail),
            leather: rel(s.leather),
            suede: rel(s.suede),
            sole: rel(s.sole),
            plain: rel(s.plain),
            denim: rel(s.denim),
            heel: rel(s.heel),
            everyday: rel(s.everyday),
            collect: rel(s.everyday + 1.5),
          }}
        />
      ))}
      {cue && <ScCaption text={cue.text} f={capF} />}

      {/* 효과음 */}
      {[s.o2, s.o3, s.o5, s.m01, s.denim, s.heel].map((x, i) => (
        <Sfx key={`w${i}`} sec={x - 0.12} name="whoosh" vol={0.16} />
      ))}
      {[0.73, 1.33, 1.93].map((x, i) => (
        <Sfx key={`p${i}`} sec={x} name="pop" vol={0.14} />
      ))}
      <Sfx sec={s.sandal - 0.1} name="sparkle" vol={0.16} />
      <Sfx sec={s.o4 + 0.6} name="whoosh" vol={0.12} />
      <Sfx sec={s.m01 - 0.5} name="rise" vol={0.12} />
      {[s.leather, s.suede, s.sole].map((x, i) => (
        <Sfx key={`c${i}`} sec={x} name="click" vol={0.16} />
      ))}
      <Sfx sec={s.everyday + 1.5} name="stamp" vol={0.24} />
      <Sfx sec={s.everyday + 1.97} name="ding" vol={0.14} />
    </AbsoluteFill>
  );
};

export const Shoe01Video: React.FC<Shoe01Props> = ({ audio, bgm, cues = [], endSec = 9999, look = "pop" }) => {
  const { durationInFrames, fps } = useVideoConfig();
  const total = durationInFrames / fps;
  return (
    <CueCtx.Provider value={cues}>
      {look === "pop" ? <BodyPop endSec={Math.min(endSec, total)} /> : <Body endSec={Math.min(endSec, total)} />}
      {audio && <Audio src={staticFile(audio)} volume={(f) => Math.min(1, Math.max(0, (total - f / fps) / 0.55))} />}
      {bgm && (
        <Audio
          src={staticFile(bgm)}
          loop
          volume={(f) => {
            const t = f / fps;
            const speaking = cues.some((c) => t >= c.start - 0.3 && t <= c.end + 0.3);
            return (speaking ? 0.1 : 0.2) * Math.min(1, t / 1.2) * Math.min(1, Math.max(0, (total - t) / 1.2));
          }}
        />
      )}
    </CueCtx.Provider>
  );
};

export const calcShoe01: CalculateMetadataFunction<Shoe01Props> = async ({ props }) => {
  const cues = parseSrt(await fetch(staticFile(props.srt)).then((r) => r.text()));
  const end = props.endSec ?? (cues.length ? cues[cues.length - 1].end + 2 : 10);
  return { durationInFrames: Math.ceil(end * FPS), fps: FPS, props: { ...props, cues } };
};
