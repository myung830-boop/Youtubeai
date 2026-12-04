import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { lerp } from "./kit";
import { BigStamp, ColorFlash, Drench, HandArrow, Halftone, Marquee, Paper, Scribble, Sticker, Tape, beatPulse, pop, popFont } from "./pop";
import { GarmentArt, Garment, IllId, IllProps, Illust } from "./Illust";

/**
 * V03 '팝 도감' 장면 부품 — 20켤레에 공통으로 쓰는 틀
 *  Intro(등장) · Hero(제품 + 스티커) · Zoom(말하는 부위마다 확대) · Outfit(코디 카드) · TypeSlam(큰 글자)
 */
export const FPS = 30;
export const REF = "shoe01/ref";
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ───────── 신발 그림 정보 ───────── */
export type Art =
  | { kind: "cut"; src: string; ar: number; credit: string }
  | { kind: "photo"; src: string; ar: number; credit: string }
  | { kind: "ill"; id: IllId; ar: number; credit: string };
export const cut = (src: string, ar: number, credit: string): Art => ({ kind: "cut", src: `${REF}/${src}`, ar, credit });
export const photo = (src: string, ar: number, credit: string): Art => ({ kind: "photo", src: `${REF}/${src}`, ar, credit });
export const ill = (id: IllId): Art => ({ kind: "ill", id, ar: 2, credit: "✏️ 일러스트 (실제 제품과 다를 수 있음)" });
export const creditText = (a: Art) => (a.kind === "ill" ? a.credit : `제품 사진: ${a.credit}`);

/** 화면 위 배치 (왼쪽 위 x,y + 폭 w) */
export type Lay = { x: number; y: number; w: number; h: number; p: (nx: number, ny: number) => [number, number] };
/** 가운데 (cx,cy)에 최대 maxW×maxH 안에 맞춰 놓기 */
export const lay = (art: Art, cx: number, cy: number, maxW: number, maxH = 640): Lay => {
  const w = Math.min(maxW, maxH * art.ar);
  const h = w / art.ar;
  const x = cx - w / 2;
  const y = cy - h / 2;
  return { x, y, w, h, p: (nx, ny) => [x + nx * w, y + ny * h] };
};

/** 신발 그림 (사진 카드면 흰 테두리 + 테이프) */
export const ArtBox: React.FC<{ art: Art; L: Lay; ill?: IllProps; style?: React.CSSProperties; shadow?: string; tape?: boolean; white?: boolean }> = ({ art, L, ill: ip, style, shadow = "rgba(0,0,0,0.32)", tape = true, white }) => {
  if (art.kind === "photo") {
    return (
      <div style={{ position: "absolute", left: L.x, top: L.y, width: L.w, height: L.h, ...style }}>
        <div style={{ position: "absolute", inset: -16, background: pop.white, boxShadow: `16px 20px 0 ${shadow}` }} />
        <Img src={staticFile(art.src)} style={{ position: "absolute", inset: 0, width: L.w, height: L.h, objectFit: "cover" }} />
        {tape && (
          <>
            <Tape x={30} y={-6} rot={-30} w={170} />
            <Tape x={L.w - 30} y={L.h + 6} rot={-30} w={170} />
          </>
        )}
      </div>
    );
  }
  const stroke = white ? "drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) " : "";
  if (art.kind === "ill") {
    return (
      <div style={{ position: "absolute", left: L.x, top: L.y, width: L.w, height: L.h, filter: stroke || undefined, ...style }}>
        <Illust id={art.id} w={L.w} shadow={shadow} {...ip} />
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", left: L.x, top: L.y, width: L.w, height: L.h, ...style }}>
      <Img src={staticFile(art.src)} style={{ width: "100%", height: "100%", display: "block", filter: `${stroke}drop-shadow(${L.w * 0.02}px ${L.w * 0.028}px 0 ${shadow})` }} />
    </div>
  );
};

/** 박자마다 살짝 튀는 화면 */
export const Punch: React.FC<{ amt?: number; children: React.ReactNode }> = ({ amt = 0.018, children }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ transform: `scale(${1 + amt * beatPulse(frame)})` }}>{children}</AbsoluteFill>;
};

