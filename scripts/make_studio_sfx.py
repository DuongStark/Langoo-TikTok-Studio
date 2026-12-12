#!/usr/bin/env python3
"""Tự tổng hợp 19 tiếng động anime/TikTok/hài (100% numpy, không bản quyền) -> public/audio-kit/sfx/:
   boing, record_scratch, sad_trombone, vine_boom, ding_idea, buzzer_wrong, camera_shutter,
   confetti_pop, glitch_zap, swish_fast, knock_door, heartbeat, bell_shop, slurp, snore_zzz,
   anger_steam, level_up, drumroll_hit, scissor_snip."""
import wave
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "audio-kit" / "sfx"
rng = np.random.default_rng(2026)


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


# 1. boing: springy comic bounce
t = np.arange(int(0.55 * SR)) / SR
f_boing = 175 + 240 * np.sin(2 * np.pi * 6.5 * t) * np.exp(-t / 0.25) + 120 * (1 - np.exp(-t / 0.08))
save("boing", np.sin(2 * np.pi * np.cumsum(f_boing) / SR) * np.exp(-t / 0.22))

# 2. record_scratch: classic vinyl freeze-frame scratch
t = np.arange(int(0.36 * SR)) / SR
freq = 1200 * np.exp(-t / 0.09) + 260 * np.sin(2 * np.pi * 18 * t)
grit = band(rng.standard_normal(len(t)), 900, 5200) * 0.35
save("record_scratch", (np.sin(2 * np.pi * np.cumsum(np.maximum(80, freq)) / SR) + grit) * np.exp(-t / 0.14))

# 3. sad_trombone: comic wah-wah-wah-waaaah fail horn
notes = [(311.13, 0.24), (293.66, 0.24), (277.18, 0.24), (261.63, 0.62)]
chunks = []
for idx, (f0, dur) in enumerate(notes):
    tt = np.arange(int(dur * SR)) / SR
    vib = 1 + (0.015 * np.sin(2 * np.pi * 6 * tt) if idx == 3 else 0)
    slide = 1 - (0.06 * tt / dur if idx == 3 else 0)
    ph = 2 * np.pi * np.cumsum(f0 * vib * slide) / SR
    brass = np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph) + 0.15 * np.sin(4 * ph)
    env = np.clip(tt / 0.02, 0, 1) * np.exp(-tt / (0.45 if idx == 3 else 0.28))
    chunks.append(brass * env)
    chunks.append(np.zeros(int(0.03 * SR)))
save("sad_trombone", np.concatenate(chunks), 0.06)

# 4. vine_boom: deep cinematic bass drop
t = np.arange(int(0.85 * SR)) / SR
f_sub = 42 + 95 * np.exp(-t / 0.045)
boom = np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(f_sub) / SR)) * np.exp(-t / 0.26)
hit = band(rng.standard_normal(len(t)), 100, 1800) * np.exp(-t / 0.025) * 0.25
save("vine_boom", boom + hit, 0.08)

# 5. ding_idea: bright eureka lightbulb chime
t = np.arange(int(0.75 * SR)) / SR
ding = (np.sin(2 * np.pi * 1568 * t) + 0.45 * np.sin(2 * np.pi * 3136 * t) + 0.2 * np.sin(2 * np.pi * 4704 * t)) * np.exp(-t / 0.22)
save("ding_idea", ding, 0.05)

# 6. buzzer_wrong: game-show harsh wrong buzzer
t = np.arange(int(0.45 * SR)) / SR
buzz = np.sign(np.sin(2 * np.pi * 138 * t)) * 0.6 + np.sign(np.sin(2 * np.pi * 147 * t)) * 0.6
buzz = band(buzz, 90, 1400) * np.clip(t / 0.015, 0, 1) * np.clip((0.45 - t) / 0.04, 0, 1)
save("buzzer_wrong", buzz)

# 7. camera_shutter: crisp phone camera click-snap
t = np.arange(int(0.22 * SR)) / SR
c1 = band(rng.standard_normal(len(t)), 1600, 7500) * np.exp(-t / 0.008)
t2 = np.clip(t - 0.048, 0, None)
c2 = band(rng.standard_normal(len(t)), 1100, 5800) * np.exp(-t2 / 0.011) * (t >= 0.048)
save("camera_shutter", c1 + 0.85 * c2)

# 8. confetti_pop: party popper pop + bright sparkle fizz
t = np.arange(int(0.55 * SR)) / SR
pop_thump = np.sin(2 * np.pi * np.cumsum(140 + 420 * np.exp(-t / 0.012)) / SR) * np.exp(-t / 0.025)
fizz = band(rng.standard_normal(len(t)), 2600, 9500) * np.exp(-np.clip(t - 0.02, 0, None) / 0.14) * (t >= 0.015) * 0.45
save("confetti_pop", pop_thump + fizz, 0.04)

# 9. glitch_zap: digital error stutter zap
t = np.arange(int(0.32 * SR)) / SR
gate = ((t * 38).astype(int) % 2 == 0).astype(float)
zap = np.sign(np.sin(2 * np.pi * (420 + 880 * np.sin(2 * np.pi * 24 * t)) * t)) * gate * np.exp(-t / 0.14)
save("glitch_zap", zap)

# 10. swish_fast: whip-pan rapid air whoosh
t = np.arange(int(0.24 * SR)) / SR
env = np.sin(np.pi * t / 0.24) ** 1.4
sw = band(rng.standard_normal(len(t)), 450, 3800) * env
save("swish_fast", sw)

