#!/usr/bin/env python3
"""
Fetch verified CC0/PD/CC-BY/CC-BY-SA real photos via Wikimedia Commons API
and process them into Mixed-Media Editorial Collage assets (halftone duotone
backdrops + torn-paper magazine cutouts) for `vnjp01-warikan`.
Records full license & attribution in `episodes/vnjp01-warikan/media.json`.
"""
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / "episodes" / "vnjp01-warikan"
ART = ROOT / "public" / "episodes" / "vnjp01-warikan" / "art"
RAW = ROOT / "out" / "media-candidates" / "vnjp01-warikan"
ART.mkdir(parents=True, exist_ok=True)
RAW.mkdir(parents=True, exist_ok=True)

UA = "LangooTikTokStudio/5 (https://langoo.org)"

# Wikimedia Commons exact search queries (photographic JPGs only, CC0/PD/BY/BY-SA)
WM_QUERIES = {
    "vn-street": "Hanoi Old Quarter night",
    "jp-izakaya": "Omoide Yokocho Shinjuku night",
    "yakiniku": "Yakiniku grilled beef Japan",
    "rice-bowl": "Bowl of white rice",
    "calculator": "Casio pocket calculator",
    "yen-money": "Japanese yen 1000 banknote",
    "vnd-money": "Vietnamese dong banknotes",
    "wc-sign": "Restroom sign",
}

ALLOWED_LIC = ("cc0", "cc-by", "cc by", "public domain", "pd")


def wm_pick(slug, query):
    api = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
        {
            "action": "query",
            "generator": "search",
            "gsrnamespace": "6",
            "gsrsearch": f"{query} filetype:bitmap",
            "gsrlimit": "12",
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": "1280",
            "format": "json",
        }
    )
    req = urllib.request.Request(api, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=25) as r:
        pages = json.loads(r.read().decode("utf-8")).get("query", {}).get("pages", {})

    # Sort by page index so top search hits come first
    ordered = sorted(pages.values(), key=lambda p: p.get("index", 999))
    for p in ordered:
        title = p.get("title", "")
        if any(bad in title.lower() for bad in (".svg", ".gif", "logo", "icon", "map", "flag", "diagram")):
            continue
        info = (p.get("imageinfo") or [{}])[0]
        if info.get("mime") not in ("image/jpeg", "image/png"):
            continue
        w, h = info.get("width") or 0, info.get("height") or 0
        if w < 500 or h < 350:
            continue
        ext = info.get("extmetadata") or {}
        lic_short = (ext.get("LicenseShortName") or {}).get("value", "")
        if not any(ok in lic_short.lower() for ok in ALLOWED_LIC):
            continue
        url = info.get("thumburl") or info.get("url")
        if not url:
            continue
        try:
            req2 = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req2, timeout=30) as r2:
                data = r2.read()
            dst = RAW / f"wm_{slug}.jpg"
            dst.write_bytes(data)
            im = Image.open(dst).convert("RGB")
            im.save(dst, "JPEG", quality=92)
            artist_html = (ext.get("Artist") or {}).get("value", "Wikimedia Commons")
            creator = re.sub(r"<[^>]+>", "", artist_html).strip() or "Wikimedia Commons"
            meta = {
                "title": title.replace("File:", ""),
                "creator": creator[:80],
                "license": "cc0" if ("cc0" in lic_short.lower() or "public" in lic_short.lower()) else lic_short,
                "licenseVersion": "",
                "source": info.get("descriptionurl") or url,
            }
            print(f"  ✓ {slug}: {im.size[0]}x{im.size[1]} · {lic_short} · {meta['title'][:48]}")
            return dst, meta
        except Exception:
            continue
    print(f"  ⚠ không tải được {slug} ({query})")
    return None, None


def apply_duotone_halftone(im: Image.Image, dark_rgb, light_rgb, size=(1080, 1920), dot_step=8):
    im = ImageOps.fit(im.convert("RGB"), size, method=Image.Resampling.LANCZOS)
    gray = ImageOps.autocontrast(im.convert("L"), cutoff=3)
    gray = ImageEnhance.Contrast(gray).enhance(1.38)
    g = np.asarray(gray, dtype=np.float32) / 255.0

    h, w = g.shape
    yy, xx = np.mgrid[0:h, 0:w]
    pat = (np.sin(xx * np.pi / dot_step) * np.sin(yy * np.pi / dot_step)) * 0.085
    rng = np.random.default_rng(42)
    grain = rng.standard_normal((h, w)).astype(np.float32) * 0.032
    t = np.clip(g + pat + grain, 0.0, 1.0)

    d = np.array(dark_rgb, dtype=np.float32)
    l = np.array(light_rgb, dtype=np.float32)
    rgb = d[None, None, :] * (1.0 - t[:, :, None]) + l[None, None, :] * t[:, :, None]
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), "RGB")


