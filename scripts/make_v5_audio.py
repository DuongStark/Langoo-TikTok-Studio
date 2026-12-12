#!/usr/bin/env python3
"""
Audio Engine v5 — Foley & Viral Edit SFX + Stereo Ambience builder.
- `--fetch`: tải 3 bản thu Public Domain từ Wikimedia Commons (quán ăn, máy tính tiền, đóng cửa)
  và lưu vào public/audio-kit/ambience/ và public/audio-kit/sfx/.
- mặc định (không cần mạng): xử lý các file PD đã tải (nếu có) + tổng hợp 10 SFX viral-edit chất lượng cao
  (stereo decorrelated, multi-layer transient shaping) vào public/audio-kit/sfx/.
"""
import argparse
import json
import subprocess
import urllib.parse
import urllib.request
import wave
from pathlib import Path
import numpy as np

SR = 44100
ROOT = Path(__file__).resolve().parent.parent
SFX_DIR = ROOT / "public" / "audio-kit" / "sfx"
AMB_DIR = ROOT / "public" / "audio-kit" / "ambience"
RAW_DIR = ROOT / "public" / "audio-kit" / "raw_pd"
SFX_DIR.mkdir(parents=True, exist_ok=True)
AMB_DIR.mkdir(parents=True, exist_ok=True)
RAW_DIR.mkdir(parents=True, exist_ok=True)

rng = np.random.default_rng(20261205)

PD_SOURCES = {
    "restaurant_ambience.ogg": "File:Restaurant_ambience.ogg",
    "cash_register.ogg": "File:Cash_register.ogg",
    "door_slam.ogg": "File:Closing_an_old_door.ogg",
}


def fetch_wikimedia_pd():
    ua = "LangooTikTokStudio/5 (https://langoo.org)"
    for out_name, title in PD_SOURCES.items():
        dst = RAW_DIR / out_name
        if dst.exists() and dst.stat().st_size > 2000:
            print(f"  · đã có {dst.relative_to(ROOT)}")
            continue
        api = (
            "https://commons.wikimedia.org/w/api.php?"
            + urllib.parse.urlencode(
                {
                    "action": "query",
                    "titles": title,
                    "prop": "imageinfo",
                    "iiprop": "url|extmetadata",
                    "format": "json",
                }
            )
        )
        req = urllib.request.Request(api, headers={"User-Agent": ua})
        with urllib.request.urlopen(req, timeout=25) as r:
            data = json.loads(r.read().decode("utf-8"))
        pages = data.get("query", {}).get("pages", {})
        info = next(iter(pages.values())).get("imageinfo", [{}])[0]
        url = info.get("url")
        if not url:
            print(f"  ⚠ không tìm thấy URL cho {title}")
            continue
        req2 = urllib.request.Request(url, headers={"User-Agent": ua})
        with urllib.request.urlopen(req2, timeout=40) as r2:
            dst.write_bytes(r2.read())
        lic = info.get("extmetadata", {}).get("LicenseShortName", {}).get("value", "PD")
        print(f"  ✓ tải {out_name} ({dst.stat().st_size // 1024} KB · {lic})")


def band(x, lo, hi):
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1.0 / SR)
    mask = np.ones_like(f)
    if lo > 0:
        mask *= 1.0 / np.sqrt(1.0 + (lo / np.maximum(f, 1e-3)) ** 6)
    if hi < SR / 2:
        mask *= 1.0 / np.sqrt(1.0 + (f / hi) ** 6)
    return np.fft.irfft(spec * mask, len(x))


