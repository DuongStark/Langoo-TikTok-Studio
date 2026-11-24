#!/usr/bin/env python3
"""
Tạo các clip giọng còn thiếu bằng VieNeu-TTS chạy ngay trên máy (không cần mạng, không tốn credit).
Chạy bằng Python của venv vieneu — `scripts/studio voice <id>` tự gọi file này.

    tts_vieneu.py <episodes/<id>/voice/todo.json> [todo.json ...]

Mỗi todo.json: {"voice": {"voiceId": "<tên giọng VieNeu>", "temperature": 0.8}, "items": [{"file", "text"}]}
Có "refAudio" (đường dẫn trong repo) thì clone giọng từ clip mẫu đó thay cho giọng dựng sẵn.
"""
import json
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main():
    todos = [json.loads(Path(p).read_text(encoding="utf-8")) for p in sys.argv[1:]]
    items = [(t["voice"], it) for t in todos for it in t["items"]]
    if not items:
        return
    from vieneu import Vieneu

    t0 = time.time()
    tts = Vieneu()
    print(f"  VieNeu sẵn sàng sau {time.time() - t0:.0f}s — tạo {len(items)} clip", flush=True)
    for voice, it in items:
        t = time.time()
        who = {"ref_audio": str(ROOT / voice["refAudio"])} if voice.get("refAudio") else {"voice": voice["voiceId"]}
        audio = tts.infer(it["text"], temperature=voice.get("temperature", 0.8), **who)
        out = ROOT / it["file"]
        out.parent.mkdir(parents=True, exist_ok=True)
        tts.save(audio, str(out))
        print(f"  ↓ {len(audio) / tts.sample_rate:4.1f}s ({time.time() - t:3.0f}s) {out.name}  “{it['text']}”", flush=True)


if __name__ == "__main__":
    main()
