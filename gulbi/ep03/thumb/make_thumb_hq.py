#!/usr/bin/env python3
"""EP03 최종 썸네일 (고화질): 검은 고양이와 마주 본 굴비, 두 얼굴 확대
gulbi/ep03/thumb/ 에서 실행: python3 -I make_thumb_hq.py
- 원본: 친해지기 장면(seg/n1_play.mp4) 6.56초 = 그 근처에서 가장 선명한 프레임
- 얼굴 쪽을 960x540으로 자르고 EDSR 2배 초해상도(무료, OpenCV)로 1920x1080 → src_C_sr.png
- 3편 형식(노란 칩 + 큰 글자 + 빨간 띠)을 1920x1080에 그린 뒤 1280x720도 함께 저장
"""
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

F = "../../../node_modules/pretendard/dist/public/static/Pretendard-"
W, H, K = 1920, 1080, 1.5            # K = 1280 기준 디자인을 키우는 배율
YEL, RED, INK = (255, 214, 0), (226, 45, 45), (15, 15, 15)


def font(w, s):
    return ImageFont.truetype(F + w + ".otf", int(s * K))


im = Image.open("src_C_sr.png").convert("RGB")
im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=50, threshold=3))
im = ImageEnhance.Contrast(im).enhance(1.06)
im = ImageEnhance.Color(im).enhance(1.04)
# 위쪽 그라데이션 (글자 잘 보이게)
m = Image.new("L", (W, H))
md = ImageDraw.Draw(m)
depth = int(280 * K)
for yy in range(depth):
    md.line([(0, yy), (W, yy)], fill=int(160 * (1 - yy / depth)))
im = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), im, m)

d = ImageDraw.Draw(im)
fc, ft, fb = font("Bold", 34), font("Black", 92), font("ExtraBold", 46)
x0 = int(56 * K)
cy = int(34 * K)
l, t, r, b = d.textbbox((x0 + 8 * K, cy), "비굴한 굴비의", font=fc)
d.rounded_rectangle((l - 17 * K, t - 4 * K, r + 27 * K, b + 16 * K), int(14 * K), fill=INK)
d.rounded_rectangle((l - 22 * K, t - 10 * K, r + 22 * K, b + 10 * K), int(14 * K), fill=YEL)
d.text((x0 + 8 * K, cy), "비굴한 굴비의", font=fc, fill=(20, 20, 20))
ty, sw = int(92 * K), int(10 * K)
d.text((x0, ty), "고양이 ", font=ft, fill=(255, 255, 255), stroke_width=sw, stroke_fill=INK)
d.text((x0 + d.textlength("고양이 ", font=ft), ty), "비밀 아지트", font=ft, fill=YEL, stroke_width=sw, stroke_fill=INK)
band = "따라갔을 뿐인데..."
bw = d.textlength(band, font=fb) + 56 * K
bx, by, bh = 52 * K, H - 120 * K, 82 * K
d.rounded_rectangle((bx + 6 * K, by + 6 * K, bx + bw + 6 * K, by + bh + 6 * K), int(12 * K), fill=INK)
d.rounded_rectangle((bx, by, bx + bw, by + bh), int(12 * K), fill=RED)
d.text((bx + 28 * K, by + 12 * K), band, font=fb, fill=(255, 255, 255))

im.save("gulbi_ep03_thumb_final_1920.png")
im.save("gulbi_ep03_thumb_final_1920.jpg", quality=95, subsampling=0)
im.resize((1280, 720), Image.LANCZOS).save("gulbi_ep03_thumb_final.jpg", quality=95, subsampling=0)
print("ok")
