#!/usr/bin/env python3
"""
Tạo các clip giọng còn thiếu bằng F5-TTS tiếng Việt (hynt/F5-TTS-Vietnamese-ViVoice) chạy trên máy.
Chạy bằng Python của venv langoo-f5 — `scripts/studio voice <id>` tự gọi file này khi voice.provider = "f5".

    tts_f5.py [--takes N] <episodes/<id>/voice/todo.json> [todo.json ...]

Mỗi todo.json: {"voice": {"refAudio", "refText", "ckpt"?, "vocab"?, "speed"?, "nfe"?}, "items": [{"file", "text", "voice"?}]}
`--takes N` (N > 1): ghi `<stem>.__take1.wav`..`__takeN.wav` (seed khác nhau) để studio.py chấm Whisper và chọn bản sạch nhất.

⚠ Giấy phép model: CC-BY-NC-SA-4.0 (phi thương mại) — chủ kênh đã được báo ngày 27/11.
"""
import argparse
import json
import os
import sys
from pathlib import Path

import soundfile as sf
import torch
import torchaudio

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = Path(__file__).resolve().parent.parent


def _load(path, *a, **k):  # torchaudio>=2.9 đọc qua torchcodec (cần DLL FFmpeg trên Windows) — đọc bằng soundfile
    data, sr = sf.read(str(path), dtype="float32", always_2d=True)
    return torch.from_numpy(data.T.copy()), sr


torchaudio.load = _load

from f5_tts.infer import utils_infer  # noqa: E402

_orig_load_checkpoint = utils_infer.load_checkpoint


def _load_checkpoint_fp32(model, ckpt_path, device, dtype=None, use_ema=True):
    # GTX 16xx báo compute 7.5 nên F5 tự chọn fp16, nhưng dòng card này tính fp16 ra NaN → ép fp32
    return _orig_load_checkpoint(model, ckpt_path, device, dtype=torch.float32, use_ema=use_ema)


if not os.environ.get("LANGOO_F5_FP16"):  # T4/L4 trên Colab tính fp16 đúng: LANGOO_F5_FP16=1 cho nhanh gấp đôi
    utils_infer.load_checkpoint = _load_checkpoint_fp32

from f5_tts.api import F5TTS  # noqa: E402
from huggingface_hub import hf_hub_download  # noqa: E402

REPO = "hynt/F5-TTS-Vietnamese-ViVoice"
_models: dict = {}


def model_for(v: dict) -> F5TTS:
    ckpt = v.get("ckpt", "model_last_6000h.pt")
    vocab = v.get("vocab", "config_6000h.json")
    if (ckpt, vocab) not in _models:
        dev = "cuda" if torch.cuda.is_available() else "cpu"
        _models[(ckpt, vocab)] = F5TTS(model="F5TTS_Base", ckpt_file=hf_hub_download(REPO, ckpt),
                                       vocab_file=hf_hub_download(REPO, vocab), device=dev)
        print(f"  F5-TTS {ckpt} trên {dev}", flush=True)
    return _models[(ckpt, vocab)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--takes", type=int, default=1)
    ap.add_argument("todo", nargs="+")
    args = ap.parse_args()
    for todo_file in args.todo:
        todo = json.loads(Path(todo_file).read_text(encoding="utf-8"))
        for it in todo["items"]:
            v = it.get("voice") or todo["voice"]
            tts = model_for(v)
            dst = ROOT / it["file"]
            dst.parent.mkdir(parents=True, exist_ok=True)
            for k in range(1, args.takes + 1):
                out = dst if args.takes == 1 else dst.with_name(f"{dst.stem}.__take{k}{dst.suffix}")
                wav, sr, _ = tts.infer(ref_file=str(ROOT / v["refAudio"]), ref_text=v["refText"].lower(),
                                       gen_text=it["text"].lower(), nfe_step=int(v.get("nfe", 32)),
                                       speed=float(v.get("speed", 1.0)), seed=1000 + k)
                sf.write(str(out), wav, sr)
                print(f"  ↓ take {k}/{args.takes} {len(wav) / sr:4.1f}s {dst.name}", flush=True)


if __name__ == "__main__":
    main()
