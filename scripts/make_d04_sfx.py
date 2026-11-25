#!/usr/bin/env python3
"""Tự tổng hợp SFX cho d04-meiwaku và d04-chotto (100% numpy, không dùng mẫu bản quyền):
   slap, rip, trash, scan_beep, msg_pop, type_key, clock_fast -> public/audio-kit/sfx/."""
import wave
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "audio-kit" / "sfx"
rng = np.random.default_rng(42)


def band(noise, lo, hi):
    spec = np.fft.rfft(noise)
    f = np.fft.rfftfreq(len(noise), 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(spec, len(noise))


def save(name, a, fade=0.015):
    n = min(int(fade * SR), len(a) // 4)
    if n > 0:
        a[-n:] *= np.linspace(1, 0, n)
    a = a / max(1e-6, np.max(np.abs(a))) * 0.9
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((a * 32767).astype("<i2").tobytes())


# 1. slap: paper note slapped onto metal apartment door
t = np.arange(int(0.28 * SR)) / SR
snap = band(rng.standard_normal(len(t)), 700, 4200) * np.exp(-t / 0.022)
door = np.sin(2 * np.pi * np.cumsum(95 + 80 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.07)
save("slap", snap / np.std(snap) * 0.7 + door * 0.9)

# 2. rip: paper label torn off
t = np.arange(int(0.42 * SR)) / SR
env = np.clip(t / 0.03, 0, 1) * np.exp(-np.clip(t - 0.16, 0, None) / 0.09)
mod = 0.65 + 0.35 * np.sin(2 * np.pi * 28 * t)
tear = band(rng.standard_normal(len(t)), 1100, 6200) * env * mod
save("rip", tear)

# 3. trash: crumpled email falling into metallic bin
t = np.arange(int(0.55 * SR)) / SR
whoosh = band(rng.standard_normal(len(t)), 350, 1800) * np.exp(-((t - 0.1) / 0.08) ** 2)
clang_t = np.clip(t - 0.18, 0, None)
clang = (np.sin(2 * np.pi * 380 * clang_t) * 0.7 + np.sin(2 * np.pi * 645 * clang_t) * 0.5) * np.exp(-clang_t / 0.11) * (t >= 0.18)
save("trash", whoosh / max(1e-6, np.std(whoosh)) * 0.35 + clang)

# 4. scan_beep: clean futuristic camera/OCR lock-on double chime
t = np.arange(int(0.38 * SR)) / SR
b1 = np.sin(2 * np.pi * 1175 * t) * np.exp(-t / 0.055)
t2 = np.clip(t - 0.11, 0, None)
b2 = np.sin(2 * np.pi * 1568 * t2) * np.exp(-t2 / 0.09) * (t >= 0.11)
save("scan_beep", b1 * 0.7 + b2)

# 5. msg_pop: bubbly messenger incoming notification
t = np.arange(int(0.24 * SR)) / SR
freq = 560 + 520 * (1 - np.exp(-t / 0.03))
p1 = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t / 0.045)
t2 = np.clip(t - 0.075, 0, None)
p2 = np.sin(2 * np.pi * 1320 * t2) * np.exp(-t2 / 0.06) * (t >= 0.075)
save("msg_pop", p1 * 0.75 + p2 * 0.9)

# 6. type_key: crisp rapid phone keyboard taps (6 taps over 0.65s)
t = np.arange(int(0.70 * SR)) / SR
out = np.zeros_like(t)
for k, onset in enumerate([0.02, 0.11, 0.21, 0.30, 0.41, 0.52]):
    i = int(onset * SR)
    m = np.arange(min(int(0.045 * SR), len(t) - i)) / SR
    click = np.sin(2 * np.pi * (820 + (k % 3) * 140) * m) * np.exp(-m / 0.009)
    out[i:i + len(m)] += click
save("type_key", out)

# 7. clock_fast: comical fast-forwarding clock ticks (10 rapid ticks over 1.2s)
t = np.arange(int(1.25 * SR)) / SR
out = np.zeros_like(t)
for k in range(10):
    onset = 0.04 + k * 0.115
    i = int(onset * SR)
    m = np.arange(min(int(0.05 * SR), len(t) - i)) / SR
    f0 = 1100 if k % 2 == 0 else 860
    tick = np.sin(2 * np.pi * f0 * m) * np.exp(-m / 0.011)
    out[i:i + len(m)] += tick * (1.0 - 0.04 * k)
save("clock_fast", out)

print("✓ slap, rip, trash, scan_beep, msg_pop, type_key, clock_fast")
