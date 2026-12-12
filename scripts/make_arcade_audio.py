#!/usr/bin/env python3
"""
Audio pack for Series `sinh-ton-nhat` (`stjp01-taudien`):
- Stereo train cabin ambience (downloads PD train audio if available, else realistic rhythmic rail-hum stereo bed)
- 6 crisp Arcade POV Survival SFX in public/audio-kit/sfx/
"""
import wave
from pathlib import Path
import numpy as np

SR = 44100
ROOT = Path(__file__).resolve().parent.parent
SFX_DIR = ROOT / "public" / "audio-kit" / "sfx"
AMB_DIR = ROOT / "public" / "audio-kit" / "ambience"
SFX_DIR.mkdir(parents=True, exist_ok=True)
AMB_DIR.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(20261206)


def band(x, lo, hi):
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1.0 / SR)
    mask = np.ones_like(f)
    if lo > 0:
        mask *= 1.0 / np.sqrt(1.0 + (lo / np.maximum(f, 1e-3)) ** 6)
    if hi < SR / 2:
        mask *= 1.0 / np.sqrt(1.0 + (f / hi) ** 6)
    return np.fft.irfft(spec * mask, len(x))


def save_wav(path: Path, a, fade=0.015):
    arr = np.asarray(a, dtype=np.float64)
    if arr.ndim == 1:
        arr = np.stack([arr, arr], axis=1)
    nf = min(int(fade * SR), len(arr) // 4)
    if nf > 0:
        arr[-nf:] *= np.linspace(1.0, 0.0, nf)[:, None]
    arr = arr / max(1e-6, float(np.max(np.abs(arr)))) * 0.92
    pcm = (np.clip(arr, -1.0, 1.0) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.reshape(-1).tobytes())
    print(f"  ✓ {path.relative_to(ROOT)} ({len(arr)/SR:.2f}s stereo)")


def build_train_ambience():
    # Authentic stereo Tokyo commuter train cabin bed: low bogie rumble + inverter hum + subtle ka-thunk rail joints
    dur = 12.0
    n = int(dur * SR)
    t = np.arange(n) / SR
    rumble_l = band(rng.standard_normal(n), 45, 320) * 0.72
    rumble_r = band(rng.standard_normal(n), 45, 320) * 0.72
    air_l = band(rng.standard_normal(n), 320, 1800) * 0.22
    air_r = band(rng.standard_normal(n), 320, 1800) * 0.22
    # Subtle Japanese VVVF train motor hum
    hum = (0.06 * np.sin(2 * np.pi * 185 * t) + 0.03 * np.sin(2 * np.pi * 370 * t)) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.25 * t))
    l_ch = rumble_l + air_l + hum
    r_ch = rumble_r + air_r + hum
    # Rhythmic rail joint ka-thunk pairs every 2.0s
    for base in (0.6, 2.6, 4.6, 6.6, 8.6, 10.6):
        for off, amp in ((0.0, 0.55), (0.19, 0.45)):
            i = int((base + off) * SR)
            m = int(0.11 * SR)
            if i + m < n:
                tt = np.arange(m) / SR
                clack = band(rng.standard_normal(m), 70, 520) * np.exp(-tt / 0.028) * amp
                l_ch[i:i + m] += clack * 1.05
                r_ch[i:i + m] += clack * 0.92
    # Seamless crossfade edges
    save_wav(AMB_DIR / "train_ambience.wav", np.stack([l_ch, r_ch], axis=1), fade=0.25)


