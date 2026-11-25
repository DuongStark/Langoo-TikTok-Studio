#!/usr/bin/env python3
"""Convert green-screen Shiba mascot MP4 clips (from Google Flow / Veo) into 520x520 transparent WebP frame sequences
matching public/po_frames/ (24fps, 96 frames each) + verify with dual-background preview sheets."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DL = Path(r"C:\Users\PC\.gemini\antigravity\brain\231f026b-45ca-4ff6-9861-6b27dc30c92a\browser_sandbox\downloads")
OUT_BASE = ROOT / "public" / "shiba_frames"
PREVIEW_DIR = Path(r"C:\Users\PC\.gemini\antigravity\brain\231f026b-45ca-4ff6-9861-6b27dc30c92a\scratch\shiba_keyed_preview")
PREVIEW_DIR.mkdir(parents=True, exist_ok=True)

# (folder_name, mood_key, mp4_filename, start_sec, loop_a, loop_b, crop_str, use_despill)
CLIPS = [
    ("01_idle_coffee",    "coffee",   "Puppy_drinking_iced_coffee_bae9ebd3.mp4",          2.0,  6, 92, "700:700:290:10", False),
    ("02_wave_hello",     "wave",     "Puppy_waving_in_friendly_greeting_3689df59.mp4",   0.2,  4, 72, "700:700:290:10", True),
    ("03_shock_hook",     "shock",    "Puppy_character_jumping_in_shock_e1ba926f.mp4",    0.4, 10, 82, "700:700:290:10", True),
    ("04_point_explain",  "point",    "Cartoon_puppy_points_paw_upward_0a28a88c.mp4",     1.0, 12, 90, "700:700:290:10", True),
    ("05_think_confused", "think",    "Puppy_tilting_head_thoughtfully_1134b84f.mp4",     1.2, 10, 88, "720:720:245:0",  True),
    ("06_eureka_idea",    "eureka",   "Puppy_character_gets_bright_idea_3a253de6.mp4",    1.5, 12, 88, "700:700:290:10", True),
    ("07_happy_cheer",    "cheer",    "Cartoon_puppy_jumping_joyfully_affbac54.mp4",      1.2, 18, 88, "700:700:290:10", True),
    ("08_deadline_tired", "deadline", "Cartoon_puppy_sighing_from_exhau__f44a8f17.mp4",   1.4, 12, 90, "700:700:290:10", True),
    ("09_laugh_tease",    "laugh",    "Puppy_giggling_and_bouncing_4102e278.mp4",         1.0, 12, 88, "700:700:290:10", True),
    ("10_laptop_type",    "laptop",   "Puppy_typing_on_laptop_8db11d31.mp4",              1.0, 10, 90, "700:700:290:10", True),
]


def vf_for(crop_str: str, use_despill: bool) -> str:
    # No despill on coffee preserves both the exact golden fur and the dark pine-green paw emblem on the cup!
    if use_despill:
        return (
            f"crop={crop_str},"
            "format=rgba,"
            "chromakey=color=0x00FF00:similarity=0.21:blend=0.06,"
            "despill=type=green:mix=0.50:expand=0,"
            "scale=520:520:flags=lanczos"
        )
    return (
        f"crop={crop_str},"
        "format=rgba,"
        "chromakey=color=0x00FF00:similarity=0.23:blend=0.07,"
        "scale=520:520:flags=lanczos"
    )


def main():
    only = set(sys.argv[1:])
    strips = []
    for folder, mood, fname, ss, a, b, crop_str, use_despill in CLIPS:
        src = DL / fname
        if not src.exists():
            sys.exit(f"Missing {src}")
        dst = OUT_BASE / folder
        dst.mkdir(parents=True, exist_ok=True)
        if not only or mood in only:
            for old in dst.glob("f_*.webp"):
                old.unlink()
            cmd = [
                "ffmpeg", "-y", "-v", "error",
                "-ss", f"{ss:.2f}",
                "-i", str(src),
                "-t", "4.0",
                "-vf", f"fps=24,{vf_for(crop_str, use_despill)}",
                "-frames:v", "96",
                "-c:v", "libwebp",
                "-quality", "82",
                "-compression_level", "4",
                str(dst / "f_%04d.webp"),
            ]
            subprocess.run(cmd, check=True)
        cnt = len(list(dst.glob("f_*.webp")))
        print(f"OK {folder:20s} (mood: {mood:9s}) -> {cnt} WebP frames (loop {a}..{b})", flush=True)

        # Build a 4-frame sample strip composited over alternating warm cream + dark navy to verify zero green fringe!
        sample_idx = [max(1, a + 1), int(a + (b - a) * 0.35), int(a + (b - a) * 0.68), min(cnt, b)]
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
                "-frames:v", "1", "-q:v", "2", str(tpath),
            ], check=True)
            tiles.append(tpath)
        row_path = PREVIEW_DIR / f"row_{folder}.jpg"
        subprocess.run([
            "ffmpeg", "-y", "-v", "error",
            "-i", str(tiles[0]), "-i", str(tiles[1]), "-i", str(tiles[2]), "-i", str(tiles[3]),
            "-filter_complex", "hstack=inputs=4",
            "-q:v", "2", str(row_path),
        ], check=True)
        strips.append(row_path)

    for part, chunk in [(1, strips[:5]), (2, strips[5:])]:
        cmd = ["ffmpeg", "-y", "-v", "error"]
        for r in chunk:
            cmd += ["-i", str(r)]
        cmd += ["-filter_complex", f"vstack=inputs={len(chunk)}", "-q:v", "2", str(PREVIEW_DIR / f"shiba_keyed_sheet_{part}.jpg")]
        subprocess.run(cmd, check=True)

    # Also copy full 10-row showcase sheet into out/ for easy user viewing
    out_showcase = ROOT / "out" / "shiba_animations_sheet.jpg"
    subprocess.run([
        "ffmpeg", "-y", "-v", "error",
        "-i", str(PREVIEW_DIR / "shiba_keyed_sheet_1.jpg"),
        "-i", str(PREVIEW_DIR / "shiba_keyed_sheet_2.jpg"),
        "-filter_complex", "hstack=inputs=2",
        "-q:v", "2", str(out_showcase),
    ], check=True)
    print(f"DONE_KEYING_ALL_10 -> {out_showcase}")


if __name__ == "__main__":
    main()