def make_torn_photo_card(im: Image.Image, target_w=640, target_h=440, seed=1, bw=False, border=18):
    im = ImageOps.fit(im.convert("RGB"), (target_w, target_h), method=Image.Resampling.LANCZOS)
    if bw:
        im = ImageOps.autocontrast(im.convert("L"), cutoff=2)
        im = ImageEnhance.Contrast(im).enhance(1.48).convert("RGB")
    else:
        im = ImageEnhance.Contrast(im).enhance(1.22)
        im = ImageEnhance.Color(im).enhance(1.20)

    pad = border + 10
    W, H = target_w + pad * 2, target_h + pad * 2
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    rng = np.random.default_rng(seed)

    pts = []
    step = 18
    for x in range(pad - border, W - pad + border, step):
        pts.append((x, pad - border + int(rng.integers(-5, 6))))
    for y in range(pad - border, H - pad + border, step):
        pts.append((W - pad + border + int(rng.integers(-5, 6)), y))
    for x in range(W - pad + border, pad - border, -step):
        pts.append((x, H - pad + border + int(rng.integers(-5, 6))))
    for y in range(H - pad + border, pad - border, -step):
        pts.append((pad - border + int(rng.integers(-5, 6)), y))

    draw = ImageDraw.Draw(canvas)
    draw.polygon(pts, fill=(248, 243, 232, 255))
    canvas.paste(im.convert("RGBA"), (pad, pad))
    return canvas


def main():
    # Clean old files in ART first
    for f in ART.glob("*"):
        f.unlink(missing_ok=True)

    media = {}
    picked = {}
    for slug, q in WM_QUERIES.items():
        cached_img = RAW / f"wm_{slug}.jpg"
        cached_meta = RAW / f"wm_{slug}.json"
        if cached_img.exists() and cached_meta.exists():
            picked[slug] = (cached_img, json.loads(cached_meta.read_text(encoding="utf-8")))
            print(f"  · cache {slug}")
            continue
        p, m = wm_pick(slug, q)
        if p and m:
            cached_meta.write_text(json.dumps(m, ensure_ascii=False, indent=1), encoding="utf-8")
            picked[slug] = (p, m)

    if "vn-street" in picked:
        im = Image.open(picked["vn-street"][0])
        out = apply_duotone_halftone(im, dark_rgb=(66, 10, 14), light_rgb=(255, 198, 92), size=(1080, 1920), dot_step=8)
        out.save(ART / "bg-vn-street.jpg", "JPEG", quality=90)
        media["bg-vn-street.jpg"] = picked["vn-street"][1]
    if "jp-izakaya" in picked:
        im = Image.open(picked["jp-izakaya"][0])
        out = apply_duotone_halftone(im, dark_rgb=(10, 22, 52), light_rgb=(132, 214, 250), size=(1080, 1920), dot_step=8)
        out.save(ART / "bg-jp-izakaya.jpg", "JPEG", quality=90)
        media["bg-jp-izakaya.jpg"] = picked["jp-izakaya"][1]

    specs = [
        ("yakiniku", "card-yakiniku.png", 640, 440, 11, False),
        ("rice-bowl", "card-rice.png", 440, 360, 12, False),
        ("calculator", "card-calc.png", 520, 400, 13, False),
        ("yen-money", "card-yen.png", 580, 360, 14, False),
        ("vnd-money", "card-vnd.png", 620, 380, 15, False),
        ("wc-sign", "card-wc.png", 560, 460, 16, True),
    ]
    for slug, out_name, tw, th, sd, bw in specs:
        if slug not in picked:
            continue
        im = Image.open(picked[slug][0])
        card = make_torn_photo_card(im, target_w=tw, target_h=th, seed=sd, bw=bw)
        card.save(ART / out_name)
        media[out_name] = picked[slug][1]

    (EP / "media.json").write_text(json.dumps(media, ensure_ascii=False, indent=1), encoding="utf-8")

    thumbs = []
    for name in sorted(ART.iterdir()):
        if name.suffix.lower() in (".jpg", ".png"):
            t = ImageOps.contain(Image.open(name).convert("RGB"), (360, 360))
            cell = Image.new("RGB", (380, 410), (30, 30, 36))
            cell.paste(t, ((380 - t.width) // 2, (360 - t.height) // 2))
            ImageDraw.Draw(cell).text((12, 375), name.name, fill=(255, 230, 120))
            thumbs.append(cell)
    if thumbs:
        cols = 4
        rows = (len(thumbs) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * 380, rows * 410), (20, 20, 24))
        for i, cell in enumerate(thumbs):
            sheet.paste(cell, ((i % cols) * 380, (i // cols) * 410))
        sheet.save(RAW / "collage_sheet.jpg", "JPEG", quality=88)
        print(f"  ✓ preview -> {(RAW / 'collage_sheet.jpg').relative_to(ROOT)}")


if __name__ == "__main__":
    main()
