import sys
from pathlib import Path
from PIL import Image
T = Path(__file__).resolve().parents[2] / "public/episodes/sy01-otoshi/art/t"
names = sys.argv[1:] or sorted(p.stem for p in T.glob("*.png"))
W = 400
cols = min(4, len(names)); rows = -(-len(names) // cols)
sheet = Image.new("RGB", (W * cols, W * rows), (150, 100, 60))
for i, n in enumerate(names):
    im = Image.open(T / f"{n}.png"); im.thumbnail((W - 20, W - 20))
    sheet.paste(im, ((i % cols) * W + 10, (i // cols) * W + 10), im)
sheet.save(Path(__file__).resolve().parents[2] / "out/sy01-otoshi/art_preview.jpg", quality=88)
