#!/usr/bin/env python3
"""Tách nền phẳng (#00FF00 / #FF00FF) của tranh Codex thành PNG trong suốt, cắt lề -> public/episodes/sy01-otoshi/art/t/.
Tranh nền bg-* được phóng + làm nét -> art/. Chạy: ~/.venvs/langoo-f5/Scripts/python.exe episodes/sy01-otoshi/key_art.py [tên...]"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ART = Path(__file__).resolve().parents[2] / "public" / "episodes" / "sy01-otoshi" / "art"
RAW, OUT = ART / "raw", ART / "t"
OUT.mkdir(exist_ok=True)
BG_SIZE = {"bg-table": (2400, 2400), "bg-seat": (1440, 2160)}
CAP = {"receipt": 1400, "hand-waiter": 1100, "menu": 1100, "wallet-open": 900}


def key(im):
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    corners = np.concatenate([a[:12, :12].reshape(-1, 3), a[:12, -12:].reshape(-1, 3), a[-12:, :12].reshape(-1, 3), a[-12:, -12:].reshape(-1, 3)])
    bg = np.median(corners, axis=0)
    green = bg[1] > bg[0] and bg[1] > bg[2]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # "keyness": how much the key channel(s) exceed the others
    k = (g - np.maximum(r, b)) if green else (np.minimum(r, b) - g)
    kbg = (bg[1] - max(bg[0], bg[2])) if green else (min(bg[0], bg[2]) - bg[1])
    alpha = np.clip(1 - (k - 0.25 * kbg) / (0.45 * kbg), 0, 1)
    # despill: pull the key channel back toward the others on soft edges
    if green:
        g2 = np.minimum(g, np.maximum(r, b) + 6)
        a[..., 1] = np.where(alpha < 1, g2, np.minimum(g, np.maximum(r, b) + 40))
    else:
        lim = g + 6
        a[..., 0] = np.where(alpha < 1, np.minimum(r, np.maximum(lim, b * 0 + lim)), r)
        a[..., 2] = np.where(alpha < 1, np.minimum(b, lim), b)
    out = np.dstack([a, alpha * 255]).astype(np.uint8)
    im2 = Image.fromarray(out, "RGBA")
    # shave 1px of fringe
    al = im2.getchannel("A").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    im2.putalpha(al)
    return im2


names = sys.argv[1:] or sorted(p.stem for p in RAW.glob("*.png"))
for n in names:
    im = Image.open(RAW / f"{n}.png")
    if n.startswith("bg-"):
        im = im.convert("RGB").resize(BG_SIZE.get(n, im.size), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=3, percent=70, threshold=2))
        im.save(ART / f"{n}.jpg", quality=90)
        print(n, im.size)
        continue
    im = key(im)
    al = np.asarray(im.getchannel("A"))
    ys, xs = np.nonzero(al > 10)
    im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    cap = CAP.get(n, 800)
    im.thumbnail((cap, cap), Image.LANCZOS)
    im.save(OUT / f"{n}.png", optimize=True)
    print(n, im.size)
