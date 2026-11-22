#!/usr/bin/env bash
# Cài 1 lần (máy mới hoặc máy ảo đám mây). Hai venv nằm ngoài repo (ổ NTFS không giữ được symlink của venv):
#   ~/.venvs/langoo-whisper  — numpy + faster-whisper (studio.py: trộn audio, nghe lại, QA)
#   ~/.venvs/langoo-vieneu   — VieNeu-TTS (giọng Pô, chạy trên CPU; lần đầu tải model ~1 GB)
set -euo pipefail
cd "$(dirname "$0")/.."

# Gói hệ thống: ffmpeg + font Nhật (Noto CJK) + font Việt — Remotion lấy font Nhật từ hệ thống.
if command -v apt-get >/dev/null 2>&1; then
  SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO="sudo"
  # Node.js ≥ 18 cho Remotion (Ubuntu 22.04 chỉ có Node 12 trong apt)
  if ! command -v node >/dev/null 2>&1 || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 18 ]; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | $SUDO -E bash - >/dev/null
    $SUDO apt-get install -y -qq nodejs
  fi
  need=()
  command -v ffmpeg >/dev/null 2>&1 || need+=(ffmpeg)
  python3 -c "import ensurepip" >/dev/null 2>&1 || need+=("python3-venv")
  # thư viện hệ thống cho trình duyệt headless của Remotion (máy mới thường thiếu)
  need+=(libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2 libpango-1.0-0 libcairo2)
  fc-list 2>/dev/null | grep -q "Noto Serif CJK JP" || need+=(fonts-noto-cjk fonts-noto-cjk-extra)
  fc-list 2>/dev/null | grep -q "Noto Sans:" || need+=(fonts-noto-core)
  if [ ${#need[@]} -gt 0 ]; then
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
