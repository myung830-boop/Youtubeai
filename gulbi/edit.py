#!/usr/bin/env python3
"""굴비 1+2편 합본 편집: 구간별 음량 맞춤 + 장면 전환(디졸브) + 배경음악 2곡 + 정지 순간 음악 멈춤.
사용: python3 edit.py  (gulbi/ 폴더에서 실행, music_sneaky.mp3 / music_epic.mp3 필요)
"""
import json, subprocess, sys

FPS = 25
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"

# (파일, 시작, 끝, 다음 장면으로 넘어갈 때 전환 길이(초), 효과음 목표 음량 LUFS)
# 전환 0.04 = 사실상 바로 컷(동작이 이어지는 곳), 0.4~0.8 = 디졸브(장소·시간이 바뀌는 곳)
SEGS = [
    ("cut1.mp4", 0, 10.0, 0.04, -27),   # 식탁 → 굴비 등장
    ("cut2_fix.mp4", 0, None, 0.04, -27),  # 삼겹살 훔치기 (식탁 밑 장면은 얼굴로 확대)
    ("cut3.mp4", 0, 3.85, 0.5, -27),    # 소파 → (주인 손 빼고) 디졸브
    ("cut3.mp4", 5.45, 10.0, 0.6, -27), # 흘겨보기 → '잠시 후' 디졸브
    ("ep2_A.mp4", 0, None, 0.4, -27),   # 소파 → 식탁 (장소 변경)
    ("ep2_B_fix.mp4", 0, None, 0.5, -27),  # 식탁 염탐(첫 장면 v2 + 나머지 v1) → 주인 정리
    ("ep2_C.mp4", 0, None, 0.4, -27),   # 복도 → 주방 (장소 변경)
    ("ep2_D.mp4", 0, None, 0.04, -27),  # 의자 위 → 얼음 (동작 이어짐)
    ("ep2_E.mp4", 0, None, 0.04, -27),  # 간식 → 빵 먹기 (동작 이어짐)
    ("ep2_F.mp4", 0, None, 0.8, -27),   # 승리 → 냉장고 (분위기 전환)
    ("ep2_G.mp4", 0, None, 0.04, -36),  # 냉장고 (자체 오케스트라는 낮춤, 배경음악이 대신)
    ("tbc.mp4", 0, None, 0, -60),       # TO BE CONTINUED
]


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, text=True, capture_output=True, **kw)


def duration(f):
    # 영상·소리 중 짧은 쪽 길이 (영상이 몇 ms 짧으면 디졸브가 끊겨 뒤가 잘림)
    out = run(["ffprobe", "-v", "error", "-show_entries", "stream=duration", "-of", "csv=p=0", f]).stdout.split()
    return min(float(x) for x in out if x not in ("", "N/A"))


def lufs(f, ss, to):
    out = subprocess.run(["ffmpeg", "-nostats", "-ss", str(ss), "-to", str(to), "-i", f, "-af", "ebur128", "-f", "null", "-"],
                         text=True, capture_output=True).stderr
    vals = [l.split()[1] for l in out.splitlines() if l.strip().startswith("I:")]
    return float(vals[-1])


# 1) 엔딩 카드
run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=black:s=1920x1080:r={FPS}:d=3",
     "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-t", "3",
     "-vf", f"drawtext=fontfile={FONT}:text='TO BE CONTINUED...':fontsize=96:fontcolor=white:"
            "x=(w-tw)/2:y=(h-th)/2:alpha='min(1,t/0.8)'",
     "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", "tbc.mp4"])

# 2) 구간 길이·음량 계산, 전환 시점 계산
segs, t = [], 0.0
for i, (f, ss, to, xd, target) in enumerate(SEGS):
    to = to if to is not None else duration(f)
    d = to - ss
    if f == "tbc.mp4":
        gain = 0
    else:
        gain = max(-8, min(6, target - lufs(f, ss, to)))   # 조용한 구간 잡음이 커지지 않게 +6dB까지만
    segs.append(dict(f=f, ss=ss, to=to, d=d, xd=xd, gain=gain, start=t))
    t += d - xd
total = t + 0  # 마지막 xd=0
print(json.dumps([{k: (round(v, 2) if isinstance(v, float) else v) for k, v in s.items()} for s in segs], ensure_ascii=False, indent=1))
print("total", round(total, 2))

