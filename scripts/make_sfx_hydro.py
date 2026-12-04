"""가수분해 편 효과음 합성 (저작권 걱정 없음) → public/sfx/{crunch,drip,snap,thud}.wav
python3 scripts/make_sfx_hydro.py
"""
import numpy as np, wave, os
SR = 44100
out = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")
rng = np.random.default_rng(11)

def save(name, x, gain=0.8):
    x = x / (np.max(np.abs(x)) + 1e-9) * gain
    f = int(SR * 0.003); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    with wave.open(os.path.join(out, name + ".wav"), "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def lp(x, cut):
    k = 1 - np.exp(-2 * np.pi * cut / SR); y = np.zeros_like(x); a = 0.0
    for i in range(len(x)): a += k * (x[i] - a); y[i] = a
    return y
def hp(x, cut): return x - lp(x, cut)

# 와삭 (crunch): 짧은 노이즈 알갱이 수십 개 + 낮은 '퍽'
d = 0.9; n = int(SR * d); x = np.zeros(n)
for _ in range(70):
    s = int(rng.uniform(0, 0.55) ** 1.6 * SR); L = int(rng.uniform(0.004, 0.03) * SR)
    if s + L >= n: continue
    g = rng.normal(0, 1, L) * np.exp(-np.arange(L) / (L * 0.3)) * rng.uniform(0.3, 1.0)
    x[s:s + L] += g
x = hp(x, 900) * 0.9 + lp(x, 300) * 1.6
body = np.sin(2 * np.pi * 90 * np.arange(int(SR * 0.12)) / SR) * np.exp(-np.arange(int(SR * 0.12)) / (SR * 0.03))
x[:len(body)] += body * 1.2
x *= np.exp(-np.arange(n) / (SR * 0.35))
save("crunch", x, 0.85)

# 똑 (drip): 위로 휘는 짧은 사인
d = 0.25; tt = np.arange(int(SR * d)) / SR
f = 900 + 1500 * (1 - np.exp(-tt / 0.02))
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.04)
save("drip", x, 0.7)

# 툭 (snap): 딸깍 + 짧은 고음
d = 0.12; tt = np.arange(int(SR * d)) / SR
x = rng.normal(0, 1, len(tt)) * np.exp(-tt / 0.004)
x = hp(x, 1500) + np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt / 0.015) * 0.6
save("snap", x, 0.7)

# 쿵 (thud): 낮고 부드러운 상자 닫힘
d = 0.35; tt = np.arange(int(SR * d)) / SR
x = np.sin(2 * np.pi * (70 + 40 * np.exp(-tt / 0.03)) * tt) * np.exp(-tt / 0.08)
x += lp(rng.normal(0, 1, len(tt)), 600) * np.exp(-tt / 0.02) * 3
save("thud", x, 0.8)
print("ok")

# 째깍 (tick): 시계 초침 한 번
d = 0.08; tt = np.arange(int(SR * d)) / SR
x = hp(rng.normal(0, 1, len(tt)), 2500) * np.exp(-tt / 0.003) + np.sin(2 * np.pi * 3200 * tt) * np.exp(-tt / 0.006) * 0.5
save("tick", x, 0.6)
print("tick ok")