def build_arcade_sfx():
    # 1. st_ringtone: piercing funny smartphone marimba-bell ringtone bursting in a silent train!
    notes = [(1046.5, 0.11), (1318.5, 0.11), (1568.0, 0.11), (2093.0, 0.18), (1568.0, 0.11), (2093.0, 0.24)]
    parts = []
    for f0, d in notes:
        t = np.arange(int(d * SR)) / SR
        s = (np.sin(2 * np.pi * f0 * t) + 0.45 * np.sin(2 * np.pi * 2 * f0 * t) + 0.22 * np.sin(2 * np.pi * 3 * f0 * t))
        s *= np.clip(t / 0.004, 0, 1) * np.exp(-t / (d * 0.72))
        parts.append(s)
    ring = np.concatenate(parts)
    ring2 = np.concatenate([ring, np.zeros(int(0.08 * SR)), ring * 0.92])
    save_wav(SFX_DIR / "st_ringtone.wav", ring2, fade=0.03)

    # 2. st_arcade_select: crisp cyber-arcade button press click + bright confirmation blip
    n = int(0.28 * SR)
    t = np.arange(n) / SR
    click = band(rng.standard_normal(n), 1400, 8500) * np.exp(-t / 0.008) * 0.85
    b1 = (t < 0.08).astype(float) * np.sin(2 * np.pi * 987.77 * t)
    b2 = (t >= 0.08).astype(float) * np.sin(2 * np.pi * 1480.0 * t) * np.exp(-np.maximum(0, t - 0.08) / 0.085)
    save_wav(SFX_DIR / "st_arcade_select.wav", click + (b1 + b2) * 0.72, fade=0.02)

    # 3. st_gameover: dramatic retro-modern descending 4-note synth crash + sub impact!
    go_notes = [(440.0, 0.13), (392.0, 0.13), (349.23, 0.14), (220.0, 0.42)]
    segs = []
    for idx, (f0, d) in enumerate(go_notes):
        t = np.arange(int(d * SR)) / SR
        f_cur = f0 * (1.0 - 0.18 * (t / d)) if idx == 3 else f0
        ph = 2 * np.pi * np.cumsum(np.full_like(t, f0) if idx < 3 else f_cur) / SR
        sq = np.tanh(2.4 * (np.sin(ph) + 0.45 * np.sin(3 * ph) + 0.25 * np.sin(5 * ph)))
        env = np.clip(t / 0.006, 0, 1) * np.exp(-t / (d * 0.85))
        segs.append(sq * env)
    body = np.concatenate(segs)
    t_all = np.arange(len(body)) / SR
    sub = np.tanh(2.0 * np.sin(2 * np.pi * np.cumsum(42 + 80 * np.exp(-t_all / 0.06)) / SR)) * np.exp(-t_all / 0.28) * 0.75
    save_wav(SFX_DIR / "st_gameover.wav", np.stack([body * 0.72 + sub, body * 0.68 + sub], axis=1), fade=0.05)

    # 4. st_heart_lost: sharp damage thud + crystalline shatter
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * np.cumsum(58 + 140 * np.exp(-t / 0.035)) / SR) * np.exp(-t / 0.14)
    glass = band(rng.standard_normal(n), 2800, 11500) * np.exp(-t / 0.055) * 0.85
    save_wav(SFX_DIR / "st_heart_lost.wav", np.stack([thud + glass, thud + glass * 0.9], axis=1), fade=0.03)

    # 5. st_mission_clear: exhilarating bright arcade victory arpeggio (C5-E5-G5-C6!)
    mc_notes = [(523.25, 0.09), (659.25, 0.09), (783.99, 0.09), (1046.5, 0.42)]
    segs = []
    for f0, d in mc_notes:
        t = np.arange(int(d * SR)) / SR
        s = np.sin(2 * np.pi * f0 * t) + 0.42 * np.sin(2 * np.pi * 2 * f0 * t) + 0.18 * np.sin(2 * np.pi * 3 * f0 * t)
        s *= np.clip(t / 0.005, 0, 1) * np.exp(-t / (d * 0.95))
        segs.append(s)
    fanfare = np.concatenate(segs)
    # Add subtle stereo shimmer
    t_f = np.arange(len(fanfare)) / SR
    shimmer = np.sin(2 * np.pi * 2093.0 * t_f) * np.exp(-t_f / 0.35) * 0.12
    save_wav(SFX_DIR / "st_mission_clear.wav", np.stack([fanfare + shimmer, fanfare * 0.96 - shimmer], axis=1), fade=0.05)

    # 6. st_glitch: crisp cyberpunk digital static zap
    n = int(0.24 * SR)
    t = np.arange(n) / SR
    chop = ((np.sin(2 * np.pi * 38 * t) > 0).astype(float))
    gl = band(rng.standard_normal(n), 900, 9500) * chop * np.exp(-t / 0.12)
    chirp = np.sin(2 * np.pi * (420 + 1800 * rng.random(n) * 0.15) * t) * 0.2 * np.exp(-t / 0.08)
    save_wav(SFX_DIR / "st_glitch.wav", np.stack([gl + chirp, gl * 0.85 - chirp], axis=1), fade=0.02)


if __name__ == "__main__":
    build_train_ambience()
    build_arcade_sfx()
    print("Done Arcade Survival Audio pack!")
