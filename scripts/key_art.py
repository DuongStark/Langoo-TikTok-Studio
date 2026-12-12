"""Tách nền xanh #00FF00 của tranh do gen_art.py tạo.

usage: python scripts/key_art.py <episode_id> <name> [name ...]
Đọc public/episodes/<id>/art/<name>.png, ghi public/episodes/<id>/art/t/<name>.png (RGBA, đã cắt lề, cạnh dài tối đa 1200px).
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def key_green(im):
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    spill = g - np.maximum(r, b)
    alpha = np.clip(1.0 - (spill - 25) / 70.0, 0, 1)
    g2 = np.where(spill > 0, np.maximum(r, b), g)
    out = Image.fromarray(np.dstack([r, g2, b, alpha * 255]).astype(np.uint8), "RGBA")
    out.putalpha(out.getchannel("A").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8)))
    return out


def main():
    ep, *names = sys.argv[1:]
    art = os.path.join(ROOT, "public", "episodes", ep, "art")
    os.makedirs(os.path.join(art, "t"), exist_ok=True)
    for n in names:
        im = key_green(Image.open(os.path.join(art, n + ".png")))
        im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 10 else 0).getbbox())
        im.thumbnail((1200, 1200), Image.LANCZOS)
        im.save(os.path.join(art, "t", n + ".png"), optimize=True)
        print(n, im.size)


if __name__ == "__main__":
    main()
