import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ExperimentTag, GridBg } from "../../components/brand";
import { Boss } from "../../character/Boss";
import { BossBack } from "../../character/BossViews";
import { BossActor, ReactionBubble } from "../../motion/BossActor";
import { Burst, Camera, impact, KText, lerp, Pop, Sparkles, Stamp, useCue } from "../../motion/core";
import { Beat as BaseBeat, Flash } from "../../motion/transitions";
import { Sfx } from "../../motion/sfx";
import { color, font, ui } from "../../styles/theme";
import { CandidateCard, CandidateId, Chair, Desk, HiringSheet, PendingBadge, PersonGhost, ResumeStack, SeatPhone, WallSign } from "./ui";

/* 규칙(5편과 같음): bX = 해당 대사 시작 후 프레임. Beat len = bA - bB. Camera start = frame - bX */
const F = font.family;
const Beat: React.FC<React.ComponentProps<typeof BaseBeat>> = (p) => <BaseBeat overlap {...p} />;
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => <div style={{ position: "absolute", left: x, top: y, ...style }}>{children}</div>;
const Center: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => <Abs x={0} y={y} style={{ width: 1920, display: "flex", justifyContent: "center" }}>{children}</Abs>;
const Light: React.FC = () => <GridBg tone="light" cell={60} bleed />;
const Chip: React.FC<{ f: number; t: string; bg?: string; size?: number }> = ({ f, t, bg = color.white, size = 50 }) => (
  <Pop f={f} from={{ y: 140, scale: 0.4, rotate: 10 }}>
    <div style={{ background: bg, border: `7px solid ${color.ink}`, borderRadius: 24, boxShadow: ui.shadow(10), padding: "10px 30px", fontFamily: F, fontWeight: 900, fontSize: size, whiteSpace: "nowrap", color: color.ink }}>{t}</div>
  </Pop>
);
/** 면접실 바닥 (벽 아래쪽) */
const Floor: React.FC<{ y: number }> = ({ y }) => <div style={{ position: "absolute", left: -1500, right: -1500, top: y, height: 2400, background: "#E6ECF7", borderTop: `8px solid ${color.ink}` }} />;

