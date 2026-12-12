#!/usr/bin/env python3
"""
Fetch verified CC0/PD/CC-BY/CC-BY-SA real Japanese train & manner-mode photos
via Wikimedia Commons API and grade them into Neon Tokyo Arcade POV backdrops
for `stjp01-taudien`. Records full attribution in `episodes/stjp01-taudien/media.json`.
"""
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / "episodes" / "stjp01-taudien"
ART = ROOT / "public" / "episodes" / "stjp01-taudien" / "art"
RAW = ROOT / "out" / "media-candidates" / "stjp01-taudien"
EP.mkdir(parents=True, exist_ok=True)
ART.mkdir(parents=True, exist_ok=True)
RAW.mkdir(parents=True, exist_ok=True)

UA = "LangooTikTokStudio/5 (https://langoo.org)"
ALLOWED_LIC = ("cc0", "cc-by", "cc by", "public domain", "pd")

QUERIES = {
    "train-inside": "Yamanote Line train interior Tokyo",
    "train-crowd": "Tokyo subway passengers train",
    "manner-sign": "Japan train priority seat mobile phone sign",
}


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

    ordered = sorted(pages.values(), key=lambda p: p.get("index", 999))
    for p in ordered:
        title = p.get("title", "")
        if any(bad in title.lower() for bad in (".svg", ".gif", "logo", "map", "diagram", "icon")):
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
    print(f"  ⚠ không tải được {slug}")
    return None, None


def grade_cyber_metro(im: Image.Image, size=(1080, 1920), tint=(10, 26, 48), accent=(0, 235, 255)):
    im = ImageOps.fit(im.convert("RGB"), size, method=Image.Resampling.LANCZOS)
    im = ImageEnhance.Contrast(im).enhance(1.32)
    im = ImageEnhance.Color(im).enhance(0.75)
    arr = np.asarray(im, dtype=np.float32) / 255.0

    # Push shadows toward deep metro navy, highlights toward crisp cyber cyan-white
    t_dark = np.array(tint, dtype=np.float32) / 255.0
    t_hi = np.array(accent, dtype=np.float32) / 255.0
    lum = (0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2])[:, :, None]
    graded = arr * 0.62 + (t_dark * (1.0 - lum) + t_hi * lum * 0.72) * 0.52

    # Subtle CRT scanline texture
    h, w, _ = graded.shape
    scan = np.ones((h, 1, 1), dtype=np.float32)
    scan[::4, :, :] = 0.88
    graded = np.clip(graded * scan, 0.0, 1.0)
    return Image.fromarray((graded * 255).astype(np.uint8), "RGB")


def main():
    media = {}
    picked = {}
    for slug, q in QUERIES.items():
        p, m = wm_pick(slug, q)
        if p and m:
            picked[slug] = (p, m)

    if "train-inside" in picked:
        out = grade_cyber_metro(Image.open(picked["train-inside"][0]), tint=(8, 22, 46), accent=(40, 210, 255))
        out.save(ART / "bg-train-inside.jpg", "JPEG", quality=90)
        media["bg-train-inside.jpg"] = picked["train-inside"][1]
    if "train-crowd" in picked:
        out = grade_cyber_metro(Image.open(picked["train-crowd"][0]), tint=(34, 8, 22), accent=(255, 70, 110))
        out.save(ART / "bg-train-crowd.jpg", "JPEG", quality=90)
        media["bg-train-crowd.jpg"] = picked["train-crowd"][1]
    if "manner-sign" in picked:
        im = ImageOps.fit(Image.open(picked["manner-sign"][0]).convert("RGB"), (560, 380), method=Image.Resampling.LANCZOS)
        im = ImageEnhance.Contrast(im).enhance(1.18)
        im.save(ART / "photo-manner-sign.jpg", "JPEG", quality=92)
        media["photo-manner-sign.jpg"] = picked["manner-sign"][1]

    (EP / "media.json").write_text(json.dumps(media, ensure_ascii=False, indent=1), encoding="utf-8")

    # Preview sheet
    thumbs = []
    for f in sorted(ART.iterdir()):
        if f.suffix.lower() in (".jpg", ".png"):
            t = ImageOps.contain(Image.open(f).convert("RGB"), (360, 360))
            cell = Image.new("RGB", (380, 410), (16, 18, 28))
            cell.paste(t, ((380 - t.width) // 2, (360 - t.height) // 2))
            ImageDraw.Draw(cell).text((12, 376), f.name, fill=(0, 240, 255))
            thumbs.append(cell)
    if thumbs:
        sheet = Image.new("RGB", (len(thumbs) * 380, 410), (10, 12, 20))
        for i, c in enumerate(thumbs):
            sheet.paste(c, (i * 380, 0))
        sheet.save(RAW / "stjp01_sheet.jpg", "JPEG", quality=90)
        print(f"  ✓ preview -> {(RAW / 'stjp01_sheet.jpg').relative_to(ROOT)}")


if __name__ == "__main__":
    main()
