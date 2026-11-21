#!/usr/bin/env bash
set -euo pipefail

EP_JSON="${1:?Usage: ./scripts/render-episode.sh episodes/<ep>/episode.json}"
STUDIO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$STUDIO_ROOT"

# 1. Anti-AI-Slop script lint gate
node scripts/lint-script.mjs "$EP_JSON"

EP_ID=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$EP_JSON','utf8')).id)")
TEMPLATE=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$EP_JSON','utf8')).template || 'LangooEpisode')")
OUT_MP4="$STUDIO_ROOT/out/${EP_ID}.mp4"
PROPS_FILE="/tmp/remotion_props_${EP_ID}.json"

if [ "$TEMPLATE" = "LangooQuiz" ]; then
  node -e "const q=JSON.parse(require('fs').readFileSync('$EP_JSON','utf8')); require('fs').writeFileSync('$PROPS_FILE', JSON.stringify({quiz: q}));"
elif [ "$TEMPLATE" = "LangooCompare" ]; then
  node -e "const c=JSON.parse(require('fs').readFileSync('$EP_JSON','utf8')); require('fs').writeFileSync('$PROPS_FILE', JSON.stringify({compare: c}));"
else
  node -e "const ep=JSON.parse(require('fs').readFileSync('$EP_JSON','utf8')); require('fs').writeFileSync('$PROPS_FILE', JSON.stringify({episode: ep}));"
fi

# 2. Render with Remotion
npx remotion render src/index.ts "$TEMPLATE" "$OUT_MP4" --props="$PROPS_FILE"

# 3. QA ffprobe check
echo ""
echo "=== QA Verification ($TEMPLATE): $OUT_MP4 ==="
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,r_frame_rate -of default=noprint_wrappers=1 "$OUT_MP4"

# 4. Auto-upload to Public Google Drive if remote configured
if command -v rclone >/dev/null 2>&1 && rclone listremotes 2>/dev/null | grep -q "^gdrive:"; then
  echo ""
  echo "=== Auto-uploading to Google Drive (gdrive:Langoo-TikTok-Videos) ==="
  rclone copy "$OUT_MP4" "gdrive:Langoo-TikTok-Videos" --progress || true
  FILE_LINK=$(rclone link "gdrive:Langoo-TikTok-Videos/${EP_ID}.mp4" 2>/dev/null || true)
  if [ -n "$FILE_LINK" ]; then
    echo "✓ Public Direct Link: $FILE_LINK"
  fi
fi

