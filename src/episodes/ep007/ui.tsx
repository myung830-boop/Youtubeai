import React from "react";
import { BrandIcon } from "../../brands/registry";
import { color, font, ui } from "../../styles/theme";

/**
 * 실험 #007 전용 소품.
 * - 뮤즈·키링 공식 아이콘은 아직 받지 않았다 → "공식 아이콘 삽입 예정" 자리로 둔다 (임의 심볼·색 금지).
 *   받으면 src/brands/registry.tsx에 등록(사장님 승인 후)하고 CandidateIcon만 바꾸면 된다.
 * - 뮤즈 #0866FF는 콘티 v3의 '제안 색'이다. 공식 HEX라고 표기하지 않는다.
 * - 키링 색은 공식 확인 전이라 중립색.
 */
const F = font.family;

export type CandidateId = "pickle" | "muse" | "keyring";
export const CANDIDATES: Record<CandidateId, { no: number; name: string; maker?: string; band: string; feature: string }> = {
  pickle: { no: 1, name: "피클", band: "#63D361", feature: "전화·예약 심부름" },
  muse: { no: 2, name: "뮤즈", maker: "Meta", band: "#0866FF", feature: "앱 연결 (인스타그램 등)" },
  keyring: { no: 3, name: "키링", maker: "레브잇", band: "#CBD5E1", feature: "올웨이즈를 만든 회사" },
};

/** 공식 아이콘 (피클만 저장소 기존 로고). 로고 자체는 회전·변형하지 않는다 */
export const CandidateIcon: React.FC<{ id: CandidateId; size: number }> = ({ id, size }) => {
  if (id === "pickle") return <BrandIcon id="pickle" size={size} />;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.22,
        border: `${Math.max(3, size / 40)}px dashed ${color.ink}`,
        background: "repeating-linear-gradient(45deg, #F1F5F9 0 14px, #E2E8F0 14px 28px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        fontFamily: F,
        fontWeight: 800,
        fontSize: size * 0.12,
        lineHeight: 1.25,
        color: "#475569",
      }}
    >
      공식 아이콘
      <br />
      삽입 예정
    </div>
  );
};

/** 지원자 카드: 번호 + 공식 아이콘 + 이름(·개발사) + 대표 기능 칩 */
export const CandidateCard: React.FC<{ id: CandidateId; w?: number; showFeature?: boolean; showMaker?: boolean; dim?: boolean }> = ({ id, w = 420, showFeature = true, showMaker = true, dim = false }) => {
  const c = CANDIDATES[id];
  const icon = w * 0.5;
  return (
    <div style={{ width: w, background: color.white, border: `7px solid ${color.ink}`, borderRadius: 32, boxShadow: ui.shadow(12), fontFamily: F, overflow: "hidden", opacity: dim ? 0.55 : 1 }}>
      <div style={{ height: w * 0.05, background: c.band, borderBottom: `5px solid ${color.ink}` }} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: `${w * 0.06}px ${w * 0.06}px ${w * 0.07}px` }}>
        <div style={{ alignSelf: "flex-start", background: color.main, color: "#fff", borderRadius: 999, padding: "4px 18px", fontWeight: 800, fontSize: w * 0.06 }}>지원자 {c.no}</div>
        <div style={{ height: icon, display: "flex", alignItems: "center", justifyContent: "center", margin: `${w * 0.04}px 0` }}>
          <CandidateIcon id={id} size={icon} />
        </div>
        <div style={{ fontWeight: 900, fontSize: w * 0.17, color: color.ink, letterSpacing: "-0.04em", lineHeight: 1 }}>{c.name}</div>
        <div style={{ height: w * 0.085, marginTop: w * 0.025, fontWeight: 700, fontSize: w * 0.065, color: "#475569", opacity: showMaker && c.maker ? 1 : 0 }}>{c.maker ?? ""}</div>
        <div style={{ marginTop: w * 0.03, background: color.sub, border: `4px solid ${color.ink}`, borderRadius: 999, padding: "6px 20px", fontWeight: 800, fontSize: w * 0.068, color: color.main, opacity: showFeature ? 1 : 0, whiteSpace: "nowrap" }}>{c.feature}</div>
      </div>
    </div>
  );
};