/** 오려 붙인 작은 신발 (도감판·궤도용) */
export const Thumb: React.FC<{ art: Art; cx: number; cy: number; w: number; rot?: number; scale?: number }> = ({ art, cx, cy, w, rot = 0, scale = 1 }) => {
  const L = lay(art, cx, cy, w, w * 0.8);
  return <ArtBox art={art} L={L} white tape={false} shadow="rgba(0,0,0,0.3)" style={{ transform: `rotate(${rot}deg) scale(${scale})` }} />;
};

/* ───────── 돋보기 ───────── */
export const Magnifier: React.FC<{ f: number; art: Art; L: Lay; nx: number; ny: number; x: number; y: number; r?: number; z?: number; ill?: IllProps; arrow?: boolean; c?: string }> = ({ f, art, L, nx, ny, x, y, r = 170, z = 3, ill: ip, arrow = true, c = pop.red }) => {
  if (f < 0) return null;
  const mp = spring({ frame: f, fps: FPS, config: { damping: 10, stiffness: 160 } });
  const [px, py] = L.p(nx, ny);
  const big: Lay = { x: r - nx * L.w * z, y: r - ny * L.h * z, w: L.w * z, h: L.h * z, p: () => [0, 0] };
  const dx = px - x;
  const dy = py - y;
  const dd = Math.hypot(dx, dy) || 1;
  return (
    <>
      {arrow && <HandArrow f={f - 6} x1={x + (dx / dd) * (r + 14)} y1={y + (dy / dd) * (r + 14)} x2={px - (dx / dd) * 26} y2={py - (dy / dd) * 26} c={c} bend={0.15} />}
      <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", overflow: "hidden", border: `10px solid ${pop.white}`, outline: `4px solid ${pop.ink}`, boxShadow: "12px 14px 0 rgba(0,0,0,0.3)", transform: `scale(${mp})`, background: "#EEE" }}>
        <ArtBox art={art} L={big} ill={ip} tape={false} shadow="rgba(0,0,0,0)" style={art.kind === "photo" ? {} : {}} />
      </div>
    </>
  );
};

/* ───────── ① 등장: 신발 색 배경 + 흐르는 모델명 + 번호 ───────── */
export const Intro: React.FC<{ f: number; no: number; brand: string; ko: string; en: string; c: string; mq: string; mqc?: string; art: Art; calm?: boolean; numC?: string; ill?: IllProps }> = ({ f, no, brand, ko, en, c, mq, mqc = "rgba(0,0,0,0.55)", art, calm, numC = pop.ink, ill: ip }) => {
  const sp = spring({ frame: f - 2, fps: FPS, config: calm ? { damping: 30, stiffness: 40 } : { damping: 10, stiffness: 120 } });
  const float = Math.sin(f / (calm ? 22 : 10)) * (calm ? 6 : 12);
  const num = calm ? lerp(f, 4, 24, 0, 1) : interpolate(f, [6, 10, 13, 16], [3, 0.9, 1.06, 1], CL);
  const L = lay(art, 1040, 560 + float, art.kind === "photo" ? 900 : 1200, art.kind === "photo" ? 600 : 640);
  const sp2 = calm ? 2 : 8;
  const body = (
    <>
      <Marquee text={mq} y={60} size={300} speed={sp2} color={mqc} outline rot={-6} />
      <Marquee text={mq} y={370} size={300} speed={-sp2 * 0.75} color="rgba(255,255,255,0.5)" rot={-6} />
      <Marquee text={mq} y={680} size={300} speed={sp2} color={mqc} outline rot={-6} />
      <ArtBox
        art={art}
        L={L}
        ill={ip}
        shadow="rgba(0,0,0,0.3)"
        style={{ transform: calm ? `scale(${0.92 + 0.08 * sp}) translateY(${(1 - sp) * 40}px)` : `rotate(${(1 - sp) * -40 - 3}deg) scale(${0.2 + 0.8 * sp})`, opacity: calm ? sp : 1 }}
      />
    </>
  );
  return (
    <Drench c={c} light="rgba(255,255,255,0.35)">
      {calm ? <AbsoluteFill>{body}</AbsoluteFill> : <Punch>{body}</Punch>}
      {f >= 4 && (
        <div style={{ position: "absolute", left: 70, top: 40, transform: calm ? `translateY(${(1 - num) * 30}px)` : `scale(${num}) rotate(-6deg)`, opacity: calm ? num : 1, transformOrigin: "20% 40%" }}>
          <span style={{ fontFamily: popFont.serif, fontStyle: "italic", fontWeight: 600, fontSize: 90, color: numC }}>No.</span>
          <span style={{ fontFamily: popFont.display, fontSize: 300, lineHeight: 1, color: numC, textShadow: "12px 12px 0 rgba(255,255,255,0.6)" }}>{String(no).padStart(2, "0")}</span>
        </div>
      )}
      <Sticker f={f - (calm ? 18 : 12)} x={110} y={760} anchor="left" rot={-4} bg={pop.ink} fg={pop.paper} size={44}>
        {brand}
      </Sticker>
      <Sticker f={f - (calm ? 26 : 18)} x={130} y={868} anchor="left" rot={3} bg={pop.white} size={60} sub={en}>
        {ko}
      </Sticker>
    </Drench>
  );
};

