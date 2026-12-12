#!/usr/bin/env python3
"""Chroma-key green removal + thick torn-paper white sticker border for Mixed-Media Collage props."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ART = Path(__file__).resolve().parent.parent / "public" / "episodes" / "vnjp01-warikan" / "art"
PROPS = [
    "prop-calculator.png",
    "prop-tug-money.png",
    "prop-wc-sneak.png",
    "prop-meat-mountain.png",
    "prop-tiny-rice.png",
]


def make_paper_sticker(src: Path, dst: Path, border_px: int = 16):
    im = Image.open(src).convert("RGBA")
    arr = np.asarray(im, dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    # Soft chroma-key distance for #00FF00 green screen (preserves non-green subject cleanly)
    green_dom = g - np.maximum(r, b)
    is_bg = (g > 110) & (green_dom > 36)

    # Flood-fill from image border so interior greens (if any) stay intact
    h, w = is_bg.shape
    visited = np.zeros_like(is_bg, dtype=bool)
    stack = []
    for x in range(w):
        if is_bg[0, x]:
            stack.append((0, x))
        if is_bg[h - 1, x]:
            stack.append((h - 1, x))
    for y in range(h):
        if is_bg[y, 0]:
            stack.append((y, 0))
        if is_bg[y, w - 1]:
            stack.append((y, w - 1))
    while stack:
        y, x = stack.pop()
        if visited[y, x]:
            continue
        visited[y, x] = True
        for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_bg[ny, nx]:
                stack.append((ny, nx))

    alpha = (~visited).astype(np.uint8) * 255
    # Slight erode 2px to kill green fringe, then despill green edge
    alpha_im = Image.fromarray(alpha, mode="L").filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(0.8))
    alpha_arr = np.asarray(alpha_im, dtype=np.float32) / 255.0

    # Despill residual green on edge pixels
    spill = np.maximum(0.0, g - np.maximum(r, b))
    arr[:, :, 1] = np.where((alpha_arr > 0.05) & (alpha_arr < 0.98), g - spill * 0.85, g)

    fg_rgba = np.zeros((h, w, 4), dtype=np.uint8)
    fg_rgba[:, :, :3] = np.clip(arr[:, :, :3], 0, 255).astype(np.uint8)
    fg_rgba[:, :, 3] = np.clip(alpha_arr * 255.0, 0, 255).astype(np.uint8)

    # Build thick warm-white magazine paper cutout sticker border around the subject
    # Dilate alpha mask cleanly via MaxFilter iterations
    mask = Image.fromarray((alpha_arr > 0.35).astype(np.uint8) * 255, mode="L")
    for _ in range(border_px // 2):
        mask = mask.filter(ImageFilter.MaxFilter(5))
    mask = mask.filter(ImageFilter.GaussianBlur(1.2))
    mask_arr = np.clip((np.asarray(mask, dtype=np.float32) - 90.0) / 80.0, 0.0, 1.0)

    # Subtle cream paper tint (#FAF6EE) for authentic magazine cutout border
    paper = np.zeros((h, w, 4), dtype=np.uint8)
    paper[:, :, 0] = 250
    paper[:, :, 1] = 246
    paper[:, :, 2] = 238
    paper[:, :, 3] = (mask_arr * 255.0).astype(np.uint8)

    out_im = Image.alpha_composite(Image.fromarray(paper, "RGBA"), Image.fromarray(fg_rgba, "RGBA"))
    bbox = out_im.getbbox()
    if bbox:
        pad = 12
        x0, y0, x1, y1 = max(0, bbox[0] - pad), max(0, bbox[1] - pad), min(w, bbox[2] + pad), min(h, bbox[3] + pad)
        out_im = out_im.crop((x0, y0, x1, y1))
    out_im.save(dst)
    print(f"  ✓ sticker {dst.name} ({out_im.size[0]}x{out_im.size[1]})")


if __name__ == "__main__":
    for name in PROPS:
        src = ART / name
        if not src.exists():
            print(f"  ⚠ thiếu {name}")
            continue
        dst = ART / name.replace(".png", "-cut.png")
        make_paper_sticker(src, dst)
