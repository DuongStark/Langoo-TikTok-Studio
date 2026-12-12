"""contact sheet of art/t on a mid-blue background to check keying edges: python contact.py out.jpg"""
import sys
from pathlib import Path
from PIL import Image
T = Path(__file__).resolve().parents[2] / "public/episodes/sy04-zeikomi/art/t"
fs = sorted(T.glob("*.png"))
cell = 330
cols = 5
rows = (len(fs) + cols - 1) // cols
sheet = Image.new("RGB", (cols * cell, rows * cell), (60, 90, 150))
for i, p in enumerate(fs):
    im = Image.open(p).convert("RGBA")
    im.thumbnail((cell - 20, cell - 20))
    sheet.paste(im, ((i % cols) * cell + 10, (i // cols) * cell + 10), im)
sheet.save(sys.argv[1], quality=88)
print(len(fs), [p.stem for p in fs])
