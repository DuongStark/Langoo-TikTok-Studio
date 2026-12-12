#!/usr/bin/env bash
# usage: gen_art.sh <name> "<description>"  — one Codex image-generation call, saves public/episodes/sy02-anzan/art/raw/<name>.png
CX="/c/Program Files/WindowsApps/OpenAI.Codex_26.1120.6357.0_x64__2p2nqsd0c76g0/app/resources/codex.exe"
ROOT="/c/Users/PC/Desktop/code/Langoo-TikTok-Studio"
STYLE="hand-drawn indie gouache illustration, warm muted palette, visible brush and paper texture, slightly wobbly dark-brown ink outlines, soft cozy lighting, Japanese setting"
REF="To match the style you may look at the reference images C:/Users/PC/Desktop/code/Langoo-TikTok-Studio/out/carousel-01-tu-choi-kheo/art/art-01.jpg and C:/Users/PC/Desktop/code/Langoo-TikTok-Studio/public/episodes/hd03-dango/art/bg-yatai.png."
cd "$ROOT/public/episodes/sy02-anzan/art/raw" || exit 1
"$CX" exec --skip-git-repo-check --sandbox workspace-write "Use your image generation tool to create one image: $2 Style: $STYLE. Absolutely no text, letters, numbers, kanji or logos anywhere; no people's faces; no cats or other animal characters. $REF Save it as $1.png in the current directory. Then reply with only the saved file path." > "$1.log" 2>&1
echo "done $1 $(ls -la $1.png 2>&1 | tail -1)"
