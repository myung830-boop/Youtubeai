#!/usr/bin/env python3
"""3편 v2 미리보기(애니매틱): 장면 사진 + 재사용 영상 + 음악을 실제 길이로 이어 붙인다 (저화질, 검수용)
gulbi/ep3v2/ 에서 실행: python3 -I animatic.py
"""
import subprocess

W, H, FPS = 960, 540, 25
KF = "kf"
SEQ = [
    # (종류, 파일, 길이 또는 (시작,끝), 메모)
    ("img", f"{KF}/K1_sofa.png", 10, "1 거실"),
    ("img", f"{KF}/K2_hall.png", 12, "2 현관"),
    ("img", f"{KF}/K3_landing.png", 13, "3 2층→계단"),
    ("img", f"{KF}/K4_lobby.png", 10, "4 1층 문"),
    ("vid", "../ep3/E.mp4", (0, 12.24), "5 낙엽 골목 (재사용)"),
    ("img", f"{KF}/E_last.png", 3.5, "6 골목 끝 (새로 만들 구간)"),
    ("img", f"{KF}/F_first.png", 3.5, "6 → 큰길"),
    ("vid", "../ep3/F.mp4", (0, 18.0), "7 횡단보도 (재사용)"),
    ("img", f"{KF}/P1_entrance.png", 4, "8 공원 입구"),
    ("img", f"{KF}/K9_park.png", 4, "8 → 잔디밭"),
    ("img", f"{KF}/K9_park.png", 9, "9 공원 도착·달리기"),
    ("img", f"{KF}/K10_thicket.png", 12, "10 풀숲 김밥"),
    ("img", f"{KF}/K11_lick.png", 4, "11 입맛 → 멈칫"),
    ("img", f"{KF}/P4_cat.png", 3, "11 고양이"),
    ("img", f"{KF}/K13_face.png", 4, "11 굴비 얼굴 → 어두워짐"),
]


def run(c):
    subprocess.run(c, check=True, capture_output=True)


parts = []
for i, (kind, f, d, _) in enumerate(SEQ):
    out = f"anim_{i:02d}.mp4"
    if kind == "img":
        n = int(d * FPS)
        run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-i", f, "-t", str(d), "-vf",
             f"scale=1920:-1,zoompan=z='1+0.06*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={FPS}",
             "-an", "-c:v", "libx264", "-crf", "26", "-pix_fmt", "yuv420p", out])
    else:
        a, b = d
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-to", str(b), "-i", f, "-vf", f"scale={W}:{H},fps={FPS}",
             "-an", "-c:v", "libx264", "-crf", "26", "-pix_fmt", "yuv420p", out])
    parts.append(out)
open("anim_list.txt", "w").write("".join(f"file {p}\n" for p in parts))
run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "anim_list.txt", "-i", "music.mp3",
     "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-shortest", "ep3v2_animatic.mp4"])
t = 0.0
for kind, f, d, memo in SEQ:
    dur = d if kind == "img" else d[1] - d[0]
    print(f"{int(t // 60)}:{t % 60:05.2f}  {memo}")
    t += dur
print("total", round(t, 1))
for p in parts:
    import os
    os.remove(p)
