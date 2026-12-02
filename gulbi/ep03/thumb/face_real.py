#!/usr/bin/env python3
"""터널 썸네일의 굴비 얼굴을 사장님이 준 실제 사진(IMG_5321 정면)으로 바꾸기
gulbi/ep03/thumb/ 에서 실행: python3 -I face_real.py  → base_tunnel_realface.png (1920x1080, 글자 없음)
- 눈 2개·코 위치를 맞춰 실제 사진을 옮김 (회전·크기·이동만, 모양은 그대로)
- 이마·눈·코 부분만 부드럽게 바꾸고 귀·입 아래·몸은 원래 화면 유지 (실제 사진은 턱 아래가 쿠션에 가려 있음)
- 색·밝기를 터널 빛에 맞춤 (LAB 평균·편차 맞추기)
"""
import cv2
import numpy as np

tgt = cv2.imread("src_tunnel_gulbi.png")[0:900, 160:1760]
tgt = cv2.resize(tgt, (1920, 1080), interpolation=cv2.INTER_LANCZOS4)
src = cv2.imread("../ref/orig/IMG_5321.jpg")
# (왼쪽 눈, 오른쪽 눈, 코) — 실제 사진 / 썸네일 바탕
sp = np.float32([[845, 635], [1225, 590], [1010, 965]])
tp = np.float32([[826, 612], [1025, 600], [930, 815]])
M, _ = cv2.estimateAffinePartial2D(sp, tp)
warp = cv2.warpAffine(src, M, (1920, 1080), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REFLECT)
warp = cv2.GaussianBlur(warp, (0, 0), 0.7)

mask = np.zeros((1080, 1920), np.float32)
cv2.ellipse(mask, (932, 655), (138, 200), 0, 0, 360, 1.0, -1)
mask = cv2.GaussianBlur(mask, (0, 0), 28)

# 색 맞추기 (마스크 안쪽)
inner = mask > 0.5
wl = cv2.cvtColor(warp, cv2.COLOR_BGR2LAB).astype(np.float32)
tl = cv2.cvtColor(tgt, cv2.COLOR_BGR2LAB).astype(np.float32)
for c in range(3):
    ws, ts = wl[..., c][inner], tl[..., c][inner]
    wl[..., c] = (wl[..., c] - ws.mean()) * (ts.std() / max(ws.std(), 1e-3)) * 0.9 + ts.mean()
warp = cv2.cvtColor(np.clip(wl, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)

out = (warp * mask[..., None] + tgt * (1 - mask[..., None])).astype(np.uint8)
cv2.imwrite("base_tunnel_realface.png", out)
cv2.imwrite("/tmp/claude-0/-home-user-Youtubeai/65264a2d-1812-5deb-9de5-70530880d20d/scratchpad/fs_cmp.jpg",
            cv2.hconcat([tgt[420:960, 660:1200], out[420:960, 660:1200]]))
print("ok")
