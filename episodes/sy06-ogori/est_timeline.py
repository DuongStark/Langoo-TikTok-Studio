"""Timeline ước lượng (chưa có giọng) để dựng thử hình trước khi có clip: -> out/sy06-ogori/tl-est.json"""
import sys, json, os, importlib.util
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
spec = importlib.util.spec_from_file_location("studio", os.path.join(ROOT, "scripts", "studio.py"))
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
ep_id, d, out, pub = m.ep_paths("sy06-ogori")
tl, _ = m.plan(m.load_script(d), d, real_audio=False)
tl["audioSrc"] = "episodes/hd03-dango/audio.m4a"
os.makedirs(out, exist_ok=True)
json.dump(tl, open(os.path.join(out, "tl-est.json"), "w", encoding="utf-8"), ensure_ascii=False)
print(tl["durationInFrames"], [(s["from"], s["to"], s["props"].get("set")) for s in tl["scenes"]])
