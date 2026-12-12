#!/usr/bin/env python3
"""Synthesised sounds of sy05-gaman (100% numpy, no samples) -> public/audio-kit/sfx/:
   sy05_brush (two wet calligraphy brush strokes), sy05_coins (seven coins dropping on wood), sy05_hiss (soft pressure release)."""
import wave
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parents[2] / "public" / "audio-kit" / "sfx"
rng = np.random.default_rng(505)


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
    print(name, f"{len(a) / SR:.2f}s")


# brush: a run of short soft swishes (bristles dragging on paper), each with a rising-then-falling brightness
strokes = [0.00, 0.20, 0.38, 0.60, 0.78, 1.00, 1.22, 1.40, 1.62, 1.84]
a = np.zeros(int(2.2 * SR))
for i, t0 in enumerate(strokes):
    d = 0.15 + 0.05 * (i % 3)
    n = int(d * SR)
    t = np.arange(n) / SR
    env = np.sin(np.pi * t / d) ** 1.5
    sw = band(rng.standard_normal(n), 700 + 150 * (i % 4), 5200) * env
    sw += 0.35 * band(rng.standard_normal(n), 180, 500) * env  # paper body
    s = int(t0 * SR)
    a[s:s + n] += sw * (0.8 + 0.2 * (i % 2))
save("sy05_brush", a, 0.05)

# coins: seven metallic clinks with inharmonic partials, then a little settle rattle
a = np.zeros(int(1.5 * SR))
times = [0.00, 0.11, 0.2, 0.3, 0.38, 0.5, 0.6]
for i, t0 in enumerate(times):
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    f0 = 3100 + 420 * ((i * 5) % 7) / 7
    ring = sum(g * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t / dec) for r, g, dec in ((1, 1, 0.11), (1.47, 0.6, 0.08), (2.09, 0.4, 0.05), (2.83, 0.25, 0.035)))
    tap = band(rng.standard_normal(n), 400, 2500) * np.exp(-t / 0.006) * 1.2
    # second smaller bounce of the same coin
    b = int(0.07 * SR)
    hit = ring + tap
    hit[b:] += 0.45 * hit[:-b]
    s = int(t0 * SR)
    a[s:s + n] += hit[: len(a) - s][:n] * (0.7 + 0.3 * ((i * 3) % 4) / 3)
t = np.arange(len(a)) / SR
a += band(rng.standard_normal(len(a)), 2500, 7000) * 0.05 * np.exp(-np.abs(t - 0.85) / 0.12)
save("sy05_coins", a, 0.08)

# hiss: gentle valve release, pitch of the air falling as pressure drops, tiny "pff" at the end
n = int(1.1 * SR)
t = np.arange(n) / SR
noise = rng.standard_normal(n)
hi = band(noise, 3500, 9000) * np.exp(-t / 0.35)
mid = band(noise, 1200, 3500) * np.clip(t / 0.5, 0, 1) * np.exp(-t / 0.6) * 0.6
env = np.clip(t / 0.03, 0, 1) * np.clip((1.1 - t) / 0.3, 0, 1)
whistle = 0.08 * np.sin(2 * np.pi * np.cumsum(2400 * np.exp(-t / 0.5) + 500) / SR) * np.exp(-t / 0.3)
save("sy05_hiss", (hi + mid + whistle) * env, 0.1)
