"""슈크림 SP01 본편 7분 임시 음악 (합성, 무료·라이선스 문제 없음). 구간별 분위기:
0–29.4 오프닝 펄스 / 31–195 일렉트로닉 / 195–235 빈티지 / 235–300 리드미컬 /
300–325.8 긴장 → 무음 → 326.3 터짐 / 330–340 전환 / 340–405 잔잔(세탁) / 405–420 희망 엔딩
실행: python3 scripts/sp01_bgm_full.py → public/shoecream-sp01/sfx/bgm_full.wav"""
import numpy as np, wave, os
SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'shoecream-sp01', 'sfx')
rng = np.random.default_rng(11)
TOTAL = 420.0
mus = np.zeros(int(SR * TOTAL))
def t(d): return np.arange(int(SR * d)) / SR
def env(n, att, dec):
    tt = np.arange(n) / SR; return np.minimum(1, tt / max(att, 1e-4)) * np.exp(-tt / dec)
def add(x, at, g=1.0):
    i = int(at * SR)
    if i >= len(mus): return
    j = min(len(mus), i + len(x)); mus[i:j] += x[:j - i] * g
def smooth(x, k):  # 이동평균 저역통과 (벡터 연산)
    c = np.cumsum(np.concatenate([[0], x])); return (c[k:] - c[:-k]) / k
def fade(x, a, b):
    n = len(x); e = np.ones(n); ia, ib = int(a * SR), int(b * SR)
    if ia: e[:ia] = np.linspace(0, 1, ia)
    if ib: e[n - ib:] = np.linspace(1, 0, ib)
    return x * e

dk = t(0.35); KICK = np.sin(2*np.pi*(110*np.exp(-dk*25)+45)*dk) * env(len(dk), 0.001, 0.12)
dh = t(0.06); _n = rng.standard_normal(len(dh) + 7); HAT = (_n[7:] - smooth(_n, 8)) * env(len(dh), 0.0005, 0.015)
ds = t(0.2); SNARE = rng.standard_normal(len(ds)) * env(len(ds), 0.001, 0.06) * 0.7 + np.sin(2*np.pi*190*ds) * env(len(ds), 0.001, 0.05)
def pluck(f, d=0.6, dec=0.25, bright=0.35):
    x = t(d); return (np.sin(2*np.pi*f*x) + bright * np.sin(2*np.pi*2*f*x) + bright * 0.4 * np.sin(2*np.pi*3*f*x)) * env(len(x), 0.003, dec)
def piano(f, d=2.5):
    x = t(d); return (np.sin(2*np.pi*f*x) + 0.4*np.sin(2*np.pi*2*f*x)*np.exp(-x*3) + 0.15*np.sin(2*np.pi*3*f*x)*np.exp(-x*5)) * env(len(x), 0.004, 0.9)
def pad(freqs, d, g=0.05, wob=0.2):
    x = t(d); y = sum(np.sin(2*np.pi*f*x + 0.3*np.sin(2*np.pi*wob*x)) for f in freqs); return fade(y, min(1.5, d/3), min(1.5, d/3)) * g
def bass(f, d):
    x = t(d); return (np.sin(2*np.pi*f*x) * 0.8 + np.sin(2*np.pi*2*f*x) * 0.2) * env(len(x), 0.01, 0.25)
N = lambda m: 440 * 2 ** ((m - 69) / 12)  # MIDI → Hz

