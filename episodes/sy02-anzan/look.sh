#!/usr/bin/env bash
# usage: look.sh <mp4> <every-n-frames> <prefix>  → <prefix>-N.jpg sheets of 8x3 frames (frame number burnt in by position)
ffmpeg -v error -y -i "$1" -vf "select='not(mod(n,$2))',scale=240:-1,tile=8x3" -vsync 0 "$3-%d.jpg"
