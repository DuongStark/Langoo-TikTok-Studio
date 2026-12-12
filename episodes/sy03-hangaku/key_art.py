#!/usr/bin/env python3
"""Key the flat green/magenta background of generated props to alpha, despill, trim -> art/t/<name>.png
usage: python episodes/sy03-hangaku/key_art.py [name ...]   (default: every non-bg png in art/)"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ART = Path(__file__).resolve().parents[2] / "public" / "episodes" / "sy03-hangaku" / "art"
OUT = ART / "t"
OUT.mkdir(exist_ok=True)
MAGENTA = {"snowflake"}
CAP = {"fg-noodles": 1536, "staff-arm": 1200, "price-tag": 900}

names = sys.argv[1:] or [p.stem for p in sorted(ART.glob("*.png")) if not p.stem.startswith("bg-")]
for name in names:
    im = np.asarray(Image.open(ART / f"{name}.png").convert("RGB")).astype(np.float32)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    if name in MAGENTA:
        key = np.minimum(r, b) - g          # how magenta
        spill = np.minimum(r, b)
    else:
        key = g - np.maximum(r, b)          # how green
    alpha = np.clip(1 - (key - 40) / 70, 0, 1)
    out = im.copy()
    if name in MAGENTA:
        lim = g + 30
        out[..., 0] = np.where(key > 0, np.minimum(r, np.maximum(lim, b * 0)), r)
        out[..., 2] = np.where(key > 0, np.minimum(b, lim + 40), b)
    else:
        out[..., 1] = np.minimum(g, np.maximum(r, b) + 12)   # despill
    a = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    rgba = Image.merge("RGBA", [*Image.fromarray(out.astype(np.uint8)).split(), a])
    an = np.asarray(a)
    ys, xs = np.nonzero(an > 10)
    rgba = rgba.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    cap = CAP.get(name, 800)
    rgba.thumbnail((cap, cap), Image.LANCZOS)
    rgba.save(OUT / f"{name}.png", optimize=True)
    print(name, rgba.size)
