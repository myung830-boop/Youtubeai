#!/usr/bin/env python3
"""식탐편 2부 「절대 비글을 혼자 두지 마세요」 최종 편집 (2026-12-02)
gulbi/ep04/ 에서 실행: python3 -I final_cut.py

- 장면 10·11(쓰레기통)은 힉스필드 필터로 생성 불가 → 사장님 결정으로 빼고 09 → 12로 잇는다
- 장면 사이: 기획서 9번 디졸브 표 (0.4~0.6초) + 소리 크로스페이드. 장면 안 두 화면은 영상 그대로(바로 컷)
- 장면 02: 0~2.2초 + 4.8초~ (뒤따라가는 2.4~2.8초 제외), 장면 03: 0~8.0초
- 2026-12-02 무료 손질(사장님 지적): 08 화면 2를 6.4초에서 끊음(빵이 안 줄고 허공에서 씹음),
  09 화면 1 빼기(의자에서 뒤로 내려옴), 13 화면 2를 왼쪽 아래만 확대(문보다 큰 주인·다시 늘어난 과자 봉지 제외)
- 색: 장면별 밝기·채도를 가운데 값으로 맞춤 + 채도 0.95배 + 옅은 필름 입자
- 소리: 효과음 -27 LUFS(+6dB 상한, edit.py 기준), 음악은 1부 피치카토 한 곡(../music_sneaky.mp3)
  장면 13에서 문이 열리는 화면(컷) 직전에 음악을 끊고 효과음·정적만 남김. 최종 -14 LUFS
"""
import json
import statistics
import subprocess

FPS = 25
# 장면 13 화면 2: 오른쪽 복도 문(주인이 문보다 크게 나옴, x≈1420~1560)과 과자 봉지 더미(x≈1400~1720)를 빼고
# 왼쪽 아래(굴비·쓰레기통·식탁보·빵)만 1.41배 확대. 주인은 도어락·발소리·정적으로만 알린다
S13_CROP = (0, 315, 1360, 765)
MUSIC = "../music_sneaky.mp3"
OUT = "gulbi_ep04_final.mp4"
# (파일, 시작, 끝, 다음으로 넘어가는 디졸브)
SEQ = [
    ("seg/s01.mp4", 0, None, 0.5),    # 01 주인이 나갔다
    ("seg/s02.mp4", 0, 2.2, 0.04),    # 02 간식 냄새 (화면 1 앞부분) → 화면 2로 바로 컷
    ("seg/s02.mp4", 4.8, None, 0.5),  # 02 화면 2: 간식 올려다보기
    ("seg/s03.mp4", 0, 8.0, 0.4),     # 03 쥐포 떨어뜨리기
    ("seg/s04.mp4", 0, None, 0.5),    # 04 쥐포 먹기
    ("seg/s05.mp4", 0, None, 0.4),    # 05 과자 봉지로
    ("seg/s06.mp4", 0, None, 0.5),    # 06 과자 봉지 파열
    ("seg/s07.mp4", 0, None, 0.5),    # 07 식탁으로, 의자 올라서기
    ("seg/s08.mp4", 0, 6.4, 0.5),     # 08 식탁 위 빵 (화면 2는 빵을 무는 데까지만: 허공 씹기 제외)
    ("seg/s09.mp4", 3.88, None, 0.6), # 09 식탁보 당기기만 (화면 1의 뒤로 내려오기 제외 → 디졸브로 시간 건너뜀)
    ("seg/s12.mp4", 0, None, 0.6),    # 12 장바구니·택배 상자
    ("seg/s13.mp4", 0, 3.86, 0.04),   # 13 화면 1: 러그에 엎드린 굴비 → 바로 컷
    ("seg/s13.mp4", 3.86, None, 0, S13_CROP),  # 13 화면 2: 난장판 공개 (문보다 큰 주인·불어난 과자 봉지는 잘라냄)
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
    e = subprocess.run(["ffmpeg", "-ss", str(ss), "-to", str(to), "-i", f, "-vf",
                        "fps=2,scale=480:-2,signalstats,metadata=print:file=-", "-an", "-f", "null", "-"],
                       text=True, capture_output=True).stdout
    y = [float(l.split("=")[1]) for l in e.splitlines() if "lavfi.signalstats.YAVG" in l]
    s = [float(l.split("=")[1]) for l in e.splitlines() if "lavfi.signalstats.SATAVG" in l]
    return statistics.mean(y), statistics.mean(s)


clips = []
for f, ss, to, xd, *crop in SEQ:
    to = to if to is not None else dur(f)
    y, s = color(f, ss, to)
    # 소리 크기는 장면 파일 전체 기준(같은 장면을 나눠 써도 크기가 튀지 않게)
    clips.append(dict(f=f, ss=ss, to=to, L=to - ss, xd=xd, y=y, s=s, crop=crop[0] if crop else None,
                      g=max(-10, min(6, -27 - lufs(f)))))
# 같은 장면 파일을 나눠 쓴 조각은 색 보정을 똑같이 (안쪽 컷에서 색이 튀지 않게)
for f in {c["f"] for c in clips}:
    grp = [c for c in clips if c["f"] == f]
    if len(grp) > 1:
        tot = sum(c["L"] for c in grp)
        my, ms = (sum(c[k] * c["L"] for c in grp) / tot for k in ("y", "s"))
        for c in grp:
            c["y"], c["s"] = my, ms
ty = statistics.median(c["y"] for c in clips)
ts = statistics.median(c["s"] for c in clips) * 0.95

inputs, fc, n = [], [], len(clips)
for i, c in enumerate(clips):
    inputs += ["-i", c["f"]]
    c["br"] = max(-0.05, min(0.05, (ty - c["y"]) / 255 * 0.7))
    c["sat"] = max(0.85, min(1.12, ts / c["s"]))
    cr = "crop={}:{}:{}:{},scale=1920:1080:flags=lanczos,unsharp=5:5:0.6,".format(c["crop"][2], c["crop"][3], c["crop"][0], c["crop"][1]) if c["crop"] else ""
    fc.append(f"[{i}:v]trim={c['ss']}:{c['to']},setpts=PTS-STARTPTS,fps={FPS},{cr}scale=1920:1080,"
              f"eq=brightness={c['br']:.3f}:saturation={c['sat']:.3f},format=yuv420p,setsar=1,settb=AVTB[v{i}]")
    fc.append(f"[{i}:a]atrim={c['ss']}:{c['to']},asetpts=PTS-STARTPTS,aresample=48000,"
              f"aformat=channel_layouts=stereo,volume={c['g']:.2f}dB[a{i}]")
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
mstop = clips[-1]["start"] - 0.3    # 장면 13 화면 2(문이 열리는 소리) 직전 음악 끊기
fc.append(f"[{vp}]noise=alls=3:allf=t,fade=t=in:st=0:d=0.5,fade=t=out:st={total - 1.2:.2f}:d=1.2[vout]")
fc.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={-20 - lufs(MUSIC):.2f}dB,"
          f"atrim=0:{mstop + 0.25:.2f},afade=t=in:d=1.0,afade=t=out:st={mstop:.2f}:d=0.25,volume=-4dB,"
          f"apad=whole_dur={total:.2f}[mus]")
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
    print(f"{i + 1:2d} {c['f']:<14} {c['ss']:4.1f}-{c['to']:4.1f} 시작 {c['start']:6.1f}s 디졸브 {c['xd']} 밝기 {c['br']:+.3f} 채도 x{c['sat']:.2f} 소리 {c['g']:+.1f}dB")
print(f"음악 끊는 시점 {mstop:.1f}s / {OUT}: {total:.1f}초")
