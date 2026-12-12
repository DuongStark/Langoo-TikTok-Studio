#!/usr/bin/env bash
# usage: gen_art.sh <name> <size hint> <description>   — one Codex image-generation call, saved as art/<name>.png
CX="/c/Program Files/WindowsApps/OpenAI.Codex_26.1120.6357.0_x64__2p2nqsd0c76g0/app/resources/codex.exe"
ROOT="C:/Users/PC/Desktop/code/Langoo-TikTok-Studio"
STYLE="hand-drawn indie gouache illustration, warm muted palette, visible brush and paper texture, slightly wobbly dark-brown ink outlines, soft cozy lighting, Japanese setting"
name="$1"; size="$2"; desc="$3"
cd "$(dirname "$0")/../../public/episodes/sy03-hangaku/art" || exit 1
"$CX" exec --skip-git-repo-check --sandbox workspace-write "Use your image generation tool to create one image ($size). Style: $STYLE. First look at these two reference images to match their art style, line weight and palette: $ROOT/out/carousel-01-tu-choi-kheo/art/art-01.jpg and $ROOT/public/episodes/hd03-dango/art/bg-yatai.png. Subject: $desc Strict rules: no cat, no animals, no people's faces, absolutely no text, letters, numbers, kanji or logos anywhere (labels and signs must be blank colour patches). Save it as $name.png in the current directory. Then reply with only the saved file path." > "../gen-$name.log" 2>&1
ls -la "$name.png" 2>&1 | tail -1
