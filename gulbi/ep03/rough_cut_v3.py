#!/usr/bin/env python3
"""EP03 편집본 v3 (③+안, 2026-12-02): 실사 기준으로 AI스러운 구간 제거 + 새 장면 3개
gulbi/ep03/ 에서 실행: python3 -I rough_cut_v3.py
- 장면마다 구도가 바뀌는 바로 컷, 멈춘 앞부분 제거
- 소리는 이음새마다 짧게 페이드(툭 끊김 방지). 음악·J컷은 최종 편집에서
- 없는 파일(아직 생성 중)은 건너뛴다
"""
import os
import subprocess

FPS = 25
# (파일, 시작, 끝, 좌우뒤집기)  — 끝 None = 끝까지
SEQ = [
    ("seg/A.mp4", 4.0, 11.5, False),        # 1 만남 (앞 멈춘 부분·11.6초 컷 제외)
    ("seg/s02_fix.mp4", 0, None, False),    # 2 냄새 → 엎드림
    ("seg/n1_play.mp4", 0, 7.0, False),     # 3 친해지기 (새로, 3·4번 대체. 7초 뒤 다리 벌린 앉기 제외)
    ("seg/n2_follow.mp4", 1.9, 7.5, False), # 4 따라가기 (새로, 5번 대체. 렌즈 앞 엉덩이 클로즈업·멀어진 끝 제외)
    ("seg/s06_ref2.mp4", 0, None, False),   # 5 나무 뒤 (2차 시험, 실제 얼굴)
    ("seg/s07.mp4", 0, 4.5, False),         # 6 통로 입구 (빈 통로 제외)
    ("seg/s08.mp4", 0, 8.5, False),         # 7 통로 안 (렌즈에 얼굴 들이밀기 제외)
    ("seg/s09.mp4", 2.1, 8.0, False),       # 8 아지트 발견 (멈춘 앞부분 제외)
    ("seg/s10.mp4", 0, None, False),        # 9 먹기
    ("seg/s11.mp4", 0, None, False),        # 10 포위
    ("seg/n3_end.mp4", 0, None, False),     # 11 마무리 (새로, 12번 대체)
]
OUT = "gulbi_ep03_v3.mp4"


def dur(f):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                                capture_output=True, text=True, check=True).stdout)


seq = [s for s in SEQ if os.path.exists(s[0])]
missing = [s[0] for s in SEQ if not os.path.exists(s[0])]
if missing:
    print("건너뜀(아직 없음):", ", ".join(missing))
inputs, fc, total = [], [], 0.0
for i, (f, ss, to, flip) in enumerate(seq):
    inputs += ["-i", f]
    end = to if to else dur(f)
    length = end - ss
    total += length
    hf = ",hflip" if flip else ""
    fc.append(f"[{i}:v]trim={ss}:{end},setpts=PTS-STARTPTS{hf},fps={FPS},scale=1920:1080,format=yuv420p,setsar=1[v{i}]")
    fc.append(f"[{i}:a]atrim={ss}:{end},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,"
              f"loudnorm=I=-24:TP=-3,afade=t=in:d=0.08,afade=t=out:st={length - 0.12:.2f}:d=0.12[a{i}]")
n = len(seq)
fc.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[cv][ca]")
fc.append(f"[cv]fade=t=in:st=0:d=0.5,fade=t=out:st={total - 1.5:.2f}:d=1.5[vout]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fc), "-map", "[vout]", "-map", "[ca]",
                "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
                OUT], check=True)
print(f"{OUT}: {total:.1f}초, 장면 {n}개")
