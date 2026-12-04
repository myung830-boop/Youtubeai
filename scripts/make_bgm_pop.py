"""'명품 신발 도감' V03용 오리지널 BGM (직접 합성 → 저작권 걱정 없음).
120 BPM 하우스 그루브: 4박 킥 + 엇박 하이햇 + 2·4박 클랩 + 베이스 + 코드 스탭.
120 BPM = 한 박 0.5초 = 15프레임(30fps) → 화면 컷·줌 펀치를 박자에 맞추기 쉬움.
사용: python3 scripts/make_bgm_pop.py → public/bgm/dex-groove.mp3
"""
import subprocess
import wave
from pathlib import Path

import numpy as np

SR = 44100
BPM = 120
BEAT = 60 / BPM
BARS = 16
N = int(round(BARS * 4 * BEAT * SR))
L = np.zeros(N)
R = np.zeros(N)
rng = np.random.default_rng(5)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def add(sig, t, pan=0.0):
    i = int(t * SR)
    idx = (np.arange(len(sig)) + i) % N
    np.add.at(L, idx, sig * np.sqrt((1 - pan) / 2))
    np.add.at(R, idx, sig * np.sqrt((1 + pan) / 2))


def kick(amp=0.55):
    t = np.arange(int(0.32 * SR)) / SR
    f = 48 + 110 * np.exp(-t * 38)
    return amp * np.exp(-t * 11) * np.sin(2 * np.pi * np.cumsum(f) / SR)


def hat(open_=False, amp=0.09):
    t = np.arange(int((0.22 if open_ else 0.05) * SR)) / SR
    n = rng.normal(0, 1, len(t))
    n = np.diff(n, prepend=0)  # 고음만 남기기
    return amp * n * np.exp(-t * (14 if open_ else 70))


def clap(amp=0.22):
    t = np.arange(int(0.25 * SR)) / SR
    n = rng.normal(0, 1, len(t))
    env = np.exp(-t * 22) * (1 + 0.6 * (np.sin(2 * np.pi * 90 * t) > 0))
    return amp * n * env


def bass(m, dur, amp=0.32):
    t = np.arange(int(dur * SR)) / SR
    f = hz(m)
    env = np.minimum(1, t / 0.01) * np.exp(-t * 3.5)
    return amp * env * (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t))


def stab(notes, dur=0.28, amp=0.085):
    t = np.arange(int(dur * SR)) / SR
    env = np.minimum(1, t / 0.005) * np.exp(-t * 9)
    s = np.zeros_like(t)
    for m in notes:
        f = hz(m)
        s += np.sign(np.sin(2 * np.pi * f * t)) * 0.35 + np.sin(2 * np.pi * f * t)  # 살짝 거친 오르간 톤
    return amp * env * s / len(notes)


# 코드: Dm9 → G13 → Cmaj9 → Am9 (밝고 세련된 진행)
chords = [[62, 65, 69, 72, 76], [59, 64, 65, 69], [60, 64, 67, 71, 74], [57, 60, 64, 67, 71]]
roots = [38, 43, 36, 33]
bar = 4 * BEAT
for b in range(BARS):
    t0 = b * bar
    ch, rt = chords[b % 4], roots[b % 4]
    for k in range(4):
        add(kick(), t0 + k * BEAT)
        add(hat(True), t0 + k * BEAT + BEAT / 2, pan=0.3)
        add(hat(False, 0.05), t0 + k * BEAT + BEAT * 0.25, pan=-0.3)
        add(hat(False, 0.05), t0 + k * BEAT + BEAT * 0.75, pan=-0.3)
    add(clap(), t0 + BEAT)
    add(clap(), t0 + 3 * BEAT)
    # 베이스: 엇박 위주 그루브
    for pos, off in ((0.0, 0), (0.75, 0), (1.5, 12), (2.5, 0), (3.25, 7)):
        add(bass(rt + off, BEAT * 0.45), t0 + pos * BEAT)
    # 코드 스탭: 엇박
    for pos in (0.5, 1.75, 2.5, 3.5):
        add(stab(ch), t0 + pos * BEAT, pan=rng.uniform(-0.4, 0.4))

mix = np.stack([L, R], axis=1)
mix = np.tanh(mix * 1.3)  # 살짝 눌러 붙이기
mix /= np.max(np.abs(mix)) * 1.15
out = Path(__file__).resolve().parent.parent / "public" / "bgm"
wav = out / "dex-groove.wav"
with wave.open(str(wav), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-b:a", "160k", str(out / "dex-groove.mp3")], check=True)
wav.unlink()
print("saved", out / "dex-groove.mp3", f"{N / SR:.1f}s")
