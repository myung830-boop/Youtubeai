#!/usr/bin/env python3
"""3편 v2 편집 (수정판): 이음새 0.35초 디졸브 + 소리 크로스페이드, 효과음은 작게(-33 LUFS), 단순한 음악 한 곡, -14 LUFS
gulbi/ep3v2/ 에서 실행: python3 -I final_cut.py
"""
import json, subprocess

FPS = 25
X = 0.35   # 이음새 디졸브 길이 (같은 화면끼리 이어지므로 짧게 겹쳐 부드럽게)
CUT = 0.04 # 의도한 컷(고양이 공개 등)은 사실상 바로 컷

# (파일, 시작, 끝, 다음으로 넘어갈 때 전환)
SEQ = [
    ("seg/S01.mp4", 0, None, X),
    ("seg/S02.mp4", 0, 8.7, X),        # 계단참에 옆으로 선 부분(배가 보임) 제외
    ("seg/S03.mp4", 2.4, None, X),     # 같은 이유로 앞 2.4초 제외
    # 꽃 냄새 맡는 옆모습: 배 아래가 보여서 머리·꽃 쪽으로 천천히 확대 (여자아이 표현)
    ("seg/S04.mp4", 0, None, X, [(0, 1, 960, 540), (6.2, 1, 960, 540), (7.0, 1.5, 700, 420)]),
    ("../ep3/E.mp4", 0, None, X, [(0, 1.5, 700, 420), (3.83, 1.5, 700, 420), (3.84, 1, 960, 540)]),
    # 연석 앞 옆모습: 같은 이유로 머리·도로 쪽 확대
    ("seg/S06.mp4", 0, None, X, [(0, 1, 960, 540), (2.6, 1, 960, 540), (3.4, 1.8, 640, 300)]),
    ("../ep3/F.mp4", 0, 5.36, CUT, [(0, 1.8, 640, 300)]),   # 연석 앞 (원본 컷 5.36에서 끊음)
    ("../ep3/F.mp4", 5.36, 8.8, CUT),  # 경적에 깜짝 클로즈업
    ("../ep3/F.mp4", 8.8, 12.88, 0.5), # 사람들 다리 사이에서 신호 기다리며 올려다봄 → 걷기 시작은 디졸브로
    ("../ep3/F.mp4", 12.88, None, X),
    ("seg/S08.mp4", 2.9, None, X),     # 횡단보도 옆모습(배가 보임) 제외, 뒤쪽 비스듬한 각도부터
    ("seg/S09.mp4", 0, 1.0, X),        # 잔디밭을 바라보는 부분
    ("seg/S09.mp4", 5.1, None, X),     # 옆으로 달리는 부분·건너뛰는 컷 제외, 정면으로 걸어오는 부분부터
    ("seg/S10.mp4", 0, None, X),
    ("seg/S11a.mp4", 0, 4.6, CUT),   # 끝의 멈춘 0.6초는 뺌
    ("seg/S11b.mp4", 0, None, CUT),
    ("seg/S11c.mp4", 0, None, 0),
]


def run(c):
    return subprocess.run(c, check=True, text=True, capture_output=True)


def dur(f):
    out = run(["ffprobe", "-v", "error", "-show_entries", "stream=duration", "-of", "csv=p=0", f]).stdout.split()
    return min(float(x) for x in out if x not in ("", "N/A"))


def lufs(f, ss=0, to=None):
    c = ["ffmpeg", "-nostats", "-ss", str(ss)] + (["-to", str(to)] if to else []) + ["-i", f, "-af", "ebur128", "-f", "null", "-"]
    e = subprocess.run(c, text=True, capture_output=True).stderr
    v = [l.split()[1] for l in e.splitlines() if l.strip().startswith("I:")]
    try:
        return float(v[-1])
    except (IndexError, ValueError):
        return -45.0


def interp(keys, k):
    """구간별 직선 보간 식 (t = 클립 안 시간)"""
    e = str(keys[-1][k])
    for (t0, *a), (t1, *b) in reversed(list(zip(keys, keys[1:]))):
        v0, v1 = a[k - 1], b[k - 1]
        seg = f"({v0}+({v1}-{v0})*(t-{t0})/{max(t1 - t0, 1e-3)})"
        e = f"if(lt(t,{t1}),{seg},{e})"
    return f"if(lt(t,{keys[0][0]}),{keys[0][k]},{e})"


def zoom_filter(keys):
    """머리 쪽으로 확대: 4K로 키운 뒤 확대·이동해서 흔들림을 줄인다"""
    keys = [(t, z, cx * 2, cy * 2) for t, z, cx, cy in keys]
    z, cx, cy = (interp(keys, k).replace("t", "(in/%d)" % FPS).replace("if(l(in/%d)" % FPS, "if(lt") for k in (1, 2, 3))
    return (f"scale=3840:2160,zoompan=z='{z}':x='clip({cx}-iw/zoom/2,0,iw-iw/zoom)':"
            f"y='clip({cy}-ih/zoom/2,0,ih-ih/zoom)':d=1:s=1920x1080:fps={FPS},")


inputs, fc, items = [], [], []
for i, (f, ss, to, xd, *zk) in enumerate(SEQ):
    to = to if to is not None else dur(f)
    g = max(-10, min(4, -33 - lufs(f, ss, to)))     # 효과음은 배경처럼 작게
    inputs += ["-i", f]
    fc.append(f"[{i}:v]trim={ss}:{to},setpts=PTS-STARTPTS,fps={FPS},{zoom_filter(zk[0]) if zk else ''}scale=1920:1080,format=yuv420p,setsar=1,settb=AVTB[v{i}]")
    fc.append(f"[{i}:a]atrim={ss}:{to},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume={g:.2f}dB[a{i}]")
    items.append((to - ss, xd))
vp, ap, acc = "v0", "a0", items[0][0]
for i in range(1, len(items)):
    xd = items[i - 1][1]
    off = acc - xd
    fc.append(f"[{vp}][v{i}]xfade=transition=fade:duration={xd}:offset={off:.3f}[vx{i}]")
    fc.append(f"[{ap}][a{i}]acrossfade=d={max(xd, 0.04)}:c1=tri:c2=tri[ax{i}]")
    vp, ap, acc = f"vx{i}", f"ax{i}", off + items[i][0]
total = acc
fc.append(f"[{vp}]fade=t=out:st={total - 1.6:.2f}:d=1.5[vout]")
n = len(SEQ)
fc.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={-20 - lufs('music2.mp3'):.2f}dB,"
          f"atrim=0:{total:.2f},afade=t=in:d=1.5,afade=t=out:st={total - 3.5:.2f}:d=3.5,volume=-4dB[mus]")
fc.append(f"[{ap}][mus]amix=inputs=2:normalize=0,atrim=0:{total:.3f}[mix]")
run(["ffmpeg", "-v", "error", "-y", *inputs, "-i", "music2.mp3", "-filter_complex", ";".join(fc),
     "-map", "[vout]", "-map", "[mix]", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-c:a", "pcm_s16le", "stage.mkv"])
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", "stage.mkv", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                    "-f", "null", "-"], text=True, capture_output=True).stderr
j = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
      f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
run(["ffmpeg", "-v", "error", "-y", "-i", "stage.mkv", "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-af", ln,
     "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "gulbi_ep3v2.mp4"])
print("total", round(total, 2), "->", dur("gulbi_ep3v2.mp4"))