/** "예시 화면" 표시 (가상 UI 필수) */
export const ExampleTag: React.FC<{ style?: React.CSSProperties; label?: string }> = ({ style, label = "예시 화면 · 실제 앱 아님" }) => (
  <div style={{ position: "absolute", background: "#FF4D4F", color: "#fff", border: `4px solid ${color.ink}`, borderRadius: 999, padding: "4px 18px", fontFamily: F, fontWeight: 800, fontSize: 24, whiteSpace: "nowrap", ...style }}>{label}</div>
);

/** 실험 결과 대기 표시 — 수치·승자 없음 */
export const PendingBadge: React.FC<{ size?: number; style?: React.CSSProperties }> = ({ size = 40, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: size * 0.35, background: color.white, border: `${size * 0.14}px solid ${color.ink}`, borderRadius: 999, padding: `${size * 0.2}px ${size * 0.6}px`, fontFamily: F, fontWeight: 900, fontSize: size, color: color.ink, boxShadow: ui.shadow(size * 0.2), ...style }}>
    <div style={{ width: size * 0.7, height: size * 0.7, borderRadius: "50%", border: `${size * 0.12}px solid ${color.ink}`, background: color.accent }} />
    실험 결과 확인 중
  </div>
);

/* ───────── 면접실 세트 (2D 그래픽, 실사 아님) ───────── */
export const Chair: React.FC<{ w?: number; seat?: string }> = ({ w = 240, seat = "#EAF2FF" }) => (
  <svg viewBox="0 0 240 300" width={w} height={(w * 300) / 240} style={{ overflow: "visible" }}>
    <g stroke={color.ink} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
      <rect x={40} y={10} width={160} height={150} rx={26} fill={seat} />
      <line x1={70} y1={160} x2={70} y2={186} />
      <line x1={170} y1={160} x2={170} y2={186} />
      <rect x={20} y={180} width={200} height={40} rx={14} fill="#fff" />
      <line x1={44} y1={220} x2={36} y2={292} />
      <line x1={196} y1={220} x2={204} y2={292} />
      <line x1={92} y1={220} x2={96} y2={280} />
      <line x1={148} y1={220} x2={144} y2={280} />
    </g>
  </svg>
);

/** 책상 (앞쪽에 길게) */
export const Desk: React.FC<{ w?: number; children?: React.ReactNode }> = ({ w = 1500, children }) => (
  <div style={{ position: "relative", width: w, height: 210 }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 56, background: "#C99A6B", border: `8px solid ${color.ink}`, borderRadius: 18, boxShadow: ui.shadow(10) }} />
    <div style={{ position: "absolute", left: 40, right: 40, top: 56, height: 154, background: "#B07F52", border: `8px solid ${color.ink}`, borderTop: "none" }} />
    {children}
  </div>
);

/** 채용 면접표 종이 */
export const HiringSheet: React.FC<{ w?: number; rot?: number }> = ({ w = 360, rot = -6 }) => (
  <div style={{ width: w, background: "#FFFDF6", border: `6px solid ${color.ink}`, borderRadius: 14, boxShadow: ui.shadow(8), padding: `${w * 0.07}px ${w * 0.08}px`, transform: `rotate(${rot}deg)`, fontFamily: F }}>
    <div style={{ fontWeight: 900, fontSize: w * 0.1, color: color.main, letterSpacing: "-0.03em" }}>AI 비서 채용표</div>
    {["지원자 1", "지원자 2", "지원자 3"].map((t) => (
      <div key={t} style={{ display: "flex", alignItems: "center", gap: w * 0.04, marginTop: w * 0.05, fontWeight: 700, fontSize: w * 0.065, color: color.ink }}>
        <div style={{ width: w * 0.07, height: w * 0.07, border: `4px solid ${color.ink}`, borderRadius: 6 }} />
        {t}
        <div style={{ flex: 1, borderBottom: `3px dashed #94A3B8`, marginLeft: 8 }} />
      </div>
    ))}
  </div>
);

