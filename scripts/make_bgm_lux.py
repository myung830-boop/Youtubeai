"""슈크림 '명품 신발 도감'용 오리지널 BGM (직접 합성 → 저작권 걱정 없음).
차분한 패드 화음 + 드문드문 맑은 벨 + 아주 낮은 킥. 느린 템포, 고급 매장 분위기.
사용: python3 scripts/make_bgm_lux.py → public/bgm/lux-gallery.mp3
"""
import subprocess
import wave
from pathlib import Path

import numpy as np

SR = 44100
BPM = 76
BEAT = 60 / BPM
BARS = 16
N = int(round(BARS * 4 * BEAT * SR))
L = np.zeros(N)
R = np.zeros(N)
rng = np.random.default_rng(11)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def add(sig, start_s, pan=0.0):
    i = int(start_s * SR)
    idx = (np.arange(len(sig)) + i) % N  # 루프 이음새 없이 감아서 더함
    l = np.sqrt((1 - pan) / 2)
    r = np.sqrt((1 + pan) / 2)
    np.add.at(L, idx, sig * l)
    np.add.at(R, idx, sig * r)


def pad(notes, dur, amp=0.05):
    t = np.arange(int(dur * SR)) / SR
    env = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.4).clip(0)
    s = np.zeros_like(t)
    for m in notes:
        f = hz(m)
        for det in (-0.12, 0.0, 0.11):  # 살짝 어긋난 3겹 → 넓고 부드러운 소리
            ff = f * 2 ** (det / 12)
            s += np.sin(2 * np.pi * ff * t + rng.uniform(0, 6)) + 0.25 * np.sin(2 * np.pi * 2 * ff * t)
    return amp * env * s / len(notes)


def bell(m, dur=2.6, amp=0.10):
    t = np.arange(int(dur * SR)) / SR
    f = hz(m)
    env = np.exp(-t * 2.2) * (1 - np.exp(-t * 400))
    return amp * env * (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 4) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 8))


def kick(amp=0.18):
    t = np.arange(int(0.35 * SR)) / SR
    f = 55 + 60 * np.exp(-t * 30)
    return amp * np.exp(-t * 9) * np.sin(2 * np.pi * np.cumsum(f) / SR)


# Am9 → Fmaj7 → Cmaj7 → G6 (각 4박 × 4마디 반복)
chords = [[57, 60, 64, 67, 71], [53, 57, 60, 64], [48, 55, 59, 64], [55, 59, 62, 64]]
bar = 4 * BEAT
for b in range(BARS):
    ch = chords[b % 4]
    add(pad(ch, bar + 1.2), b * bar, pan=0.0)
    add(pad([ch[0] - 12], bar + 0.8, amp=0.06), b * bar)
    add(kick(), b * bar)
    add(kick(0.08), b * bar + 2 * BEAT)
    # 벨: 화음 위쪽 음을 드문드문
    for k, beat in enumerate((0.5, 2.5, 3.25)):
        if (b + k) % 3 == 0:
            continue
        m = ch[(b + k) % len(ch)] + 12
        add(bell(m), b * bar + beat * BEAT, pan=rng.uniform(-0.5, 0.5))

mix = np.stack([L, R], axis=1)
mix /= np.max(np.abs(mix)) * 1.25
out = Path(__file__).resolve().parent.parent / "public" / "bgm"
out.mkdir(parents=True, exist_ok=True)
wav = out / "lux-gallery.wav"
with wave.open(str(wav), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-b:a", "160k", str(out / "lux-gallery.mp3")], check=True)
wav.unlink()
print("saved", out / "lux-gallery.mp3", f"{N / SR:.1f}s")
