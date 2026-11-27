"""긴 자막을 한 줄 길이로 나눔 (음성인식 단어 시간으로 나눌 시점을 정함).
사용: python3 scripts/split_srt_oneline.py in.srt words.json out.srt [최대글자=24]
"""
import json, re, sys, unicodedata as ud
src, wj, dst = sys.argv[1:4]; MAX = int(sys.argv[4]) if len(sys.argv) > 4 else 24
N = lambda s: ud.normalize("NFC", s)
toSec = lambda t: sum(float(x) * m for x, m in zip(t.strip().replace(",", ".").split(":"), [3600, 60, 1]))
def fmt(s):
    ms = int(round(s * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); sec, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{sec:02},{ms:03}"
cues = []
for b in re.split(r"\n\s*\n", N(open(src, encoding="utf-8-sig").read().replace("\r", "")).strip()):
    ls = b.split("\n"); k = [i for i, l in enumerate(ls) if "-->" in l][0]
    a, z = ls[k].split("-->"); cues.append([toSec(a), toSec(z), " ".join(ls[k + 1:]).strip()])
# 음성인식 글자(한글)와 시간
toks = [(x["t"], c) for x in json.load(open(wj)) for c in N(x["tok"]) if re.match("[가-힣0-9]", c)]

def split_words(text):
    words = text.split(); parts, cur = [], ""
    for w in words:
        if cur and len(cur) + 1 + len(w) > MAX: parts.append(cur); cur = w
        else: cur = (cur + " " + w).strip()
    parts.append(cur)
    # 너무 짧은 마지막 조각은 앞과 균형 맞추기
    if len(parts) >= 2 and len(parts[-1]) < 6:
        allw = (parts[-2] + " " + parts[-1]).split(); half = len(" ".join(allw)) / 2; a = ""
        for i, w in enumerate(allw):
            if len((a + " " + w).strip()) > half: break
            a = (a + " " + w).strip()
        parts[-2:] = [a, " ".join(allw[len(a.split()):])]
    return [p for p in parts if p]

out = []
for s, e, text in cues:
    parts = split_words(text)
    if len(parts) == 1: out.append((s, e, text)); continue
    chars = [re.sub("[^가-힣0-9]", "", p) for p in parts]; total = sum(len(c) for c in chars)
    win = [t for t, _ in toks if s - 0.2 <= t <= e + 0.2]
    t0 = s; acc = 0
    for i, p in enumerate(parts):
        acc += len(chars[i])
        if i == len(parts) - 1: t1 = e
        elif len(win) >= 4:
            j = min(len(win) - 1, max(0, round(acc / total * len(win))))
            t1 = max(t0 + 0.6, min(e - 0.4, (win[j - 1] + win[j]) / 2 if j > 0 else win[j]))
        else: t1 = s + (e - s) * acc / total
        out.append((t0, t1, p)); t0 = t1
with open(dst, "w", encoding="utf-8") as f:
    for i, (s, e, t) in enumerate(out, 1): f.write(f"{i}\n{fmt(s)} --> {fmt(e)}\n{t}\n\n")
print(len(cues), "→", len(out), "줄, 최대", max(len(t) for _, _, t in out), "자")
