"""Timeline uoc luong (chua co giong) de thu hook: out/sy02-anzan/timeline-est.json. Chi dung khi dang dung, khong thay studio build."""
import sys, json, importlib.util
from pathlib import Path
R = Path(__file__).resolve().parents[2]
sys.argv = ["studio.py", "lint", "sy02-anzan"]
spec = importlib.util.spec_from_file_location("studio", R / "scripts" / "studio.py")
m = importlib.util.module_from_spec(spec)
src = (R / "scripts" / "studio.py").read_text(encoding="utf-8")
exec(compile(src.split('if __name__ == "__main__"')[0], "studio.py", "exec"), m.__dict__)
ep_id, d, out, pub = m.ep_paths("sy02-anzan")
script = m.load_script(d)
tl, _ = m.plan(script, d, real_audio=False)
ref = json.loads((R / "episodes/hd03-dango/timeline.json").read_text(encoding="utf-8"))
for k, v in ref.items():
    if k not in tl:
        tl[k] = v
tl["id"] = "sy02-anzan"
tl["tag"] = m.CFG["series"][script["format"]]["tag"]
tl["word"] = script["word"]
tl["audioSrc"] = ref["audioSrc"]
(R / "out/sy02-anzan/timeline-est.json").write_text(json.dumps(tl, ensure_ascii=False), encoding="utf-8")
print(tl.keys(), tl["durationInFrames"])