/* ───────── ② 제품 + 카메라 (스티커는 바깥 레이어에서) ───────── */
export type Cam = "push" | "pull" | "low" | "high" | "orbit" | "driftL" | "driftR" | "dutch" | "still" | "tiltDown";
export const camTf = (cam: Cam, f: number, d: number) => {
  const t = Math.min(1, f / Math.max(1, d));
  switch (cam) {
    case "push":
      return `scale(${1 + 0.1 * t})`;
    case "pull":
      return `scale(${1.12 - 0.12 * t})`;
    case "low":
      return `perspective(1600px) rotateX(${16 - 4 * t}deg) scale(${1.06 + 0.04 * t}) translateY(${-20 * t}px)`;
    case "high":
      return `perspective(1600px) rotateX(${-18 + 4 * t}deg) scale(${0.96 + 0.04 * t})`;
    case "orbit":
      return `perspective(1800px) rotateY(${-16 + 32 * t}deg)`;
    case "driftL":
      return `translateX(${60 - 120 * t}px) scale(1.04)`;
    case "driftR":
      return `translateX(${-60 + 120 * t}px) scale(1.04)`;
    case "dutch":
      return `rotate(${-5 + 2 * t}deg) scale(${1.05 + 0.04 * t})`;
    case "tiltDown":
      return `translateY(${-30 * t}px)`;
    default:
      return "none";
  }
};

export const Hero: React.FC<{
  f: number;
  d: number;
  bg: string;
  art?: Art;
  L?: Lay;
  cam?: Cam;
  mq?: string;
  mqc?: string;
  mqY?: number[];
  ill?: IllProps;
  enter?: "spin" | "up" | "left" | "right" | "drop" | "none";
  halftone?: string;
  calm?: boolean;
  under?: React.ReactNode;
  children?: React.ReactNode;
  white?: boolean;
}> = ({ f, d, bg, art, L, cam = "push", mq, mqc = "rgba(0,0,0,0.5)", mqY = [70, 740], ill: ip, enter = "up", halftone, calm, under, children, white }) => {
  const sp = spring({ frame: f, fps: FPS, config: calm ? { damping: 30, stiffness: 50 } : { damping: 12, stiffness: 130 } });
  const en =
    enter === "spin"
      ? `rotate(${(1 - sp) * -30}deg) scale(${0.3 + 0.7 * sp})`
      : enter === "up"
        ? `translateY(${(1 - sp) * 700}px)`
        : enter === "left"
          ? `translateX(${(1 - sp) * -1300}px)`
          : enter === "right"
            ? `translateX(${(1 - sp) * 1300}px)`
            : enter === "drop"
              ? `translateY(${(1 - sp) * -800}px)`
              : "none";
  const inner = (
    <>
      {halftone && <Halftone x={1000} y={520} w={900} h={560} c={halftone} size={24} opacity={0.8} />}
      {halftone && <Halftone x={-80} y={-40} w={760} h={460} c={halftone} size={20} opacity={0.5} />}
      {mq && mqY.map((y, i) => <Marquee key={i} text={mq} y={y} size={240} speed={(calm ? 2 : 7) * (i % 2 ? -1 : 1)} color={mqc} outline={i % 2 === 0} rot={-4} />)}
      {under}
      <AbsoluteFill style={{ transform: camTf(cam, f, d) }}>{art && L && <ArtBox art={art} L={L} ill={ip} white={white} style={{ transform: en }} />}</AbsoluteFill>
    </>
  );
  const content = calm ? <AbsoluteFill>{inner}</AbsoluteFill> : <Punch>{inner}</Punch>;
  return (
    <>
      {bg === "paper" ? <Paper>{content}</Paper> : <Drench c={bg}>{content}</Drench>}
      {children}
      {!calm && <ColorFlash f={f} c={pop.white} dur={3} />}
    </>
  );
};

