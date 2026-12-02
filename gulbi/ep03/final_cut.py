#!/usr/bin/env python3
"""EP03 「고양이들의 비밀 아지트」 최종 편집 (무료 품질 작업, 2026-12-02)
gulbi/ep03/ 에서 실행: python3 -I final_cut.py

- 전환: 바로 컷 대신 **짧은 디졸브**(앞 장면이 서서히 사라지며 다음 장면이 겹쳐 나타남) + 소리 크로스페이드
  같은 장소에서 구도만 바뀔 때 0.4초, 장소가 바뀔 때 0.6초 (사장님 요청: 화면 전환이 뚝 끊기지 않게)
- 색: 장면별 밝기·채도를 측정해 가운데 값으로 맞추고, 채도를 살짝 낮춤 + 아주 옅은 필름 입자 (AI 특유의 매끈함 줄이기)
- 소리: 효과음은 장면마다 -33 LUFS로 작게, 전환 구간에서 서로 겹쳐 바뀜
- 음악: 3편과 같은 잔잔한 기타 한 곡(../ep3v2/music2.mp3), 처음부터 끝까지
- 최종 -14 LUFS (유튜브 기준), 끝 1.5초 페이드아웃
"""
import json
import statistics
import subprocess

FPS = 25
SAME, MOVE = 0.4, 0.6   # 같은 장소 / 장소가 바뀔 때 디졸브 길이
MUSIC = "../ep3v2/music2.mp3"
OUT = "gulbi_ep03_final.mp4"
# (파일, 시작, 끝, 다음 장면으로 넘어가는 디졸브)  — 끝 None = 끝까지
SEQ = [
    ("seg/A.mp4", 4.0, 11.5, SAME),        # 1 만남 → 같은 잔디밭
    ("seg/s02_fix.mp4", 0, None, SAME),    # 2 냄새 → 엎드림 → 같은 잔디밭
    ("seg/n1_play.mp4", 0, 7.0, MOVE),     # 3 친해지기 (새로) → 숲길로
    ("seg/n2_follow.mp4", 1.9, 7.5, SAME), # 4 따라가기 (새로) → 같은 숲길
    ("seg/s06_ref2.mp4", 0, None, MOVE),   # 5 나무 뒤 고양이 → 수풀 통로로
    ("seg/s07.mp4", 0, 4.5, SAME),         # 6 통로 입구 → 통로 안
    ("seg/s08.mp4", 0, 8.5, MOVE),         # 7 통로 안 → 아지트로
    ("seg/s09.mp4", 2.1, 8.0, SAME),       # 8 아지트 발견
    ("seg/s10.mp4", 0, None, SAME),        # 9 몰래 먹기
    ("seg/s11.mp4", 0, None, SAME),        # 10 포위
    ("seg/n3_end.mp4", 0, None, 0),        # 11 마무리 (새로)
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


def color(f, ss, to):
    """장면의 평균 밝기(Y)·채도"""
    e = subprocess.run(["ffmpeg", "-ss", str(ss), "-to", str(to), "-i", f, "-vf",
                        "fps=2,scale=480:-2,signalstats,metadata=print:file=-", "-an", "-f", "null", "-"],
                       text=True, capture_output=True).stdout
    y = [float(l.split("=")[1]) for l in e.splitlines() if "lavfi.signalstats.YAVG" in l]
    s = [float(l.split("=")[1]) for l in e.splitlines() if "lavfi.signalstats.SATAVG" in l]
    return statistics.mean(y), statistics.mean(s)


clips = []
for f, ss, to, xd in SEQ:
    to = to if to is not None else dur(f)
    y, s = color(f, ss, to)
    clips.append(dict(f=f, ss=ss, to=to, L=to - ss, xd=xd, y=y, s=s, g=max(-10, min(4, -33 - lufs(f, ss, to)))))
ty = statistics.median(c["y"] for c in clips)
ts = statistics.median(c["s"] for c in clips) * 0.92   # 전체 채도 살짝 낮춤 (실제 굴비의 연한 털색)

inputs, fc, n = [], [], len(clips)
for i, c in enumerate(clips):
    inputs += ["-i", c["f"]]
    c["br"] = max(-0.06, min(0.06, (ty - c["y"]) / 255 * 0.7))
    c["sat"] = max(0.80, min(1.15, ts / c["s"]))
    fc.append(f"[{i}:v]trim={c['ss']}:{c['to']},setpts=PTS-STARTPTS,fps={FPS},scale=1920:1080,"
              f"eq=brightness={c['br']:.3f}:saturation={c['sat']:.3f},format=yuv420p,setsar=1,settb=AVTB[v{i}]")
    fc.append(f"[{i}:a]atrim={c['ss']}:{c['to']},asetpts=PTS-STARTPTS,aresample=48000,"
              f"aformat=channel_layouts=stereo,volume={c['g']:.2f}dB[a{i}]")
# 영상 디졸브 + 소리 크로스페이드를 같은 길이로 이어 붙임
vp, ap, acc = "v0", "a0", clips[0]["L"]
clips[0]["start"] = 0.0
for i in range(1, n):
    xd = clips[i - 1]["xd"]
    off = acc - xd
    clips[i]["start"] = off
    fc.append(f"[{vp}][v{i}]xfade=transition=fade:duration={xd}:offset={off:.3f}[vx{i}]")
    fc.append(f"[{ap}][a{i}]acrossfade=d={xd}:c1=tri:c2=tri[ax{i}]")
    vp, ap, acc = f"vx{i}", f"ax{i}", off + clips[i]["L"]
total = acc
fc.append(f"[{vp}]noise=alls=3:allf=t,fade=t=in:st=0:d=0.5,fade=t=out:st={total - 1.5:.2f}:d=1.5[vout]")
fc.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={-20 - lufs(MUSIC):.2f}dB,"
          f"atrim=0:{total:.2f},afade=t=in:d=1.5,afade=t=out:st={total - 3.5:.2f}:d=3.5,volume=-4dB[mus]")
fc.append(f"[{ap}][mus]amix=inputs=2:normalize=0,atrim=0:{total:.3f}[mix]")
run(["ffmpeg", "-v", "error", "-y", *inputs, "-i", MUSIC, "-filter_complex", ";".join(fc),
     "-map", "[vout]", "-map", "[mix]", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-c:a", "pcm_s16le", "stage.mkv"])
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", "stage.mkv", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                    "-f", "null", "-"], text=True, capture_output=True).stderr
j = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
      f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
run(["ffmpeg", "-v", "error", "-y", "-i", "stage.mkv", "-c:v", "libx264", "-crf", "19", "-preset", "slow", "-af", ln,
     "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", OUT])
for i, c in enumerate(clips):
    print(f"{i + 1:2d} {c['f']:<22} {c['start']:6.1f}s 디졸브 {c['xd']}s 밝기 {c['br']:+.3f} 채도 x{c['sat']:.2f} 소리 {c['g']:+.1f}dB")
print(f"{OUT}: {total:.1f}초")
