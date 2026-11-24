#!/usr/bin/env python3
"""Tạo 3 tiếng động cho cảnh hook (tự tổng hợp, không dùng mẫu của ai): impact, train, freeze -> public/audio-kit/sfx/."""
import wave
from pathlib import Path

import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "audio-kit" / "sfx"
rng = np.random.default_rng(7)


def band(noise, lo, hi):
    spec = np.fft.rfft(noise)
    f = np.fft.rfftfreq(len(noise), 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(spec, len(noise))


def save(name, a, fade=0.02):
    n = int(fade * SR)
    a[-n:] *= np.linspace(1, 0, n)
    a = a / np.max(np.abs(a)) * 0.9
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(SR)
        w.writeframes((a * 32767).astype("<i2").tobytes())


t = np.arange(int(0.45 * SR)) / SR
freq = 58 + 110 * np.exp(-t / 0.035)
thud = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t / 0.11)
click = band(rng.standard_normal(len(t)), 900, 5000) * np.exp(-t / 0.014)
save("impact", thud + 0.25 * click / np.max(np.abs(click)))

t = np.arange(int(1.5 * SR)) / SR
env = np.clip(t / 0.05, 0, 1) * np.exp(-np.clip(t - 0.35, 0, None) / 0.38)
rumble = band(rng.standard_normal(len(t)), 90, 420)
air = band(rng.standard_normal(len(t)), 500, 2600)
clack = np.zeros(len(t))
for k in np.arange(0.06, 1.3, 0.21):
    for d in (0, 0.07):
        i = int((k + d) * SR)
        m = np.arange(min(int(0.05 * SR), len(t) - i)) / SR
        clack[i:i + len(m)] += np.sin(2 * np.pi * 240 * m) * np.exp(-m / 0.012)
save("train", (rumble / np.std(rumble) + 0.45 * air / np.std(air)) * env + 1.6 * clack * env, 0.2)

t = np.arange(int(0.95 * SR)) / SR
drop = np.sin(2 * np.pi * np.cumsum(90 + 520 * np.exp(-t / 0.09)) / SR) * np.exp(-t / 0.16)
ice = sum(np.sin(2 * np.pi * f * t) * np.exp(-np.clip(t - d, 0, None) / 0.22) * (t > d)
          for f, d in ((2093, 0.06), (2637, 0.12), (3136, 0.19), (4186, 0.27)))
save("freeze", drop + 0.16 * ice, 0.15)
print("✓ impact, train, freeze")
