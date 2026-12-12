#!/usr/bin/env python3
"""Tieng dong rieng cua tap sy02-anzan (100% numpy, tu tong hop) -> public/audio-kit/sfx/sy02_*.wav
   sy02_thunk    phi tieu cam vao go
   sy02_coin     dong 500 yen roi vao hop go
   sy02_blip     bang den LED doi so (hai not diu)
   sy02_fishflop con ca uot vo vao bang
   sy02_tissue   rut to khan giay"""
import wave
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parents[2] / "public" / "audio-kit" / "sfx"
rng = np.random.default_rng(202)


def band(noise, lo, hi):
    spec = np.fft.rfft(noise)
    f = np.fft.rfftfreq(len(noise), 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(spec, len(noise))


def save(name, a, fade=0.015):
    a = np.asarray(a, dtype=np.float64)
    n = min(int(fade * SR), len(a) // 4)
    if n > 0:
        a[-n:] *= np.linspace(1, 0, n)
    a = a / max(1e-6, np.max(np.abs(a))) * 0.9
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((a * 32767).astype("<i2").tobytes())


def tt(sec):
    return np.arange(int(sec * SR)) / SR


# thunk: wooden thump + short blade ring
t = tt(0.45)
thump = np.sin(2 * np.pi * (150 * np.exp(-t / 0.05) + 70) * t) * np.exp(-t / 0.06)
crack = band(rng.standard_normal(len(t)), 900, 5000) * np.exp(-t / 0.012)
ring = (np.sin(2 * np.pi * 2350 * t) + 0.6 * np.sin(2 * np.pi * 3710 * t)) * np.exp(-t / 0.11) * 0.22
save("sy02_thunk", thump + 0.7 * crack + ring)

# coin: two bright bounces then a wooden knock inside the box
t = tt(0.75)
a = np.zeros(len(t))
for at, amp in ((0.0, 1.0), (0.13, 0.6), (0.22, 0.35)):
    k = t - at
    m = k >= 0
    a[m] += amp * (np.sin(2 * np.pi * 4200 * k[m]) + 0.7 * np.sin(2 * np.pi * 6350 * k[m]) + 0.4 * np.sin(2 * np.pi * 9100 * k[m])) * np.exp(-k[m] / 0.06)
k = t - 0.30
m = k >= 0
a[m] += 1.3 * np.sin(2 * np.pi * (210 * np.exp(-k[m] / 0.04) + 120) * k[m]) * np.exp(-k[m] / 0.07)
a[m] += 0.5 * band(rng.standard_normal(m.sum()), 500, 2500) * np.exp(-k[m] / 0.02)
save("sy02_coin", a)

# blip: soft two-note LED board change
t = tt(0.26)
n1 = np.sin(2 * np.pi * 880 * t) * np.exp(-t / 0.05)
k = np.clip(t - 0.09, 0, None)
n2 = np.sin(2 * np.pi * 1318.5 * k) * np.exp(-k / 0.07) * (t >= 0.09)
save("sy02_blip", (n1 + n2) * np.minimum(1, t / 0.004))

# fishflop: two wet slaps
t = tt(0.42)
a = np.zeros(len(t))
for at, amp in ((0.0, 1.0), (0.17, 0.7)):
    k = t - at
    m = k >= 0
    a[m] += amp * band(rng.standard_normal(m.sum()), 250, 2600) * np.exp(-k[m] / 0.035)
    a[m] += amp * 0.8 * np.sin(2 * np.pi * (260 * np.exp(-k[m] / 0.03) + 90) * k[m]) * np.exp(-k[m] / 0.05)
save("sy02_fishflop", a)

# tissue: a quick papery pull
t = tt(0.34)
env = np.sin(np.pi * np.clip(t / 0.34, 0, 1)) ** 0.6 * np.exp(-t / 0.2)
save("sy02_tissue", band(rng.standard_normal(len(t)), 2500, 9000) * env * (1 + 0.5 * np.sin(2 * np.pi * 38 * t)))
print("ok")
