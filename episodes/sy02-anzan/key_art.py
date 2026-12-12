#!/usr/bin/env python3
"""Tach nen xanh/hong cua tranh Codex (art/raw/*.png) -> art/t/<ten>.png trong suot, da cat le; bg-*.png chep sang art/.
usage: python episodes/sy02-anzan/key_art.py [ten ...]"""
import sys, shutil
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ART = Path(__file__).resolve().parents[2] / "public" / "episodes" / "sy02-anzan" / "art"
(ART / "t").mkdir(exist_ok=True)
only = sys.argv[1:]
for p in sorted((ART / "raw").glob("*.png")):
    name = p.stem
    if only and name not in only:
        continue
    if name.startswith("bg-"):
        shutil.copy(p, ART / p.name)
        print(name, "bg")
        continue
    im = np.array(Image.open(p).convert("RGB")).astype(np.float32)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    cr, cg, cb = im[:6, :6].reshape(-1, 3).mean(0)
    if cg > cr and cg > cb:  # green screen
        key = g - np.maximum(r, b)
        g2 = np.minimum(g, np.maximum(r, b) + 6)
        rgb = np.stack([r, g2, b], -1)
    else:  # magenta screen
        key = np.minimum(r, b) - g
        lim = g + 6
        m = key > 0
        rgb = np.stack([np.where(m, np.minimum(r, np.maximum(lim, r - key * 0.9)), r), g, np.where(m, np.minimum(b, np.maximum(lim, b - key * 0.9)), b)], -1)
    alpha = np.clip(1 - (key - 30) / 60, 0, 1)
    a = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).convert("RGBA")
    out.putalpha(a)
    an = np.array(a)
    ys, xs = np.nonzero(an > 10)
    out = out.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    out.thumbnail((1000, 1000))
    out.save(ART / "t" / f"{name}.png", optimize=True)
    print(name, out.size)