def save_wav(path: Path, a, fade=0.012):
    arr = np.asarray(a, dtype=np.float64)
    if arr.ndim == 1:
        arr = np.stack([arr, arr], axis=1)
    n_fade = min(int(fade * SR), len(arr) // 4)
    if n_fade > 0:
        arr[-n_fade:] *= np.linspace(1.0, 0.0, n_fade)[:, None]
    peak = max(1e-6, float(np.max(np.abs(arr))))
    arr = arr / peak * 0.92
    pcm = (np.clip(arr, -1.0, 1.0) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.reshape(-1).tobytes())
    print(f"  ✓ {path.relative_to(ROOT)} ({len(arr)/SR:.2f}s stereo)")


def process_pd_assets():
    # 1. Restaurant ambience (real PD stereo loop, or rich synthesized fallback)
    src_amb = RAW_DIR / "restaurant_ambience.ogg"
    dst_amb = AMB_DIR / "restaurant_ambience.wav"
    if src_amb.exists() and src_amb.stat().st_size > 2000:
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error", "-i", str(src_amb),
                "-t", "20",
                "-af", "highpass=f=120,lowpass=f=4800,afade=t=in:st=0:d=0.6,afade=t=out:st=19.2:d=0.8",
                "-ac", "2", "-ar", str(SR), str(dst_amb),
            ],
            check=True,
        )
        print(f"  ✓ {dst_amb.relative_to(ROOT)} (PD real recording)")
    else:
        # Warm stereo restaurant room tone + soft distant clinks fallback
        dur = 12.0
        n = int(dur * SR)
        t = np.arange(n) / SR
        bed_l = band(rng.standard_normal(n), 140, 2400) * (0.6 + 0.25 * np.sin(2 * np.pi * 0.31 * t))
        bed_r = band(rng.standard_normal(n), 140, 2400) * (0.6 + 0.25 * np.sin(2 * np.pi * 0.37 * t + 1.1))
        for _ in range(18):
            pos = int(rng.uniform(0.3, dur - 0.5) * SR)
            m = int(0.18 * SR)
            tt = np.arange(m) / SR
            f0 = rng.uniform(1800, 3900)
            clink = np.sin(2 * np.pi * f0 * tt) * np.exp(-tt / 0.04) * 0.25
            if rng.random() > 0.5:
                bed_l[pos:pos + m] += clink
            else:
                bed_r[pos:pos + m] += clink
        save_wav(dst_amb, np.stack([bed_l, bed_r], axis=1), fade=0.25)

    # 2. Cash register cha-ching (PD real or crisp layered metallic bell)
    src_reg = RAW_DIR / "cash_register.ogg"
    dst_reg = SFX_DIR / "v5_cash_register.wav"
    if src_reg.exists() and src_reg.stat().st_size > 2000:
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error", "-i", str(src_reg),
                "-t", "1.35",
                "-af", "silenceremove=start_periods=1:start_threshold=-42dB,highpass=f=120,afade=t=out:st=1.1:d=0.2",
                "-ac", "2", "-ar", str(SR), str(dst_reg),
            ],
            check=True,
        )
        print(f"  ✓ {dst_reg.relative_to(ROOT)} (PD real recording)")
    else:
        n = int(0.95 * SR)
        t = np.arange(n) / SR
        mech = band(rng.standard_normal(n), 450, 5200) * np.exp(-t / 0.04) * 0.7
        t2 = np.maximum(0.0, t - 0.09)
        on = (t >= 0.09).astype(float)
        bell = (
            np.sin(2 * np.pi * 2217 * t2) * np.exp(-t2 / 0.38)
            + 0.55 * np.sin(2 * np.pi * 4435 * t2) * np.exp(-t2 / 0.22)
            + 0.30 * np.sin(2 * np.pi * 6120 * t2) * np.exp(-t2 / 0.14)
        ) * on
        save_wav(dst_reg, np.stack([mech + bell, mech * 0.9 + bell * 1.05], axis=1), fade=0.05)

    # 3. Door slam (PD real or punchy wood slam)
    src_door = RAW_DIR / "door_slam.ogg"
    dst_door = SFX_DIR / "v5_door_slam.wav"
    if src_door.exists() and src_door.stat().st_size > 2000:
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error", "-i", str(src_door),
                "-t", "1.0",
                "-af", "silenceremove=start_periods=1:start_threshold=-38dB,equalizer=f=90:t=q:w=1.2:g=4,afade=t=out:st=0.75:d=0.2",
                "-ac", "2", "-ar", str(SR), str(dst_door),
            ],
            check=True,
        )
        print(f"  ✓ {dst_door.relative_to(ROOT)} (PD real recording)")
    else:
        n = int(0.65 * SR)
        t = np.arange(n) / SR
        thud = np.tanh(2.4 * np.sin(2 * np.pi * np.cumsum(55 + 110 * np.exp(-t / 0.03)) / SR)) * np.exp(-t / 0.12)
        latch = band(rng.standard_normal(n), 300, 3600) * np.exp(-t / 0.045) * 0.85
        save_wav(dst_door, np.stack([thud + latch, thud + latch * 0.92], axis=1), fade=0.05)


