#!/usr/bin/env python3
"""
Tạo các clip giọng còn thiếu bằng VieNeu-TTS chạy ngay trên máy (không cần mạng, không tốn credit).
Chạy bằng Python của venv vieneu — `scripts/studio voice <id>` tự gọi file này.

    tts_vieneu.py [--takes N] <episodes/<id>/voice/todo.json> [todo.json ...]

Mỗi todo.json:
  {"voice": {"voiceId": "...", "refAudio"?: "...", "blendPreset"?: "...", "blendWeight"?: 0.7, "stylePreset"?: "...", "temperature"?: 0.8},
   "items": [{"file", "text", "voice"?: {...}}]}

Hỗ trợ:
- Giọng dựng sẵn (`voiceId`), giọng clone thuần (`refAudio`), và giọng trộn vector (`refAudio` + `blendPreset` + `stylePreset`).
- `--takes N` (N > 1): tạo N bản đọc vào `<stem>.__take1.wav`..`__takeN.wav` để `studio.py` chấm bằng Whisper và chọn bản sạch nhất.
"""
import argparse
import json
import sys
import time
from pathlib import Path
import numpy as np

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent


def resolve_voice_kw(tts, voice: dict, cache: dict) -> dict:
    key = json.dumps(
        {k: voice.get(k) for k in ("voiceId", "refAudio", "blendPreset", "blendWeight", "stylePreset")},
        sort_keys=True, ensure_ascii=False,
    )
    if key in cache:
        return cache[key]

    ref_audio = voice.get("refAudio")
    blend_preset = voice.get("blendPreset")
    style_preset = voice.get("stylePreset")

    if ref_audio and (blend_preset or style_preset):
        ref_emb, ref_codes = tts.encode_reference(str(ROOT / ref_audio))
        ref_emb = np.asarray(ref_emb, dtype=np.float32)
        if blend_preset:
            pv = tts.get_preset_voice(blend_preset)
            p_emb = np.asarray(pv["speaker_emb"], dtype=np.float32)
            w = float(voice.get("blendWeight", 0.7))
            emb = w * ref_emb + (1.0 - w) * p_emb
            ne = float(np.linalg.norm(emb))
            emb = (emb / ne * float(np.linalg.norm(ref_emb))).astype(np.float32) if ne > 0 else ref_emb
        else:
            emb = ref_emb
        codes = tts.get_preset_voice(style_preset)["codes"] if style_preset else ref_codes
        kw = {"voice": {"speaker_emb": emb, "codes": codes}}
    elif ref_audio:
        kw = {"ref_audio": str(ROOT / ref_audio)}
    else:
        kw = {"voice": voice["voiceId"]}

    cache[key] = kw
    return kw


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--takes", type=int, default=1)
    ap.add_argument("todos", nargs="+")
    args = ap.parse_args()
    takes = max(1, int(args.takes))

    items = []
    for p in args.todos:
        t = json.loads(Path(p).read_text(encoding="utf-8"))
        for it in t["items"]:
            items.append((it.get("voice") or t["voice"], it))
    if not items:
        return

    from vieneu import Vieneu

    t0 = time.time()
    tts = Vieneu()
    cache = {}
    print(f"  VieNeu sẵn sàng sau {time.time() - t0:.0f}s — tạo {len(items)} clip" + (f" × {takes} take" if takes > 1 else ""), flush=True)
    for voice, it in items:
        who = resolve_voice_kw(tts, voice, cache)
        temp = float(voice.get("temperature", 0.8))
        base_out = ROOT / it["file"]
        base_out.parent.mkdir(parents=True, exist_ok=True)
        if takes == 1:
            t = time.time()
            audio = tts.infer(it["text"], temperature=temp, **who)
            tts.save(audio, str(base_out))
            print(f"  ↓ {len(audio) / tts.sample_rate:4.1f}s ({time.time() - t:3.0f}s) {base_out.name}  “{it['text']}”", flush=True)
        else:
            for k in range(1, takes + 1):
                t = time.time()
                out_k = base_out.with_name(f"{base_out.stem}.__take{k}{base_out.suffix}")
                audio = tts.infer(it["text"], temperature=temp, **who)
                tts.save(audio, str(out_k))
                print(f"  ↓ take {k}/{takes} {len(audio) / tts.sample_rate:4.1f}s ({time.time() - t:3.0f}s) {base_out.name}", flush=True)


if __name__ == "__main__":
    main()
