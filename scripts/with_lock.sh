#!/usr/bin/env bash
# Chạy một lệnh nặng khi không agent nào khác đang dùng cùng tài nguyên.
# usage: scripts/with_lock.sh <gpu|render> <lệnh...>   (khóa = thư mục trong $TMP; khóa cũ hơn 40 phút coi như chết)
name="$1"; shift
lock="${TMPDIR:-/tmp}/langoo-$name.lock"
while ! mkdir "$lock" 2>/dev/null; do
  if [ -n "$(find "$lock" -maxdepth 0 -mmin +40 2>/dev/null)" ]; then rmdir "$lock" 2>/dev/null; continue; fi
  sleep 5
done
trap 'rmdir "$lock" 2>/dev/null' EXIT
"$@"
