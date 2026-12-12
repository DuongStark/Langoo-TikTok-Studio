#!/usr/bin/env python3
"""Tổng hợp 10 SFX điện ảnh gốc (100% numpy, không bản quyền) cho 2 tập Pilot
   tn01-konbini & sn01-boncau -> public/audio-kit/sfx/:
   tn01_chime, tn01_mw_hum, tn01_mw_ping, tn01_boom, tn01_heart_break,
   sn01_water_jet, sn01_otohime, sn01_flush, sn01_beep, sn01_siren_warn."""
import wave
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "audio-kit" / "sfx"
rng = np.random.default_rng(20261204)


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
    print(f"  ✓ {name}.wav ({len(a)/SR:.2f}s)")


# 1. tn01_chime: bright 6-note original konbini entrance door marimba chime
chime_notes = [(659.25, 0.16), (523.25, 0.16), (587.33, 0.16), (783.99, 0.24), (587.33, 0.16), (1046.5, 0.42)]
parts = []
for f0, dur in chime_notes:
    t = np.arange(int(dur * SR)) / SR
    tone = (np.sin(2 * np.pi * f0 * t) + 0.35 * np.sin(2 * np.pi * 2 * f0 * t) + 0.12 * np.sin(2 * np.pi * 3 * f0 * t))
    env = np.clip(t / 0.008, 0, 1) * np.exp(-t / (dur * 0.85))
    parts.append(tone * env)
save("tn01_chime", np.concatenate(parts), 0.04)

# 2. tn01_mw_hum: commercial microwave 120Hz hum + turntable motor whir
t = np.arange(int(1.6 * SR)) / SR
hum = 0.55 * np.sin(2 * np.pi * 120 * t) + 0.25 * np.sin(2 * np.pi * 240 * t) + 0.12 * np.sin(2 * np.pi * 60 * t)
whir = band(rng.standard_normal(len(t)), 220, 750) * 0.28 * (1 + 0.18 * np.sin(2 * np.pi * 3.5 * t))
env = np.clip(t / 0.06, 0, 1) * np.clip((1.6 - t) / 0.12, 0, 1)
save("tn01_mw_hum", (hum + whir) * env, 0.08)

# 3. tn01_mw_ping: crisp metallic microwave bell TING!
t = np.arange(int(0.95 * SR)) / SR
ping = (
    np.sin(2 * np.pi * 2349 * t) * np.exp(-t / 0.38)
    + 0.45 * np.sin(2 * np.pi * 4698 * t) * np.exp(-t / 0.22)
    + 0.22 * np.sin(2 * np.pi * 6910 * t) * np.exp(-t / 0.12)
)
click = band(rng.standard_normal(len(t)), 2000, 9000) * np.exp(-t / 0.004) * 0.6
save("tn01_mw_ping", ping + click, 0.06)

# 4. tn01_boom: comical microwave door pop + muffled boom + smoke whoosh
t = np.arange(int(1.1 * SR)) / SR
f_sub = 48 + 130 * np.exp(-t / 0.05)
sub = np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum(f_sub) / SR)) * np.exp(-t / 0.28)
crack = band(rng.standard_normal(len(t)), 300, 4500) * np.exp(-t / 0.035) * 0.85
puff = band(rng.standard_normal(len(t)), 180, 1400) * np.clip((t - 0.04) / 0.05, 0, 1) * np.exp(-np.maximum(0, t - 0.04) / 0.32) * 0.65
save("tn01_boom", sub + crack + puff, 0.09)

# 5. tn01_heart_break: anime glass crack + sad descending double-tone
t = np.arange(int(0.75 * SR)) / SR
shatter = band(rng.standard_normal(len(t)), 2400, 11000) * np.exp(-t / 0.045) * 0.9
shatter2 = band(rng.standard_normal(len(t)), 3200, 9500) * np.clip((t - 0.07) / 0.003, 0, 1) * np.exp(-np.maximum(0, t - 0.07) / 0.07) * 0.65
f_drop = 520 * np.exp(-t / 0.28) + 140
tone = np.sin(2 * np.pi * np.cumsum(f_drop) / SR) * np.exp(-t / 0.28) * 0.55
save("tn01_heart_break", shatter + shatter2 + tone, 0.06)

# 6. sn01_water_jet: comical high-pressure water jet PSSSHHHH-WHOOSH!
t = np.arange(int(1.25 * SR)) / SR
jet = band(rng.standard_normal(len(t)), 700, 6800)
mod = 1 + 0.25 * np.sin(2 * np.pi * 16 * t)
f_whoosh = 320 + 950 * np.exp(-t / 0.18)
whoosh = np.sin(2 * np.pi * np.cumsum(f_whoosh) / SR) * np.exp(-t / 0.22) * 0.35
env = np.clip(t / 0.025, 0, 1) * np.exp(-t / 0.48)
save("sn01_water_jet", (jet * mod * 0.85 + whoosh) * env, 0.09)

# 7. sn01_otohime: rushing Japanese mountain brook / waterfall sound (Otohime)
t = np.arange(int(1.8 * SR)) / SR
rush_lo = band(rng.standard_normal(len(t)), 180, 900) * 0.55
rush_hi = band(rng.standard_normal(len(t)), 1200, 6200) * 0.45 * (0.75 + 0.25 * np.sin(2 * np.pi * 2.2 * t))
sparkle = np.sin(2 * np.pi * 1174.66 * t) * np.exp(-np.maximum(0, t - 0.1) / 0.25) * 0.15
env = np.clip(t / 0.12, 0, 1) * np.clip((1.8 - t) / 0.25, 0, 1)
save("sn01_otohime", (rush_lo + rush_hi + sparkle) * env, 0.12)

# 8. sn01_flush: clean satisfying swirling toilet flush
t = np.arange(int(1.5 * SR)) / SR
swirl = band(rng.standard_normal(len(t)), 250, 2600) * (0.65 + 0.35 * np.sin(2 * np.pi * 4.5 * t))
low_gurgle = band(rng.standard_normal(len(t)), 90, 420) * 0.65
env = np.clip(t / 0.08, 0, 1) * np.exp(-np.maximum(0, t - 0.35) / 0.45)
save("sn01_flush", (swirl + low_gurgle) * env, 0.12)

# 9. sn01_beep: authentic Japanese Washlet electronic PI! beep
t = np.arange(int(0.14 * SR)) / SR
beep = (np.sin(2 * np.pi * 2637 * t) + 0.18 * np.sin(2 * np.pi * 5274 * t)) * np.clip(t / 0.004, 0, 1) * np.clip((0.14 - t) / 0.015, 0, 1)
save("sn01_beep", beep, 0.01)

# 10. sn01_siren_warn: urgent double electronic alert chirp (呼出 near-miss)
t = np.arange(int(0.68 * SR)) / SR
pulse = ((t < 0.22) | ((t >= 0.30) & (t < 0.56))).astype(float)
f_al = 880 + 280 * np.sin(2 * np.pi * 12 * t)
al = (np.sin(2 * np.pi * np.cumsum(f_al) / SR) + 0.3 * np.sign(np.sin(2 * np.pi * np.cumsum(f_al) / SR))) * pulse
al = band(al, 400, 3800) * np.clip((0.68 - t) / 0.08, 0, 1)
save("sn01_siren_warn", al, 0.04)

print("Done 10 pilot SFX!")