/* ───────── CUT 01 | 오늘은 AI 비서 면접 날 (자막 1–5) ───────── */
export const C01: React.FC = () => {
  const frame = useCurrentFrame();
  const b1 = frame;
  const b2 = useCue("지원자는 세 명", 4.08);
  const b3 = useCue("사람은 아니고", 6.08);
  const b4 = useCue("이력서는 안 받겠습니다", 10.02);
  const b5 = useCue("대신 가게 일을", 12.06);
  const phoneAt = b3 - 42; // "휴대폰 속 AI 비서들" 부분
  const chairX = [500, 840, 1180];
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: color.bg }}>
      {/* ① 하이앵글 와이드 → 빈 의자 쪽으로 돌리 인 */}
      <Beat f={b1} len={b1 - b2} inT="cut" outT="whip">
        <Camera start={0} keys={[{ f: 0, zoom: 0.92, rx: 26, y: -20 }, { f: 115, zoom: 1.2, rx: 14, y: 30 }]}>
          <Light />
          <Floor y={640} />
          <Center y={110}>
            <Pop f={b1 - 4} from={{ y: -160, scale: 0.6 }}>
              <WallSign size={74}>
                AI 비서 <span style={{ color: color.accent }}>채용 면접</span>
              </WallSign>
            </Pop>
          </Center>
          {chairX.map((x, i) => (
            <Abs key={i} x={x} y={380}>
              <Pop f={b1 - 10 - i * 5} from={{ y: 120, scale: 0.7 }}>
                <Chair w={240} />
              </Pop>
            </Abs>
          ))}
          <Abs x={210} y={800}>
            <Desk w={1500}>
              <Abs x={120} y={-150}>
                <Pop f={b1 - 20} from={{ y: 200, rotate: -20 }}>
                  <HiringSheet w={340} rot={-7} />
                </Pop>
              </Abs>
              <Abs x={230} y={-60}>
                <Stamp f={b1 - 48} bg={color.point} size={54} rot={-14}>
                  면접 시작
                </Stamp>
              </Abs>
            </Desk>
          </Abs>
          <Abs x={1420} y={300}>
            <BossActor size={520} enter="peekR" enterAt={14} poses={[{ f: 0, pose: "think", expression: "think" }]} />
          </Abs>
        </Camera>
        <Abs x={40} y={36}>
          <Pop f={b1 - 6} from={{ x: -200, scale: 0.5 }}>
            <ExperimentTag no={7} size={40} />
          </Pop>
        </Abs>
        <Sfx at={b1} name="whoosh" delay={2} />
        <Sfx at={b1} name="stamp" delay={48} />
      </Beat>

      {/* ② 정면(2인칭) — 지원자 3명? 사람이 아니라 휴대폰 속 AI 비서 */}
      <Beat f={b2} len={b2 - b4} inT="whip" outT="zoom">
        <Camera start={frame - b2} keys={[{ f: 0, zoom: 1.0, x: -20 }, { f: 170, zoom: 1.06, x: 20 }]}>
          <Light />
          <Floor y={700} />
          {[320, 800, 1280].map((x, i) => {
            const gone = lerp(phoneAt + 4, 0, 10, 1, 0);
            return (
              <React.Fragment key={i}>
                <Abs x={x} y={350}>
                  <Chair w={320} />
                </Abs>
                <Abs x={x + 85} y={190} style={{ opacity: gone }}>
                  <Pop f={b2 - 4 - i * 6} from={{ y: 80, scale: 0.6 }}>
                    <PersonGhost w={150} />
                  </Pop>
                </Abs>
                <Abs x={x + 70} y={170} style={{ opacity: gone }}>
                  <Stamp f={b3 - 4 - i * 5} bg="#FF4D4F" size={110} rot={-10 + i * 8}>
                    ✗
                  </Stamp>
                </Abs>
                <Abs x={x + 100} y={300}>
                  <Pop f={phoneAt - i * 5} from={{ y: -420, scale: 1 }}>
                    <SeatPhone w={120} n={i + 1} />
                  </Pop>
                </Abs>
              </React.Fragment>
            );
          })}
          <Center y={60}>
            <div style={{ position: "relative", height: 110 }}>
              <div style={{ opacity: lerp(phoneAt, 0, 6, 1, 0) }}>
                <Chip f={b2 - 2} t="지원자 3명" size={58} />
              </div>
              <div style={{ position: "absolute", left: "50%", top: 0, transform: "translateX(-50%)" }}>
                <Chip f={phoneAt - 4} t="휴대폰 속 AI 비서" bg={color.accent} size={58} />
              </div>
            </div>
          </Center>
          <Sparkles f={phoneAt - 10} x={960} y={420} spread={620} />
        </Camera>
        <Abs x={1500} y={600}>
          <ReactionBubble f={phoneAt - 6} expression="surprise" size={360} />
        </Abs>
        <Sfx at={b2} name="pop" delay={4} />
        <Sfx at={b3} name="stamp" delay={4} />
        <Sfx at={phoneAt} name="pop" />
        <Sfx at={phoneAt} name="sparkle" delay={8} />
      </Beat>

      {/* ③ 익스트림 클로즈업 → 2인칭: 이력서 ✗, 가게 일 직접 시켜보기 */}
      <Beat f={b4} len={100000} inT="zoom">
        <Camera start={frame - b4} keys={[{ f: 0, zoom: 1.3, rot: -5, x: -260 }, { f: 30, zoom: 1.0, rot: -2, x: 0 }, { f: 150, zoom: 1.04, rot: -1 }]} shake={impact(b4 - 18, 16)}>
          <Light />
          <Abs x={200} y={190}>
            <Pop f={b4} from={{ y: 300, rotate: -12 }}>
              <ResumeStack w={400} />
            </Pop>
          </Abs>
          <Abs x={190} y={380}>
            <Stamp f={b4 - 18} bg="#FF4D4F" size={84} rot={-16}>
              안 받습니다
            </Stamp>
          </Abs>
          <Abs x={760} y={170}>
            <Pop f={b5 - 2} from={{ x: 300, scale: 0.4, rotate: 8 }}>
              <div style={{ width: 640, background: color.white, border: `7px solid ${color.ink}`, borderRadius: 30, boxShadow: ui.shadow(12), padding: "30px 40px", fontFamily: F }}>
                <div style={{ display: "inline-block", background: color.accent, border: `5px solid ${color.ink}`, borderRadius: 999, padding: "4px 24px", fontWeight: 900, fontSize: 40 }}>실무 면접</div>
                <div style={{ marginTop: 22, fontWeight: 900, fontSize: 66, color: color.ink, letterSpacing: "-0.04em", lineHeight: 1.15 }}>
                  가게 일을
                  <br />
                  <span style={{ color: color.main }}>직접</span> 시켜봅니다
                </div>
              </div>
            </Pop>
          </Abs>
          <Abs x={1400} y={250}>
            <Pop f={b4 - 6} from={{ y: 500, scale: 0.85 }}>
              <div style={{ filter: "drop-shadow(14px 14px 0 #1B2541)" }}>
                <Boss pose={b5 >= 0 ? "point" : "default"} expression={b5 >= 0 ? "determined" : "smug"} crop="bust" size={620} />
              </div>
            </Pop>
          </Abs>
          <Burst f={b5 - 2} x={1080} y={330} r={200} />
        </Camera>
        <Sfx at={b4} name="whoosh" />
        <Sfx at={b4} name="stamp" delay={18} />
        <Sfx at={b5} name="pop" delay={2} />
      </Beat>
    </AbsoluteFill>
  );
};