/* ───────── ③ 말하는 부위마다 확대 (1/3 → 2/3 → 3/3) ───────── */
export type ZPt = { at: number; nx: number; ny: number; label: string; sub?: string; c?: string; z?: number };
export const Zoom: React.FC<{ f: number; art: Art; pts: ZPt[]; after?: number; afterNode?: (lf: number) => React.ReactNode; ill?: IllProps; bg?: string; hl?: string }> = ({ f, art, pts, after, afterNode, ill: ip, bg = "paper", hl = pop.cobalt }) => {
  const L = lay(art, 960, 540, 1300, 700);
  const done = after !== undefined && f >= after;
  let idx = -1;
  pts.forEach((q, i) => {
    if (f >= q.at) idx = i;
  });
  const cur = !done && idx >= 0 ? pts[idx] : null;
  const lf = cur ? f - cur.at : done ? f - (after as number) : f;
  const push = 1 + lf * 0.0016;
  const cx = 860;
  const cy = 500;
  const [px, py] = cur ? L.p(cur.nx, cur.ny) : [960, 540];
  const z = cur?.z ?? 1.9;
  const tr = cur ? `translate(${cx - px}px, ${cy - py}px) scale(${z * push})` : `scale(${0.92 + lf * 0.001})`;
  const origin = cur ? `${px}px ${py}px` : "50% 50%";
  const inner = (
    <>
      <Halftone x={1100} y={560} w={820} h={520} c={hl} size={24} opacity={0.7} />
      <Halftone x={-80} y={-40} w={700} h={460} c={hl} size={20} opacity={0.4} />
      <div style={{ position: "absolute", inset: 0, transformOrigin: origin, transform: tr }}>
        <ArtBox art={art} L={L} ill={ip} shadow="rgba(0,0,0,0.14)" tape={false} />
      </div>
      {cur && (
        <>
          <Scribble f={lf - 2} x={cx} y={cy} rx={150} ry={110} c={pop.red} w={11} />
          <HandArrow f={lf - 6} x1={1370} y1={310} x2={cx + 150} y2={cy - 70} c={pop.ink} />
          <Sticker f={lf - 8} x={1440} y={250} rot={idx % 2 ? 5 : -5} bg={cur.c ?? pop.white} size={76} sub={cur.sub}>
            {cur.label}
          </Sticker>
          {pts.length > 1 && (
            <div style={{ position: "absolute", left: 70, top: 64, fontFamily: popFont.display, fontSize: 64, color: pop.ink }}>
              {idx + 1}
              <span style={{ opacity: 0.35 }}>/{pts.length}</span>
            </div>
          )}
        </>
      )}
      {done && afterNode && afterNode(lf)}
      <ColorFlash f={lf} c={pop.white} dur={3} />
    </>
  );
  return bg === "paper" ? <Paper>{inner}</Paper> : <Drench c={bg}>{inner}</Drench>;
};

