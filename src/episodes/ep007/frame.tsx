import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BossLive, BossStyle } from "../../character/Boss";
import { Caption, Mark } from "../../components/brand";
import { CueClock } from "../../motion/core";
import { Cue, norm, parseSrt } from "../../lib/srt";

/**
 * 실험 #007 전용 영상 틀 (공통 틀 src/lib/episode.tsx는 수정하지 않고 같은 방식을 따름).
 *
 * 공통 틀과 다른 점: 녹음 중간에 '실험 결과 삽입 자리'(slot) 3곳이 있다.
 *  - 녹음은 무음 지점(cutAt)에서 잘라 뒤 토막을 slot 길이만큼 뒤로 민다.
 *  - 실험 결과가 없을 때 slot은 짧은 "실험 결과 확인 중" 카드 (수치·승자 없음).
 *  - 결과 내레이션을 받으면 slotSec를 그 녹음 길이로 바꾸고 slotAudio/slotSrt를 넣으면 된다.
 */
export type SlotId = "A" | "B" | "C";
export type SceneEntry = { id: string; starts?: string; slot?: SlotId };
export type EpisodeConfig = {
  name: string;
  sceneMap: SceneEntry[];
  scenes: Record<string, React.FC>;
  intro: React.FC;
  highlights: string[];
  introSec?: number;
  /** 훅 마지막 자막 번호(1부터). 이 자막 끝에 인트로가 들어감 */
  hookLastCue: number;
  /** 결과 삽입 자리: afterCue = 바로 앞 자막 번호, cutAt = 녹음 원본에서 자르는 무음 지점(초) */
  slots: Array<{ id: SlotId; afterCue: number; cutAt: number }>;
};

export type Gap = { id: string; afterCue: number; cutAt: number; len: number; outAt: number };
export type EpisodeProps = {
  audio: string;
  srt: string;
  bgm?: string;
  slotSec?: Partial<Record<SlotId, number>>;
  /** 결과 내레이션 녹음 (결과 확보 후) */
  slotAudio?: Partial<Record<SlotId, string>>;
  slotSrt?: Partial<Record<SlotId, string>>;
  cues?: Cue[];
  plan?: Array<{ id: string; from: number }>;
  gaps?: Gap[];
  audioEnd?: number;
};

/** 장면 안에서 결과 자리의 시작 프레임(장면 기준)과 길이를 얻는다 */
export const SlotClock = React.createContext<Record<string, { from: number; len: number }>>({});
export const useSlot = (id: SlotId, sceneFrom: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = React.useContext(SlotClock)[id];
  if (!s) return { f: -100000, len: 0 };
  return { f: frame - Math.round(s.from * fps - sceneFrom), len: Math.round(s.len * fps) };
};
export const SceneFrom = React.createContext(0);

const BGM_SPEAKING = 0.07;
const BGM_IDLE = 0.16;
export const DEFAULT_SLOT_SEC = 2.5;

