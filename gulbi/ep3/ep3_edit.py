#!/usr/bin/env python3
"""굴비 3편 편집.
  python3 -I ep3_edit.py build   → 조각 만들기 + 이어 붙이기(효과음만) + 시간표 출력 (stage_sfx.mkv, timeline.json)
  python3 -I ep3_edit.py mix     → 배경음악 3곡 + 정지 순간 음악 멈춤 + -14 LUFS (ep3_base.mp4)
gulbi/ep3/ 폴더에서 실행. 세트 사진은 sets/, 음악은 music_1~3.mp3
"""
import json, os, subprocess, sys

FPS = 25
W, H = 1920, 1080
TMP = "pieces"


def run(cmd):
    return subprocess.run(cmd, check=True, text=True, capture_output=True)


def vdur(f):
    out = run(["ffprobe", "-v", "error", "-show_entries", "stream=duration", "-of", "csv=p=0", f]).stdout.split()
    vals = [float(x) for x in out if x not in ("", "N/A")]
    if vals:
        return min(vals)
    # mkv는 스트림 길이가 없음 → 영상 프레임 수로 계산
    n = run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets",
             "-of", "csv=p=0", f]).stdout.strip()
    return int(n) / FPS


def lufs(f):
    err = subprocess.run(["ffmpeg", "-nostats", "-i", f, "-af", "ebur128", "-f", "null", "-"], text=True, capture_output=True).stderr
    v = [l.split()[1] for l in err.splitlines() if l.strip().startswith("I:")]
    try:
        return float(v[-1])
    except (IndexError, ValueError):
        return -70.0


ENC = ["-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", str(FPS),
       "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2"]


def clip(name, src, ss, to, target=-27):
    """영상 일부 + 효과음 음량 맞춤"""
    out = f"{TMP}/{name}.mkv"
    tmp = f"{TMP}/{name}_raw.mkv"
    run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-to", str(to), "-i", src,
         "-vf", f"scale={W}:{H},fps={FPS},setsar=1", *ENC, tmp])
    gain = max(-8, min(6, target - lufs(tmp)))
    run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:v", "copy", "-af", f"volume={gain:.2f}dB", "-c:a", "pcm_s16le", out])
    os.remove(tmp)
    return out


def freeze(name, src, at, dur):
    """한 프레임 멈춤 (소리 없음, 살짝 줌인)"""
    out = f"{TMP}/{name}.mkv"
    png = f"{TMP}/{name}.png"
    run(["ffmpeg", "-v", "error", "-y", "-ss", str(at), "-i", src, "-frames:v", "1", "-vf", f"scale={W}:{H}", png])
    n = int(dur * FPS)
    run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-i", png, "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
         "-t", str(dur), "-vf", f"zoompan=z='1+0.06*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={FPS}",
         *ENC, out])
    return out


def still(name, img, dur, move="in"):
    """세트 사진 + 천천히 카메라 움직임 (줌인 / 왼→오 이동)"""
    out = f"{TMP}/{name}.mkv"
    n = int(dur * FPS)
    if move == "in":
        zp = f"zoompan=z='1.04+0.10*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={FPS}"
    else:  # pan
        zp = f"zoompan=z=1.12:x='(iw-iw/zoom)*on/{n}':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={FPS}"
    run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-i", img, "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
         "-t", str(dur), "-vf", f"scale=3840:-1,{zp}", *ENC, out])
    return out


def black(name, dur):
    out = f"{TMP}/{name}.mkv"
    run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=black:s={W}x{H}:r={FPS}:d={dur}",
         "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", str(dur), *ENC, out])
    return out


