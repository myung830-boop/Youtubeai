#!/usr/bin/env python3
"""3편 v2 거친 편집본: 장면을 그대로 이어 붙이고(글자·정지·효과 없음), 효과음 음량 맞춤 + 배경음악 한 곡 + -14 LUFS
gulbi/ep3v2/ 에서 실행: python3 -I rough_cut.py
"""
import json, subprocess

FPS = 25
ONE = 1 / FPS  # 앞 장면 끝 화면 = 다음 장면 첫 화면이라 겹치는 1프레임을 잘라낸다

# (파일, 시작, 끝)
SEQ = [
    ("seg/S01.mp4", 0, None), ("seg/S02.mp4", 0, None), ("seg/S03.mp4", 0, None), ("seg/S04.mp4", 0, None),
    ("../ep3/E.mp4", 0, None),
    ("seg/S06.mp4", 0, None),
    ("../ep3/F.mp4", 0, 9.0), ("../ep3/F.mp4", 13.0, None),   # 사람 다리 올려다보는 4초만 뺌
    ("seg/S08.mp4", 0, None), ("seg/S09.mp4", 0, None), ("seg/S10.mp4", 0, None),
    ("seg/S11a.mp4", 0, None), ("seg/S11b.mp4", 0, None), ("seg/S11c.mp4", 0, None),
]


def run(c):
    return subprocess.run(c, check=True, text=True, capture_output=True)


def dur(f):
    out = run(["ffprobe", "-v", "error", "-show_entries", "stream=duration", "-of", "csv=p=0", f]).stdout.split()
    return min(float(x) for x in out if x not in ("", "N/A"))


def lufs(f, ss, to):
    e = subprocess.run(["ffmpeg", "-nostats", "-ss", str(ss), "-to", str(to), "-i", f, "-af", "ebur128", "-f", "null", "-"],
                       text=True, capture_output=True).stderr
    v = [l.split()[1] for l in e.splitlines() if l.strip().startswith("I:")]
    try:
        return float(v[-1])
    except (IndexError, ValueError):
        return -40.0


inputs, fc, total = [], [], 0.0
for i, (f, ss, to) in enumerate(SEQ):
    to = (to if to is not None else dur(f)) - ONE
    g = max(-8, min(6, -27 - lufs(f, ss, to)))
    inputs += ["-i", f]
    fc.append(f"[{i}:v]trim={ss}:{to},setpts=PTS-STARTPTS,scale=1920:1080,fps={FPS},format=yuv420p,setsar=1[v{i}]")
    fc.append(f"[{i}:a]atrim={ss}:{to},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,"
              f"volume={g:.2f}dB,afade=t=in:d=0.08,afade=t=out:st={to - ss - 0.08:.3f}:d=0.08[a{i}]")
    total += to - ss
n = len(SEQ)
fc.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[vc][sfx0]")
fc.append(f"[vc]fade=t=out:st={total - 1.6:.2f}:d=1.5[vout]")
# 배경음악 한 곡: 처음 1초 페이드인, 끝 3초 페이드아웃, 효과음 나올 때 살짝 줄임
fc.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={-20 - lufs('music.mp3', 0, 200):.2f}dB,"
          f"atrim=0:{total:.2f},afade=t=in:d=1,afade=t=out:st={total - 3:.2f}:d=3,volume=-7dB[mus]")
fc.append("[sfx0]asplit=2[sfx][key]")
fc.append("[mus][key]sidechaincompress=threshold=0.06:ratio=3:attack=30:release=500[musd]")
fc.append(f"[sfx][musd]amix=inputs=2:normalize=0,atrim=0:{total:.3f}[mix]")
run(["ffmpeg", "-v", "error", "-y", *inputs, "-i", "music.mp3", "-filter_complex", ";".join(fc),
     "-map", "[vout]", "-map", "[mix]", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-c:a", "pcm_s16le", "stage.mkv"])
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", "stage.mkv", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                    "-f", "null", "-"], text=True, capture_output=True).stderr
j = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
      f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
run(["ffmpeg", "-v", "error", "-y", "-i", "stage.mkv", "-c:v", "copy", "-af", ln, "-ar", "48000", "-c:a", "aac", "-b:a", "192k",
     "-movflags", "+faststart", "gulbi_ep3v2_rough.mp4"])
print("total", round(total, 2), "->", dur("gulbi_ep3v2_rough.mp4"))
