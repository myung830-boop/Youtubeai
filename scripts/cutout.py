#!/usr/bin/env python3
"""제품 사진의 단색(흰/연회색) 배경을 지워 투명 PNG로 만든다.

테두리에서부터 배경색과 비슷한 픽셀만 채워 나가므로(flood fill),
신발 안쪽의 흰 가죽은 지워지지 않는다. 가장자리는 살짝 부드럽게 처리.

사용: python3 scripts/cutout.py 입력.jpg 출력.png [허용오차=18] [최대폭=1800]
"""
import sys
from collections import deque

from PIL import Image, ImageFilter


def cutout(src: str, dst: str, tol: int = 18, max_w: int = 1800) -> None:
    im = Image.open(src).convert("RGB")
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    w, h = im.size
    px = im.load()
    # 배경색 = 네 모서리 평균
    corners = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1]]
    bg = tuple(sum(c[i] for c in corners) // 4 for i in range(3))

    def close(c):
        return max(abs(c[0] - bg[0]), abs(c[1] - bg[1]), abs(c[2] - bg[2])) <= tol

    mask = Image.new("L", (w, h), 255)
    mp = mask.load()
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        if not close(px[x, y]):
            continue
        mp[x, y] = 0
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    out = im.convert("RGBA")
    out.putalpha(mask)
    bbox = mask.point(lambda v: 255 if v > 8 else 0).getbbox()
    if bbox:
        pad = 12
        out = out.crop((max(0, bbox[0] - pad), max(0, bbox[1] - pad), min(w, bbox[2] + pad), min(h, bbox[3] + pad)))
    out.save(dst, optimize=True)


if __name__ == "__main__":
    a = sys.argv[1:]
    cutout(a[0], a[1], int(a[2]) if len(a) > 2 else 18, int(a[3]) if len(a) > 3 else 1800)
