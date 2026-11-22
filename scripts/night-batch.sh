#!/usr/bin/env bash
# Giao "mẻ đêm" cho Devin Cloud: máy ảo của Devin tự clone repo, làm theo briefs/night-batch.md,
# đẩy kết quả lên GitHub. Chạy xong lệnh này là tắt máy được — phiên chạy tiếp trên máy ảo.
# Cần: còn quota tuần Devin (hoặc credit nạp thêm) + Devin đã được cấp quyền GitHub cho repo.
#   ./scripts/night-batch.sh                         # Claude Opus 5.5 High, nhánh main
#   MODEL=claude-fable-5-2-high ./scripts/night-batch.sh
#   BRANCH=night/2026-11-22 PRE=briefs/pre-task-rerender.md ./scripts/night-batch.sh   # nhánh có sẵn + việc làm trước
set -euo pipefail
cd "$(dirname "$0")/.."
MODEL="${MODEL:-claude-opus-5-5-high}"
BRANCH="${BRANCH:-main}"
REPO="https://github.com/DuongStark/Langoo-TikTok-Studio.git"
PRE_TEXT=""
if [ -n "${PRE:-}" ]; then
  PRE_TEXT="FIRST do this pre-task, then continue with the brief:

$(cat "$PRE")

"
fi
PROMPT="Clone ${REPO}, check out branch ${BRANCH}, cd into it. Today's date: $(date +%F).

${PRE_TEXT}Then follow briefs/night-batch.md exactly. The brief follows:

$(cat briefs/night-batch.md)"
exec "$HOME/.local/bin/devin" --cloud --model "$MODEL" -p "$PROMPT"
