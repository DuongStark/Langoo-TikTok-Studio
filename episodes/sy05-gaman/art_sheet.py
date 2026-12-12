"""Contact sheet of art/t/*.png on a two-tone background to judge keying edges. usage: python art_sheet.py out.jpg"""
import os, sys
from PIL import Image, ImageDraw
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "episodes", "sy05-gaman", "art", "t")
fs = sorted(f for f in os.listdir(T) if f.endswith(".png"))
C, cell = 5, 380
sheet = Image.new("RGB", (C * cell, ((len(fs) + C - 1) // C) * cell), "#2a3550")
d = ImageDraw.Draw(sheet)
for i, f in enumerate(fs):
    x, y = (i % C) * cell, (i // C) * cell
    d.rectangle([x, y + cell // 2, x + cell, y + cell], fill="#e9dcc0")
    im = Image.open(os.path.join(T, f)).convert("RGBA")
    im.thumbnail((cell - 20, cell - 40))
    sheet.paste(im, (x + (cell - im.width) // 2, y + (cell - im.height) // 2), im)
    d.text((x + 6, y + 4), f, fill="white")
sheet.save(sys.argv[1], quality=88)
