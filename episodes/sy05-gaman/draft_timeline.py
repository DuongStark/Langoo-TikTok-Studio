"""Estimated timeline (no voice needed) for visual tests: out/sy05-gaman/draft.json. Audio is absent, so render with --muted."""
import json, sys, importlib.util, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("studio", ROOT / "scripts" / "studio.py")
st = importlib.util.module_from_spec(spec); sys.argv = ["studio"]; spec.loader.exec_module(st)
ep_id, d, out, pub = st.ep_paths("sy05-gaman")
tl, _ = st.plan(st.load_script(d), d, real_audio=False)
out.mkdir(parents=True, exist_ok=True)
(out / "draft.json").write_text(json.dumps(tl, ensure_ascii=False), encoding="utf-8")
for sc in tl["scenes"]:
    print(sc["from"], sc["to"], sc["props"].get("set"), [(b["id"], b["from"], [(c["do"], c["at"]) for c in b.get("cues", [])]) for b in sc["beats"]])