# (조각 이름, 만드는 함수, 다음 조각으로 넘어갈 때 전환 길이: 0.04=바로 컷, 그 이상=디졸브)
def pieces():
    S = "sets"
    return [
        ("A", lambda: clip("A", "A.mp4", 0, vdur("A.mp4")), 0.04),
        ("B1", lambda: clip("B1", "B1.mp4", 0, vdur("B1.mp4")), 0.04),
        ("B2a", lambda: clip("B2a", "test_B.mp4", 0, 1.0), 0.04),
        ("B2f", lambda: freeze("B2f", "test_B.mp4", 1.0, 1.0), 0.04),          # 문틈 앞 얼음
        ("B2b", lambda: clip("B2b", "test_B.mp4", 1.0, 5.2), 0.04),
        ("door", lambda: still("door", f"{S}/14_door201.png", 3.0, "in"), 0.4),  # 철컥 닫힌 201호
        ("C", lambda: clip("C", "C.mp4", 0, vdur("C.mp4")), 0.5),
        ("E", lambda: clip("E", "E.mp4", 0, vdur("E.mp4")), 0.4),
        ("F1", lambda: clip("F1", "F.mp4", 0, 5.5), 0.04),
        ("F1f", lambda: freeze("F1f", "F.mp4", 5.5, 1.2), 0.04),              # 경적에 깜짝
        ("F2", lambda: clip("F2", "F.mp4", 5.5, 13.0), 0.04),
        ("red", lambda: still("red", f"{S}/08_sig_red.png", 1.5, "in"), 0.04),
        ("green", lambda: still("green", f"{S}/09_sig_green.png", 1.5, "in"), 0.04),
        ("F3", lambda: clip("F3", "F.mp4", 13.0, vdur("F.mp4")), 0.6),
        ("park", lambda: still("park", f"{S}/10_park.png", 3.5, "pan"), 0.4),
        ("GH", lambda: clip("GH", "GH.mp4", 0, vdur("GH.mp4")), 0.04),
        ("I1a", lambda: clip("I1a", "I1.mp4", 0, 3.0), 0.04),
        ("tree", lambda: still("tree", f"{S}/11_tree_cat.png", 2.5, "in"), 0.04),
        ("I1b", lambda: clip("I1b", "I1.mp4", 3.0, vdur("I1.mp4")), 0.04),
        ("I2a", lambda: clip("I2a", "test_I.mp4", 0, 1.75), 0.04),
        ("I2f", lambda: freeze("I2f", "test_I.mp4", 1.75, 1.5), 0.04),          # 하악! 얼음
        ("I2b", lambda: clip("I2b", "test_I.mp4", 1.75, 5.2), 0.04),
        ("J1", lambda: clip("J1", "J1.mp4", 0, vdur("J1.mp4")), 0.04),
        ("J2", lambda: clip("J2", "test_J.mp4", 0, 5.2), 0.6),
        ("K", lambda: clip("K", "K.mp4", 0, vdur("K.mp4")), 0.04),
        ("end", lambda: black("end", 3.5), 0),                                 # TO BE CONTINUED (Remotion이 글자 얹음)
    ]


def build():
    os.makedirs(TMP, exist_ok=True)
    items = []
    for name, make, xd in pieces():
        f = make()
        items.append(dict(name=name, f=f, d=vdur(f), xd=xd))
    # 시작 시각 계산
    t = 0.0
    for it in items:
        it["start"] = round(t, 3)
        t += it["d"] - it["xd"]
    total = items[-1]["start"] + items[-1]["d"]
    # 영상 디졸브 + 소리 크로스페이드
    inputs, fc = [], []
    for i, it in enumerate(items):
        inputs += ["-i", it["f"]]
        fc.append(f"[{i}:v]settb=AVTB,fps={FPS},format=yuv420p[v{i}]")
        fc.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo[a{i}]")
    vprev, aprev, acc = "v0", "a0", items[0]["d"]
    for i in range(1, len(items)):
        xd = items[i - 1]["xd"]
        off = acc - xd
        fc.append(f"[{vprev}][v{i}]xfade=transition=fade:duration={xd}:offset={off:.3f}[vx{i}]")
        fc.append(f"[{aprev}][a{i}]acrossfade=d={xd}:c1=tri:c2=tri[ax{i}]")
        vprev, aprev, acc = f"vx{i}", f"ax{i}", off + items[i]["d"]
    # K 끝부분은 검게 사라지게 (end 조각 직전)
    k = next(it for it in items if it["name"] == "K")
    fade_st = k["start"] + k["d"] - 1.5
    fc.append(f"[{vprev}]fade=t=out:st={fade_st:.2f}:d=1.4:color=black[vout]")
    run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fc),
         "-map", "[vout]", "-map", f"[{aprev}]", "-c:v", "libx264", "-crf", "16", "-preset", "medium",
         "-c:a", "pcm_s16le", "stage_sfx.mkv"])
    tl = {it["name"]: {"start": it["start"], "dur": round(it["d"], 3)} for it in items}
    tl["_total"] = round(total, 3)
    json.dump(tl, open("timeline.json", "w"), ensure_ascii=False, indent=1)
    print(json.dumps(tl, ensure_ascii=False))