/* ───────── ④ 코디 카드 ───────── */
export type OCard = { g: Garment; label: string; at: number; bg?: string; tag?: string };
export const OutfitCard: React.FC<{ g: Garment; art: Art; x: number; y: number; w?: number; h?: number; rot?: number; f: number; bg?: string; ill?: IllProps }> = ({ g, art, x, y, w = 600, h = 620, rot = 0, f, bg = pop.concrete, ill: ip }) => {
  const a = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 140 } });
  const shoeW = art.kind === "photo" ? 0 : Math.min(330, 150 * art.ar);
  const SL = lay(art, w / 2 + 40, h - 78, shoeW, 150);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg) translateY(${(1 - a) * 1000}px)` }}>
      <div style={{ position: "absolute", inset: -14, background: pop.white, boxShadow: "14px 16px 0 rgba(0,0,0,0.3)" }} />
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: bg }}>
        <svg width={w} height={h} viewBox="0 0 600 620" preserveAspectRatio="xMidYMax slice" style={{ position: "absolute", inset: 0 }}>
          <GarmentArt g={g} />
        </svg>
        {art.kind !== "photo" && <ArtBox art={art} L={SL} ill={ip} shadow="rgba(0,0,0,0.2)" />}
        <div style={{ position: "absolute", right: 14, top: 10, fontFamily: popFont.ko, fontWeight: 600, fontSize: 22, color: pop.ink, opacity: 0.6 }}>※ 코디 그래픽</div>
      </div>
      {art.kind === "photo" && (
        <div style={{ position: "absolute", right: -40, bottom: -30, width: 250, height: 250 / art.ar, transform: "rotate(6deg)" }}>
          <div style={{ position: "absolute", inset: -10, background: pop.white, boxShadow: "8px 10px 0 rgba(0,0,0,0.3)" }} />
          <Img src={staticFile(art.src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      )}
      <Tape x={w / 2} y={-14} rot={3} w={220} />
    </div>
  );
};

export const Outfit: React.FC<{ f: number; c: string; art: Art; cards: OCard[]; mq?: string; ill?: IllProps; calm?: boolean }> = ({ f, c, art, cards, mq = "STYLE IT", ill: ip, calm }) => {
  const two = cards.length > 1;
  const pos = two
    ? [
        { x: 170, y: 120, rot: -4, sx: 300, sy: 160, srot: -8 },
        { x: 1080, y: 150, rot: 3, sx: 1600, sy: 830, srot: 7 },
      ]
    : [{ x: 660, y: 130, rot: -3, sx: 560, sy: 170, srot: -8 }];
  return (
    <Drench c={c}>
      <Punch amt={calm ? 0 : 0.018}>
        <Marquee text={mq} y={760} size={280} speed={calm ? -2 : -8} color="rgba(0,0,0,0.5)" outline />
        <Marquee text={mq} y={-30} size={200} speed={calm ? 2 : 6} color="rgba(255,255,255,0.45)" />
        {cards.map((cd, i) => (
          <OutfitCard key={i} g={cd.g} art={art} x={pos[i].x} y={pos[i].y} rot={pos[i].rot} f={f - Math.max(0, cd.at - 10)} bg={cd.bg} ill={ip} />
        ))}
      </Punch>
      {cards.map((cd, i) => (
        <Sticker key={i} f={f - cd.at} x={pos[i].sx} y={pos[i].sy} rot={pos[i].srot} bg={i ? pop.ink : pop.white} fg={i ? pop.white : pop.ink} size={70}>
          ✓ {cd.label}
        </Sticker>
      ))}
      {!calm && <ColorFlash f={f} c={pop.white} dur={3} />}
    </Drench>
  );
};

/* ───────── ⑤ 큰 글자 쾅 ───────── */
export type TLine = { at: number; text: string; c?: string; size?: number; rot?: number; x?: number; y?: number; font?: "ko" | "display" | "serif" };
export const TypeSlam: React.FC<{ f: number; lines: TLine[] }> = ({ f, lines }) => (
  <>
    {lines.map((l, i) => {
      const lf = f - l.at;
      if (lf < 0) return null;
      const s = interpolate(lf, [0, 4, 7, 10], [2.4, 0.92, 1.05, 1], CL);
      const font = l.font === "display" ? popFont.display : l.font === "serif" ? popFont.serif : popFont.ko;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: l.x ?? 0,
            right: l.x === undefined ? 0 : undefined,
            top: l.y ?? 300 + i * 200,
            textAlign: l.x === undefined ? "center" : "left",
            fontFamily: font,
            fontStyle: l.font === "serif" ? "italic" : undefined,
            fontWeight: 800,
            fontSize: l.size ?? 150,
            lineHeight: 1.05,
            letterSpacing: l.font === "display" ? "0.02em" : "-0.05em",
            color: l.c ?? pop.ink,
            whiteSpace: "nowrap",
            transform: `scale(${s}) rotate(${l.rot ?? 0}deg)`,
            opacity: lerp(lf, 0, 2, 0, 1),
            textShadow: "8px 9px 0 rgba(0,0,0,0.18)",
          }}
        >
          {l.text}
        </div>
      );
    })}
  </>
);

/* ───────── 바깥 레이어: 스티커·동그라미·화살표·도장 (효과음 자동) ───────── */
export type OSticker = { at: number; x: number; y: number; text: string; sub?: string; bg?: string; fg?: string; size?: number; rot?: number; anchor?: "center" | "left" | "right" };
export type OScrib = { at: number; x: number; y: number; rx: number; ry: number; c?: string };
export type OArrow = { at: number; x1: number; y1: number; x2: number; y2: number; c?: string; bend?: number };
export type OStamp = { at: number; x: number; y: number; text: string; sub?: string; c?: string; size?: number; rot?: number };
export const Overlays: React.FC<{ f: number; st?: OSticker[]; sc?: OScrib[]; ar?: OArrow[]; sp?: OStamp[] }> = ({ f, st = [], sc = [], ar = [], sp = [] }) => (
  <>
    {sc.map((s, i) => (
      <Scribble key={`c${i}`} f={f - s.at} x={s.x} y={s.y} rx={s.rx} ry={s.ry} c={s.c ?? pop.red} w={10} />
    ))}
    {ar.map((a, i) => (
      <HandArrow key={`a${i}`} f={f - a.at} x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} c={a.c ?? pop.ink} bend={a.bend ?? 0.25} />
    ))}
    {st.map((s, i) => (
      <Sticker key={`s${i}`} f={f - s.at} x={s.x} y={s.y} rot={s.rot ?? (i % 2 ? 5 : -5)} bg={s.bg ?? pop.white} fg={s.fg ?? pop.ink} size={s.size ?? 60} sub={s.sub} anchor={s.anchor}>
        {s.text}
      </Sticker>
    ))}
    {sp.map((s, i) => (
      <BigStamp key={`p${i}`} f={f - s.at} x={s.x} y={s.y} text={s.text} sub={s.sub} c={s.c ?? pop.red} size={s.size ?? 140} rot={s.rot ?? -10} />
    ))}
  </>
);

/* ───────── 솔 (관리 장면) ───────── */
export const Brush: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => (
  <svg width={360} height={200} viewBox="0 0 360 200" style={{ position: "absolute", left: x - 180, top: y - 170, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: "50% 85%", filter: "drop-shadow(10px 12px 0 rgba(0,0,0,0.25))" }}>
    <rect x={40} y={40} width={280} height={86} rx={40} fill="#B98654" stroke={pop.ink} strokeWidth={5} />
    <rect x={56} y={48} width={250} height={24} rx={12} fill="#D3A06C" opacity={0.8} />
    {Array.from({ length: 26 }, (_, i) => (
      <line key={i} x1={58 + i * 9.6} y1={126} x2={56 + i * 9.6 + ((i % 3) - 1) * 2} y2={186} stroke="#F1E6D0" strokeWidth={6} strokeLinecap="round" />
    ))}
  </svg>
);

/** 예시 그래픽 표기 */
export const ExampleTag: React.FC<{ text?: string }> = ({ text = "※ 예시 그래픽" }) => (
  <div style={{ position: "absolute", left: 40, top: 30, fontFamily: popFont.ko, fontWeight: 700, fontSize: 26, color: pop.ink, background: "rgba(255,255,255,0.85)", border: `3px solid ${pop.ink}`, borderRadius: 20, padding: "4px 16px" }}>{text}</div>
);