/** 이력서 종이 묶음 */
export const ResumeStack: React.FC<{ w?: number }> = ({ w = 420 }) => (
  <div style={{ position: "relative", width: w, height: w * 1.25 }}>
    {[10, -4, 3].map((r, i) => (
      <div key={i} style={{ position: "absolute", inset: 0, background: "#fff", border: `6px solid ${color.ink}`, borderRadius: 14, boxShadow: ui.shadow(8), transform: `rotate(${r}deg) translate(${i * 8}px, ${i * -6}px)`, padding: w * 0.08, fontFamily: F }}>
        {i === 2 && (
          <>
            <div style={{ fontWeight: 900, fontSize: w * 0.13, color: color.ink }}>이력서</div>
            <div style={{ display: "flex", gap: w * 0.05, marginTop: w * 0.05 }}>
              <div style={{ width: w * 0.26, height: w * 0.32, background: color.sub, border: `4px solid ${color.ink}`, borderRadius: 8 }} />
              <div style={{ flex: 1 }}>
                {[0.9, 0.7, 0.8, 0.6].map((k, j) => (
                  <div key={j} style={{ height: w * 0.035, width: `${k * 100}%`, background: "#CBD5E1", borderRadius: 4, marginTop: w * 0.035 }} />
                ))}
              </div>
            </div>
            {[1, 0.85, 0.95, 0.7, 0.9].map((k, j) => (
              <div key={j} style={{ height: w * 0.03, width: `${k * 100}%`, background: "#E2E8F0", borderRadius: 4, marginTop: w * 0.045 }} />
            ))}
          </>
        )}
      </div>
    ))}
  </div>
);

/** 의자 위 휴대폰 (AI 비서가 '앉은' 모습). 화면 안은 지원자 번호만 — 앱 화면을 흉내 내지 않음 */
export const SeatPhone: React.FC<{ w?: number; n: number }> = ({ w = 120, n }) => (
  <div style={{ width: w, height: w * 1.9, background: color.ink, borderRadius: w * 0.18, padding: w * 0.06, boxShadow: ui.shadow(8) }}>
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg, #EAF2FF, #FFFFFF)", borderRadius: w * 0.13, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: F, fontWeight: 900, color: color.main }}>
      <div style={{ fontSize: w * 0.2 }}>AI</div>
      <div style={{ fontSize: w * 0.36, lineHeight: 1 }}>{n}</div>
    </div>
  </div>
);

/** 사람 실루엣 (지원자가 '사람은 아니다' 장면) */
export const PersonGhost: React.FC<{ w?: number }> = ({ w = 150 }) => (
  <svg viewBox="0 0 100 130" width={w} height={w * 1.3}>
    <circle cx={50} cy={34} r={24} fill="#CBD5E1" stroke={color.ink} strokeWidth={5} strokeDasharray="8 6" />
    <path d="M10,126 Q12,70 50,66 Q88,70 90,126 Z" fill="#CBD5E1" stroke={color.ink} strokeWidth={5} strokeDasharray="8 6" />
  </svg>
);

/** 벽에 붙은 표지판 */
export const WallSign: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 64 }) => (
  <div style={{ display: "inline-block", background: color.main, color: "#fff", border: `7px solid ${color.ink}`, borderRadius: 22, boxShadow: ui.shadow(12), padding: `${size * 0.2}px ${size * 0.6}px`, fontFamily: F, fontWeight: 900, fontSize: size, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
    {children}
  </div>
);
