#!/usr/bin/env bash
# Cài 1 lần (máy mới hoặc máy ảo đám mây). Hai venv nằm ngoài repo (ổ NTFS không giữ được symlink của venv):
#   ~/.venvs/langoo-whisper  — numpy + faster-whisper (studio.py: trộn audio, nghe lại, QA)
#   ~/.venvs/langoo-vieneu   — VieNeu-TTS (giọng Pô, chạy trên CPU; lần đầu tải model ~1 GB)
set -euo pipefail
cd "$(dirname "$0")/.."

# Gói hệ thống: ffmpeg + font Nhật (Noto CJK) + font Việt — Remotion lấy font Nhật từ hệ thống.
if command -v apt-get >/dev/null 2>&1; then
  need=()
  command -v ffmpeg >/dev/null 2>&1 || need+=(ffmpeg)
  fc-list 2>/dev/null | grep -q "Noto Serif CJK JP" || need+=(fonts-noto-cjk fonts-noto-cjk-extra)
  fc-list 2>/dev/null | grep -q "Noto Sans:" || need+=(fonts-noto-core)
  if [ ${#need[@]} -gt 0 ]; then
    SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO="sudo"
    $SUDO apt-get update -qq && $SUDO apt-get install -y -qq "${need[@]}"
    fc-cache -f >/dev/null 2>&1 || true
  fi
fi

python3 -m venv "$HOME/.venvs/langoo-whisper"
"$HOME/.venvs/langoo-whisper/bin/pip" install -q --upgrade pip
"$HOME/.venvs/langoo-whisper/bin/pip" install -q faster-whisper numpy
python3 -m venv "$HOME/.venvs/langoo-vieneu"
"$HOME/.venvs/langoo-vieneu/bin/pip" install -q --upgrade pip
"$HOME/.venvs/langoo-vieneu/bin/pip" install -q vieneu
npm install
echo "✓ Xong. Thử: ./scripts/studio lint d01-benkyou"
