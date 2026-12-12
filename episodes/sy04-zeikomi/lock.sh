#!/usr/bin/env bash
# Same lock protocol as scripts/with_lock.sh (mkdir $TMP/langoo-<name>.lock), but polls every second:
# with six agents the 5-second poll of the shared script starved this episode for an hour.
name="$1"; shift
lock="${TMPDIR:-/tmp}/langoo-$name.lock"
while ! mkdir "$lock" 2>/dev/null; do
  if [ -n "$(find "$lock" -maxdepth 0 -mmin +40 2>/dev/null)" ]; then rmdir "$lock" 2>/dev/null; continue; fi
  sleep 1
done
trap 'rmdir "$lock" 2>/dev/null' EXIT
"$@"