# 1) 오프닝 펄스 (첫 30초 테스트와 같은 느낌) 124BPM
beat = 60 / 124; tt = 2.5; k = 0; roots = [55.0, 55.0, 65.41, 49.0]
while tt < 29.4:
    add(KICK, tt, 0.9)
    if k % 2: add(SNARE, tt, 0.45)
    add(HAT, tt + beat/2, 0.25)
    if tt > 10: add(HAT, tt + beat/4, 0.12); add(HAT, tt + 3*beat/4, 0.12)
    add(bass(roots[(k // 4) % 4], beat * 0.9), tt + beat/2, 0.55)
    tt += beat; k += 1
add(pad([220, 277.18, 329.63], 27, 0.05), 2.5)

# 2) 일렉트로닉 (31–195) 112BPM: 가벼운 킥 + 아르페지오, 섹션마다 화음 진행
beat = 60 / 112; tt = 31.0; k = 0
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
while tt < 194.5:
    ch = prog[(k // 16) % 4]
    if k % 4 == 0: add(KICK, tt, 0.55)
    if k % 8 == 4 and tt > 40: add(SNARE, tt, 0.2)
    add(HAT, tt + beat/2, 0.12)
    add(pluck(N(ch[k % 3] + 12), 0.5, 0.18), tt, 0.16)
    if k % 4 == 0: add(bass(N(ch[0] - 24), beat * 3.6), tt, 0.4)
    if k % 16 == 0: add(pad([N(m) for m in ch], beat * 16 + 1, 0.025), tt)
    tt += beat / 2; k += 1
# 3) 빈티지 (195–235): 느린 왈츠풍 피아노 + 테이프 흔들림
tt = 195.6; k = 0; vprog = [[50, 57, 62, 66], [55, 59, 62, 67], [52, 55, 59, 64], [57, 61, 64, 69]]
while tt < 233:
    ch = vprog[(k // 3) % 4]
    add(piano(N(ch[0] - 12) * (1 + 0.003 * np.sin(tt)), 2.0), tt, 0.25) if k % 3 == 0 else add(sum(piano(N(m), 1.2) for m in ch[1:]), tt, 0.09)
    tt += 0.75; k += 1
x = t(39); add(np.convolve(rng.standard_normal(len(x)), np.ones(30)/30, 'same') * 0.012, 195.5)  # 레코드 잡음
# 4) 리드미컬 (235–300) 124BPM 드라이브
beat = 60 / 124; tt = 235.0; k = 0; rprog = [45, 45, 48, 43]
while tt < 299.6:
    add(KICK, tt, 0.75)
    if k % 2: add(SNARE, tt, 0.35)
    add(HAT, tt + beat/2, 0.2); add(HAT, tt + beat/4, 0.08)
    r = rprog[(k // 8) % 4]; add(bass(N(r - 12), beat * 0.45), tt + beat/2, 0.5)
    if k % 2 == 0: add(pluck(N(r + 24 + (0, 7, 12, 7)[(k // 2) % 4]), 0.4, 0.12), tt, 0.12)
    tt += beat; k += 1
# 5) 긴장 (300–325.8): 심장박동 + 상승 드론 → 무음 → 터짐
tt = 300.3; bpm = 70
while tt < 325.5:
    add(KICK, tt, 0.6); add(KICK, tt + 0.22, 0.35)
    bpm = min(140, bpm + 4); tt += 60 / bpm
x = t(25.4); f = 55 * (1 + x / 25.4); drone = np.sin(2*np.pi*np.cumsum(f)/SR) + 0.5*np.sin(2*np.pi*np.cumsum(f*1.5)/SR)
add(drone * (x / 25.4) ** 2 * 0.25, 300.3)
mus[int(325.8 * SR):int(326.3 * SR)] = 0
x = t(4); add(np.sin(2*np.pi*(50*np.exp(-x*2)+30)*x) * env(len(x), 0.002, 0.8), 326.3, 0.6)
add(pad([N(m) for m in (57, 61, 64, 69)], 4.2, 0.05), 326.3)
# 6) 전환 (330–340)
add(pad([N(m) for m in (53, 57, 60, 64)], 10.5, 0.04, 0.1), 330.0)
# 7) 잔잔 (340–405): 피아노 아르페지오 + 패드 72BPM
tt = 341.0; k = 0; cprog = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]]
while tt < 404:
    ch = cprog[(k // 8) % 4]
    add(piano(N(ch[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]]), 2.0), tt, 0.13)
    if k % 8 == 0: add(piano(N(ch[0] - 12), 3.5), tt, 0.16); add(pad([N(m) for m in ch[:3]], 6.8, 0.018, 0.1), tt)
    tt += 60 / 72; k += 1
# 8) 희망 엔딩 (405–420): 장조 상승, 419에서 페이드아웃
hp = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79]]
for i, ch in enumerate(hp):
    at = 405 + i * 3.2
    add(sum(piano(N(m), 3.5) for m in ch), at, 0.1); add(piano(N(ch[0] - 12), 3.5), at, 0.16)
    add(pad([N(m) for m in ch], 4.0, 0.03), at)
for i in range(16):
    add(pluck(N(72 + (0, 4, 7, 12)[i % 4]), 0.5, 0.2), 408 + i * 0.4, 0.07)
mus[int(417.5 * SR):] *= np.linspace(1, 0, len(mus) - int(417.5 * SR))
mus[int(29.4 * SR):int(31 * SR)] *= 0  # 타이틀 구간 비움 (타이틀 임팩트만)

m = np.max(np.abs(mus)); y = (mus / m * 0.8 * 32767).astype(np.int16)
with wave.open(os.path.join(OUT, 'bgm_full.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
print('ok', len(mus) / SR)
# 저장소 용량을 줄이려고 mp3로 변환
import subprocess
wav = os.path.join(OUT, 'bgm_full.wav')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-b:a', '192k', os.path.join(OUT, 'bgm_full.mp3')], check=True)
os.remove(wav)
