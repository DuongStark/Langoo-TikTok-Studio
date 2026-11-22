#!/usr/bin/env bash
# Giao "mẻ đêm" cho Devin Cloud: máy ảo của Devin tự clone repo, làm theo briefs/night-batch.md,
# đẩy kết quả lên GitHub. Chạy xong lệnh này là tắt máy được — phiên chạy tiếp trên máy ảo.
# Cần: còn quota tuần Devin (hoặc credit nạp thêm) + Devin đã được cấp quyền GitHub cho repo.
#   ./scripts/night-batch.sh                       # mặc định Claude Opus 5.5 High
#   MODEL=claude-fable-5-2-high ./scripts/night-batch.sh
set -euo pipefail
cd "$(dirname "$0")/.."
MODEL="${MODEL:-claude-opus-5-5-high}"
REPO="https://github.com/DuongStark/Langoo-TikTok-Studio.git"
PROMPT="Clone ${REPO} (branch main), cd into it, then follow briefs/night-batch.md exactly. Today's date for branch and release names: $(date +%F). The brief follows:

$(cat briefs/night-batch.md)"
exec "$HOME/.local/bin/devin" --cloud --model "$MODEL" -p "$PROMPT"