/* ───────── CUT 02 | 세 명의 후보 등장 (자막 6–11) ───────── */
export const C02: React.FC = () => {
  const frame = useCurrentFrame();
  const c6 = frame;
  const c7 = useCue("전화나 예약", 2.32);
  const c8 = useCue("두 번째는 메타가", 5.62);
  const c9 = useCue("인스타그램 같은 앱과", 8.6);
  const c10 = useCue("마지막은 올웨이즈", 11.78);
  const c11 = useCue("셋 다 비서라고", 16.54);
  const s8 = c6 - c8, s10 = c6 - c10, s11 = c6 - c11;
  const ids: CandidateId[] = ["pickle", "muse", "keyring"];
  const enter = [c6, c8, c10];
  const feat = [c7, c9, c10 - 40];
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: color.bg }}>
      {/* ④ 어깨 너머(면접관 뒤) — 지원자가 한 명씩 점프 입장. 로고는 회전·변형 없이 카드만 움직임 */}
      <Beat f={c6} len={c6 - c11} inT="whip" outT="whip">
        <Camera
          start={0}
          keys={[
            { f: 0, x: -330, zoom: 1.12 },
            { f: s8 - 8, x: -330, zoom: 1.12 },
            { f: s8 + 10, x: 0, zoom: 1.12 },
            { f: s10 - 8, x: 0, zoom: 1.12 },
            { f: s10 + 10, x: 330, zoom: 1.12 },
            { f: s11 - 40, x: 330, zoom: 1.12 },
            { f: s11 - 6, x: 0, zoom: 0.98 },
          ]}
        >
          <Light />
          <Floor y={760} />
          {ids.map((id, i) => (
            <Abs key={id} x={330 + i * 420 - 10} y={150}>
              <Pop f={enter[i]} from={{ y: -520, scale: 1 }}>
                <CandidateCard id={id} w={400} showFeature={feat[i] >= 0} />
              </Pop>
            </Abs>
          ))}
          {ids.map((id, i) => (
            <Burst key={id} f={enter[i] - 8} x={530 + i * 420} y={420} r={170} c={color.accent} />
          ))}
        </Camera>
        {/* 앞쪽: 면접관(사장님) 뒷모습 — 반전이 아니라 BossBack 뒷모습 컷 */}
        <Abs x={-40} y={600} style={{ filter: "blur(2px)" }}>
          <Pop f={c6 + 0} from={{ y: 300, scale: 1 }} bouncy={false}>
            <BossBack size={560} />
          </Pop>
        </Abs>
        {enter.map((e, i) => (
          <Sfx key={i} at={e} name="pop" />
        ))}
        {[c7, c9].map((e, i) => (
          <Sfx key={`f${i}`} at={e} name="click" vol={0.25} />
        ))}
      </Beat>

      {/* ⑤ 로우앵글 정면 — 지원 완료 도장, 사장님 present → think */}
      <Beat f={c11} len={100000} inT="zoom">
        <Camera start={frame - c11} keys={[{ f: 0, zoom: 1.08, rx: -12, y: 30 }, { f: 120, zoom: 1.0, rx: -8, y: 0 }]}>
          <Light />
          {ids.map((id, i) => (
            <React.Fragment key={id}>
              <Abs x={150 + i * 340} y={150}>
                <CandidateCard id={id} w={300} showFeature={false} />
              </Abs>
              <Abs x={180 + i * 340} y={500}>
                <Stamp f={c11 - 10 - i * 7} bg={color.point} size={46} rot={-8 + i * 6}>
                  지원 완료
                </Stamp>
              </Abs>
            </React.Fragment>
          ))}
          <Abs x={1240} y={170}>
            <BossActor size={680} enter="jump" enterAt={frame - c11} poses={[{ f: 0, pose: "present", expression: "talk" }, { f: frame - c11 + 62, pose: "think", expression: "think" }]} />
          </Abs>
        </Camera>
        <Abs x={110} y={700}>
          <KText f={c11 - 54} text="정말 일을 맡길 만할까요?" size={76} color={color.main} stroke={false} />
        </Abs>
        <Flash f={c11} dur={5} />
        {ids.map((_, i) => (
          <Sfx key={i} at={c11} name="stamp" delay={10 + i * 7} vol={0.25} />
        ))}
      </Beat>
    </AbsoluteFill>
  );
};

