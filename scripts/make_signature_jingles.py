#!/usr/bin/env python3
"""Tự tổng hợp 3 âm thanh thương hiệu (Sonic Branding Jingles) độc quyền cho Nhật ký Pô:
   - jingle_reveal.wav : "Bảo bối Nhật ký Pô" (1.15s) — vang lên lúc lật nghĩa thật
   - jingle_que.wav    : "Pô quê xệ" (0.95s) — lúc Pô tự tin sai / quê độ
   - jingle_langoo.wav : "Chốt thẻ langoo.org / đóng dấu hộ chiếu" (1.10s)
-> public/audio-kit/sfx/"""
import wave
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "audio-kit" / "sfx"


def save(name, a, fade=0.04):
    a = np.asarray(a, dtype=np.float64)
    n = min(int(fade * SR), len(a) // 4)
    if n > 0:
        a[-n:] *= np.linspace(1, 0, n)
    a = a / max(1e-6, np.max(np.abs(a))) * 0.92
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((a * 32767).astype("<i2").tobytes())


def marimba_note(freq, dur, amp=1.0):
    t = np.arange(int(dur * SR)) / SR
    # Warm wooden marimba fundamental + 4th harmonic click + sparkling bell overtone
    sig = (
        np.sin(2 * np.pi * freq * t) * np.exp(-t / (dur * 0.45))
        + 0.32 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t / (dur * 0.25))
        + 0.18 * np.sin(2 * np.pi * freq * 4.0 * t) * np.exp(-t / 0.03)
    )
    attack = np.clip(t / 0.004, 0, 1)
    return sig * attack * amp


def bell_note(freq, dur, amp=1.0):
    t = np.arange(int(dur * SR)) / SR
    sig = (
        np.sin(2 * np.pi * freq * t) * np.exp(-t / (dur * 0.48))
        + 0.42 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t / (dur * 0.30))
        + 0.16 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t / (dur * 0.18))
    )
    return sig * np.clip(t / 0.003, 0, 1) * amp


def place(buf, onset, clip):
    i = int(onset * SR)
    m = min(len(clip), len(buf) - i)
    if m > 0:
        buf[i: i + m] += clip[:m]


# 1. jingle_reveal ("Bảo bối Nhật ký Pô"): bright iconic 4-note Doraemon-gadget-style reveal!
# Syncopated D5 -> F#5 -> A5 -> sparkling D6+A5 chord
buf = np.zeros(int(1.15 * SR))
place(buf, 0.00, marimba_note(587.33, 0.22, 0.85))  # D5
place(buf, 0.11, marimba_note(739.99, 0.22, 0.90))  # F#5
place(buf, 0.22, marimba_note(880.00, 0.24, 0.95))  # A5
place(buf, 0.34, bell_note(1174.66, 0.78, 1.00))    # D6 sparkle
place(buf, 0.34, marimba_note(587.33, 0.55, 0.55))  # D5 warmth
place(buf, 0.37, bell_note(1479.98, 0.68, 0.45))    # F#6 shimmer
save("jingle_reveal", buf, 0.08)

# 2. jingle_que ("Pô quê xệ"): cheeky playful descending pizzicato/brass + comic woodblock tok!
buf = np.zeros(int(0.95 * SR))
for onset, f0, dur in [(0.00, 392.00, 0.16), (0.14, 369.99, 0.16), (0.28, 349.23, 0.16), (0.42, 311.13, 0.42)]:
    t = np.arange(int(dur * SR)) / SR
    bend = 1.0 - (0.045 * t / dur if onset > 0.35 else 0.01 * t / dur)
    ph = 2 * np.pi * np.cumsum(f0 * bend) / SR
    horn = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * np.clip(t / 0.012, 0, 1) * np.exp(-t / (dur * 0.65))
    place(buf, onset, horn)
# Cute final woodblock "tok!"
t_w = np.arange(int(0.08 * SR)) / SR
tok = np.sin(2 * np.pi * 680 * t_w) * np.exp(-t_w / 0.016) * 0.7
place(buf, 0.42, tok)
save("jingle_que", buf, 0.06)

# 3. jingle_langoo ("Chốt thẻ / đóng dấu hộ chiếu"): crisp joyful major-9th bell chime
buf = np.zeros(int(1.10 * SR))
for onset, f0, amp in [(0.00, 523.25, 0.75), (0.075, 659.25, 0.80), (0.15, 783.99, 0.85), (0.225, 987.77, 0.80), (0.31, 1174.66, 0.95)]:
    place(buf, onset, bell_note(f0, 0.72, amp))
place(buf, 0.31, marimba_note(523.25, 0.65, 0.50))  # warm root C5
save("jingle_langoo", buf, 0.10)

print("✓ jingle_reveal, jingle_que, jingle_langoo created in public/audio-kit/sfx/")
