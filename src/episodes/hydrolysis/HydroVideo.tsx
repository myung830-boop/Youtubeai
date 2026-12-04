import React from "react";
import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { Cue, parseSrt } from "../../lib/srt";

/**
 * 운동화 가수분해 — 흰 스튜디오 톤 실사(Higgsfield MAGI-2) + 그래픽.
 * 장면 시간은 녹음 기준 초(자막·무음 구간으로 확인). 인트로 없음.
 * 클립(public/hydrolysis/clips/SXX.mp4)이 없으면 첫 프레임(frames/SXX.jpg)을 천천히 확대해서 대신 보여줌.
 */

const FPS = 30;
const C = {
  ink: "#1F2328",
  sub: "#5B6470",
  red: "#C8102E",
  water: "#0EA5E9",
  ok: "#16A34A",
  warn: "#F59E0B",
  paper: "#FFFFFF",
  line: "#E5E7EB",
  foam: "#F2E6C4",
};
const FONT = "Pretendard, sans-serif";
const P = (f: string) => staticFile(`hydrolysis/${f}`);

export type HydroProps = { audio: string; srt: string; bgm?: string; cues?: Cue[]; clips?: Record<string, number> };

export const calcHydro: CalculateMetadataFunction<HydroProps> = async ({ props }) => {
  const cues = parseSrt(await fetch(staticFile(props.srt)).then((r) => r.text()));
  let clips: Record<string, number> = {};
  try {
    clips = await fetch(P("clips/clips.json")).then((r) => r.json());
  } catch {
    clips = {};
  }
  const end = COLD_OPEN + cues[cues.length - 1].end + 2.5;
  return { durationInFrames: Math.ceil(end * FPS), props: { ...props, cues, clips } };
};

/* ───────── 공통 ───────── */
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const lerp = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
const useSp = (f: number, damping = 13) => {
  const { fps } = useVideoConfig();
  return spring({ frame: f, fps, config: { damping, stiffness: 170, mass: 0.7 } });
};
const ClipsCtx = React.createContext<Record<string, number>>({});

/** 장면 배경: 클립이 있으면 클립(필요하면 느리게), 없으면 첫 프레임 Ken Burns */
const Shot: React.FC<{ id: string; dur: number; zoom?: [number, number]; origin?: string; blur?: number; img?: string; start?: number; rate?: number; base?: number }> = ({
  id,
  dur,
  zoom = [1.0, 1.08],
  origin = "50% 50%",
  blur = 0,
  img,
  start = 0,
  rate: rateIn,
  base = 1,
}) => {
  const f = useCurrentFrame();
  const clips = React.useContext(ClipsCtx);
  const has = !img && clips[id] !== undefined;
  const clipLen = clips[id] ?? 5.2;
  const rate = rateIn ?? (has ? Math.max(0.55, Math.min(1, (clipLen - start) / Math.max(dur, 0.1))) : 1);
  const s = interpolate(f, [0, dur * FPS], has ? [base, base * 1.03] : zoom, { extrapolateRight: "clamp" });
  const style: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transform: `scale(${s})`,
    transformOrigin: origin,
    filter: blur ? `blur(${blur}px)` : undefined,
  };
  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      {has ? <OffthreadVideo src={P(`clips/${id}.mp4`)} startFrom={Math.round(start * FPS)} playbackRate={rate} muted style={style} /> : <Img src={P(img ?? `frames/${id}.jpg`)} style={style} />}
    </AbsoluteFill>
  );
};

const Pill: React.FC<{ children: React.ReactNode; bg?: string; color?: string; size?: number; style?: React.CSSProperties }> = ({
  children,
  bg = C.paper,
  color = C.ink,
  size = 44,
  style,
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: size * 0.35,
      background: bg,
      color,
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: size,
      padding: `${size * 0.32}px ${size * 0.6}px`,
      borderRadius: size,
      boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
      letterSpacing: -0.5,
      ...style,
    }}
  >
    {children}
  </div>
);

/** 등장 애니메이션 (아래에서 톡) */
const In: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; from?: number; out?: number }> = ({
  at,
  children,
  style,
  from = 40,
  out,
}) => {
  const f = useCurrentFrame() - Math.round(at * FPS);
  const p = useSp(f);
  const g = useCurrentFrame();
  const o = out !== undefined ? lerp(g, out * FPS, out * FPS + 8, 1, 0) : 1;
  if (f < 0) return null;
  return <div style={{ position: "absolute", opacity: Math.min(1, p * 1.5) * o, transform: `translateY(${(1 - p) * from}px) scale(${0.9 + 0.1 * p})`, ...style }}>{children}</div>;
};

/** 챕터 칩 (왼쪽 위) */
const Chip: React.FC<{ n?: string; text: string; at?: number }> = ({ n, text, at = 0.2 }) => (
  <In at={at} style={{ left: 64, top: 56 }} from={-30}>
    <Pill size={36} bg={C.ink} color="#fff">
      {n && <span style={{ background: C.red, borderRadius: 30, padding: "2px 16px" }}>{n}</span>}
      {text}
    </Pill>
  </In>
);

