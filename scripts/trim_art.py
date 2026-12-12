"""Trim transparent margins of generated prop PNGs and split multi-piece sheets.
usage: python scripts/trim_art.py public/episodes/<id>/art   (writes art/t/*.png)"""
import sys, os
import numpy as np
from PIL import Image

src = sys.argv[1]
out = os.path.join(src, "t")
os.makedirs(out, exist_ok=True)


def save(im, name, cap=700):
    im.thumbnail((cap if "skewer" not in name else 1400, cap))
    im.save(os.path.join(out, name), optimize=True)
    print(name, im.size)


for fn in sorted(os.listdir(src)):
    if not fn.endswith(".png") or fn.startswith("bg-"):
        continue
    im = Image.open(os.path.join(src, fn)).convert("RGBA")
    a = np.array(im)[:, :, 3]
    if fn == "fur-tufts.png":
        # split into separate pieces by flood-filling alpha blobs
        mask = a > 40
        seen = np.zeros_like(mask)
        k = 0
        H, W = mask.shape
        for y0, x0 in zip(*np.nonzero(mask)):
            if seen[y0, x0]:
                continue
            stack, pts = [(y0, x0)], []
            seen[y0, x0] = True
            while stack:
                y, x = stack.pop()
                pts.append((y, x))
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ny, nx = y + dy, x + dx
                    if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True
                        stack.append((ny, nx))
            if len(pts) < 3000:
                continue
            ys, xs = zip(*pts)
            save(im.crop((min(xs) - 4, min(ys) - 4, max(xs) + 5, max(ys) + 5)), f"fur-{k}.png")
            k += 1
        continue
    ys, xs = np.nonzero(a > 8)
    save(im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)), fn)