/* ───────── 아직 제작 전 컷 (30초 시안 승인 후 제작) ───────── */
const Todo: React.FC<{ n: number; title: string; slot?: boolean }> = ({ n, title, slot }) => (
  <AbsoluteFill>
    <GridBg tone={slot ? "navy" : "light"} cell={60} />
    <Center y={330}>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 64, color: slot ? "#fff" : color.main }}>
        CUT {String(n).padStart(2, "0")} · {title}
      </div>
    </Center>
    <Center y={460}>{slot ? <PendingBadge size={54} /> : <div style={{ fontFamily: F, fontWeight: 700, fontSize: 40, color: "#64748B" }}>30초 시안 승인 후 제작</div>}</Center>
  </AbsoluteFill>
);
const todo = (n: number, title: string, slot = false): React.FC => {
  const C: React.FC = () => <Todo n={n} title={title} slot={slot} />;
  return C;
};
export const C03 = todo(3, "면접 과제 3종 공개");
export const C04 = todo(4, "테이프가 떨어졌다!");
export const C05 = todo(5, "세 앱에 똑같이 부탁하기");
export const C06 = todo(6, "가격보다 중요한 조건");
export const C07 = todo(7, "쇼핑 면접 결과", true);
export const C08 = todo(8, "두 번째는 전화");
export const C09 = todo(9, "피클 vs 키링 통화");
export const C10 = todo(10, "전화로 뭘 확인했나?", true);
export const C11 = todo(11, "DM은 누가 챙겨주나?");
export const C12 = todo(12, "뮤즈 앱 연결 테스트", true);
export const C13 = todo(13, "가게에 맞는 비서 찾기");
export const C14 = todo(14, "면접관의 최종 기준");
export const C15 = todo(15, "여러분의 선택은?");
