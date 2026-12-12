#!/usr/bin/env python3
"""Tiếng động riêng của sy06-ogori, tự tổng hợp 100% bằng numpy (không bản quyền) -> public/audio-kit/sfx/sy06_*.wav
   sy06_coin (đồng xu rơi keng lên vỉ sắt), sy06_tack (đặt đũa xuống gác đũa), sy06_fire (lửa than bùng),
   sy06_pat (vỗ vai hai cái), sy06_unroll (cuộn hóa đơn xổ dài)."""
import wave
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parents[2] / "public" / "audio-kit" / "sfx"
rng = np.random.default_rng(606)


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
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((a * 32767).astype("<i2").tobytes())
    print(name, round(len(a) / SR, 2), "s")


def ring(t, freqs, decay):
    return sum(amp * np.sin(2 * np.pi * f * t) * np.exp(-t / (decay * d)) for f, amp, d in freqs)


# coin: metallic "keng" then two smaller bounces on the wire mesh
def coin_hit(dur, gain, detune=1.0):
    t = np.arange(int(dur * SR)) / SR
    part = ring(t, [(3520 * detune, 1.0, 1.0), (5290 * detune, 0.7, 0.7), (7460 * detune, 0.45, 0.5), (1210 * detune, 0.3, 0.4)], 0.16)
    click = band(rng.standard_normal(len(t)), 2500, 9000) * np.exp(-t / 0.004) * 0.8
    return (part + click) * gain

a = np.zeros(int(0.95 * SR))
for at, g, d in ((0.0, 1.0, 1.0), (0.27, 0.5, 1.04), (0.43, 0.28, 0.97), (0.52, 0.16, 1.02)):
    h = coin_hit(0.4, g, d); i = int(at * SR); a[i:i + len(h)] += h[: len(a) - i]
save("sy06_coin", a)

# tack: two wooden chopsticks set down on a ceramic rest
a = np.zeros(int(0.3 * SR))
for at, g, f0 in ((0.0, 1.0, 1450), (0.055, 0.7, 1730)):
    t = np.arange(int(0.2 * SR)) / SR
    h = (np.sin(2 * np.pi * f0 * t) * np.exp(-t / 0.018) + 0.5 * np.sin(2 * np.pi * f0 * 2.7 * t) * np.exp(-t / 0.008)
         + band(rng.standard_normal(len(t)), 800, 6000) * np.exp(-t / 0.006) * 0.6) * g
    i = int(at * SR); a[i:i + len(h)] += h[: len(a) - i]
save("sy06_tack", a)

# fire: soft low "fwoosh" of coals flaring up, with crackle
t = np.arange(int(1.1 * SR)) / SR
env = np.minimum(1, t / 0.12) * np.exp(-np.maximum(0, t - 0.12) / 0.38)
body = band(rng.standard_normal(len(t)), 90, 900) * env
air = band(rng.standard_normal(len(t)), 900, 4200) * env * 0.35 * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))
crack = np.zeros(len(t))
for k in rng.integers(int(0.1 * SR), int(0.9 * SR), 14):
    n = int(0.012 * SR); crack[k:k + n] += band(rng.standard_normal(n), 1500, 8000) * np.exp(-np.arange(n) / (0.002 * SR)) * rng.uniform(0.3, 0.8)
save("sy06_fire", body + air + crack * 0.5, fade=0.1)

# pat: two friendly thumps on a furry shoulder
a = np.zeros(int(0.5 * SR))
for at, g in ((0.0, 1.0), (0.2, 0.85)):
    t = np.arange(int(0.22 * SR)) / SR
    h = (np.sin(2 * np.pi * (150 * np.exp(-t / 0.05) + 70) * t) * np.exp(-t / 0.05)
         + band(rng.standard_normal(len(t)), 300, 2200) * np.exp(-t / 0.012) * 0.5) * g
    i = int(at * SR); a[i:i + len(h)] += h[: len(a) - i]
save("sy06_pat", a)

# unroll: paper receipt rattling out and down (rising then falling flutter)
t = np.arange(int(0.9 * SR)) / SR
rate = 26 + 30 * t
flut = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * np.cumsum(rate) / SR))
a = band(rng.standard_normal(len(t)), 1800, 9000) * flut * np.minimum(1, t / 0.05) * np.exp(-np.maximum(0, t - 0.6) / 0.12)
tt = np.arange(int(0.1 * SR)) / SR
a[-len(tt):] += np.sin(2 * np.pi * 180 * tt) * np.exp(-tt / 0.03) * 0.8
save("sy06_unroll", a)