def build_v5_sfx():
    # 1. v5_paper_rip: fibrous high-impact collage tear (stereo wide!)
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    grain_l = rng.standard_normal(n)
    grain_r = rng.standard_normal(n)
    # Rapid micro-tears envelope
    micro = (0.55 + 0.45 * np.sin(2 * np.pi * 48 * t + 3.0 * np.sin(2 * np.pi * 11 * t)))
    env = np.clip(t / 0.018, 0, 1) * np.exp(-t / 0.17) * micro
    hi_l = band(grain_l, 1600, 11500) * env
    hi_r = band(grain_r, 1800, 12000) * env
    body = band(grain_l + grain_r, 320, 1500) * np.exp(-t / 0.09) * 0.55
    snap = band(rng.standard_normal(n), 2500, 9500) * np.exp(-t / 0.008) * 0.9
    save_wav(SFX_DIR / "v5_paper_rip.wav", np.stack([hi_l + body + snap, hi_r + body + snap * 0.85], axis=1), fade=0.03)

    # 2. v5_whip_pan: deep cinematic air-whoosh (mono-friendly for dynamic pan sweeps!)
    n = int(0.32 * SR)
    t = np.arange(n) / SR
    env = np.sin(np.pi * t / 0.32) ** 1.4
    air_lo = band(rng.standard_normal(n), 140, 850) * env * 0.9
    air_hi = band(rng.standard_normal(n), 900, 4800) * (np.sin(np.pi * t / 0.32) ** 2.2) * 0.75
    pitch = 160 + 420 * np.sin(np.pi * t / 0.32)
    core = np.sin(2 * np.pi * np.cumsum(pitch) / SR) * env * 0.22
    save_wav(SFX_DIR / "v5_whip_pan.wav", air_lo + air_hi + core, fade=0.025)

    # 3. v5_sub_boom: punchy cinema 808 trailer hit (tight punch + wide dark tail)
    n = int(0.85 * SR)
    t = np.arange(n) / SR
    freq = 36 + 74 * np.exp(-t / 0.055)
    sub = np.tanh(1.9 * np.sin(2 * np.pi * np.cumsum(freq) / SR)) * np.exp(-t / 0.34)
    punch = band(rng.standard_normal(n), 180, 3200) * np.exp(-t / 0.018) * 0.75
    tail_l = band(rng.standard_normal(n), 80, 950) * np.exp(-t / 0.24) * 0.28
    tail_r = band(rng.standard_normal(n), 80, 950) * np.exp(-t / 0.24) * 0.28
    save_wav(SFX_DIR / "v5_sub_boom.wav", np.stack([sub + punch + tail_l, sub + punch + tail_r], axis=1), fade=0.08)

    # 4. v5_record_scratch: turntable zip-back + needle crackle
    n = int(0.46 * SR)
    t = np.arange(n) / SR
    # Fast forward-back-stop vinyl scrub pitch contour
    f_scr = np.where(t < 0.14, 480 + 1850 * (t / 0.14), np.where(t < 0.30, 2330 - 1950 * ((t - 0.14) / 0.16), 380 * np.exp(-(t - 0.30) / 0.08)))
    ph = 2 * np.pi * np.cumsum(f_scr) / SR
    vinyl = (np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.28 * np.sin(3 * ph))
    vinyl = np.tanh(1.8 * vinyl) * np.clip(t / 0.01, 0, 1) * np.exp(-t / 0.24)
    grit = band(rng.standard_normal(n), 1400, 7500) * np.exp(-t / 0.14) * 0.35
    save_wav(SFX_DIR / "v5_record_scratch.wav", np.stack([vinyl + grit, vinyl * 0.96 + grit * 1.1], axis=1), fade=0.03)

    # 5. v5_calc_burst: 3 crisp plastic calculator clicks + bright digital beep
    n = int(0.55 * SR)
    sig = np.zeros(n)
    for onset in (0.0, 0.095, 0.19):
        i = int(onset * SR)
        m = int(0.04 * SR)
        tt = np.arange(m) / SR
        clack = band(rng.standard_normal(m), 1100, 6200) * np.exp(-tt / 0.006) * 0.95
        thock = np.sin(2 * np.pi * 620 * tt) * np.exp(-tt / 0.008) * 0.45
        sig[i:i + m] += clack + thock
    i_b = int(0.28 * SR)
    m_b = int(0.16 * SR)
    tb = np.arange(m_b) / SR
    beep = (np.sin(2 * np.pi * 2489 * tb) + 0.22 * np.sin(2 * np.pi * 4978 * tb)) * np.clip(tb / 0.004, 0, 1) * np.exp(-tb / 0.08) * 0.55
    sig[i_b:i_b + m_b] += beep
    save_wav(SFX_DIR / "v5_calc_burst.wav", sig, fade=0.02)

    # 6. v5_plates_stack: 3 ceramic plates clanking down rapidly
    n = int(0.68 * SR)
    l_ch, r_ch = np.zeros(n), np.zeros(n)
    for k, (onset, base_f, pan_l) in enumerate([(0.0, 1780, 0.7), (0.16, 1980, 0.5), (0.31, 1520, 0.3)]):
        i = int(onset * SR)
        m = int(0.26 * SR)
        tt = np.arange(m) / SR
        ring = (
            np.sin(2 * np.pi * base_f * tt) * np.exp(-tt / 0.085)
            + 0.6 * np.sin(2 * np.pi * (base_f * 2.13) * tt) * np.exp(-tt / 0.045)
            + 0.35 * np.sin(2 * np.pi * (base_f * 3.41) * tt) * np.exp(-tt / 0.025)
        )
        hit = band(rng.standard_normal(m), 900, 7500) * np.exp(-tt / 0.009) * 0.85
        s = ring * 0.75 + hit
        l_ch[i:i + m] += s * pan_l
        r_ch[i:i + m] += s * (1.0 - pan_l + 0.3)
    save_wav(SFX_DIR / "v5_plates_stack.wav", np.stack([l_ch, r_ch], axis=1), fade=0.04)

    # 7. v5_debate_buzzer: punchy TV debate wrong/objection buzzer (wide stereo)
    n = int(0.52 * SR)
    t = np.arange(n) / SR
    env = np.clip(t / 0.008, 0, 1) * np.clip((0.52 - t) / 0.08, 0, 1)
    bz1 = np.tanh(2.6 * (np.sin(2 * np.pi * 145 * t) + 0.7 * np.sin(2 * np.pi * 151 * t) + 0.5 * np.sin(2 * np.pi * 290 * t)))
    bz2 = np.tanh(2.6 * (np.sin(2 * np.pi * 147 * t) + 0.7 * np.sin(2 * np.pi * 154 * t) + 0.5 * np.sin(2 * np.pi * 294 * t)))
    save_wav(SFX_DIR / "v5_debate_buzzer.wav", np.stack([band(bz1, 110, 2600) * env, band(bz2, 110, 2600) * env], axis=1), fade=0.04)

    # 8. v5_debate_ding: bright metallic bell point-scored ding
    n = int(0.68 * SR)
    t = np.arange(n) / SR
    f0 = 1567.98  # G6
    bell = (
        np.sin(2 * np.pi * f0 * t) * np.exp(-t / 0.28)
        + 0.48 * np.sin(2 * np.pi * 2 * f0 * t) * np.exp(-t / 0.16)
        + 0.22 * np.sin(2 * np.pi * 3.02 * f0 * t) * np.exp(-t / 0.09)
    )
    attack = band(rng.standard_normal(n), 2500, 9000) * np.exp(-t / 0.005) * 0.45
    save_wav(SFX_DIR / "v5_debate_ding.wav", np.stack([bell + attack, bell * 0.96 + attack * 0.85], axis=1), fade=0.04)

    # 9. v5_pop_vote: snappy double UI pop
    n = int(0.28 * SR)
    sig = np.zeros(n)
    for onset, f_hi in [(0.0, 740), (0.11, 1020)]:
        i = int(onset * SR)
        m = int(0.11 * SR)
        tt = np.arange(m) / SR
        f = f_hi * (0.45 + 0.55 * np.exp(-tt / 0.025))
        sig[i:i + m] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.035)
    save_wav(SFX_DIR / "v5_pop_vote.wav", sig, fade=0.015)

    # 10. v5_tension_tick: crisp wood + sub pulse for split 50/50
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    wood = np.sin(2 * np.pi * 920 * t) * np.exp(-t / 0.018) * 0.8 + band(rng.standard_normal(n), 800, 4200) * np.exp(-t / 0.008) * 0.45
    sub = np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.055) * 0.55
    save_wav(SFX_DIR / "v5_tension_tick.wav", wood + sub, fade=0.015)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--fetch", action="store_true", help="Tải 3 bản thu Public Domain từ Wikimedia Commons")
    args = ap.parse_args()
    if args.fetch:
        fetch_wikimedia_pd()
    process_pd_assets()
    build_v5_sfx()
    print("Done Audio v5 pack!")
