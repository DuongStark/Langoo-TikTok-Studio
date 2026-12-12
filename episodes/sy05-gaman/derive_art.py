"""Fallback art derived from the painted pieces (Codex credits ran out before crown / coins / tamago could be generated):
   plate-tamago  = plate-squid with the squid tinted egg-yellow + a nori band cut from plate-maki
   coin          = top plate of stack.png, desaturated to silver
   crown         = zigzag paper crown cut from the washi note texture, tinted gold, wobbly ink outline, crayon gems
usage: <python with Pillow+numpy+scipy> episodes/sy05-gaman/derive_art.py"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

T = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "episodes", "sy05-gaman", "art", "t")
rng = np.random.default_rng(5)
INK = (72, 40, 24, 255)


def load(n):
    return Image.open(os.path.join(T, n + ".png")).convert("RGBA")


def wobble(pts, amp=2.2, close=True):
    out = []
    P = pts + [pts[0]] if close else pts
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        n = max(2, int(((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5 / 14))
        for k in range(n):
            t = k / n
            out.append((x0 + (x1 - x0) * t + rng.normal(0, amp), y0 + (y1 - y0) * t + rng.normal(0, amp)))
    return out


# ── tamago ──
sq = load("plate-squid")
a = np.asarray(sq).astype(np.float32)
r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
H, W = al.shape
mx, mn = a[..., :3].max(2), a[..., :3].min(2)
white = (b > 128) & (g > 185) & (al > 200)                                  # squid + rice (pale against the yellow plate)
lab, n = ndimage.label(ndimage.binary_opening(white, iterations=2))
big = np.argmax(ndimage.sum(white, lab, range(1, n + 1))) + 1
blob = ndimage.binary_fill_holes(ndimage.binary_dilation(lab == big, iterations=3))
ys, xs = np.nonzero(blob)
# the squid is the smooth upper slab; rice is the bumpy lower part: split by a line a bit below the blob's upper contour
top = np.full(W, H)
for x in range(xs.min(), xs.max() + 1):
    col = np.nonzero(blob[:, x])[0]
    if len(col):
        top[x] = col.min()
thick = (ys.max() - ys.min()) * 0.46
yy, xx = np.mgrid[0:H, 0:W]
# rice shows below a line rising to the right (measured on the painting); everything of the blob above it is the slab
slab = blob & ((yy < 250 - (xx - 215) * (65 / 230)) | (xx < 215))
soft = ndimage.gaussian_filter(slab.astype(np.float32), 2)[..., None]
lum = (0.3 * r + 0.59 * g + 0.11 * b) / 255
egg = np.dstack([np.clip(262 * lum, 0, 255), np.clip(212 * lum ** 1.3, 0, 255), 60 * lum ** 2.5])
a[..., :3] = a[..., :3] * (1 - soft) + egg * soft
tam = Image.fromarray(a.clip(0, 255).astype(np.uint8), "RGBA")
# nori band: a strip of the maki's seaweed, laid across the middle of the slab and clipped to slab+rice
mk = load("plate-maki")
mw, mh = mk.size
nori = mk.crop((int(mw * 0.27), int(mh * 0.55), int(mw * 0.45), int(mh * 0.74)))
sx0, sx1 = xs.min(), xs.max()
cx = int(sx0 + (sx1 - sx0) * 0.5)
bw = int((sx1 - sx0) * 0.15)
band = nori.resize((bw, ys.max() - ys.min() + 10)).rotate(-8, expand=True, resample=Image.BICUBIC)
mask = Image.new("L", tam.size, 0)
mask.paste(band.split()[3], (cx - band.width // 2, ys.min() - 6))
m = np.asarray(mask).astype(np.float32) / 255 * ndimage.binary_erosion(blob, iterations=1)
m = ndimage.gaussian_filter(m, 0.8)
layer = Image.new("RGBA", tam.size, (0, 0, 0, 0))
layer.paste(band, (cx - band.width // 2, ys.min() - 6))
ta, la = np.asarray(tam).astype(np.float32), np.asarray(layer).astype(np.float32)
ta[..., :3] = ta[..., :3] * (1 - m[..., None]) + la[..., :3] * m[..., None]
# ink edge of the band
edge = (ndimage.binary_dilation(m > 0.5, iterations=2) & ~(m > 0.5))[..., None]
ta[..., :3] = np.where(edge, np.array(INK[:3], dtype=np.float32) * 0.6 + ta[..., :3] * 0.4, ta[..., :3])
# shiny gold rim for the hero plate
rim = (al > 200) & ~ndimage.binary_erosion(al > 200, iterations=14)
ta[..., :3] = np.where(rim[..., None], np.clip(ta[..., :3] * np.array([1.12, 1.05, 0.8]), 0, 255), ta[..., :3])
Image.fromarray(ta.clip(0, 255).astype(np.uint8), "RGBA").save(os.path.join(T, "plate-tamago.png"))

# ── coin ──
st = load("stack")
sw, sh = st.size
sa = np.asarray(st)
rows = np.nonzero(sa[..., 3].max(1) > 60)[0]
y0 = rows.min()
# top plate: from the top of the stack down to where the outline is widest in the first 22%
wid = (sa[y0:y0 + int(sh * 0.22), :, 3] > 60).sum(1)
ymid = y0 + int(np.argmax(wid))
ry = ymid - y0
cols = np.nonzero(sa[ymid, :, 3] > 60)[0]
cxp, rx = (cols.min() + cols.max()) / 2, (cols.max() - cols.min()) / 2
box = (int(cxp - rx), y0, int(cxp + rx) + 1, int(ymid + ry * 1.0) + 1)
top = st.crop(box)
tw, th = top.size
em = Image.new("L", (tw * 2, th * 2), 0)
ImageDraw.Draw(em).ellipse([2, 2, tw * 2 - 3, th * 2 - 3], fill=255)
em = em.resize((tw, th), Image.LANCZOS)
ta = np.asarray(top).astype(np.float32)
lum = (0.3 * ta[..., 0] + 0.59 * ta[..., 1] + 0.11 * ta[..., 2])
lum = np.clip((lum - 60) * 1.5 + 95, 0, 255)
coin = np.dstack([lum * 1.0, lum * 0.985, lum * 0.93, np.minimum(ta[..., 3], np.asarray(em))])
ci = Image.fromarray(coin.clip(0, 255).astype(np.uint8), "RGBA")
d = ImageDraw.Draw(ci)
d.line(wobble([(tw / 2 + tw * 0.485 * np.cos(t), th / 2 + th * 0.47 * np.sin(t)) for t in np.linspace(0, 2 * np.pi, 40, endpoint=False)], 1.0), fill=INK, width=7, joint="curve")
ci.thumbnail((260, 260), Image.LANCZOS)
ci.save(os.path.join(T, "coin.png"))

# ── crown ──
note = load("note")
tex = np.asarray(note.crop((120, 250, 120 + 520, 250 + 380)).convert("RGB")).astype(np.float32) / 255
CW, CH = 520, 380
gold = (tex / tex.mean()) ** 2.2 * np.array([240, 186, 60])
shade = np.linspace(1.06, 0.86, CH)[:, None, None]
img = Image.fromarray((gold * shade).clip(0, 255).astype(np.uint8), "RGB").convert("RGBA")
pts = [(26, 350), (14, 96), (104, 208), (176, 40), (260, 196), (344, 34), (418, 208), (506, 92), (494, 350)]
outline = wobble(pts, 2.4)
mask = Image.new("L", (CW, CH), 0)
ImageDraw.Draw(mask).polygon(outline, fill=255)
img.putalpha(mask.filter(ImageFilter.GaussianBlur(0.8)))
d = ImageDraw.Draw(img)
# band line + crayon gems + fold creases
d.line(wobble([(30, 286), (490, 286)], 2.0, close=False), fill=(150, 96, 30, 255), width=6)
for (gx, gy, col, rr) in ((104, 318, (200, 52, 44), 22), (260, 318, (52, 92, 170), 26), (416, 318, (200, 52, 44), 22), (176, 110, (52, 92, 170), 15), (344, 104, (200, 52, 44), 15)):
    for k in range(70):  # crayon scribble fill
        ang, rad = rng.uniform(0, 6.28), rr * rng.uniform(0, 1) ** 0.5
        px, py = gx + rad * np.cos(ang), gy + rad * np.sin(ang)
        d.line([(px - 5, py + 4), (px + 5, py - 4)], fill=col + (rng.integers(150, 255),), width=3)
    d.line(wobble([(gx + rr * np.cos(t), gy + rr * np.sin(t)) for t in np.linspace(0, 6.28, 14, endpoint=False)], 1.2), fill=INK, width=4, joint="curve")
for x in (176, 344):
    d.line(wobble([(x, 60), (x + 6, 280)], 1.5, close=False), fill=(170, 116, 36, 140), width=3)
d.line(outline + outline[:2], fill=INK, width=8, joint="curve")
img.save(os.path.join(T, "crown.png"))
print("derived: plate-tamago, coin, crown")
