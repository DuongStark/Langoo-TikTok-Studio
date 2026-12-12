#!/usr/bin/env bash
# Dựng studio trên runtime Colab (Ubuntu 24.04, chạy bằng root) — dùng cho các tập Cún Lu.
# Từ máy chính: colab new -s lu --gpu T4 → ssh colab-lu 'git init -q --bare /content/studio.git && git -C /content/studio.git symbolic-ref HEAD refs/heads/main'
#               git push colab main → ssh colab-lu 'git clone -q /content/studio.git /content/studio && bash /content/studio/scripts/colab_setup.sh'
# Python 3.13 mặc định của Colab thiếu ensurepip nên venv tạo bằng python3.12.
set -euo pipefail
cd "$(dirname "$0")/.."
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq ffmpeg python3-venv libnss3 libatk1.0-0t64 libatk-bridge2.0-0t64 libcups2t64 libxkbcommon0 \
  libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2t64 libpango-1.0-0 libcairo2 \
  fonts-noto-cjk fonts-noto-cjk-extra fonts-noto-core fonts-noto-color-emoji
fc-cache -f >/dev/null
npm install --no-audit --no-fund
for v in whisper vieneu f5; do
  [ -x ~/.venvs/langoo-$v/bin/python ] || python3.12 -m venv ~/.venvs/langoo-$v
  ~/.venvs/langoo-$v/bin/pip install -q -U pip
done
~/.venvs/langoo-whisper/bin/pip install -q faster-whisper numpy edge-tts nvidia-cublas-cu12 "nvidia-cudnn-cu12==9.*"
LIBS=$(~/.venvs/langoo-whisper/bin/python -c "import nvidia.cublas.lib as a,nvidia.cudnn.lib as b;print(list(a.__path__)[0]+':'+list(b.__path__)[0])")
# Whisper chạy GPU: trước mỗi lệnh studio gõ `. /content/lu_env.sh`
printf 'export LD_LIBRARY_PATH=%s:${LD_LIBRARY_PATH:-}
export LANGOO_WHISPER_DEVICE=cuda
' "$LIBS" > /content/lu_env.sh
~/.venvs/langoo-vieneu/bin/pip install -q vieneu
~/.venvs/langoo-f5/bin/pip install -q f5-tts soundfile huggingface_hub
echo "✓ Xong. Thử: ./scripts/studio lint en01-pretty-petty"
