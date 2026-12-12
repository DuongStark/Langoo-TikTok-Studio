"""Contact sheet of keyed props on a blue ground (to judge key edges) -> out/sy02-anzan/art-sheet.jpg"""
from PIL import Image
from pathlib import Path
R = Path(__file__).resolve().parents[2]
fs = sorted((R / "public/episodes/sy02-anzan/art/t").glob("*.png"))
cols = 4
rows = (len(fs) + cols - 1) // cols
sh = Image.new("RGB", (cols * 420, rows * 420), (70, 90, 160))
for i, f in enumerate(fs):
    im = Image.open(f).convert("RGBA")
    im.thumbnail((400, 400))
    sh.paste(im, ((i % cols) * 420 + 10, (i // cols) * 420 + 10), im)
sh.save(R / "out/sy02-anzan/art-sheet.jpg", quality=88)
print(len(fs))
