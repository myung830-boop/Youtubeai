"""슈크림 SP01 첫 30초 테스트용 임시 효과음·음악 합성 (무료, 라이선스 문제 없음).
실행: python3 scripts/sp01_synth_audio.py → public/shoecream-sp01/sfx/*.wav, bgm_test.wav"""
import numpy as np, wave, os
SR = 48000
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'shoecream-sp01', 'sfx')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)
def save(name, x, peak=0.9):
    x = np.asarray(x, dtype=np.float64); m = np.max(np.abs(x)) or 1
    x = (x / m * peak * 32767).astype(np.int16)
    with wave.open(os.path.join(OUT, name), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes())
def t(d): return np.arange(int(SR * d)) / SR
def lp(x, a):  # 1차 저역통과
    y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y
def env(n, att, dec):
    tt = np.arange(n) / SR; e = np.minimum(1, tt / max(att, 1e-4)) * np.exp(-tt / dec); return e
# (2026-12-04 사장님 요청: 효과음을 더 부드럽게) — 고음·잡음 성분을 줄이고, 시작을 둥글게, 끝을 길게
def soft(x, a=0.004):  # 시작 클릭 방지 페이드인
    n = int(SR * a); x = x.copy(); x[:n] *= np.linspace(0, 1, n); return x
def lp2(x, a):  # 2번 걸러 더 둥글게
    return lp(lp(x, a), a)
def verb(x, d=0.35, g=0.25):  # 짧은 잔향 (부드러운 꼬리)
    y = x.copy()
    for k, dl in enumerate((0.031, 0.047, 0.071, 0.103)):
        n = int(SR * dl); y[n:] += x[:-n] * g * (0.7 ** k)
    return y
# 발소리: 낮고 둥근 "툭"
d = t(0.3); thud = np.sin(2*np.pi*(70*np.exp(-d*14)+45)*d) * env(len(d), 0.006, 0.06)
save('step.wav', soft(thud + lp2(rng.standard_normal(len(d)), 0.08) * env(len(d), 0.004, 0.025) * 0.25), 0.7)
# 시계 틱: 높은 '틱' 대신 나무 블록 같은 '톡'
d = t(0.12); save('tick.wav', soft(np.sin(2*np.pi*1150*d) * env(len(d), 0.002, 0.018) + np.sin(2*np.pi*2300*d) * env(len(d), 0.002, 0.008) * 0.2), 0.6)
# 분리음: 금속 '철컥' 대신 부드러운 '뽁'(마림바 느낌)
d = t(0.35); save('click.wav', soft(verb(np.sin(2*np.pi*660*d) * env(len(d), 0.003, 0.07) + np.sin(2*np.pi*1320*d) * env(len(d), 0.003, 0.03) * 0.25, g=0.15)), 0.65)
# 물방울
d = t(0.35); f = 500 + 900 * (d / 0.35) ** 0.6
save('drop.wav', soft(verb(np.sin(2*np.pi*np.cumsum(f)/SR) * env(len(d), 0.004, 0.07), g=0.2)), 0.7)
# 휙: 더 낮고 느린 바람결
d = t(0.7); n = rng.standard_normal(len(d)); a = 0.01 + 0.12 * np.sin(np.pi * d / 0.7) ** 2
y = np.zeros_like(n); st = 0
for i, v in enumerate(n): st += a[i] * (v - st); y[i] = st
save('whoosh.wav', lp(y, 0.3) * np.sin(np.pi * d / 0.7) ** 1.5, 0.6)
# 임팩트: 갈라지는 소리 없이 낮고 둥근 '둥'
d = t(2.0); boom = np.sin(2*np.pi*(48*np.exp(-d*2.5)+32)*d) * env(len(d), 0.012, 0.6)
save('impact.wav', soft(verb(boom + lp2(rng.standard_normal(len(d)), 0.05) * env(len(d), 0.01, 0.12) * 0.2, g=0.2), 0.012), 0.75)
# 라이저: 잡음 줄이고 사인파 위주
d = t(1.5); f = 220 + 660 * (d / 1.5) ** 2
save('riser.wav', (np.sin(2*np.pi*np.cumsum(f)/SR) * 0.6 + lp2(rng.standard_normal(len(d)), 0.06) * 0.25) * (d / 1.5) ** 2.5, 0.55)
# 함성 (군중 노이즈)
d = t(1.6); crowd = sum(lp(rng.standard_normal(len(d)), 0.03 + 0.02 * k) for k in range(4))
save('crowd.wav', crowd * np.minimum(1, d / 0.35) * np.exp(-np.maximum(0, d - 0.9) * 3), 0.55)
# 바람
d = t(2.6); save('wind.wav', lp2(rng.standard_normal(len(d)), 0.012) * np.sin(np.pi * d / 2.6), 0.5)
# 숨소리
d = t(0.7); save('breath.wav', lp2(rng.standard_normal(len(d)), 0.12) * np.sin(np.pi * d / 0.7) ** 2, 0.4)

# ── 임시 음악: 124 BPM 스포츠 펄스 (2.5초부터, 28.5초부터 빌드업, 29.5초 정지 → 타이틀 임팩트)
total = 32.0; bpm = 124; beat = 60 / bpm
mus = np.zeros(int(SR * total))
def add(x, at, g=1.0):
    i = int(at * SR); j = min(len(mus), i + len(x)); mus[i:j] += x[:j - i] * g
dk = t(0.35); kick = np.sin(2*np.pi*(110*np.exp(-dk*25)+45)*dk) * env(len(dk), 0.001, 0.12)
dh = t(0.06); hat = (rng.standard_normal(len(dh)) - lp(rng.standard_normal(len(dh)), 0.6)) * env(len(dh), 0.0005, 0.015)
ds = t(0.2); snare = rng.standard_normal(len(ds)) * env(len(ds), 0.001, 0.06) * 0.7 + np.sin(2*np.pi*190*ds) * env(len(ds), 0.001, 0.05)
dbass = t(beat * 0.9)
roots = [55.0, 55.0, 65.41, 49.0]
tt = 2.5; k = 0
while tt < 29.4:
    add(kick, tt, 0.9)
    if k % 2 == 1: add(snare, tt, 0.45)
    add(hat, tt + beat / 2, 0.25)
    if tt > 10: add(hat, tt + beat / 4, 0.12); add(hat, tt + 3 * beat / 4, 0.12)
    r = roots[(k // 4) % 4]
    add(np.sin(2*np.pi*r*dbass) * env(len(dbass), 0.01, 0.25) * 0.8 + np.sin(2*np.pi*2*r*dbass) * env(len(dbass), 0.01, 0.15) * 0.2, tt + beat / 2, 0.55)
    tt += beat; k += 1
pad_t = t(total); pad = np.zeros_like(pad_t)
for f0 in (220, 277.18, 329.63):
    pad += np.sin(2*np.pi*f0*pad_t + 0.3 * np.sin(2*np.pi*0.2*pad_t))
pad *= np.clip((pad_t - 2.5) / 3, 0, 1) * np.clip((29.5 - pad_t) / 0.05, 0, 1) * 0.05
mus += pad
save('bgm_test.wav', mus, 0.8)
print('ok', sorted(os.listdir(OUT)))
