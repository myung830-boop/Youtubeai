#!/usr/bin/env python3
"""EP03 블렌더 프리비즈 이어붙이기 (내부 검토용 — 컷 번호 표시)
part1: 1~720프레임 3칸마다, part2~4: 4칸마다 렌더 → 실제 속도로 늘려서 120초로 만든다.
gulbi/ep03/previz/ 에서 실행: python3 -I stitch.py
"""
import subprocess
PARTS = [(f, 4) for f in ("flow1.mp4", "flow2.mp4", "flow3.mp4", "flow4.mp4")]
STARTS = [0, 15, 30, 45, 61, 75, 90, 104]
NAMES = ["A", "B", "C", "D", "E", "F", "G", "H"]
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
inputs, fc = [], []
for i, (f, step) in enumerate(PARTS):
    inputs += ["-i", f]
    fc.append(f"[{i}:v]setpts={step}*PTS,fps=24[p{i}]")
fc.append("".join(f"[p{i}]" for i in range(len(PARTS))) + f"concat=n={len(PARTS)}:v=1:a=0[cat]")
lab = []
for k, s in enumerate(STARTS):
    e = STARTS[k + 1] if k + 1 < len(STARTS) else 120
    lab.append(f"drawtext=fontfile={FONT}:text={NAMES[k]}:x=12:y=10:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.5:enable='between(t,{s},{e - 0.001})'")
fc.append("[cat]" + ",".join(lab) + ",scale=960:540:flags=neighbor,fade=t=out:st=118.5:d=1.5[v]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fc), "-map", "[v]",
                "-t", "120", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                "gulbi_ep03_previz_v2.mp4"], check=True)
