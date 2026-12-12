"""Print the full Codex image prompt of one art piece of sy05-gaman (see art_prompts.json)."""
import io
import json
import os
import sys

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
p = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "art_prompts.json"), encoding="utf-8"))
n = sys.argv[1]
k = sys.argv[2] if len(sys.argv) > 2 else ""
d = p[n]
if n.startswith("bg-") or n == "belt":
    s = d + ". Style: " + p["_style"] + "."
else:
    s = d + ". " + (p["_propM"] if k == "M" else p["_prop"]) + ". Style: " + p["_style"] + "."
print(s)
