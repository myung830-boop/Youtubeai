#!/usr/bin/env python3
"""EP03 썸네일 2차: 굴비 얼굴 + 고양이 얼굴을 크게 (3편 형식: 노란 칩 + 큰 글자 + 빨간 띠)
gulbi/ep03/thumb/ 에서 실행: python3 -I make_thumb2.py
원본 화면(c*.png)은 영상에서 뽑은 프레임: c1 = 6번 1차 시험 9.8초(사장님이 고른 얼굴), c2 = 친해지기 6.5초,
c3 = 마무리 2.3초, c7 = 6번 2차 시험 8.6초
"""
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

F = "../../../node_modules/pretendard/dist/public/static/Pretendard-"
W, H = 1280, 720
YEL, RED, INK = (255, 214, 0), (226, 45, 45), (15, 15, 15)


def font(w, s):
    return ImageFont.truetype(F + w + ".otf", s)


def prep(src, box, size):
    im = Image.open(src).convert("RGB").crop(box).resize(size, Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
    return ImageEnhance.Contrast(im).enhance(1.06)


def shade(im, top=True, depth=280, alpha=160):
    m = Image.new("L", (W, H))
    d = ImageDraw.Draw(m)
    for yy in range(depth):
        y = yy if top else H - 1 - yy
        d.line([(0, y), (W, y)], fill=int(alpha * (1 - yy / depth)))
    return Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), im, m)


def text_block(im, band, align="left"):
    d = ImageDraw.Draw(im)
    fc, ft, fb = font("Bold", 34), font("Black", 92), font("ExtraBold", 46)
    t1, t2 = "고양이 ", "비밀 아지트"
    tw = d.textlength(t1 + t2, font=ft)
    x0 = 56 if align == "left" else W - 56 - tw
    # 노란 칩
    cl, ct, cr, cb = d.textbbox((x0 + 8, 34), "비굴한 굴비의", font=fc)
    d.rounded_rectangle((cl - 17, ct - 4, cr + 27, cb + 16), 14, fill=INK)
    d.rounded_rectangle((cl - 22, ct - 10, cr + 22, cb + 10), 14, fill=YEL)
    d.text((x0 + 8, 34), "비굴한 굴비의", font=fc, fill=(20, 20, 20))
    # 큰 제목
    d.text((x0, 92), t1, font=ft, fill=(255, 255, 255), stroke_width=10, stroke_fill=INK)
    d.text((x0 + d.textlength(t1, font=ft), 92), t2, font=ft, fill=YEL, stroke_width=10, stroke_fill=INK)
    # 빨간 띠
    bw = d.textlength(band, font=fb) + 56
    bx, by = (52, H - 120) if align == "left" else (W - 52 - bw, H - 120)
    d.rounded_rectangle((bx + 6, by + 6, bx + bw + 6, by + 88), 12, fill=INK)
    d.rounded_rectangle((bx, by, bx + bw, by + 82), 12, fill=RED)
    d.text((bx + 28, by + 12), band, font=fb, fill=(255, 255, 255))
    return im


def single(src, box, out, band, align="left"):
    im = shade(prep(src, box, (W, H)))
    text_block(im, band, align).save(out + ".jpg", quality=92)


def split(left, lbox, right, rbox, out, band):
    """굴비 얼굴 | 고양이 얼굴 나란히"""
    im = Image.new("RGB", (W, H))
    im.paste(prep(left, lbox, (W // 2, H)), (0, 0))
    im.paste(prep(right, rbox, (W // 2, H)), (W // 2, 0))
    d = ImageDraw.Draw(im)
    d.rectangle((W // 2 - 4, 0, W // 2 + 4, H), fill=(255, 255, 255))
    im = shade(im)
    text_block(im, band).save(out + ".jpg", quality=92)


# C: 검은 고양이와 마주 본 굴비 얼굴 (친해지기)
single("c2.png", (300, 180, 1450, 827), "gulbi_ep03_thumb_C", "따라갔을 뿐인데...")
# D: 하악하는 얼룩 고양이 앞에서 들킨 굴비 (마무리)
single("c3.png", (600, 150, 1600, 713), "gulbi_ep03_thumb_D", "몰래 먹다 들켰다...", align="right")
# E: 굴비 얼굴(사장님이 고른 얼굴) | 검은 고양이 얼굴(친해지기 6.5초, 선명한 쪽)
split("c1.png", (160, 40, 800, 760), "c2.png", (940, 250, 1380, 745), "gulbi_ep03_thumb_E", "따라갔을 뿐인데...")
# F: 나무 뒤에서 굴비를 지켜보는 검은 고양이
single("c7.png", (0, 40, 1810, 1058), "gulbi_ep03_thumb_F", "누가 보고 있다...")
print("ok")