def mix():
    tl = json.load(open("timeline.json"))
    total = tl["_total"]
    c1_end = tl["E"]["start"]            # ① 살금살금 탈출: 처음 ~ 골목 직전
    c2_end = tl["I1a"]["start"]          # ② 신나는 모험: 골목 ~ 고양이 발견 직전
    # 음악 멈춤: 문틈 얼음, 경적 얼음, 하악질~얼음 (앞뒤 0.3초 램프)
    freeze = [(tl["B2f"]["start"] - 0.2, tl["B2f"]["start"] + tl["B2f"]["dur"]),
              (tl["F1f"]["start"] - 0.2, tl["F1f"]["start"] + tl["F1f"]["dur"]),
              (tl["I2a"]["start"] + 0.6, tl["I2b"]["start"] + 1.5)]
    duck = "1-0.92*(" + "+".join(f"min(1,max(0,min((t-{a:.2f})/0.3,({b:.2f}-t)/0.3)))" for a, b in freeze) + ")"
    xf = 1.5
    # 곡마다 음량이 달라서 -20 LUFS로 맞춤
    mg = [-20 - lufs(f"music_{i}.mp3") for i in (1, 2, 3)]
    fc = [
        f"[1:a]aresample=48000,aformat=channel_layouts=stereo,volume={mg[0]:.2f}dB,atrim=0:{c1_end + xf:.2f},afade=t=in:d=1,"
        f"afade=t=out:st={c1_end - 0.2:.2f}:d={xf}[m1]",
        f"[2:a]aresample=48000,aformat=channel_layouts=stereo,volume={mg[1]:.2f}dB,atrim=0:{c2_end - c1_end + xf + 0.2:.2f},afade=t=in:d={xf},"
        f"afade=t=out:st={c2_end - c1_end - 0.2:.2f}:d={xf},adelay={int((c1_end - 0.2) * 1000)}:all=1[m2]",
        f"[3:a]aresample=48000,aformat=channel_layouts=stereo,volume={mg[2]:.2f}dB,atrim=0:{total - c2_end + 0.5:.2f},afade=t=in:d={xf},"
        f"afade=t=out:st={total - c2_end - 3.0:.2f}:d=3.0,adelay={int((c2_end - 0.2) * 1000)}:all=1[m3]",
        f"[m1][m2][m3]amix=inputs=3:normalize=0,volume='{duck}':eval=frame,volume=-8dB[mus]",
        "[0:a]asplit=2[sfx][key]",
        "[mus][key]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=400[musd]",
        f"[sfx][musd]amix=inputs=2:normalize=0,atrim=0:{total:.3f}[mix]",
    ]
    run(["ffmpeg", "-v", "error", "-y", "-i", "stage_sfx.mkv", "-i", "music_1.mp3", "-i", "music_2.mp3", "-i", "music_3.mp3",
         "-filter_complex", ";".join(fc), "-map", "0:v", "-map", "[mix]", "-c:v", "copy", "-c:a", "pcm_s16le", "stage_mix.mkv"])
    m = subprocess.run(["ffmpeg", "-hide_banner", "-i", "stage_mix.mkv", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                        "-f", "null", "-"], text=True, capture_output=True).stderr
    j = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
    ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
          f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    run(["ffmpeg", "-v", "error", "-y", "-i", "stage_mix.mkv", "-c:v", "libx264", "-crf", "17", "-preset", "medium",
         "-af", ln, "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "ep3_base.mp4"])
    print("done", vdur("ep3_base.mp4"))


if __name__ == "__main__":
    {"build": build, "mix": mix}[sys.argv[1]]()
