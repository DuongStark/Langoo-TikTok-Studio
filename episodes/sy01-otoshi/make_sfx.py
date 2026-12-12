#!/usr/bin/env python3
"""Tiếng động riêng của sy01-otoshi (100% numpy tự tổng hợp, không bản quyền) -> public/audio-kit/sfx/:
   sy01_coins (bốn đồng xu bật ra rồi lăn trên gỗ), sy01_plate (đĩa sứ đặt xuống bàn gỗ), sy01_printer (máy in hóa đơn nhiệt)."""
import wave
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parents[2] / "public" / "audio-kit" / "sfx"
rng = np.random.default_rng(3000)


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


def ping(freqs, dur, decay):
    t = np.arange(int(dur * SR)) / SR
    return sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t / (decay / (1 + 0.35 * i))) / (1 + 0.5 * i) for i, f in enumerate(freqs))


def put(buf, at, a, g=1.0):
    i = int(at * SR)
    n = min(len(a), len(buf) - i)
    if n > 0:
        buf[i:i + n] += a[:n] * g


# 1. coins: four metallic pings flick out, then a rolling rattle that speeds up and settles
buf = np.zeros(int(1.5 * SR))
for k, at in enumerate([0.0, 0.07, 0.15, 0.24]):
    base = 3900 + 420 * k
    put(buf, at, ping([base, base * 1.48, base * 2.31, base * 3.07], 0.5, 0.11), 0.9)
t = np.arange(int(1.1 * SR)) / SR
rate = 14 + 30 * t  # wobble gets faster as the coin settles
roll = band(rng.standard_normal(len(t)), 2500, 9000) * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(rate) / SR)) ** 3
roll *= np.clip(t / 0.08, 0, 1) * np.exp(-t / 0.45) * 0.45
put(buf, 0.3, roll)
put(buf, 1.18, ping([4300, 6400, 9900], 0.25, 0.05), 0.5)
save("sy01_coins", buf, 0.05)

# 2. plate: low wooden thud + short ceramic ring + tiny second bounce
buf = np.zeros(int(0.5 * SR))
t = np.arange(int(0.12 * SR)) / SR
thud = np.sin(2 * np.pi * (150 * np.exp(-t / 0.05) + 70) * t) * np.exp(-t / 0.035)
put(buf, 0, thud, 1.0)
put(buf, 0.004, ping([1750, 2890, 4420], 0.3, 0.07), 0.55)
put(buf, 0.11, thud, 0.35)
put(buf, 0.113, ping([1820, 3010], 0.2, 0.04), 0.25)
save("sy01_plate", buf)

# 3. printer: thermal receipt printer — fast stepper buzz in three bursts + paper tear tick
buf = np.zeros(int(1.25 * SR))
for at, dur in [(0.0, 0.34), (0.42, 0.26), (0.74, 0.36)]:
    t = np.arange(int(dur * SR)) / SR
    step = np.sign(np.sin(2 * np.pi * 92 * t)) * 0.25 + np.sin(2 * np.pi * 1840 * t) * 0.12
    hiss = band(rng.standard_normal(len(t)), 1800, 7000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 46 * t))) * 0.5
    env = np.clip(t / 0.01, 0, 1) * np.clip((dur - t) / 0.02, 0, 1)
    put(buf, at, band(step + hiss, 300, 8000) * env)
t = np.arange(int(0.09 * SR)) / SR
put(buf, 1.13, band(rng.standard_normal(len(t)), 3000, 11000) * np.exp(-t / 0.02), 0.9)
save("sy01_printer", buf)
print("ok")
