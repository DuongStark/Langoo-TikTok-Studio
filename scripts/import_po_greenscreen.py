#!/usr/bin/env python3
"""Convert green-screen Mèo Pô MP4 clips (from Google Flow / Veo) into 520x520 transparent WebP frame sequences
matching public/po_frames/ (24fps, 96 frames each) + verify with a checkerboard preview sheet."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DL = Path(r"C:\Users\PC\.gemini\antigravity\brain\231f026b-45ca-4ff6-9861-6b27dc30c92a\browser_sandbox\downloads")
OUT_BASE = ROOT / "public" / "po_frames"
PREVIEW_DIR = Path(r"C:\Users\PC\.gemini\antigravity\brain\231f026b-45ca-4ff6-9861-6b27dc30c92a\scratch\po_keyed_preview")
PREVIEW_DIR.mkdir(parents=True, exist_ok=True)

# (folder_name, mood_key, mp4_filename, start_sec, loop_a, loop_b)
# Each clip is 7.92s @ 24fps (190 frames). We extract 96 frames (4.0s @ 24fps) covering the peak action!
CLIPS = [
    ("09_eat_happy",       "eat",     "Cat_eating_ramen_with_chopsticks_aae3f661.mp4",    1.2, 12, 92),
    ("10_cry_embarrassed", "cry",     "Cat_covering_blushing_cheeks_825c98d3.mp4",        1.6, 16, 92),
    ("11_run_panic",       "panic",   "Cat_running_in_panic_814c1525.mp4",                1.5, 10, 90),
    ("12_bow_sorry",       "bow",     "Cat_performing_polite_apology_bows_c2d9568c.mp4",  0.8,  6, 92),
    ("13_phone_type",      "phone",   "Cat_using_smartphone_48e46073.mp4",                1.4, 10, 92),
    ("14_lazy_blanket",    "blanket", "Cat_rolling_in_blanket_861042e7.mp4",              2.4, 14, 92),
    ("15_smug_grin",       "smug",    "Cat_crossing_paws_proudly_1963cfcd.mp4",           1.2, 10, 90),
    ("16_sing_mic",        "sing",    "Cat_singing_into_karaoke_microphone_08c289fa.mp4", 1.2, 10, 86),
    ("17_sweat_nervous",   "nervous", "Cat_freezing_nervously_a004228a.mp4",              1.2, 10, 90),
    ("18_study_book",      "study",   "Cat_writing_in_notebook_009c74c5.mp4",             1.4, 10, 92),
    ("19_angry_pout",      "angry",   "Cat_stomping_paws_in_anger_f2073893.mp4",          1.4, 10, 92),
    ("20_dizzy_faint",     "dizzy",   "Cat_getting_dizzy_animation_1245095e.mp4",         1.0,  8, 92),
]

# Clean green-screen key:
# 1. Crop centered 640x640 (tight match to original 560px Pô scale while keeping all props/sparkles/blanket inside!)
#    Wait: 700x700 centered at (290, 10) keeps even wide blankets/stars 100% unclipped!
# 2. chromakey removes pure bright green #00FF00 with gentle feathering
# 3. despill removes any residual green fringe on brown/cream/white outlines
# 4. scale to exact 520x520 (matching 01..08) and encode lossless-alpha WebP (q=82)
VF = (
    "crop=700:700:290:10,"
    "format=rgba,"
    "chromakey=color=0x00FF00:similarity=0.22:blend=0.06,"
    "despill=type=green:mix=0.55:expand=0,"
    "scale=520:520:flags=lanczos"
)


def main():
    strips = []
    for folder, mood, fname, ss, a, b in CLIPS:
        src = DL / fname
        if not src.exists():
            sys.exit(f"Missing {src}")
        dst = OUT_BASE / folder
        dst.mkdir(parents=True, exist_ok=True)
        for old in dst.glob("f_*.webp"):
            old.unlink()
        cmd = [
            "ffmpeg", "-y", "-v", "error",
            "-ss", f"{ss:.2f}",
            "-i", str(src),
            "-t", "4.0",
            "-vf", f"fps=24,{VF}",
            "-frames:v", "96",
            "-c:v", "libwebp",
            "-quality", "82",
            "-compression_level", "4",
            str(dst / "f_%04d.webp"),
        ]
        subprocess.run(cmd, check=True)
        cnt = len(list(dst.glob("f_*.webp")))
        print(f"✓ {folder:20s} (mood: {mood:8s}) -> {cnt} WebP frames", flush=True)

        # Build a 4-frame sample strip composited over warm cream + dark navy split background to verify zero green fringe!
        sample_idx = [1, 32, 64, min(92, cnt)]
        tiles = []
        for k, idx in enumerate(sample_idx):
            fp = dst / f"f_{idx:04d}.webp"
            bg = "0xFAF4E6" if k % 2 == 0 else "0x1A2346"
            tpath = PREVIEW_DIR / f"{folder}_{k}.jpg"
            subprocess.run([
                "ffmpeg", "-y", "-v", "error",
                "-f", "lavfi", "-i", f"color=c={bg}:s=260x260:d=1",
                "-i", str(fp),
                "-filter_complex", "[1:v]scale=260:260[fg];[0:v][fg]overlay=0:0",
                "-frames:v", "1", "-q:v", "3", str(tpath),
            ], check=True)
            tiles.append(tpath)
        row_path = PREVIEW_DIR / f"row_{folder}.jpg"
        subprocess.run([
            "ffmpeg", "-y", "-v", "error",
            "-i", str(tiles[0]), "-i", str(tiles[1]), "-i", str(tiles[2]), "-i", str(tiles[3]),
            "-filter_complex", "hstack=inputs=4",
            "-q:v", "3", str(row_path),
        ], check=True)
        strips.append(row_path)

    # Combine 12 rows into two 6-row sheets so each frame is super clear to inspect!
    for part, chunk in [(1, strips[:6]), (2, strips[6:])]:
        cmd = ["ffmpeg", "-y", "-v", "error"]
        for r in chunk:
            cmd += ["-i", str(r)]
        cmd += ["-filter_complex", f"vstack=inputs={len(chunk)}", "-q:v", "3", str(PREVIEW_DIR / f"keyed_sheet_{part}.jpg")]
        subprocess.run(cmd, check=True)
    print("✓ DONE_KEYING_ALL_12")


if __name__ == "__main__":
    main()