# 3) 영상 디졸브 + 효과음 크로스페이드
inputs, fc = [], []
for i, s in enumerate(segs):
    inputs += ["-i", s["f"]]
    fc.append(f"[{i}:v]trim={s['ss']}:{s['to']},setpts=PTS-STARTPTS,fps={FPS},format=yuv420p,settb=AVTB[v{i}]")
    fc.append(f"[{i}:a]atrim={s['ss']}:{s['to']},asetpts=PTS-STARTPTS,aresample=48000,"
              f"aformat=channel_layouts=stereo,volume={s['gain']:.2f}dB[a{i}]")
vprev, aprev, acc = "v0", "a0", segs[0]["d"]
for i in range(1, len(segs)):
    xd = segs[i - 1]["xd"]
    off = acc - xd
    vo, ao = f"vx{i}", f"ax{i}"
    fc.append(f"[{vprev}][v{i}]xfade=transition=fade:duration={xd}:offset={off:.3f}[{vo}]")
    fc.append(f"[{aprev}][a{i}]acrossfade=d={xd}:c1=tri:c2=tri[{ao}]")
    vprev, aprev, acc = vo, ao, off + segs[i]["d"]
run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fc),
     "-map", f"[{vprev}]", "-map", f"[{aprev}]", "-c:v", "libx264", "-crf", "18", "-preset", "medium",
     "-c:a", "pcm_s16le", "stage_sfx.mkv"])

# 4) 배경음악: 살금살금 곡(처음~냉장고 직전) → 웅장한 곡(냉장고~끝)
g_start = segs[10]["start"]           # F→G 디졸브 시작 시점
freeze = [(segs[1]["start"] + 7.0, segs[1]["start"] + 9.3),   # 1편: 발소리에 얼음 → 소파로 질주
          (segs[5]["start"] + 12.3, segs[5]["start"] + 16.3),  # 2편: 인기척 → 식탁 밑 숨기
          (segs[8]["start"] + 0.8, segs[8]["start"] + 3.8)]    # 2편: 화장실 문 소리 → 얼음
# 멈춤 구간은 음악을 10%로, 앞뒤 0.3초 램프
duck_expr = "1-0.9*(" + "+".join(
    f"min(1,max(0,min((t-{a:.2f})/0.3,({b:.2f}-t)/0.3)))" for a, b in freeze) + ")"
m1_end = g_start + 1.2
fc = [
    f"[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{m1_end:.2f},"
    f"afade=t=in:d=1.5,afade=t=out:st={g_start - 0.6:.2f}:d=1.8,volume='{duck_expr}':eval=frame[m1]",
    f"[2:a]aresample=48000,aformat=channel_layouts=stereo,volume=-2dB,afade=t=in:d=0.8,"
    f"afade=t=out:st={total - g_start - 2.5:.2f}:d=2.5,adelay={int(g_start * 1000)}|{int(g_start * 1000)}[m2]",
    "[m1][m2]amix=inputs=2:normalize=0,volume=-8dB[mus]",   # 음악은 효과음보다 아래
    "[0:a]asplit=2[sfx][key]",
    "[mus][key]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=400[musd]",  # 효과음 나올 때 음악 살짝 줄임
    f"[sfx][musd]amix=inputs=2:normalize=0,atrim=0:{total:.3f}[mix]",
]
run(["ffmpeg", "-v", "error", "-y", "-i", "stage_sfx.mkv", "-i", "music_sneaky.mp3", "-i", "music_epic.mp3",
     "-filter_complex", ";".join(fc), "-map", "0:v", "-map", "[mix]", "-c:v", "copy", "-c:a", "pcm_s16le", "stage_mix.mkv"])

# 5) 최종 음량 -14 LUFS (2-pass)
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", "stage_mix.mkv", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                    "-f", "null", "-"], text=True, capture_output=True).stderr
j = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
      f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
run(["ffmpeg", "-v", "error", "-y", "-i", "stage_mix.mkv", "-c:v", "copy", "-af", ln, "-ar", "48000",
     "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "gulbi_ep1-2_final.mp4"])
print("done", duration("gulbi_ep1-2_final.mp4"))
