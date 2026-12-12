#!/usr/bin/env bash
# usage: episodes/sy05-gaman/gen_art.sh <name>[:M] ...   (:M = magenta key background)
# Generates raw art for sy05-gaman with the Codex CLI image tool into public/episodes/sy05-gaman/art/raw/.
CX="/c/Program Files/WindowsApps/OpenAI.Codex_26.1120.6357.0_x64__2p2nqsd0c76g0/app/resources/codex.exe"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
PY="$HOME/.venvs/langoo-whisper/Scripts/python.exe"
cd "$ROOT/public/episodes/sy05-gaman/art/raw" || exit 1
for spec in "$@"; do
  name="${spec%%:*}"; key=""; [ "$spec" != "$name" ] && key="${spec##*:}"
  out="${OUTNAME:-$name}"
  desc=$("$PY" "$ROOT/episodes/sy05-gaman/art_prompt.py" "$name" "$key")
  echo "=== $name -> $out.png $(date +%T)"
  "$CX" exec --skip-git-repo-check --sandbox workspace-write "Use your image generation tool to create one image: $desc Save it as $out.png in the current directory. Then reply with only the saved file path." 2>&1 | tail -12
  ls -la "$out.png" 2>&1
done
