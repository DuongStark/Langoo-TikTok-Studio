#!/usr/bin/env python3
"""sy04-zeikomi: key out the flat #00FF00 background of Codex-generated props, split sheets, trim, write art/t/*.png.
usage (any python with numpy + Pillow): python episodes/sy04-zeikomi/prep_art.py [name ...]
raw files: public/episodes/sy04-zeikomi/art/raw/<name>.png ; backgrounds bg-*.png are copied to art/ as they are."""
import sys, shutil
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ART = Path(__file__).resolve().parents[2] / "public" / "episodes" / "sy04-zeikomi" / "art"
RAW, OUT = ART / "raw", ART / "t"
OUT.mkdir(exist_ok=True)
SHEETS = {"items-a": "item-a", "items-b": "item-b", "coins": "coin"}
CAP = {"belt": 1536, "receipt": 900, "price-tag": 1000, "screen": 1000, "note": 800}


def key(im):
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    over = g - np.maximum(r, b)                      # how much greener than anything else
    alpha = np.clip(1 - (over - 28) / 60, 0, 1)
    g2 = np.where(over > 0, np.maximum(r, b) + np.minimum(over, 6), g)   # despill the fringe
    out = np.dstack([r, g2, b, alpha * 255]).astype(np.uint8)
    res = Image.fromarray(out, "RGBA")
    # shave one pixel off the matte so no green halo survives the resize
    al = res.getchannel("A").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
    res.putalpha(al)
    return res


def blobs(alpha, min_px=4000):
    mask = alpha > 60
    seen = np.zeros_like(mask)
    H, W = mask.shape
    boxes = []
    for y0, x0 in zip(*np.nonzero(mask)):
        if seen[y0, x0]:
            continue
        stack, n = [(y0, x0)], 0
        seen[y0, x0] = True
        x1 = x2 = x0
        y1 = y2 = y0
        while stack:
            y, x = stack.pop()
            n += 1
            x1, x2, y1, y2 = min(x1, x), max(x2, x), min(y1, y), max(y2, y)
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    stack.append((ny, nx))
        if n >= min_px:
            boxes.append((x1, y1, x2 + 1, y2 + 1))
    return sorted(boxes)


def save(im, name, cap=600):
    im.thumbnail((cap, cap), Image.LANCZOS)
    im.save(OUT / f"{name}.png", optimize=True)
    print(f"{name}.png", im.size)


names = sys.argv[1:] or sorted(p.stem for p in RAW.glob("*.png"))
for n in names:
    src = RAW / f"{n}.png"
    if n.startswith("bg-"):
        shutil.copy(src, ART / f"{n}.png")
        print("bg", n, Image.open(src).size)
        continue
    im = key(Image.open(src))
    al = np.asarray(im.getchannel("A"))
    if n in SHEETS:
        for i, (x1, y1, x2, y2) in enumerate(blobs(al)):
            save(im.crop((max(0, x1 - 3), max(0, y1 - 3), x2 + 3, y2 + 3)), f"{SHEETS[n]}{i}", 420)
        continue
    ys, xs = np.nonzero(al > 10)
    save(im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)), n, CAP.get(n, 600))
