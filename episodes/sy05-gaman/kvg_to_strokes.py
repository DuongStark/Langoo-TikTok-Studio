"""KanjiVG stroke paths (kvg_*.svg, CC BY-SA 3.0, kanjivg.tagaini.net) -> polylines for the brush writing in sy05_gaman.tsx.
usage: python kvg_to_strokes.py   (prints a TS constant; 109x109 viewBox, strokes in official stroke order)"""
import re, json, sys

def parse(d, n=14):
    toks = re.findall(r"[MmCcSsLl]|-?\d*\.?\d+(?:e-?\d+)?", d)
    i, cur, prev_c2, cmd, pts = 0, (0.0, 0.0), None, None, []
    def num():
        nonlocal i
        v = float(toks[i]); i += 1; return v
    while i < len(toks):
        if re.match(r"[A-Za-z]", toks[i]):
            cmd = toks[i]; i += 1
        rel = cmd.islower()
        ox, oy = cur if rel else (0, 0)
        if cmd in "Mm":
            cur = (ox + num(), oy + num()); pts.append(cur); prev_c2 = None
            cmd = "l" if rel else "L"
        elif cmd in "Ll":
            cur = (ox + num(), oy + num()); pts.append(cur); prev_c2 = None
        else:
            if cmd in "Cc":
                c1 = (ox + num(), oy + num())
            else:
                c1 = (2 * cur[0] - prev_c2[0], 2 * cur[1] - prev_c2[1]) if prev_c2 else cur
            c2 = (ox + num(), oy + num()); e = (ox + num(), oy + num())
            for k in range(1, n + 1):
                t = k / n; u = 1 - t
                pts.append(tuple(u**3 * cur[j] + 3 * u * u * t * c1[j] + 3 * u * t * t * c2[j] + t**3 * e[j] for j in (0, 1)))
            prev_c2, cur = c2, e
    return pts

def resample(pts, step=2.0):
    out, acc = [pts[0]], 0.0
    for a, b in zip(pts, pts[1:]):
        d = ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) ** 0.5
        acc += d
        if acc >= step:
            out.append(b); acc = 0
    if out[-1] != pts[-1]:
        out.append(pts[-1])
    return [[round(x, 1), round(y, 1)] for x, y in out]

res = {}
for ch, code in (("我", "06211"), ("慢", "06162")):
    svg = open(f"kvg_{code}.svg", encoding="utf-8").read()
    res[ch] = [resample(parse(d)) for d in re.findall(r'<path[^>]* d="([^"]+)"', svg)]
sys.stdout.reconfigure(encoding="utf-8")
print("const STROKES: Record<string, number[][][]> = " + json.dumps(res, ensure_ascii=False, separators=(",", ":")) + ";")
