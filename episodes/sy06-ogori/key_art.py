"""Tách nền tranh thô (art/raw) của sy06-ogori -> art/*.png (nền) và art/t/*.png (vật thể trong suốt, đã cắt lề).
Nền xanh #00FF00 -> alpha; khói/lửa trên nền đen -> alpha theo độ sáng; ảnh nhiều vật -> tách từng mảnh theo thứ tự trái sang phải."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ART = os.path.join(ROOT, "public", "episodes", "sy06-ogori", "art")
RAW, T = os.path.join(ART, "raw"), os.path.join(ART, "t")
os.makedirs(T, exist_ok=True)
SHEETS = {
    "sheet-food": ["plate", "rice", "icecream"],
    "sheet-wallet": ["wallet-open", "wallet-closed", "coin"],
    "sheet-table": ["glass", "chopsticks"],
    "sheet-paper": ["menu", "receipt"],
    "smoke-a": ["smoke-0", "smoke-1", "smoke-2", "smoke-3"],
    "smoke-b": ["smoke-4", "smoke-5", "smoke-6", "smoke-7"],
}
CAP = {"meat-raw": 1400, "meat-cooked": 1400, "grill": 1300, "hand-pat": 1300, "receipt": 1400, "menu": 1100}


def key_green(im):
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    spill = g - np.maximum(r, b)
    alpha = np.clip(1.0 - (spill - 25) / 70.0, 0, 1)
    g2 = np.where(spill > 0, np.maximum(r, b) + np.minimum(spill, 0) , g)
    out = np.dstack([r, g2, b, alpha * 255]).astype(np.uint8)
    im2 = Image.fromarray(out, "RGBA")
    # shave 1px of fringe
    al = im2.getchannel("A").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    im2.putalpha(al)
    return im2


def key_black(im, smoke):
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    lum = a.max(axis=2) / 255.0
    alpha = np.clip((lum - 0.04) / 0.82, 0, 1) ** (0.85 if smoke else 0.7)
    if smoke:
        rgb = np.clip(a / np.maximum(lum[..., None], 0.25) * 0.97, 0, 255)
        rgb = 0.35 * rgb + 0.65 * np.array([250, 244, 234], dtype=np.float32)
    else:
        rgb = np.clip(a / np.maximum(lum[..., None], 0.2), 0, 255)
    return Image.fromarray(np.dstack([rgb, alpha[..., None] * 255]).astype(np.uint8), "RGBA")


def blobs(im, n, thr=40):
    """n biggest alpha blobs, returned left-to-right (smoke: row-major)."""
    small = im.getchannel("A").resize((im.width // 4, im.height // 4)).filter(ImageFilter.MaxFilter(5))
    m = np.asarray(small) > thr
    lab = np.zeros(m.shape, np.int32); k = 0; boxes = []
    for y0, x0 in zip(*np.nonzero(m)):
        if lab[y0, x0]:
            continue
        k += 1; st = [(y0, x0)]; lab[y0, x0] = k; ys = [y0, y0]; xs = [x0, x0]; cnt = 0
        while st:
            y, x = st.pop(); cnt += 1
            ys = [min(ys[0], y), max(ys[1], y)]; xs = [min(xs[0], x), max(xs[1], x)]
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < m.shape[0] and 0 <= nx < m.shape[1] and m[ny, nx] and not lab[ny, nx]:
                    lab[ny, nx] = k; st.append((ny, nx))
        boxes.append((cnt, k, xs[0] * 4, ys[0] * 4, (xs[1] + 1) * 4, (ys[1] + 1) * 4))
    boxes = sorted(boxes, reverse=True)[:n]
    out = []
    big = np.asarray(Image.fromarray((lab).astype(np.int32)).resize(im.size, Image.NEAREST))
    for cnt, kk, x0, y0, x1, y1 in boxes:
        arr = np.asarray(im).copy()
        arr[..., 3] = np.where(big == kk, arr[..., 3], 0)
        out.append(((y0 // (im.height // 2), x0), Image.fromarray(arr, "RGBA").crop((max(0, x0 - 6), max(0, y0 - 6), min(im.width, x1 + 6), min(im.height, y1 + 6)))))
    return out


def save(im, name):
    bb = im.getchannel("A").point(lambda v: 255 if v > 10 else 0).getbbox()
    im = im.crop(bb)
    cap = CAP.get(name, 800)
    im.thumbnail((cap, cap), Image.LANCZOS)
    im.save(os.path.join(T, name + ".png"), optimize=True)
    print(name, im.size)


for fn in sorted(os.listdir(RAW)):
    name = fn[:-4]
    if sys.argv[1:] and name not in sys.argv[1:]:
        continue
    im = Image.open(os.path.join(RAW, fn))
    if name.startswith("bg-"):
        w, h = im.size
        s = max(1080 / w, 1920 / h)
        im = im.convert("RGB").resize((round(w * s), round(h * s)), Image.LANCZOS)
        l, t = (im.width - 1080) // 2, (im.height - 1920) // 2
        im.crop((l, t, l + 1080, t + 1920)).save(os.path.join(ART, fn), optimize=True)
        print(fn, "bg")
        continue
    black = name.startswith("smoke") or name == "flame"
    k = key_black(im, name.startswith("smoke")) if black else key_green(im)
    if name in SHEETS:
        parts = blobs(k, len(SHEETS[name]), 60 if black else 40)
        parts.sort(key=(lambda p: p[0]) if black else (lambda p: p[0][1]))
        for nm, (_, p) in zip(SHEETS[name], parts):
            save(p, nm)
    else:
        save(k, name)
