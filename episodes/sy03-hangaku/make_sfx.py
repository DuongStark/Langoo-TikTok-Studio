#!/usr/bin/env python3
"""Tiếng động riêng của sy03-hangaku (100% numpy, không bản quyền) -> public/audio-kit/sfx/:
   sy03_steps: bốn bước chân đế cao su trên sàn gạch, to dần (nhân viên đi tới)
   sy03_cold : một tiếng "tinh" lạnh buốt + gió rít nhẹ (bông tuyết bay ra từ hộp cơm nguội)"""
import wave
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parents[2] / "public" / "audio-kit" / "sfx"
rng = np.random.default_rng(303)


def band(noise, lo, hi):
    spec = np.fft.rfft(noise)
    f = np.fft.rfftfreq(len(noise), 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(spec, len(noise))


def save(name, a, fade=0.02):
    a = np.asarray(a, dtype=np.float64)
    n = min(int(fade * SR), len(a) // 4)
    a[-n:] *= np.linspace(1, 0, n)
    a = a / max(1e-6, np.max(np.abs(a))) * 0.9
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((a * 32767).astype("<i2").tobytes())


# sy03_steps: 4 footsteps, 0.36 s apart, each = low thud + short rubber squeak, getting louder
out = np.zeros(int(1.7 * SR))
for k in range(4):
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * (95 - 30 * t / 0.22) * t) * np.exp(-t / 0.045)
    tap = band(rng.standard_normal(n), 700, 2600) * np.exp(-t / 0.018) * 0.5
    sq_f = 1500 + 500 * np.sin(2 * np.pi * 9 * t) + (120 if k % 2 else 0)
    squeak = np.sin(2 * np.pi * np.cumsum(sq_f) / SR) * np.exp(-((t - 0.09) / 0.03) ** 2) * 0.16
    i0 = int((0.05 + 0.38 * k) * SR)
    out[i0:i0 + n] += (thud + tap + squeak) * (0.35 + 0.22 * k)
save("sy03_steps", out)

# sy03_cold: icy glass "ting" (inharmonic partials) + thin wind
n = int(1.3 * SR)
t = np.arange(n) / SR
ting = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in ((2093, 1.0, 0.45), (3140, 0.5, 0.3), (4710, 0.3, 0.2), (6280, 0.18, 0.12)))
wind = band(rng.standard_normal(n), 2500, 7000) * np.sin(np.pi * np.clip(t / 1.2, 0, 1)) ** 2 * 0.22
shiver = 1 + 0.25 * np.sin(2 * np.pi * 11 * t)
save("sy03_cold", ting * shiver + wind)
