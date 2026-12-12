#!/usr/bin/env python3
"""Tự tổng hợp 9 SFX kể chuyện hoạt hình (100% numpy, không bản quyền) -> public/audio-kit/sfx/:
   light_switch, footsteps_away, curtain_slide, stomach_growl, night_wind,
   crunch_bite, hot_sizzle, gulp_milk, transfer_ding."""
import wave
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "audio-kit" / "sfx"
rng = np.random.default_rng(2027)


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


# 1. light_switch: sharp mechanical click + quick electrical power-down thump
t = np.arange(int(0.28 * SR)) / SR
click = band(rng.standard_normal(len(t)), 1800, 8000) * np.exp(-t / 0.006)
thump = np.sin(2 * np.pi * np.cumsum(160 * np.exp(-t / 0.05) + 45) / SR) * np.exp(-t / 0.055) * 0.65
save("light_switch", click + thump)

# 2. footsteps_away: 6 brisk hallway footsteps fading smoothly into the distance
dur = 1.65
t = np.arange(int(dur * SR)) / SR
out = np.zeros_like(t)
for k in range(6):
    onset = 0.04 + k * 0.255
    amp = 1.0 * (0.76 ** k)
    i = int(onset * SR)
    m = np.arange(min(int(0.11 * SR), len(t) - i)) / SR
    heel = (np.sin(2 * np.pi * (145 + (k % 2) * 18) * m) * 0.75 +
            band(rng.standard_normal(len(m)), 350, 1900) * 0.45) * np.exp(-m / 0.022)
    out[i:i + len(m)] += amp * heel
save("footsteps_away", out, 0.06)

# 3. curtain_slide: crisp fabric swoosh + metallic curtain-ring rattle
t = np.arange(int(0.46 * SR)) / SR
env = np.sin(np.pi * t / 0.46) ** 1.1
fabric = band(rng.standard_normal(len(t)), 600, 4800) * env * 0.75
rings = np.zeros_like(t)
for onset in (0.06, 0.13, 0.20, 0.28, 0.34):
    i = int(onset * SR)
    m = np.arange(min(int(0.05 * SR), len(t) - i)) / SR
    rings[i:i + len(m)] += np.sin(2 * np.pi * (3400 + rng.uniform(-350, 350)) * m) * np.exp(-m / 0.012) * 0.22
save("curtain_slide", fabric + rings)

# 4. stomach_growl: funny comic low bubbly belly rumble (ọt ọt!)
t = np.arange(int(0.95 * SR)) / SR
f_mod = 82 + 42 * np.sin(2 * np.pi * 4.8 * t) + 25 * np.sin(2 * np.pi * 11.5 * t)
rumble = np.sin(2 * np.pi * np.cumsum(f_mod) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f_mod * 1.9) / SR)
gurgle = band(rng.standard_normal(len(t)), 140, 620) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t)) * 0.45
env = (np.exp(-((t - 0.25) / 0.18) ** 2) + 0.85 * np.exp(-((t - 0.66) / 0.19) ** 2))
save("stomach_growl", (rumble * 0.7 + gurgle) * env, 0.05)

# 5. night_wind: soft airy midnight balcony breeze for golden silence
t = np.arange(int(2.4 * SR)) / SR
noise = rng.standard_normal(len(t))
breeze = band(noise, 260, 1100) * (0.65 + 0.35 * np.sin(2 * np.pi * 0.45 * t))
whistle = band(noise, 720, 1450) * 0.22 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * t + 1.0))
env = np.clip(t / 0.35, 0, 1) * np.clip((2.4 - t) / 0.45, 0, 1)
save("night_wind", (breeze + whistle) * env * 0.55, 0.15)

# 6. crunch_bite: super crispy double fried-chicken crunch (RỘP! RỘP!)
t = np.arange(int(0.92 * SR)) / SR
out = np.zeros_like(t)
for onset, scale in ((0.04, 1.0), (0.44, 0.92)):
    i = int(onset * SR)
    m = np.arange(min(int(0.32 * SR), len(t) - i)) / SR
    bursts = np.zeros_like(m)
    for b_t in (0.0, 0.025, 0.055, 0.09, 0.135, 0.19):
        bi = int(b_t * SR)
        bm = np.arange(min(int(0.055 * SR), len(m) - bi)) / SR
        cr = band(rng.standard_normal(len(bm)), 1200, 7800) * np.exp(-bm / 0.014)
        low = band(rng.standard_normal(len(bm)), 220, 900) * np.exp(-bm / 0.018) * 0.45
        bursts[bi:bi + len(bm)] += (cr + low) * rng.uniform(0.65, 1.05)
    out[i:i + len(m)] += scale * bursts
save("crunch_bite", out, 0.04)

# 7. hot_sizzle: cartoon spicy fire burst + kettle hiss
t = np.arange(int(0.72 * SR)) / SR
whoosh = band(rng.standard_normal(len(t)), 220, 1800) * np.exp(-t / 0.16) * 0.85
sizzle = band(rng.standard_normal(len(t)), 3200, 10500) * np.clip(t / 0.04, 0, 1) * np.exp(-t / 0.24) * 0.75
whistle = np.sin(2 * np.pi * np.cumsum(900 + 1400 * (t / 0.72)) / SR) * np.exp(-t / 0.20) * 0.22
save("hot_sizzle", whoosh + sizzle + whistle, 0.05)

# 8. gulp_milk: smooth glass slide + crisp ceramic/glass table clink
t = np.arange(int(0.42 * SR)) / SR
slide = band(rng.standard_normal(len(t)), 400, 2200) * np.clip(t / 0.04, 0, 1) * np.exp(-t / 0.12) * 0.35
ti = int(0.18 * SR)
m = np.arange(len(t) - ti) / SR
clink = (np.sin(2 * np.pi * 2480 * m) * 0.7 + np.sin(2 * np.pi * 4120 * m) * 0.4 +
         np.sin(2 * np.pi * 1180 * m) * 0.3) * np.exp(-m / 0.045)
out = slide.copy()
out[ti:] += clink
save("gulp_milk", out, 0.03)

# 9. transfer_ding: bright Japanese fintech/PayPay transfer confirmation chime (E5 -> B5 -> E6)
notes = [(659.25, 0.09), (987.77, 0.09), (1318.51, 0.38)]
parts = []
for idx, (f0, d) in enumerate(notes):
    tt = np.arange(int(d * SR)) / SR
    tone = (np.sin(2 * np.pi * f0 * tt) + 0.35 * np.sin(2 * np.pi * 2 * f0 * tt) +
            0.12 * np.sin(2 * np.pi * 3 * f0 * tt)) * np.exp(-tt / (0.24 if idx == 2 else 0.08))
    parts.append(tone)
save("transfer_ding", np.concatenate(parts), 0.05)

print("✓ 9 story SFX created in public/audio-kit/sfx/")
