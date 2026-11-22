## Pre-task: re-render the 14 existing episodes (no script changes)

Branch `night/2026-11-22` already contains 14 episodes (`episodes/d01-*` … `d07-*`). Their scripts were just updated by the owner's reviewer: no day counter, calmer pacing, three photo scenes. Their `timeline.json` and `audio.m4a` are already built and committed; only the videos in the release are stale.

1. Work on the **existing** branch `night/2026-11-22`, the existing PR #1 and the existing pre-release `night-2026-11-22`. Do not create a new branch, PR or release for anything in this run (wherever the brief says `night/<date>`, it means this branch and this release).
2. After `./scripts/setup.sh`, for each of the 14 episodes run, in order: `./scripts/studio verify <id>`, `render <id>`, `qa <id>`, `post <id>`. Do **not** edit their `script.json`. `verify` writes `episodes/<id>/voice/heard.json` (a cache of what Whisper heard) — commit those files.
3. Upload for all 14, replacing existing assets (`gh release upload … --clobber`): `<id>.mp4`, `<id>.post.md`, `<id>.sheet.jpg`. The three episodes `d01-benkyou`, `d02-anata`, `d03-mikkabouzu` are not in the release yet — add them.
4. If `verify` flags a Vietnamese line, apply the brief's voice-retry rule (regenerating a clip is allowed, then rebuild + render that episode; rewriting a line of these 14 is not allowed — list it in the report instead).
5. Push, then continue with the brief (days 8–14). The next planned topic of each series is already teased by its last episode: 人間 “nhân gian” (Giải Mã Hán Tự), よろしくお願いします (Nói Như Người Nhật), 積ん読 (Gói Gọn Một Từ).
6. At the end, rewrite the PR #1 description so it covers all episodes (these 14 + the new ones) and does not present day numbers as something shown in the videos.
