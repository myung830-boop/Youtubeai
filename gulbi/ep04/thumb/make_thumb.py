#!/usr/bin/env python3
"""식탐편 2부 썸네일 A안(기획서 추천): 굴비 얼굴 왼쪽 + 난장판 오른쪽, 「비글을 혼자 두면 / 이렇게 된다고?!」
gulbi/ep04/thumb/ 에서 실행: python3 -I make_thumb.py
- src_face.png: 장면 13 화면 1에서 가장 선명한 프레임(러그에 엎드려 카메라를 보는 굴비)
- src_mess.png: 최종 난장판 장소 사진 W5 (식탁보·빵 바구니·쓰레기통·과자)
- 제작 기준 §9-1: 밝게, 얼굴 크게, 크고 짧은 질문형 2줄, 제목과 맞춤
"""
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

F = "../../../node_modules/pretendard/dist/public/static/Pretendard-"
W, H = 1920, 1080
YEL, INK, WHITE = (255, 220, 0), (10, 10, 10), (255, 255, 255)


def font(w, s):
    return ImageFont.truetype(F + w + ".otf", s)


def bright(im, gamma=0.8):
    a = np.asarray(im).astype(np.float32) / 255
    a = np.clip((a ** gamma) * 1.05 + 0.02, 0, 1)
    im = Image.fromarray((a * 255).astype(np.uint8))
    im = ImageEnhance.Color(im).enhance(1.1)
    return im.filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=2))


def big_text(d, xy, text, f, fill, stroke=16, shadow=10):
    x, y = xy
    d.text((x + shadow, y + shadow), text, font=f, fill=(0, 0, 0), stroke_width=stroke, stroke_fill=(0, 0, 0))
    d.text((x, y), text, font=f, fill=fill, stroke_width=stroke, stroke_fill=INK)


face = Image.open("src_face.png").convert("RGB").crop((430, 180, 1150, 1080)).resize((864, 1080), Image.LANCZOS)
mess = Image.open("src_mess.png").convert("RGB")
mw, mh = mess.size   # 2688x1520
def cover(img, box, size):
    """box를 size 비율에 맞게 넓혀 자른 뒤 크기 맞춤"""
    x0, y0, x1, y1 = box
    tw, th = size
    bw, bh = x1 - x0, y1 - y0
    if bw / bh > tw / th:
        nh = bw * th / tw; y0 -= (nh - bh) / 2; y1 = y0 + nh
    else:
        nw = bh * tw / th; x0 -= (nw - bw) / 2; x1 = x0 + nw
    return img.crop((int(x0), int(y0), int(x1), int(y1))).resize(size, Image.LANCZOS)
# 위: 주방 쓰레기통·장바구니·상자·식탁보·빵 바구니 / 아래: 러그 위 찢어진 과자 봉지와 과자
top_p = cover(mess, (130, 330, 1480, 1150), (1056, 640))
bot_p = cover(mess, (1380, 1000, 2480, 1350), (1056, 440))
mess = Image.new("RGB", (1056, 1080))
mess.paste(top_p, (0, 0))
mess.paste(bot_p, (0, 640))
im = Image.new("RGB", (W, H))
im.paste(bright(face), (0, 0))
im.paste(bright(mess, 0.85), (864, 0))
d = ImageDraw.Draw(im)
d.rectangle((860, 0, 868, H), fill=WHITE)
d.rectangle((864, 636, W, 644), fill=WHITE)
big_text(d, (60, 30), "비글을 혼자 두면", font("Black", 140), WHITE)
big_text(d, (60, 190), "이렇게 된다고?!", font("Black", 180), YEL, stroke=18)
# 채널 칩
fc = font("ExtraBold", 58)
l, t, r, b = d.textbbox((96, H - 140), "비굴한 굴비", font=fc)
d.rounded_rectangle((l - 26, t - 12, r + 26, b + 14), 18, fill=YEL, outline=INK, width=5)
d.text((96, H - 140), "비굴한 굴비", font=fc, fill=INK)
im.save("gulbi_ep04_thumb_A_1920.jpg", quality=95, subsampling=0)
im.resize((1280, 720), Image.LANCZOS).save("gulbi_ep04_thumb_A.jpg", quality=95, subsampling=0)
print("ok")
