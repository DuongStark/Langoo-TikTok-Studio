"""Đo hook motion của một mp4 bằng đúng công thức của `studio qa` (không cần render cả tập).
usage: python scripts/hook_motion.py <file.mp4>   → in % điểm ảnh đổi mỗi 0,2s trong 2 giây đầu + từng bước"""
import subprocess, sys
import numpy as np

W, H, STEP, WIN = 54, 96, 5, 2
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", f"fps={STEP},scale={W}:{H},format=gray", "-f", "rawvideo", "-"],
                     capture_output=True).stdout
fr = np.frombuffer(raw, dtype=np.uint8).reshape(-1, H, W).astype(np.int16)
change = (np.abs(np.diff(fr, axis=0)) > 12).mean(axis=(1, 2))[: WIN * STEP] * 100
print("moi buoc 0.2s:", " ".join(f"{c:.0f}" for c in change))
print(f"hook motion: {change.mean():.1f}%  (can >= 40)")
