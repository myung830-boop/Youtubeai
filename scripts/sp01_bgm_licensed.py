"""SP01 배경음악 — 라이선스 음악(CC BY / 퍼블릭 도메인)을 파트별로 이어 붙여 sfx/bgm_full.mp3 를 만든다.
사용: python3 scripts/sp01_bgm_licensed.py <음원 폴더>
음원 폴더에는 아래 TRACKS 의 키 이름(.bin, 원본 그대로)이 있어야 한다. 출처는 docs/episodes/shoecream-sp01/sources.md [음악].
파트 구간(초)은 지시서 12장 분위기에 맞춤: 오프닝 스포츠 / 모델 비교 전자음 / 역사 빈티지 / 기능 리드미컬 / 기록 긴장 오케스트라 / 세탁 차분 / 엔딩 희망.
"""
import subprocess, sys, os
import numpy as np
SR = 48000
src = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public/shoecream-sp01/sfx/bgm_full.mp3")
TOTAL = 420.0

def load(k):
    p = os.path.join(src, k + ".bin")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

def lufs_gain(x, target=-31.5):
    # 간이 음량 맞춤 (RMS 기준) — 최종 음량은 finalize 단계에서 -14 LUFS 로 맞춤
    r = np.sqrt((x ** 2).mean()) + 1e-9
    return 10 ** ((target - 20 * np.log10(r)) / 20)

# (트랙, 영상 시작, 영상 끝, 트랙 안 시작 위치, 페이드 인, 페이드 아웃, 음량 보정 dB)
PARTS = [
    ("open_volatile", 0.0, 29.4, 29.0, 0.2, 0.25, 0),
    ("cmp_dance", 31.0, 195.6, 0.0, 0.8, 1.5, -1),
    ("hist_maple", 195.0, 235.6, 0.0, 0.6, 1.2, -1),
    ("tech_ai", 235.0, 300.6, 36.0, 0.6, 1.0, -2),
    ("tense_dramatic", 300.0, 341.0, None, 0.8, 2.0, -1),
    ("calm_tranq", 340.0, 405.8, 0.0, 1.5, 1.5, 2),
    ("end_inspire", 405.0, 420.0, None, 0.8, 1.2, 0),
]
mix = np.zeros((int(TOTAL * SR), 2), np.float32)
for k, a, b, off, fi, fo, db in PARTS:
    x = load(k)
    n = int((b - a) * SR)
    if off is None and k == "tense_dramatic":
        # 가장 센 타격(스팅어)이 기록 경신 순간(325.8초)에 오도록
        e = np.abs(x[:, 0]); w = int(0.05 * SR)
        env = np.convolve(e, np.ones(w) / w, "same")
        pk = int(np.argmax(env[: len(env) - int(10 * SR)]))
        off = pk / SR - (325.8 - a)
    if off is None and k == "end_inspire":
        off = len(x) / SR - (b - a) - 0.5  # 곡의 마지막 부분 (끝맺음)
    s0 = int(off * SR)
    seg = x[s0:s0 + n]
    if len(seg) < n: seg = np.vstack([seg, np.zeros((n - len(seg), 2), np.float32)])
    seg = seg * lufs_gain(seg) * 10 ** (db / 20)
    env = np.ones(n, np.float32)
    ni, no = int(fi * SR), int(fo * SR)
    env[:ni] = np.linspace(0, 1, ni); env[n - no:] = np.minimum(env[n - no:], np.linspace(1, 0, no))
    i0 = int(a * SR)
    mix[i0:i0 + n] += seg[: len(mix) - i0] * env[: len(mix) - i0, None]
    print(f"{k}: {a:.1f}-{b:.1f}s  트랙 {off:.1f}s부터")
# 타이틀(29.4–31초)은 비움: 효과음 '임팩트'만
mix[int(29.4 * SR):int(31 * SR)] = 0
mix[int((TOTAL - 1.0) * SR):] *= np.linspace(1, 0, len(mix) - int((TOTAL - 1.0) * SR))[:, None]
pk = np.abs(mix).max(); mix = mix / max(pk, 1e-6) * 0.89 if pk > 0.89 else mix
p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", OUT], input=mix.tobytes(), check=True)
print("->", OUT)
