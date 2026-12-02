#!/usr/bin/env python3
"""EP03 썸네일 (3편 썸네일과 같은 형식: 노란 칩 + 큰 글자 + 빨간 띠)
gulbi/ep03/thumb/ 에서 실행: python3 -I make_thumb.py
"""
from PIL import Image, ImageDraw, ImageEnhance, ImageFont

F = "../../../node_modules/pretendard/dist/public/static/Pretendard-"
W, H = 1280, 720


def font(w, s):
    return ImageFont.truetype(F + w + ".otf", s)


def outlined(d, xy, text, f, fill, stroke=10):
    d.text(xy, text, font=f, fill=fill, stroke_width=stroke, stroke_fill=(15, 15, 15))


def chip(d, xy, text, f, bg, fg, pad=(22, 10)):
    x, y = xy
    l, t, r, b = d.textbbox((x, y), text, font=f)
    d.rounded_rectangle((l - pad[0] + 5, t - pad[1] + 6, r + pad[0] + 5, b + pad[1] + 6), 14, fill=(15, 15, 15))
    d.rounded_rectangle((l - pad[0], t - pad[1], r + pad[0], b + pad[1]), 14, fill=bg)
    d.text((x, y), text, font=f, fill=fg)


def make(src, crop, out, title1, title2, band):
    im = Image.open(src).convert("RGB").crop(crop).resize((W, H), Image.LANCZOS)
    im = ImageEnhance.Contrast(im).enhance(1.05)
    # 위쪽을 살짝 어둡게 해서 글자가 잘 보이게
    shade = Image.new("L", (W, H))
    sd = ImageDraw.Draw(shade)
    for yy in range(300):
        sd.line([(0, yy), (W, yy)], fill=int(150 * (1 - yy / 300)))
    im = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), im, shade)
    d = ImageDraw.Draw(im)
    chip(d, (64, 34), "비굴한 굴비의", font("Bold", 34), (255, 214, 0), (20, 20, 20))
    outlined(d, (56, 92), title1, font("Black", 92), (255, 255, 255))
    x = 56 + d.textlength(title1 + " ", font=font("Black", 92))
    outlined(d, (x, 92), title2, font("Black", 92), (255, 214, 0))
    fb = font("ExtraBold", 46)
    tw = d.textlength(band, font=fb)
    bx, by = 52, H - 120
    d.rounded_rectangle((bx + 6, by + 6, bx + tw + 56 + 6, by + 82 + 6), 12, fill=(15, 15, 15))
    d.rounded_rectangle((bx, by, bx + tw + 56, by + 82), 12, fill=(226, 45, 45))
    d.text((bx + 28, by + 12), band, font=fb, fill=(255, 255, 255))
    im.save(out + ".png")
    im.save(out + ".jpg", quality=92)


# A: 검은 고양이와 마주 본 굴비 (친해지기 6.5초) / B: 아지트에서 들킨 굴비 (마무리 2.3초)
make("src_A.png", (120, 120, 1800, 1065), "gulbi_ep03_thumb_A", "고양이", "비밀 아지트", "따라갔을 뿐인데...")
make("src_B.png", (0, 0, 1920, 1080), "gulbi_ep03_thumb_B", "고양이", "비밀 아지트", "몰래 먹다 들켰다...")
print("ok")
