#!/usr/bin/env bash
# usage: sheet.sh <mp4> <prefix> [step=15]  -> out/sy01-otoshi/<prefix>_N.jpg (8x2 tiles, 16 frames each)
cd "$(dirname "$0")/../.."
step=${3:-15}
rm -f out/sy01-otoshi/$2_*.jpg
ffmpeg -y -v error -i "$1" -vf "select='not(mod(n,$step))',scale=240:-1,tile=8x2" -vsync 0 out/sy01-otoshi/$2_%d.jpg
ls out/sy01-otoshi/$2_*.jpg