export const makeEpisode7 = (cfg: EpisodeConfig) => {
  const INTRO_SEC = cfg.introSec ?? 2.2;

  const calc: CalculateMetadataFunction<EpisodeProps> = async ({ props }) => {
    const fps = 30;
    const cues = parseSrt(await fetch(staticFile(props.srt)).then((r) => r.text()));
    let slotCues: Partial<Record<SlotId, Cue[]>> = {};
    for (const s of cfg.slots) {
      const p = props.slotSrt?.[s.id];
      if (p) slotCues[s.id] = parseSrt(await fetch(staticFile(p)).then((r) => r.text()));
    }
    const hook = cues[cfg.hookLastCue - 1];
    const afterHook = cues[cfg.hookLastCue];
    const introLen = Math.max(0, INTRO_SEC - (afterHook.start - hook.end));
    const raw: Array<Omit<Gap, "outAt">> = [
      { id: "intro", afterCue: cfg.hookLastCue, cutAt: hook.end, len: introLen },
      ...cfg.slots.map((s) => ({ id: s.id, afterCue: s.afterCue, cutAt: s.cutAt, len: props.slotSec?.[s.id] ?? DEFAULT_SLOT_SEC })),
    ].sort((a, b) => a.cutAt - b.cutAt);
    let acc = 0;
    const gaps: Gap[] = raw.map((g) => {
      const out = { ...g, outAt: g.cutAt + acc };
      acc += g.len;
      return out;
    });
    // 자막 n번(1부터)을 결과 자리만큼 민다. 자른 지점 앞뒤로 넘친 시간은 잘린 지점에 맞춤
    const shifted: Cue[] = cues.map((c, i) => {
      const n = i + 1;
      const before = gaps.filter((g) => g.afterCue < n);
      const off = before.reduce((s, g) => s + g.len, 0);
      const lastGap = before[before.length - 1];
      const myGap = gaps.find((g) => g.afterCue === n);
      const start = lastGap ? Math.max(c.start, lastGap.cutAt) : c.start;
      const end = myGap ? Math.min(c.end, myGap.cutAt) : c.end;
      return { ...c, start: start + off, end: end + off };
    });
    // 결과 내레이션 자막 (결과 확보 후)
    for (const g of gaps) {
      const sc = slotCues[g.id as SlotId];
      if (sc) for (const c of sc) shifted.push({ ...c, start: c.start + g.outAt, end: c.end + g.outAt });
    }
    shifted.sort((a, b) => a.start - b.start);

    const plan: Array<{ id: string; from: number }> = [];
    let ci = 0;
    for (const sc of cfg.sceneMap) {
      if (sc.slot) {
        const g = gaps.find((x) => x.id === sc.slot);
        if (g) plan.push({ id: sc.id, from: g.outAt });
        continue;
      }
      const key = norm(sc.starts ?? "");
      let found = -1;
      for (let i = ci; i < cues.length; i++) {
        if (norm(cues[i].text).includes(key)) {
          found = i;
          break;
        }
      }
      if (found < 0) {
        console.warn(`[${cfg.name}] 장면 ${sc.id}의 시작 문구 "${sc.starts}"를 자막에서 못 찾음 → 건너뜀`);
        continue;
      }
      // 원본 자막 번호 기준으로 밀린 시작 시각 (결과 자막이 섞이기 전 배열 사용)
      const n = found + 1;
      const before = gaps.filter((g) => g.afterCue < n);
      const off = before.reduce((s, g) => s + g.len, 0);
      const lastGap = before[before.length - 1];
      const start = (lastGap ? Math.max(cues[found].start, lastGap.cutAt) : cues[found].start) + off;
      plan.push({ id: sc.id, from: plan.length === 0 ? 0 : start });
      ci = found + 1;
    }
    const audioEnd = await new Promise<number>((resolve) => {
      const a = document.createElement("audio");
      a.src = staticFile(props.audio);
      a.onloadedmetadata = () => resolve(a.duration);
      a.onerror = () => resolve(cues[cues.length - 1].end + 0.8);
    });
    const end = audioEnd + acc + 2.0;
    return { durationInFrames: Math.ceil(end * fps), fps, props: { ...props, cues: shifted, plan, gaps, audioEnd } };
  };

  const highlight = (t: string): React.ReactNode => {
    if (!cfg.highlights.length) return t;
    const re = new RegExp(`(${cfg.highlights.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
    return t.split(re).map((part, i) => (cfg.highlights.includes(part) ? <Mark key={i}>{part}</Mark> : <React.Fragment key={i}>{part}</React.Fragment>));
  };

  const Video: React.FC<EpisodeProps> = ({ audio, bgm, cues = [], plan = [], gaps = [], audioEnd = 0, slotAudio }) => {
    const frame = useCurrentFrame();
    const { fps, durationInFrames } = useVideoConfig();
    const t = frame / fps;
    const intro = gaps.find((g) => g.id === "intro");
    const introAt = intro ? intro.outAt : -100;
    const inIntro = t >= introAt && t < introAt + INTRO_SEC;
    const cue = cues.find((c) => t >= c.start && t < c.end);
    const talk = cue && !inIntro ? 0.25 + 0.75 * Math.abs(Math.sin(frame / 2.3) * Math.cos(frame / 5.1)) : 0;
    const blink = frame % 95 >= 91;
    const capF = cue ? frame - Math.round(cue.start * fps) : 0;
    const capPop = spring({ frame: capF, fps, config: { damping: 12, stiffness: 260, mass: 0.5 } }) * 0.12 + 0.88;
    const Intro = cfg.intro;
    const slotCtx: Record<string, { from: number; len: number }> = {};
    for (const g of gaps) if (g.id !== "intro") slotCtx[g.id] = { from: g.outAt, len: g.len };

    // 녹음 토막: [0, cut1], [cut1, cut2], ... 각 토막은 앞선 자리 길이만큼 뒤로
    const segs: Array<{ srcFrom: number; srcTo: number; outFrom: number }> = [];
    let prev = 0;
    let acc = 0;
    for (const g of gaps) {
      segs.push({ srcFrom: prev, srcTo: g.cutAt, outFrom: prev + acc });
      prev = g.cutAt;
      acc += g.len;
    }
    segs.push({ srcFrom: prev, srcTo: audioEnd || prev + 600, outFrom: prev + acc });

    const bgmVolume = (tt: number) => {
      const RAMP = 0.35;
      let duck = 0;
      for (const c of cues) {
        if (tt < c.start - RAMP || tt > c.end + RAMP) continue;
        duck = Math.max(duck, Math.min(Math.min(1, (tt - (c.start - RAMP)) / RAMP), Math.min(1, (c.end + RAMP - tt) / RAMP)));
      }
      let v = BGM_IDLE - (BGM_IDLE - BGM_SPEAKING) * duck;
      if (tt >= introAt && tt < introAt + INTRO_SEC) v = 0.22;
      const total = durationInFrames / fps;
      return v * Math.min(1, tt / 1.0) * Math.min(1, Math.max(0, (total - tt) / 2));
    };

    return (
      <BossStyle.Provider value="flat">
        <BossLive.Provider value={{ blink, talk }}>
          <SlotClock.Provider value={slotCtx}>
            <AbsoluteFill style={{ background: "#F8FAFF" }}>
              {plan.map((p, i) => {
                const from = Math.round(p.from * fps);
                const to = i + 1 < plan.length ? Math.round(plan[i + 1].from * fps) : durationInFrames;
                const S = cfg.scenes[p.id];
                if (!S) return null;
                return (
                  <Sequence key={p.id} from={from} durationInFrames={Math.max(1, to - from)}>
                    <CueClock.Provider value={{ cues, sceneFrom: from, fps }}>
                      <SceneFrom.Provider value={from}>
                        <S />
                      </SceneFrom.Provider>
                    </CueClock.Provider>
                  </Sequence>
                );
              })}
              {intro && (
                <Sequence from={Math.round(introAt * fps)} durationInFrames={Math.round(INTRO_SEC * fps)}>
                  <Intro />
                </Sequence>
              )}
              {cue && !inIntro && (
                <div style={{ position: "absolute", left: 120, right: 120, bottom: 56, textAlign: "center" }}>
                  <div style={{ display: "inline-block", transform: `scale(${capPop})`, transformOrigin: "50% 100%" }}>
                    <Caption fontSize={44}>{highlight(cue.text)}</Caption>
                  </div>
                </div>
              )}
              {segs.map((s, i) => {
                const a = Math.round(s.srcFrom * fps);
                const b = Math.round(s.srcTo * fps);
                if (b <= a) return null;
                return (
                  <Sequence key={`v${i}`} from={Math.round(s.outFrom * fps)} durationInFrames={b - a}>
                    <Audio src={staticFile(audio)} startFrom={a} endAt={b} />
                  </Sequence>
                );
              })}
              {gaps
                .filter((g) => g.id !== "intro" && slotAudio?.[g.id as SlotId])
                .map((g) => (
                  <Sequence key={`s${g.id}`} from={Math.round(g.outAt * fps)} durationInFrames={Math.round(g.len * fps)}>
                    <Audio src={staticFile(slotAudio![g.id as SlotId]!)} />
                  </Sequence>
                ))}
              {bgm && <Audio src={staticFile(bgm)} loop volume={(f) => bgmVolume(f / fps)} />}
            </AbsoluteFill>
          </SlotClock.Provider>
        </BossLive.Provider>
      </BossStyle.Provider>
    );
  };

  return { Video, calc };
};
