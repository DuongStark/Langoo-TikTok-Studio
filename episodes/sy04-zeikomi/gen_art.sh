#!/usr/bin/env bash
# usage: gen_art.sh <name> [more names]
# Generates public/episodes/sy04-zeikomi/art/raw/<name>.png with Codex image generation (prompts in art_prompts.tsv).
ROOT="/c/Users/PC/Desktop/code/Langoo-TikTok-Studio"
CX="/c/Program Files/WindowsApps/OpenAI.Codex_26.1120.6357.0_x64__2p2nqsd0c76g0/app/resources/codex.exe"
STYLE="hand-drawn indie gouache illustration, warm muted palette, visible brush and paper texture, slightly wobbly dark-brown ink outlines, soft cozy lighting, Japanese setting"
REF="To match the art style, first look at these two reference images: C:/Users/PC/Desktop/code/Langoo-TikTok-Studio/out/carousel-01-tu-choi-kheo/art/art-01.jpg and C:/Users/PC/Desktop/code/Langoo-TikTok-Studio/public/episodes/hd03-dango/art/bg-yatai.png."
mkdir -p "$ROOT/public/episodes/sy04-zeikomi/art/raw"
cd "$ROOT/public/episodes/sy04-zeikomi/art/raw" || exit 1
for name in "$@"; do
  desc="$(awk -F"\t" -v n="$name" '$1==n{print $2}' "$ROOT/episodes/sy04-zeikomi/art_prompts.tsv")"
  if [ -z "$desc" ]; then echo "no prompt for $name"; continue; fi
  "$CX" exec --skip-git-repo-check --sandbox workspace-write "$REF Use your image generation tool to create one image: $desc. Style: $STYLE. Save it as $name.png in the current directory. Then reply with only the saved file path." > "$name.log" 2>&1 < /dev/null
  echo "$name done: $(ls -la "$name.png" 2>&1 | tail -1)"
done
