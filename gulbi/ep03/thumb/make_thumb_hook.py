#!/usr/bin/env python3
"""EP03 터널 썸네일: 더 밝게 + 크고 후킹한 글자 (2안)
gulbi/ep03/thumb/ 에서 실행: python3 -I make_thumb_hook.py
바탕: base_tunnel_gen.png (AI로 다시 그린 터널 장면, 실제 굴비 얼굴)
"""
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

F = "../../../node_modules/pretendard/dist/public/static/Pretendard-"
W, H = 1920, 1080
YEL, RED, INK, WHITE = (255, 220, 0), (230, 40, 40), (10, 10, 10), (255, 255, 255)


def font(w, s):
    return ImageFont.truetype(F + w + ".otf", s)


def bright(im):
    """어두운 부분을 끌어올려 전체를 밝게 (하이라이트는 덜 날아가게)"""
    a = np.asarray(im).astype(np.float32) / 255
    a = a ** 0.78                                  # 감마: 그늘 밝게
    a = np.clip(a * 1.06 + 0.02, 0, 1)
    im = Image.fromarray((a * 255).astype(np.uint8))
    im = ImageEnhance.Color(im).enhance(1.12)
    im = ImageEnhance.Contrast(im).enhance(1.05)
    return im.filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=2))


def big_text(d, xy, text, f, fill, stroke=16, shadow=10):
    x, y = xy
    d.text((x + shadow, y + shadow), text, font=f, fill=(0, 0, 0), stroke_width=stroke, stroke_fill=(0, 0, 0))
    d.text((x, y), text, font=f, fill=fill, stroke_width=stroke, stroke_fill=INK)


def chip(d, xy, text, f):
    x, y = xy
    l, t, r, b = d.textbbox((x, y), text, font=f)
    d.rounded_rectangle((l - 26, t - 12, r + 26, b + 14), 18, fill=YEL, outline=INK, width=5)
    d.text((x, y), text, font=f, fill=INK)


def band(d, xy, text, f):
    x, y = xy
    l, t, r, b = d.textbbox((x, y), text, font=f)
    d.rounded_rectangle((l - 34 + 9, t - 20 + 9, r + 34 + 9, b + 24 + 9), 18, fill=INK)
    d.rounded_rectangle((l - 34, t - 20, r + 34, b + 24), 18, fill=RED, outline=INK, width=5)
    d.text((x, y), text, font=f, fill=WHITE)


base = bright(Image.open("base_tunnel_gen.png").convert("RGB"))

# 1안: 위에 크게 「고양이 따라갔더니」 + 「비밀 아지트?!」, 아래 노란 칩
im = base.copy()
d = ImageDraw.Draw(im)
big_text(d, (60, 30), "고양이 따라갔더니", font("Black", 150), WHITE)
big_text(d, (60, 205), "비밀 아지트?!", font("Black", 190), YEL, stroke=18)
chip(d, (90, H - 150), "비굴한 굴비", font("ExtraBold", 62))
im.save("gulbi_ep03_thumb_hook1_1920.jpg", quality=95, subsampling=0)
im.resize((1280, 720), Image.LANCZOS).save("gulbi_ep03_thumb_hook1.jpg", quality=95, subsampling=0)

# 2안: 위에 「고양이 비밀 아지트」 크게, 아래 빨간 띠 「따라갔을 뿐인데…」 크게
im = base.copy()
d = ImageDraw.Draw(im)
chip(d, (84, 40), "비굴한 굴비의", font("ExtraBold", 54))
big_text(d, (60, 120), "고양이 ", font("Black", 170), WHITE)
x2 = 60 + d.textlength("고양이 ", font=font("Black", 170))
big_text(d, (x2, 120), "비밀 아지트", font("Black", 170), YEL)
band(d, (110, H - 200), "따라갔을 뿐인데…", font("Black", 92))
im.save("gulbi_ep03_thumb_hook2_1920.jpg", quality=95, subsampling=0)
im.resize((1280, 720), Image.LANCZOS).save("gulbi_ep03_thumb_hook2.jpg", quality=95, subsampling=0)
print("ok")
