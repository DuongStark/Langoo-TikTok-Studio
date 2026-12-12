#!/usr/bin/env bash
# usage: gen_art.sh <name> "<description>"   -> public/episodes/sy01-otoshi/art/raw/<name>.png (Codex image generation)
CX="/c/Program Files/WindowsApps/OpenAI.Codex_26.1120.6357.0_x64__2p2nqsd0c76g0/app/resources/codex.exe"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
STYLE="Style: hand-drawn indie gouache illustration, warm muted palette, visible brush and paper texture, slightly wobbly dark-brown ink outlines, soft cozy lighting, Japanese setting. Match the style of the reference images C:/Users/PC/Desktop/code/Langoo-TikTok-Studio/out/carousel-01-tu-choi-kheo/art/art-01.jpg and C:/Users/PC/Desktop/code/Langoo-TikTok-Studio/public/episodes/hd03-dango/art/bg-yatai.png (look at them first). Absolutely no cat, no animals, no faces, no text, no letters, no numbers, no kanji, no logos anywhere."
cd "$ROOT/public/episodes/sy01-otoshi/art/raw" || exit 1
"$CX" exec --skip-git-repo-check --sandbox workspace-write "Use your image generation tool to create one image: $2 $STYLE Save it as $1.png in the current directory. Then reply with only the saved file path." > "$1.log" 2>&1
ls -la "$1.png"