# 11. knock_door: 3 crisp wooden knocks (cộc cộc cộc)
t = np.arange(int(0.68 * SR)) / SR
out = np.zeros_like(t)
for onset in (0.02, 0.21, 0.40):
    i = int(onset * SR)
    m = np.arange(min(int(0.11 * SR), len(t) - i)) / SR
    wood = (np.sin(2 * np.pi * 240 * m) + 0.6 * np.sin(2 * np.pi * 410 * m)) * np.exp(-m / 0.022)
    tap = band(rng.standard_normal(len(m)), 700, 2800) * np.exp(-m / 0.006) * 0.35
    out[i:i + len(m)] += wood + tap
save("knock_door", out)

# 12. heartbeat: tense double lub-dub
t = np.arange(int(0.62 * SR)) / SR
out = np.zeros_like(t)
for onset, f0, amp in ((0.02, 62, 1.0), (0.24, 52, 0.78)):
    i = int(onset * SR)
    m = np.arange(min(int(0.22 * SR), len(t) - i)) / SR
    out[i:i + len(m)] += amp * np.sin(2 * np.pi * np.cumsum(f0 + 35 * np.exp(-m / 0.025)) / SR) * np.exp(-m / 0.065)
save("heartbeat", out)

# 13. bell_shop: iconic Japanese konbini / shop 3-note chime (F#5-D5-A4-D5-E5-A5)
melody = [(740, 0.14), (587.3, 0.14), (440, 0.14), (587.3, 0.14), (659.3, 0.14), (880, 0.34)]
parts = []
for f0, dur in melody:
    tt = np.arange(int(dur * SR)) / SR
    tone = (np.sin(2 * np.pi * f0 * tt) + 0.3 * np.sin(2 * np.pi * 2 * f0 * tt)) * np.exp(-tt / 0.18)
    parts.append(tone)
save("bell_shop", np.concatenate(parts), 0.06)

# 14. slurp: funny upward ramen slurp
t = np.arange(int(0.36 * SR)) / SR
f_sl = 320 + 1650 * (t / 0.36) ** 1.7
air = band(rng.standard_normal(len(t)), 900, 4200) * 0.35
save("slurp", (np.sin(2 * np.pi * np.cumsum(f_sl) / SR) * 0.7 + air) * np.sin(np.pi * t / 0.36))

# 15. snore_zzz: soft cozy sleepy puff
t = np.arange(int(0.60 * SR)) / SR
env = np.sin(np.pi * t / 0.60) ** 1.3
sn = band(rng.standard_normal(len(t)), 160, 750) * (0.6 + 0.4 * np.sin(2 * np.pi * 26 * t)) * env
save("snore_zzz", sn)

# 16. anger_steam: sharp cartoon kettle steam hiss
t = np.arange(int(0.48 * SR)) / SR
hiss = band(rng.standard_normal(len(t)), 2400, 8200) * np.clip(t / 0.03, 0, 1) * np.exp(-t / 0.18)
whistle = np.sin(2 * np.pi * (1650 + 280 * t) * t) * np.exp(-t / 0.15) * 0.25
save("anger_steam", hiss + whistle)

# 17. level_up: joyful 4-note retro victory arpeggio (C5-E5-G5-C6)
arp = []
for idx, (f0, dur) in enumerate([(523.25, 0.09), (659.25, 0.09), (783.99, 0.09), (1046.5, 0.34)]):
    tt = np.arange(int(dur * SR)) / SR
    s = (np.sin(2 * np.pi * f0 * tt) + 0.35 * np.sin(2 * np.pi * 2 * f0 * tt)) * np.exp(-tt / (0.24 if idx == 3 else 0.08))
    arp.append(s)
save("level_up", np.concatenate(arp), 0.05)

# 18. drumroll_hit: 0.62s rapid snare roll -> crash hit
t = np.arange(int(0.95 * SR)) / SR
out = np.zeros_like(t)
for k in range(14):
    onset = k * 0.044
    i = int(onset * SR)
    m = np.arange(min(int(0.04 * SR), len(t) - i)) / SR
    amp = 0.25 + 0.75 * (k / 14)
    out[i:i + len(m)] += amp * band(rng.standard_normal(len(m)), 700, 4500) * np.exp(-m / 0.012)
ci = int(0.62 * SR)
cm = np.arange(len(t) - ci) / SR
crash = band(rng.standard_normal(len(cm)), 1800, 9000) * np.exp(-cm / 0.16) + np.sin(2 * np.pi * 110 * cm) * np.exp(-cm / 0.08)
out[ci:] += 1.4 * crash
save("drumroll_hit", out, 0.06)

# 19. scissor_snip: crisp metallic double snip (~0.3s)
t = np.arange(int(0.34 * SR)) / SR
out = np.zeros_like(t)
for onset, amp in ((0.015, 1.0), (0.17, 0.85)):
    i = int(onset * SR)
    m = np.arange(min(int(0.10 * SR), len(t) - i)) / SR
    blade = band(rng.standard_normal(len(m)), 2600, 10500) * np.exp(-m / 0.013)
    ring = np.sin(2 * np.pi * (5100 + 950 * np.exp(-m / 0.02)) * m) * np.exp(-m / 0.028) * 0.28
    out[i:i + len(m)] += amp * (blade + ring)
save("scissor_snip", out, 0.03)

print("✓ 19 studio SFX created in public/audio-kit/sfx/")