/** 큰 질문 카드 (챕터 시작) */
const QuestionCard: React.FC<{ n: string; q: string; img: string; dur?: number }> = ({ n, q, img, dur = 2.6 }) => {
  const f = useCurrentFrame();
  const p = useSp(f, 14);
  const out = lerp(f, dur * FPS, dur * FPS + 10, 0, 1);
  if (out >= 1) return null;
  return (
    <AbsoluteFill style={{ background: `rgba(255,255,255,${0.9 * (1 - out)})`, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 56, transform: `translateX(${(1 - p) * 300 - out * 1400}px)`, opacity: p }}>
        <Img src={P(img)} style={{ width: 640, height: 360, objectFit: "cover", borderRadius: 28, boxShadow: "0 24px 60px rgba(0,0,0,0.18)" }} />
        <div style={{ fontFamily: FONT, color: C.ink }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: C.red }}>질문 {n}</div>
          <div style={{ fontSize: 92, fontWeight: 900, letterSpacing: -2, lineHeight: 1.1 }}>{q}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 그래픽 ───────── */

/** 온도계 / 물방울 아이콘 (이모지 대신) */
const Icon: React.FC<{ kind: "temp" | "drop"; color: string; size: number }> = ({ kind, color, size }) =>
  kind === "temp" ? (
    <svg width={size * 0.5} height={size} viewBox="0 0 50 100">
      <rect x={17} y={6} width={16} height={64} rx={8} fill="none" stroke={color} strokeWidth={5} />
      <rect x={22} y={30} width={6} height={44} fill={color} />
      <circle cx={25} cy={80} r={14} fill={color} />
    </svg>
  ) : (
    <svg width={size * 0.75} height={size} viewBox="0 0 75 100">
      <path d="M37.5 6 C 20 34, 8 52, 8 66 a 29.5 29.5 0 0 0 59 0 C 67 52, 55 34, 37.5 6 Z" fill={color} />
      <ellipse cx={26} cy={66} rx={6} ry={11} fill="rgba(255,255,255,0.6)" />
    </svg>
  );

/** 구슬 사슬 (가수분해 설명) */
const Chains: React.FC<{ breakAt?: number; tStart?: number }> = ({ breakAt }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const chains = 6;
  const beads = 22;
  const breaks = [5, 11, 16, 8, 14, 3, 18, 10];
  const nBroken = breakAt === undefined ? 0 : Math.max(0, Math.min(breaks.length, Math.floor((t - breakAt) / 0.62) + 1));
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {Array.from({ length: chains }).map((_, c) => {
          const pts = Array.from({ length: beads }).map((__, i) => {
            const x = 260 + i * 66;
            const y = 230 + c * 120 + Math.sin(i * 0.55 + c * 1.3 + t * 0.9) * 46 + Math.cos(i * 0.21 + c) * 30;
            return [x, y] as const;
          });
          const bi = breaks[c] ?? -1;
          const broken = c < nBroken;
          // 두 번째 끊김 (뒤의 사슬들)
          const bi2 = breaks[c + chains] ?? -1;
          const broken2 = c + chains < nBroken;
          const gapShift = (i: number, b: number, isBroken: boolean, sinceSec: number) =>
            isBroken ? (i > b ? Math.min(40, sinceSec * 90) : -Math.min(40, sinceSec * 90)) : 0;
          const since = breakAt === undefined ? 0 : t - breakAt - c * 0.62;
          const since2 = breakAt === undefined ? 0 : t - breakAt - (c + chains) * 0.62;
          return (
            <g key={c}>
              {pts.map(([x, y], i) => {
                if (i === 0) return null;
                const [px, py] = pts[i - 1];
                if ((broken && i === bi + 1) || (broken2 && i === bi2 + 1)) return null;
                const dx = gapShift(i, bi, broken, since) + gapShift(i, bi2, broken2, since2);
                const dpx = gapShift(i - 1, bi, broken, since) + gapShift(i - 1, bi2, broken2, since2);
                return <line key={i} x1={px + dpx} y1={py} x2={x + dx} y2={y} stroke="#D9C58F" strokeWidth={10} strokeLinecap="round" />;
              })}
              {pts.map(([x, y], i) => {
                const dx = gapShift(i, bi, broken, since) + gapShift(i, bi2, broken2, since2);
                return <circle key={i} cx={x + dx} cy={y} r={20} fill={C.foam} stroke="#C9B57E" strokeWidth={3} />;
              })}
              {[{ b: bi, br: broken, s: since }, { b: bi2, br: broken2, s: since2 }].map(({ b, br, s }, k) => {
                if (b < 0 || breakAt === undefined) return null;
                const [x1, y1] = pts[b];
                const [x2, y2] = pts[b + 1];
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2;
                const appear = s + 0.5; // 물 분자가 0.5초 먼저 다가옴
                if (appear < 0) return null;
                const a = Math.min(1, appear / 0.5);
                return (
                  <g key={k} transform={`translate(${mx},${my - 70 * (1 - a) - (br ? 26 : 0)})`} opacity={br ? Math.max(0, 1 - s * 0.6) : a}>
                    <circle r={22} fill={C.water} />
                    <circle cx={-22} cy={-18} r={12} fill="#7DD3FC" />
                    <circle cx={22} cy={-18} r={12} fill="#7DD3FC" />
                    {br && s < 0.35 && <circle r={40 + s * 120} fill="none" stroke={C.water} strokeWidth={4} opacity={1 - s * 2.5} />}
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
      {breakAt !== undefined && nBroken > 0 && (
        <div style={{ position: "absolute", right: 80, top: 70 }}>
          <Pill size={40} bg={C.paper} color={C.ink}>
            <span style={{ color: C.water }}>H₂O</span> 끊어진 결합 <span style={{ color: C.red, minWidth: 40 }}>{nBroken}</span>
          </Pill>
        </div>
      )}
    </AbsoluteFill>
  );
};

/** 반원 습도계 */
const Gauge: React.FC<{ at: number; value: number; label: string; band?: [number, number] }> = ({ at, value, label, band = [40, 50] }) => {
  const f = useCurrentFrame() - at * FPS;
  const p = useSp(f, 16);
  const v = value * Math.min(1, Math.max(0, p));
  const R = 220;
  const ang = (x: number) => Math.PI * (1 - x / 100);
  const pt = (x: number, r = R) => [260 + Math.cos(ang(x)) * r, 260 - Math.sin(ang(x)) * r];
  const arc = (a: number, b: number, r = R) => {
    const [x1, y1] = pt(a, r);
    const [x2, y2] = pt(b, r);
    return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
  };
  if (f < 0) return null;
  const [nx, ny] = pt(v, R - 40);
  return (
    <div style={{ position: "absolute", right: 90, top: 120, background: "rgba(255,255,255,0.94)", borderRadius: 36, padding: "26px 30px 18px", boxShadow: "0 20px 50px rgba(0,0,0,0.15)", opacity: Math.min(1, p * 1.4), transform: `scale(${0.85 + 0.15 * p})` }}>
      <svg width={520} height={290}>
        <path d={arc(0, 100)} stroke={C.line} strokeWidth={34} fill="none" strokeLinecap="round" />
        <path d={arc(band[0], band[1])} stroke={C.ok} strokeWidth={34} fill="none" />
        <line x1={260} y1={260} x2={nx} y2={ny} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <circle cx={260} cy={260} r={16} fill={C.ink} />
      </svg>
      <div style={{ fontFamily: FONT, textAlign: "center", marginTop: -40 }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>{Math.round(v)}%</div>
        <div style={{ fontSize: 34, fontWeight: 700, color: C.sub }}>{label}</div>
      </div>
    </div>
  );
};

/** 크게 X / ✓ 도장 */
const Stamp: React.FC<{ at: number; text: string; ok?: boolean; style?: React.CSSProperties }> = ({ at, text, ok, style }) => {
  const f = useCurrentFrame() - at * FPS;
  const p = useSp(f, 9);
  if (f < 0) return null;
  const col = ok ? C.ok : C.red;
  return (
    <div style={{ position: "absolute", transform: `scale(${2.2 - 1.2 * Math.min(p, 1)}) rotate(-8deg)`, opacity: Math.min(1, p * 2), ...style }}>
      <div style={{ border: `10px solid ${col}`, color: col, fontFamily: FONT, fontWeight: 900, fontSize: 84, padding: "6px 34px", borderRadius: 24, background: "rgba(255,255,255,0.85)" }}>{text}</div>
    </div>
  );
};

/* ───────── 장면 ───────── */
type Scene = { t: number; id: string; render: (dur: number) => React.ReactNode };
const at = (abs: number, base: number) => abs - base; // 장면 안 상대 시간

const SCENES: Scene[] = [
  { t: 0, id: "S01", render: (d) => (<>
    <Sequence durationInFrames={Math.round(2.3 * FPS)}><Shot id="S01" dur={2.3} /></Sequence>
    <Sequence from={Math.round(2.3 * FPS)}><Shot id="S01" dur={d - 2.3} start={2.8} base={1.35} rate={1} origin="50% 60%" /></Sequence>
    <In at={0.5} style={{ left: 0, right: 0, bottom: 200, textAlign: "center" }} out={2.25}><Pill size={58}>₩1,000,000 <span style={{ color: C.red }}>· LIMITED</span></Pill></In>
    <In at={2.35} style={{ left: 0, right: 0, top: 120, textAlign: "center" }}><Pill size={110} style={{ padding: "18px 56px" }}>₩1,000,000</Pill></In>
  </>) },
  { t: 4.54, id: "S02", render: (d) => <Shot id="S02" dur={d} rate={1.5} /> },
  { t: 7.98, id: "S03", render: (d) => {
    const Year = () => { const f = useCurrentFrame(); const y = Math.round(lerp(f, 3, 42, 2016, 2026)); return <Pill size={130} style={{ fontVariantNumeric: "tabular-nums", padding: "14px 50px" }}>{y}</Pill>; };
    return (<><Shot id="S03" dur={d} rate={3} /><In at={0} style={{ left: 0, right: 0, top: 110, textAlign: "center" }} from={0}><Year /></In></>);
  } },
  { t: 9.64, id: "S04", render: (d) => (<>
    <Sequence durationInFrames={Math.round(1.6 * FPS)}><Shot id="S04" dur={1.6} /></Sequence>
    <Sequence from={Math.round(1.6 * FPS)}><Shot id="S04" dur={d - 1.6} start={2.4} base={1.4} rate={0.8} origin="35% 75%" /></Sequence>
  </>) },
  { t: 12.86, id: "S05", render: (d) => <Shot id="S05" dur={d} img={undefined} /> },
  { t: 17.18, id: "S06", render: (d) => <Shot id="S06" dur={d} zoom={[1.06, 1.0]} /> },
  { t: 19.46, id: "S07", render: (d) => (<><Shot id="S07" dur={d} /><Stamp at={0.5} text="범인: 수분 H₂O" style={{ left: 560, top: 380 }} /></>) },
  { t: 21.66, id: "S08", render: () => {
    const cards: Array<[number, string, string]> = [[0, "frames/S08a.jpg", "① 제습제?"], [24.62 - 21.66, "frames/S08b.jpg", "② 진공 포장?"], [27.26 - 21.66, "frames/S08c.jpg", "③ 자주 신기?"]];
    return (
      <AbsoluteFill style={{ background: "#F4F4F5" }}>
        <div style={{ position: "absolute", top: 120, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontSize: 60, fontWeight: 900, color: C.ink }}>무엇이 정답일까?</div>
        {cards.map(([a, img, label], i) => (
          <In key={i} at={a + 0.1} style={{ left: 90 + i * 590, top: 290 }} from={80}>
            <div style={{ width: 560, background: "#fff", borderRadius: 30, overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,0.14)" }}>
              <Img src={P(img)} style={{ width: 560, height: 315, objectFit: "cover" }} />
              <div style={{ fontFamily: FONT, fontSize: 54, fontWeight: 900, color: C.ink, padding: "24px 30px" }}>{label}</div>
            </div>
          </In>
        ))}
      </AbsoluteFill>
    );
  } },
  { t: 30.48, id: "S09", render: (d) => (<>
    <Shot id="S09" dur={d} img="hf/R3.jpg" zoom={[1.0, 1.1]} origin="50% 75%" />
    <In at={1.2} style={{ left: 1180, top: 430 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
        <Pill size={50}>폴리우레탄(PU) 미드솔</Pill>
        <svg width={300} height={420}><line x1={60} y1={0} x2={40} y2={400} stroke={C.ink} strokeWidth={5} /><circle cx={40} cy={400} r={12} fill={C.red} /></svg>
      </div>
    </In>
  </>) },
  { t: 35.2, id: "S10", render: (d) => (<><Shot id="S10" dur={d} /><In at={0.6} style={{ left: 80, top: 80 }}><Pill size={44}>가볍고 · 푹신 · 충격 흡수</Pill></In></>) },
  { t: 39.24, id: "S11", render: (d) => (<><Shot id="S11" dur={d} /><In at={3.4} style={{ left: 80, top: 80 }}><Pill size={48} bg={C.ink} color="#fff">약점: <span style={{ color: "#7DD3FC" }}>수분</span></Pill></In></>) },
  { t: 44.32, id: "S12", render: (d) => <Shot id="S12" dur={d} zoom={[1.0, 1.6]} /> },
  { t: 47.32, id: "S13", render: (d) => (<>
    <Shot id="S13bg" dur={d} blur={6} />
    <AbsoluteFill style={{ background: "rgba(255,255,255,0.55)" }} />
    <Chains />
    <In at={0.4} style={{ left: 80, top: 70 }}><Pill size={44}>얽힌 사슬 = 강도 · 탄성</Pill></In>
  </>) },
  { t: 54.4, id: "S14", render: (d) => (<>
    <Shot id="S13bg" dur={d} blur={6} />
    <AbsoluteFill style={{ background: "rgba(255,255,255,0.6)" }} />
    <Chains breakAt={0.6} />
  </>) },
  { t: 59.88, id: "S15", render: (d) => <Shot id="S15" dur={d} /> },
  { t: 64.16, id: "S16", render: (d) => (<>
    <Shot id="S16" dur={d} img="hf/R4.jpg" zoom={[1.04, 1.12]} blur={3} />
    <AbsoluteFill style={{ background: "rgba(255,255,255,0.78)", alignItems: "center", justifyContent: "center" }}>
      <In at={0.15} style={{ position: "relative" }}>
        <div style={{ fontFamily: FONT, textAlign: "center", color: C.ink }}>
          <div style={{ fontSize: 170, fontWeight: 900, letterSpacing: -4 }}>가수분해</div>
          <div style={{ fontSize: 46, fontWeight: 700, color: C.sub }}>수분 때문에 소재의 화학적 결합이 끊어지는 현상</div>
        </div>
      </In>
    </AbsoluteFill>
  </>) },
  { t: 66.68, id: "S17", render: (d) => (<><Shot id="S17" dur={d} /><In at={0.6} style={{ left: 80, top: 80 }}><Pill size={44}>안 신어도 진행될 수 있다</Pill></In></>) },
  { t: 73.08, id: "S18", render: (d) => (<><Shot id="S18" dur={d} /><In at={3.6} style={{ left: 0, right: 0, top: 90, textAlign: "center" }}><Pill size={48}>소재에 따라 다르다</Pill></In></>) },
  { t: 80.6, id: "S19", render: (d) => (<><Shot id="S19" dur={d} /><QuestionCard n="③" q="자주 신으면 괜찮다?" img="frames/S08c.jpg" /><Chip n="③" text="자주 신으면 괜찮다?" at={2.9} /></>) },
  { t: 88.36, id: "S20", render: (d) => (<>
    <Shot id="S20" dur={d} /><Chip n="③" text="자주 신으면 괜찮다?" at={0} />
    <In at={1.0} style={{ right: 80, top: 80 }}><Pill size={46} color={C.red}>끊어진 결합은 다시 연결 ✗</Pill></In>
  </>) },
  { t: 94.16, id: "S21", render: (d) => (<><Shot id="S21" dur={d} /><Chip n="③" text="자주 신으면 괜찮다?" at={0} /><In at={2.4} style={{ right: 80, top: 80 }}><Pill size={46} color={C.water}>젖은 채 보관 → 수분 ↑</Pill></In></>) },
  { t: 99.16, id: "S22", render: (d) => (<><Shot id="S22" dur={d} /><Chip n="③" text="자주 신으면 괜찮다?" at={0} /><In at={1.0} style={{ right: 80, top: 80 }}><Pill size={44} color={C.ok}>환기 ✓ · 이상 조기 발견 ✓</Pill></In></>) },
  { t: 105.68, id: "S23", render: () => {
    const Scale = () => { const f = useCurrentFrame(); const tilt = lerp(f, 20, 50, 0, -12); return (
      <svg width={1200} height={620} viewBox="0 0 1200 620">
        <line x1={600} y1={120} x2={600} y2={560} stroke={C.ink} strokeWidth={14} />
        <rect x={480} y={550} width={240} height={26} rx={12} fill={C.ink} />
        <g transform={`rotate(${tilt} 600 140)`}>
          <line x1={180} y1={140} x2={1020} y2={140} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
          <g transform={`translate(180 140) rotate(${-tilt})`}><line x1={0} y1={0} x2={0} y2={120} stroke={C.sub} strokeWidth={4} /><rect x={-170} y={120} width={340} height={110} rx={20} fill="#fff" stroke={C.line} strokeWidth={4} /><text x={0} y={190} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill={C.sub}>얼마나 자주</text></g>
          <g transform={`translate(1020 140) rotate(${-tilt})`}><line x1={0} y1={0} x2={0} y2={120} stroke={C.sub} strokeWidth={4} /><rect x={-170} y={120} width={340} height={110} rx={20} fill={C.red} /><text x={0} y={190} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#fff">어떻게 관리</text></g>
        </g>
      </svg>); };
    return <AbsoluteFill style={{ background: "#F4F4F5", alignItems: "center", justifyContent: "center" }}><Scale /></AbsoluteFill>;
  } },
  { t: 110.36, id: "S24", render: () => (
    <AbsoluteFill style={{ background: "#F4F4F5", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", top: 150, fontFamily: FONT, fontSize: 56, fontWeight: 800, color: C.sub }}>가수분해를 늦추려면</div>
      <In at={1.6} style={{ left: 0, right: 0, top: 240, textAlign: "center" }}><Pill size={54} bg={C.ink} color="#fff">기억할 것 <span style={{ color: "#FFD34D" }}>두 가지</span></Pill></In>
      {([["temp", "온도", C.red, 3.3], ["drop", "습도", C.water, 4.1]] as const).map(([ic, tx, col, a], i) => (
        <In key={i} at={a as number} style={{ left: 420 + i * 620, top: 360 }} from={80}>
          <div style={{ width: 460, height: 400, background: "#fff", borderRadius: 40, boxShadow: "0 20px 50px rgba(0,0,0,0.12)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
            <Icon kind={ic} color={col} size={170} />
            <div style={{ fontSize: 96, fontWeight: 900, color: col as string }}>{tx}</div>
          </div>
        </In>
      ))}
    </AbsoluteFill>
  ) },
  { t: 115.64, id: "S25", render: (d) => (<><Shot id="S25" dur={d} /><In at={4.6} style={{ left: 80, top: 80 }}><Pill size={46} color={C.red}><Icon kind="temp" color={C.red} size={52} />고온 → 화학적 노화 가속</Pill></In></>) },
  { t: 124.2, id: "S26", render: (d) => (<><Shot id="S26" dur={d} /><Gauge at={0.5} value={85} label="습기까지 많으면 더 불리" band={[40, 50]} /></>) },
  { t: 128.12, id: "S27", render: (d) => <Shot id="S27" dur={d} /> },
  { t: 131.12, id: "S28", render: (d) => {
    const Wet = () => { const f = useCurrentFrame(); const o = lerp(f, 0.8 * FPS, 3.6 * FPS, 0, 1); const sc = interpolate(f, [0, d * FPS], [1.0, 1.05]);
      return <AbsoluteFill style={{ opacity: o }}><Img src={P("frames/S28_wet.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${sc})` }} /></AbsoluteFill>; };
    return (<><Shot id="S28" dur={d} zoom={[1.0, 1.06]} /><Wet /><In at={0.8} style={{ left: 80, top: 80 }}><Pill size={44} color={C.water}>꺼낼 때 결로(물방울)</Pill></In><Stamp at={4.6} text="냉장고 ✗" style={{ right: 160, bottom: 220 }} /></>);
  } },
  { t: 138.96, id: "S29", render: (d) => (<>
    <Shot id="S29" dur={d} />
    <In at={0.5} style={{ left: 80, top: 80 }}><Pill size={42}>직사광선 ✗ · 온도 변화 적은 실내</Pill></In>
    <Gauge at={143.52 - 138.96} value={45} label="관리 목표 40~50%" />
  </>) },
  { t: 148.56, id: "S30", render: (d) => (<><Shot id="S30" dur={d} /><QuestionCard n="①" q="제습제, 평생 지켜줄까?" img="frames/S08a.jpg" /><Chip n="①" text="제습제" at={2.9} /></>) },
  { t: 155.36, id: "S31", render: (d) => {
    const Fill = () => { const f = useCurrentFrame(); const v = Math.round(lerp(f, 10, 6 * FPS, 10, 100)); return (
      <div style={{ position: "absolute", right: 100, top: 110, width: 380, fontFamily: FONT }}>
        <div style={{ fontSize: 38, fontWeight: 800, color: C.ink, marginBottom: 10 }}>흡수량 {v}%{v >= 100 ? " · 꽉 참" : ""}</div>
        <div style={{ height: 34, background: C.line, borderRadius: 20, overflow: "hidden" }}><div style={{ width: `${v}%`, height: "100%", background: v >= 100 ? C.red : C.water }} /></div>
      </div>); };
    return (<><Shot id="S31" dur={d} /><Chip n="①" text="제습제" at={0} /><Fill /></>);
  } },
  { t: 164.28, id: "S32", render: (d) => (<><Shot id="S32" dur={d} /><Chip n="①" text="제습제" at={0} /><In at={0.5} style={{ right: 80, top: 80 }}><Pill size={46} color={C.ok}>주기적으로 확인 · 교체</Pill></In></>) },
  { t: 168.04, id: "S33", render: (d) => (<><Shot id="S33" dur={d} /><QuestionCard n="②" q="진공 포장은?" img="frames/S08b.jpg" /><Chip n="②" text="진공 포장" at={2.9} /></>) },
  { t: 174.72, id: "S34", render: (d) => (<><Shot id="S34" dur={d} /><Chip n="②" text="진공 포장" at={0} /><In at={0.5} style={{ right: 80, top: 80 }}><Pill size={48} color={C.water}>수분은 어디로?</Pill></In></>) },
  { t: 177.36, id: "S35", render: (d) => (<><Shot id="S35" dur={d} /><Chip n="②" text="진공 포장" at={0} /><In at={2.4} style={{ right: 80, top: 80 }}><Pill size={46} color={C.red}>덜 마른 채 밀폐 → 수분을 가둠</Pill></In></>) },
  { t: 184.0, id: "S36", render: () => {
    const half = (img: string, label: string, col: string, a: number, x: number) => (
      <In at={a} style={{ left: x, top: 150 }} from={60}>
        <div style={{ width: 860, background: "#fff", borderRadius: 30, overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,0.14)" }}>
          <Img src={P(img)} style={{ width: 860, height: 484, objectFit: "cover" }} />
          <div style={{ fontFamily: FONT, fontSize: 50, fontWeight: 900, color: col, padding: "22px 30px" }}>{label}</div>
        </div>
      </In>
    );
    return (
      <AbsoluteFill style={{ background: "#F4F4F5" }}>
        <Chip n="②" text="진공 포장" at={0} />
        {half("frames/S36a.jpg", "✗ 젖은 채 밀봉 → 습기 갇힘", C.red, 0.1, 80)}
        {half("frames/S36b.jpg", "✓ 말린 뒤 + 제습제 → 외부 습기 차단", C.ok, 0.6, 980)}
        <In at={190.8 - 184.0} style={{ left: 0, right: 0, bottom: 200, textAlign: "center" }}><Pill size={60} bg={C.ink} color="#fff">핵심은 <span style={{ color: "#FFD34D" }}>실제 보관 습도</span></Pill></In>
      </AbsoluteFill>
    );
  } },
  { t: 196.44, id: "S37", render: () => (
    <AbsoluteFill style={{ background: C.red, alignItems: "center", justifyContent: "center" }}>
      <In at={0.1} style={{ position: "relative" }}><div style={{ fontFamily: FONT, fontSize: 130, fontWeight: 900, color: "#fff", letterSpacing: -3 }}>재미있는 사실 하나</div></In>
    </AbsoluteFill>
  ) },
  { t: 199.36, id: "S38", render: (d) => (<>
    <Shot id="S38" dur={d} />
    <In at={0.8} style={{ left: 330, top: 90 }}><Pill size={46}>오늘 생산</Pill></In>
    <In at={2.2} style={{ right: 330, top: 90 }}><Pill size={46} color={C.red}>10년 전 생산</Pill></In>
    <In at={5.6} style={{ left: 0, right: 0, bottom: 200, textAlign: "center" }}><Pill size={48}>둘 다 한 번도 안 신은 새 상품</Pill></In>
  </>) },
  { t: 207.42, id: "S39", render: (d) => (<><Shot id="S39" dur={d} /><In at={0.3} style={{ left: 80, top: 80 }}><Pill size={50}>소재의 나이도 같을까?</Pill></In></>) },
  { t: 210.12, id: "S40", render: () => {
    const TL = () => { const f = useCurrentFrame(); const w = lerp(f, 20, 4.5 * FPS, 0, 1); const pts: Array<[number, string, number]> = [[0, "생산", 0.3], [0.62, "구매", 2.4], [1, "착용", 3.6]];
      return (<div style={{ position: "relative", width: 1500, height: 360, fontFamily: FONT }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 120, height: 14, background: C.line, borderRadius: 8 }} />
        <div style={{ position: "absolute", left: 0, width: `${w * 100}%`, top: 116, height: 22, background: C.warn, borderRadius: 11 }} />
        <div style={{ position: "absolute", left: 0, top: 40, fontSize: 38, fontWeight: 800, color: C.warn, opacity: w > 0.05 ? 1 : 0 }}>소재 노화는 여기서부터 ▶</div>
        {pts.map(([x, l, a], i) => (<In key={i} at={a} style={{ left: `calc(${x * 100}% - 40px)`, top: 92 }}><div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}><div style={{ width: 80, height: 80, borderRadius: 40, background: i === 0 ? C.red : "#fff", border: `8px solid ${i === 0 ? C.red : C.ink}` }} /><div style={{ fontSize: 56, fontWeight: 900, color: i === 0 ? C.red : C.ink, whiteSpace: "nowrap" }}>{l}</div></div></In>))}
        <div style={{ position: "absolute", left: "26%", top: 210, fontSize: 34, color: C.sub, fontWeight: 700 }}>창고 · 매장</div>
      </div>); };
    return <AbsoluteFill style={{ background: "#F4F4F5", alignItems: "center", justifyContent: "center" }}><TL /></AbsoluteFill>;
  } },
  { t: 215.4, id: "S41", render: () => {
    const G = () => { const f = useCurrentFrame(); const p = lerp(f, 10, 6 * FPS, 0, 1); const W = 1300, H = 560;
      const path = (y0: number, y1: number) => { const n = 40; let d = ""; for (let i = 0; i <= n * p; i++) { const x = (i / n) * W; const y = y0 + (y1 - y0) * Math.pow(i / n, 1.4); d += `${i ? "L" : "M"} ${x} ${y} `; } return d; };
      return (<div style={{ position: "relative", fontFamily: FONT, marginRight: 300 }}>
        <svg width={W + 40} height={H + 40}><line x1={0} y1={H} x2={W} y2={H} stroke={C.ink} strokeWidth={4} /><line x1={0} y1={0} x2={0} y2={H} stroke={C.ink} strokeWidth={4} />
          <path d={path(H - 80, 80)} stroke={C.red} strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d={path(100, H - 70)} stroke={C.water} strokeWidth={12} fill="none" strokeLinecap="round" /></svg>
        <div style={{ position: "absolute", left: W + 30, top: 50, fontSize: 52, fontWeight: 900, color: C.red, whiteSpace: "nowrap", opacity: p > 0.8 ? 1 : 0 }}>가격 ↗</div>
        <div style={{ position: "absolute", left: W + 30, top: H - 100, fontSize: 52, fontWeight: 900, color: C.water, whiteSpace: "nowrap", opacity: p > 0.8 ? 1 : 0 }}>소재 수명 ↘</div>
        <div style={{ position: "absolute", left: 20, top: H + 20, fontSize: 34, fontWeight: 700, color: C.sub }}>시간 →</div>
        <div style={{ position: "absolute", left: 30, top: 10, fontSize: 28, fontWeight: 700, color: C.sub }}>개념 그래프 · 실제 수치 아님</div>
      </div>); };
    return <AbsoluteFill style={{ background: "#F4F4F5", alignItems: "center", justifyContent: "center" }}><G /></AbsoluteFill>;
  } },
  { t: 228.28, id: "S42", render: (d) => (<><Shot id="S42" dur={d} /><In at={4.0} style={{ left: 80, top: 80 }}><Pill size={48} color={C.red}>체크 포인트: 균열 · 가루</Pill></In></>) },
  { t: 239.0, id: "S43", render: (d) => <Shot id="S43" dur={d} /> },
  { t: 246.44, id: "S44", render: (d) => (<><Shot id="S44" dur={d} /><Stamp at={2.6} text="세탁 ✗  접착 ✗" style={{ left: 520, top: 380 }} /></>) },
  { t: 254.6, id: "S45", render: (d) => (<><Shot id="S45" dur={d} /><In at={0.6} style={{ left: 80, top: 80 }}><Pill size={44}>심하면 밑창 교체 복원 · 신발 구조에 따라 다름</Pill></In></>) },
  { t: 260.44, id: "S46", render: () => {
    const items: Array<[number, string, string]> = [[263.49, "습도를 관리하기 (40~50%)", "frames/S29.jpg"], [264.99, "뜨거운 장소 피하기", "frames/S25.jpg"], [266.91, "신발을 충분히 건조하기", "frames/S22.jpg"], [268.95, "제습제 주기적으로 확인하기", "frames/S32.jpg"], [271.38, "오래된 신발은 착용 전 밑창 확인", "frames/S42.jpg"]];
    return (
      <AbsoluteFill style={{ background: "#F4F4F5" }}>
        <div style={{ position: "absolute", left: 140, top: 56, fontFamily: FONT, fontSize: 64, fontWeight: 900, color: C.ink }}>오늘부터 딱 <span style={{ color: C.red }}>5가지</span></div>
        {items.map(([a, tx, img], i) => (
          <In key={i} at={a - 260.44} style={{ left: 140, top: 175 + i * 150 }} from={0}>
            <div style={{ display: "flex", alignItems: "center", gap: 30, width: 1640, background: "#fff", borderRadius: 26, padding: "14px 20px", boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>
              <div style={{ width: 76, height: 76, borderRadius: 38, background: C.red, color: "#fff", fontFamily: FONT, fontSize: 46, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>✓</div>
              <Img src={P(img)} style={{ width: 210, height: 118, objectFit: "cover", borderRadius: 14 }} />
              <div style={{ fontFamily: FONT, fontSize: 56, fontWeight: 800, color: C.ink }}>{tx}</div>
            </div>
          </In>
        ))}
      </AbsoluteFill>
    );
  } },
  { t: 274.76, id: "S47", render: (d) => (<><Shot id="S47" dur={d} /><In at={2.4} style={{ left: 0, right: 0, top: 100, textAlign: "center" }}><Pill size={52}>완벽히 막을 순 없어도, <span style={{ color: C.ok }}>늦출 수는 있다</span></Pill></In></>) },
  { t: 280.0, id: "S48", render: (d) => <Shot id="S48" dur={d} /> },
];

/* ───────── 자막 ───────── */
const HL = ["수분", "가수분해", "폴리우레탄", "온도", "습도", "제습제", "진공 포장", "진공포장", "40에서 50퍼센트", "생산된 이후부터", "밑창"];
const hl = (t: string): React.ReactNode => {
  const re = new RegExp(`(${HL.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return t.split(re).map((p, i) => (HL.includes(p) ? <span key={i} style={{ color: "#FFD34D" }}>{p}</span> : <React.Fragment key={i}>{p}</React.Fragment>));
};

const Captions: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (!cue) return null;
  const k = f - Math.round(cue.start * FPS);
  const p = interpolate(k, [0, 6], [0.94, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 64, textAlign: "center" }}>
      <div style={{ display: "inline-block", transform: `scale(${p})`, background: "rgba(20,22,26,0.82)", color: "#fff", fontFamily: FONT, fontWeight: 700, fontSize: cue.text.length > 26 ? 44 : 48, lineHeight: 1.3, padding: "12px 34px", borderRadius: 18, whiteSpace: "nowrap" }}>
        {hl(cue.text)}
      </div>
    </div>
  );
};

/* ───────── 효과음 ───────── */
// 효과음: 화면에서 실제로 일어나는 일에 맞춤 (배경음악 없음)
const SNAPS: Array<[number, string, number]> = Array.from({ length: 8 }, (_, k) => [55.0 + k * 0.62, "snap", 0.4]);
const SFX: Array<[number, string, number]> = [
  [1.0, "pop", 0.3], // 가격표
  [2.3, "whoosh", 0.25], // 클로즈업 컷
  [7.32, "thud", 0.45], // 상자 뚜껑 닫힘
  ...Array.from({ length: 7 }, (_, k): [number, string, number] => [8.0 + k * 0.24, "tick", 0.45]), // 10년 째깍
  [9.64, "whoosh", 0.22],
  [11.9, "rise", 0.4], // 부서지기 직전 긴장
  [14.7, "crunch", 0.75], // ★ 밑창 부서짐
  [19.96, "stamp", 0.5], // 범인: 수분
  [21.76, "pop", 0.3], [24.72, "pop", 0.3], [27.36, "pop", 0.3], // 질문 카드 3장
  [31.68, "pop", 0.25], // PU 라벨
  [35.75, "thud", 0.55], // 신발 떨어져 착지
  [39.65, "drip", 0.6], // 물방울
  [44.32, "rise", 0.35], // 확대 다이브
  [47.32, "whoosh", 0.25],
  ...SNAPS, // 결합이 하나씩 끊어짐
  [64.16, "thud", 0.5], [64.2, "whoosh", 0.3], // 가수분해 제목
  [80.6, "whoosh", 0.35], // 질문 ③
  [89.36, "pop", 0.22], [96.56, "pop", 0.22], [100.16, "pop", 0.22],
  [107.2, "thud", 0.3], // 저울 기울어짐
  [111.96, "pop", 0.25], [113.66, "pop", 0.3], [114.46, "pop", 0.3], // 온도·습도
  [120.24, "pop", 0.22],
  [124.7, "rise", 0.3], // 습도계 올라감
  [128.9, "whoosh", 0.22], // 냉장고 문
  [132.4, "drip", 0.35], [133.4, "drip", 0.3], // 결로
  [135.72, "stamp", 0.5], // 냉장고 ✗
  [143.52, "rise", 0.25], // 습도 40~50%
  [148.56, "whoosh", 0.35], // 질문 ①
  [155.9, "drip", 0.35], [161.4, "notify", 0.35], // 스펀지 / 꽉 참
  [164.78, "pop", 0.22],
  [168.04, "whoosh", 0.35], // 질문 ②
  [175.22, "pop", 0.22], [179.76, "pop", 0.22],
  [184.1, "pop", 0.25], [184.6, "pop", 0.25], [190.8, "ding", 0.4], // 반반 / 핵심
  [196.44, "whoosh", 0.45], // 재미있는 사실
  [200.16, "pop", 0.22], [201.56, "pop", 0.22], [204.96, "pop", 0.22],
  [210.42, "pop", 0.25], [212.52, "pop", 0.25], [213.72, "pop", 0.25], // 타임라인
  [215.5, "rise", 0.3], // 그래프
  [232.28, "pop", 0.22], [232.9, "crunch", 0.35], // 체크 포인트 / 가루
  [244.5, "crunch", 0.45], // 과자 다시 부서짐
  [249.04, "stamp", 0.5], // 세탁 ✗ 접착 ✗
  [255.2, "pop", 0.22],
  [260.44, "whoosh", 0.35],
  [263.49, "ding", 0.32], [264.99, "ding", 0.32], [266.91, "ding", 0.32], [268.95, "ding", 0.32], [271.38, "ding", 0.32], // 5가지
  [277.16, "sparkle", 0.4], // 늦출 수는 있다
];

/** 첫 3초: 결론(밑창이 부서지는 장면)부터 — 썸네일과 같은 장면 */
export const COLD_OPEN = 3.0;
const ColdOpen: React.FC = () => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [7, 10, 17], [0, 0.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shake = f >= 8 && f < 19 ? Math.sin(f * 2.1) * (19 - f) * 0.9 : 0;
  const out = interpolate(f, [COLD_OPEN * FPS - 8, COLD_OPEN * FPS], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#fff", opacity: out }}>
      <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
        <Shot id="S05" dur={COLD_OPEN} start={1.8} rate={0.6} base={1.12} origin="50% 78%" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <In at={0.1} style={{ left: 0, right: 0, top: 70, textAlign: "center" }} from={-30}>
        <Pill size={76} bg={C.ink} color="#fff" style={{ padding: "18px 48px" }}>10년 동안 <span style={{ color: "#FFD34D" }}>한 번도 안 신었는데</span></Pill>
      </In>
      <In at={1.3} style={{ left: 0, right: 0, top: 210, textAlign: "center" }}>
        <Pill size={92} color={C.red} style={{ padding: "16px 52px" }}>왜 부서졌을까?</Pill>
      </In>
    </AbsoluteFill>
  );
};
/** 첫 3초 효과음 (Epidemic Sound, Higgsfield 경유) — 시작점·정점을 파형으로 확인해 화면에 맞춤
 *  at: 재생 시작(초), vol: 음량, fadeFrom/fadeTo: 이 구간(영상 시간)에서 0으로 줄임 */
const COLD_SFX: Array<{ at: number; src: string; vol: number; fadeFrom?: number; fadeTo?: number }> = [
  { at: 0.22, src: "sfx/es/boom_deep.mp3", vol: 0.45 }, // 정점 0.32s = 밑창 갈라짐(0.25s)
  { at: 0.05, src: "sfx/es/crumble_biscuit.mp3", vol: 0.85 }, // 0.25~1.3s 과자처럼 부서짐
  { at: 0.5, src: "sfx/es/debris_fall.mp3", vol: 0.6, fadeFrom: 2.4, fadeTo: 2.95 }, // 부스러기 떨어짐
  { at: 0.45, src: "sfx/es/riser_suspense.mp3", vol: 1.0, fadeFrom: 3.0, fadeTo: 3.35 }, // 정점 3.0s = 본편 전환
];

export const HydroVideo: React.FC<HydroProps> = ({ audio, bgm, cues = [], clips = {} }) => {
  const { durationInFrames } = useVideoConfig();
  const total = durationInFrames / FPS;
  const vol = (fr: number) => {
    const t = fr / FPS;
    const speaking = cues.some((c) => t >= c.start - 0.3 && t <= c.end + 0.3);
    return (speaking ? 0.06 : 0.14) * Math.min(1, t / 1.5) * Math.min(1, Math.max(0, (total - t) / 2.5));
  };
  return (
    <ClipsCtx.Provider value={clips}>
      <AbsoluteFill style={{ background: C.paper }}>
        <Sequence durationInFrames={Math.round(COLD_OPEN * FPS)}><ColdOpen /></Sequence>
        {COLD_SFX.map((c, i) => (
          <Sequence key={`c${i}`} from={Math.round(c.at * FPS)} durationInFrames={Math.round((3.5 - c.at) * FPS)}>
            <Audio
              src={staticFile(c.src)}
              volume={(fr) => {
                const t = c.at + fr / FPS;
                if (c.fadeFrom === undefined || c.fadeTo === undefined) return c.vol;
                return c.vol * interpolate(t, [c.fadeFrom, c.fadeTo], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              }}
            />
          </Sequence>
        ))}
        <Sequence from={Math.round(COLD_OPEN * FPS)}>
        {SCENES.map((s, i) => {
          const from = Math.round(s.t * FPS);
          const to = i + 1 < SCENES.length ? Math.round(SCENES[i + 1].t * FPS) : durationInFrames;
          const dur = (to - from) / FPS;
          return (
            <Sequence key={s.id} from={from} durationInFrames={Math.max(1, to - from)}>
              <SceneWrap>{s.render(dur)}</SceneWrap>
            </Sequence>
          );
        })}
        <Captions cues={cues} />
        <Audio src={staticFile(audio)} />
        {bgm && <Audio src={staticFile(bgm)} loop volume={vol} />}
        {SFX.filter(([, , v]) => v > 0).map(([t, n, v], i) => (
          <Sequence key={i} from={Math.round(t * FPS)} durationInFrames={FPS * 3}>
            <Audio src={staticFile(`sfx/${n}.wav`)} volume={v} />
          </Sequence>
        ))}
        </Sequence>
        <div style={{ position: "absolute", right: 28, bottom: 18, fontFamily: FONT, fontSize: 22, fontWeight: 600, color: "rgba(0,0,0,0.35)" }}>AI 생성 영상</div>
      </AbsoluteFill>
    </ClipsCtx.Provider>
  );
};

/** 장면 전환: 앞 0.25초 페이드+살짝 줌 */
const SceneWrap: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 7], [0, 1], { extrapolateRight: "clamp" });
  const s = interpolate(f, [0, 10], [1.03, 1], { extrapolateRight: "clamp", easing: ease });
  return <AbsoluteFill style={{ opacity: o, transform: `scale(${s})` }}>{children}</AbsoluteFill>;
};
