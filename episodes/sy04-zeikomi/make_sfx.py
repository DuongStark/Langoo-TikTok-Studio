#!/usr/bin/env python3
"""Tiếng động tự tổng hợp cho sy04-zeikomi (100% numpy, không bản quyền) -> public/audio-kit/sfx/sy04_*.wav
   sy04_scan_rush     : năm tiếng bíp máy quét dồn dập, cao dần
   sy04_coin_drop     : đồng xu rơi vào khay, nảy hai lần
   sy04_receipt_print : máy in hóa đơn kêu rè rè rồi xé giấy"""
import wave
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parents[2] / "public" / "audio-kit" / "sfx"
rng = np.random.default_rng(404)


def band(noise, lo, hi):
    spec = np.fft.rfft(noise)
    f = np.fft.rfftfreq(len(noise), 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(spec, len(noise))


def save(name, a, fade=0.015):
    a = np.asarray(a, dtype=np.float64)
    n = min(int(fade * SR), len(a) // 4)
    a[-n:] *= np.linspace(1, 0, n)
    a = a / max(1e-6, np.max(np.abs(a))) * 0.9
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((a * 32767).astype("<i2").tobytes())
    print(name, f"{len(a) / SR:.2f}s")


# 1. scan rush: 5 short register beeps, gaps shrinking, pitch stepping up
out = np.zeros(int(1.25 * SR))
t0 = 0.0
for i, gap in enumerate([0.27, 0.24, 0.21, 0.18, 0.16]):
    d = 0.085
    t = np.arange(int(d * SR)) / SR
    f = 1850 + i * 110
    beep = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t)) * np.minimum(1, t / 0.004) * np.minimum(1, (d - t) / 0.012)
    s = int(t0 * SR)
    out[s:s + len(beep)] += beep * (0.7 + 0.06 * i)
    t0 += gap
save("sy04_scan_rush", out)

# 2. coin drop: metallic partials, one hit + two smaller bounces + short rattle
out = np.zeros(int(0.75 * SR))
for at, amp, det in [(0.0, 1.0, 1.0), (0.17, 0.55, 1.03), (0.29, 0.32, 0.98), (0.37, 0.2, 1.05), (0.42, 0.13, 1.01)]:
    t = np.arange(int(0.32 * SR)) / SR
    ring = sum(a * np.sin(2 * np.pi * f * det * t) * np.exp(-t / d) for f, a, d in [(3120, 1.0, 0.09), (4710, 0.7, 0.07), (6890, 0.45, 0.05), (9240, 0.25, 0.035)])
    click = band(rng.standard_normal(len(t)), 2500, 9000) * np.exp(-t / 0.006) * 0.8
    s = int(at * SR)
    seg = (ring + click) * amp
    out[s:s + len(seg)] += seg[: len(out) - s]
save("sy04_coin_drop", out)

# 3. receipt print: buzzy stepper motor (square-ish 95 Hz gated at 22 Hz) + paper noise, then a tear
t = np.arange(int(0.62 * SR)) / SR
motor = np.sign(np.sin(2 * np.pi * 95 * t)) * 0.25 * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 22 * t)))
paper = band(rng.standard_normal(len(t)), 1800, 7000) * 0.35 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * t)))
env = np.minimum(1, t / 0.02) * np.minimum(1, (0.62 - t) / 0.03)
tt = np.arange(int(0.16 * SR)) / SR
tear = band(rng.standard_normal(len(tt)), 2200, 11000) * np.exp(-tt / 0.05) * (1 + 0.6 * np.sin(2 * np.pi * 60 * tt))
save("sy04_receipt_print", np.concatenate([(motor + paper) * env, np.zeros(int(0.03 * SR)), tear * 0.9]))
