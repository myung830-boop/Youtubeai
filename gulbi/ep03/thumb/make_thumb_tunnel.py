#!/usr/bin/env python3
"""EP03 썸네일: 터널(8번 장면)에서 고양이를 따라오는 굴비 정면 얼굴 + 검은 고양이 합성
gulbi/ep03/thumb/ 에서 실행: python3 -I make_thumb_tunnel.py
- src_tunnel_gulbi.png: seg/s08.mp4 약 8.0초 (굴비 정면 얼굴이 가장 큰 프레임, 렌즈 들이밀기 전)
- src_tunnel_cat.png: 같은 장면 약 1.2초의 검은 고양이를 EDSR 2배 확대 후 배경 제거 (같은 터널 빛이라 합성이 자연스러움)
- 배치: 굴비 가운데 왼쪽, 고양이 오른쪽 앞 (제작 기준 좌우 배치)
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

F = "../../../node_modules/pretendard/dist/public/static/Pretendard-"
W, H, K = 1920, 1080, 1.5
YEL, RED, INK = (255, 214, 0), (226, 45, 45), (15, 15, 15)


def font(w, s):
    return ImageFont.truetype(F + w + ".otf", int(s * K))


# 사용: python3 -I make_thumb_tunnel.py [바탕 파일] [저장 이름 뒤에 붙일 말]
BASE = sys.argv[1] if len(sys.argv) > 1 else "base_tunnel_realface.png"
SUF = sys.argv[2] if len(sys.argv) > 2 else ""
NOCAT = len(sys.argv) > 3 and sys.argv[3] == "nocat"   # 고양이가 이미 그려진 바탕(AI로 다시 그린 그림)
if os.path.exists(BASE):   # face_real.py: 굴비 얼굴을 바꾼 바탕 (1920x1080)
    base = Image.open(BASE).convert("RGB")
else:
    base = Image.open("src_tunnel_gulbi.png").convert("RGB").crop((160, 0, 1760, 900)).resize((W, H), Image.LANCZOS)
base = base.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=3))

if not NOCAT:
    cat = Image.open("src_tunnel_cat.png").convert("RGBA")
    cat = cat.crop(cat.getbbox())
    ch = 700
    cat = cat.resize((int(cat.width * ch / cat.height), ch), Image.LANCZOS)
    cx, cy = 1385, H - 20 - ch
    # 그림자 (발 아래)
    sh = Image.new("L", (W, H))
    ImageDraw.Draw(sh).ellipse((cx + 20, cy + ch - 40, cx + cat.width - 10, cy + ch + 25), fill=150)
    sh = sh.filter(ImageFilter.GaussianBlur(22))
    base = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), base, sh)
    # 주변 밝기에 맞춤: 고양이 자리의 배경 평균 밝기와 비교해 살짝 어둡게
    bg_mean = np.asarray(base.crop((cx, cy, cx + cat.width, cy + ch)).convert("L")).mean()
    rgb = cat.convert("RGB")
    cat_mean = np.asarray(rgb.convert("L"))[np.asarray(cat.split()[3]) > 128].mean()
    rgb = ImageEnhance.Brightness(rgb).enhance(min(1.0, 0.9 + 0.1 * bg_mean / max(cat_mean, 1)))
    alpha = cat.split()[3].filter(ImageFilter.GaussianBlur(1.2))
    base.paste(rgb, (cx, cy), alpha)

# 전체 톤 통일: 옅은 입자 + 대비
arr = np.asarray(base).astype(np.int16)
arr = np.clip(arr + np.random.default_rng(830).normal(0, 3, arr.shape), 0, 255).astype(np.uint8)
im = ImageEnhance.Contrast(Image.fromarray(arr)).enhance(1.05)

im.save(f"notext_tunnel{SUF}.png")   # 글자 없는 바탕 (AI 다시 그리기 참고용)

# 위쪽 그라데이션
m = Image.new("L", (W, H))
md = ImageDraw.Draw(m)
depth = int(260 * K)
for yy in range(depth):
    md.line([(0, yy), (W, yy)], fill=int(150 * (1 - yy / depth)))
im = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), im, m)

d = ImageDraw.Draw(im)
fc, ft, fb = font("Bold", 34), font("Black", 86), font("ExtraBold", 46)
x0, cyy = int(56 * K), int(30 * K)
l, t, r, b = d.textbbox((x0 + 8 * K, cyy), "비굴한 굴비의", font=fc)
d.rounded_rectangle((l - 17 * K, t - 4 * K, r + 27 * K, b + 16 * K), int(14 * K), fill=INK)
d.rounded_rectangle((l - 22 * K, t - 10 * K, r + 22 * K, b + 10 * K), int(14 * K), fill=YEL)
d.text((x0 + 8 * K, cyy), "비굴한 굴비의", font=fc, fill=(20, 20, 20))
ty, sw = int(82 * K), int(10 * K)
d.text((x0, ty), "고양이 ", font=ft, fill=(255, 255, 255), stroke_width=sw, stroke_fill=INK)
d.text((x0 + d.textlength("고양이 ", font=ft), ty), "비밀 아지트", font=ft, fill=YEL, stroke_width=sw, stroke_fill=INK)
band = "따라갔을 뿐인데..."
bw = d.textlength(band, font=fb) + 56 * K
bx, by, bh = 52 * K, H - 120 * K, 82 * K
d.rounded_rectangle((bx + 6 * K, by + 6 * K, bx + bw + 6 * K, by + bh + 6 * K), int(12 * K), fill=INK)
d.rounded_rectangle((bx, by, bx + bw, by + bh), int(12 * K), fill=RED)
d.text((bx + 28 * K, by + 12 * K), band, font=fb, fill=(255, 255, 255))

im.save(f"gulbi_ep03_thumb_tunnel{SUF}_1920.jpg", quality=95, subsampling=0)
im.resize((1280, 720), Image.LANCZOS).save(f"gulbi_ep03_thumb_tunnel{SUF}.jpg", quality=95, subsampling=0)
print("ok")
