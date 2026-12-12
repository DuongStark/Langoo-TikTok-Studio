"""Key out the flat chroma background of raw Codex art (art/raw/*.png), split multi-object sheets, trim, write art/t/*.png.
Backgrounds (bg-*.png) are copied to art/ unchanged. The belt is cropped to a seamless horizontal tile.
usage: <python with Pillow+numpy+scipy> episodes/sy05-gaman/process_art.py [name ...]"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "episodes", "sy05-gaman", "art")
RAW, OUT = os.path.join(ROOT, "raw"), os.path.join(ROOT, "t")
os.makedirs(OUT, exist_ok=True)
# sheet name -> piece names in reading order (row by row, left to right)
SHEETS = {
    "plates-a": ["plate-tuna", "plate-shrimp", "plate-maki", "plate-ikura"],
    "plates-b": ["plate-squid", "plate-eel", "plate-inari", "plate-pudding"],
    "gauge": ["gauge", "needle"],
    "wallet": ["purse", "coin-a", "coin-b", "coin-c"],
    "steam": ["steam-a", "steam-b", "steam-c"],
}


def key(im):
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    corner = a[:8, :8].reshape(-1, 3).mean(0)
    magenta = corner[1] < 100
    k = (np.minimum(r, b) - g) if magenta else (g - np.maximum(r, b))
    alpha = np.clip(1 - (k - 70) / 90, 0, 1)
    # despill only near the edge so purple/green paint inside objects is untouched
    solid = alpha > 0.98
    edge = ~ndimage.binary_erosion(solid, iterations=3)
    if magenta:
        m = np.clip(np.minimum(r, b) - g, 0, None) * edge
        r, b = r - m, b - m
    else:
        m = np.clip(g - np.maximum(r, b), 0, None) * edge
        g = g - m
    # shave one pixel of fringe
    alpha = ndimage.minimum_filter(alpha, size=3)
    alpha = ndimage.gaussian_filter(alpha, 0.7)
    out = np.dstack([r, g, b, alpha * 255]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def trim(im, pad=2):
    a = np.asarray(im)[..., 3]
    ys, xs = np.nonzero(a > 10)
    return im.crop((max(0, xs.min() - pad), max(0, ys.min() - pad), min(im.width, xs.max() + 1 + pad), min(im.height, ys.max() + 1 + pad)))


def save(im, name, cap=900):
    im = trim(im)
    im.thumbnail((cap, cap), Image.LANCZOS)
    im.save(os.path.join(OUT, name + ".png"), optimize=True)
    print(" ", name, im.size)


def split(im, names):
    a = np.asarray(im)
    lab, n = ndimage.label(a[..., 3] > 60)
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    keep = [i + 1 for i in np.argsort(sizes)[::-1][: len(names)]]
    boxes = ndimage.find_objects(lab)
    items = []
    for i in keep:
        sl = boxes[i - 1]
        piece = a.copy()
        piece[..., 3] = np.where(ndimage.binary_dilation(lab == i, iterations=4), piece[..., 3], 0)
        items.append((sl[0].start, sl[1].start, Image.fromarray(piece[sl[0].start - 4 if sl[0].start > 4 else 0: sl[0].stop + 4, sl[1].start - 4 if sl[1].start > 4 else 0: sl[1].stop + 4], "RGBA")))
    H = im.height
    items.sort(key=lambda t: (round(t[0] / (H * 0.3)), t[1]))  # rows first, then x
    for (_, _, piece), name in zip(items, names):
        save(piece, name)


def belt(im):
    k = key(im)
    a = np.asarray(k)
    rows = np.nonzero((a[..., 3] > 200).mean(1) > 0.9)[0]
    band = a[rows.min(): rows.max() + 1]
    g = band[..., :3].astype(np.float32).mean(2)
    g -= g.mean(1, keepdims=True)
    W = g.shape[1]
    best, bs = None, -1e9
    for s in range(int(W * 0.72), W - 4):  # tile width = shift with best self-similarity
        c = (g[:, : W - s] * g[:, s:]).mean() / (np.sqrt((g[:, : W - s] ** 2).mean() * (g[:, s:] ** 2).mean()) + 1e-6)
        if c > bs:
            best, bs = s, c
    over = W - best
    tile = band[:, :best].astype(np.float32).copy()
    w = np.linspace(0, 1, over)[None, :, None]
    tile[:, :over] = band[:, best:best + over] * (1 - w) + band[:, :over] * w  # wrap blend
    out = Image.fromarray(tile.clip(0, 255).astype(np.uint8), "RGBA")
    out.putalpha(255)
    out.save(os.path.join(OUT, "belt.png"), optimize=True)
    print("  belt tile", out.size, "self-similarity", round(float(bs), 3))


want = sys.argv[1:]
for fn in sorted(os.listdir(RAW)):
    name = fn[:-4]
    if not fn.endswith(".png") or (want and name not in want):
        continue
    im = Image.open(os.path.join(RAW, fn))
    print(fn, im.size)
    if name.startswith("bg-"):
        im.convert("RGB").save(os.path.join(ROOT, fn), optimize=True)
    elif name == "belt":
        belt(im)
    elif name in SHEETS:
        split(key(im), SHEETS[name])
    else:
        save(key(im), name, 1100)
