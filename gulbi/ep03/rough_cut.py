#!/usr/bin/env python3
"""EP03 거친 편집본: 1편처럼 장면마다 바로 컷 (글자·음악 없음, 확인용)
gulbi/ep03/ 에서 실행: python3 -I rough_cut.py
"""
import subprocess
FPS = 25
# (파일, 시작, 끝)  — 끝 None = 끝까지
SEQ = [
    ("seg/A.mp4", 2.5, 11.5),     # 1 만남 (앞 서 있는 부분·11.6초 컷 제외)
    ("seg/s02_fix.mp4", 0, None), # 2 냄새 → 엎드림 (몸 돌리는 구간 제외본)
    ("seg/s03.mp4", 0, None),     # 3 구르기, 고양이 갸웃
    ("seg/s04.mp4", 0, None),     # 4 꼬리 툭 → 벌떡
    ("seg/s05.mp4", 0, None),     # 5 추격 (목 끈 문제 — 결정 대기)
    ("seg/s06.mp4", 0, None),     # 6 나무 뒤 숨기
    ("seg/s07.mp4", 0, 5.5),      # 7 통로로 (뒤의 빈 화면 제외)
    ("seg/s08.mp4", 0, None),     # 8 통로 안
    ("seg/s09.mp4", 0, 8.0),      # 9 은신처 발견
    ("seg/s10.mp4", 0, None),     # 10 몰래 먹기
    ("seg/s11.mp4", 0, None),     # 11 포위
    ("seg/s12.mp4", 0, None),     # 12 하악 + 흘겨보기
]
inputs, fc = [], []
for i, (f, ss, to) in enumerate(SEQ):
    inputs += ["-i", f]
    tr = f"trim={ss}:{to}" if to else f"trim=start={ss}"
    atr = f"atrim={ss}:{to}" if to else f"atrim=start={ss}"
    fc.append(f"[{i}:v]{tr},setpts=PTS-STARTPTS,fps={FPS},scale=1920:1080,format=yuv420p,setsar=1[v{i}]")
    fc.append(f"[{i}:a]{atr},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-24:TP=-3[a{i}]")
n = len(SEQ)
fc.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[cv][ca]")
fc.append("[cv]fade=t=in:st=0:d=0.5,fade=t=out:st=102.2:d=1.5[vout]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fc), "-map", "[vout]", "-map", "[ca]",
                "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
                "gulbi_ep03_rough.mp4"], check=True)
