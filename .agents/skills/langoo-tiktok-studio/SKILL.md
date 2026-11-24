---
name: langoo-tiktok-studio
description: Use whenever planning, scripting or rendering TikTok/Reels videos for Langoo (langoo.org) starring mascot Mèo Pô — the "Nhật ký Pô" diary series. One script.json in, one video + post kit out, via ./scripts/studio in /media/duongstark/Du lieu/code/Langoo-TikTok-Studio.
---

# Langoo × Pô — “Nhật ký Pô” (studio v4)

Read these files in the studio root before writing anything; this skill only orients you.

- `NHAT-KY.md` — work log: current state, what is unfinished, owner decisions. Read it first.
- `SANG-TAO.md` — creative brief the owner asked for: lively, effect-rich, inventive videos, a different idea for every episode, plus the ledger of what past episodes already used. Read before ideating.
- `AGENTS.md` — technical SOP: `script.json` reference (stages, beats, moods), the `studio` commands and what each one blocks on.
- `PLAYBOOK.md` — who Pô is, episode structure, the four formats, writing rules, Japanese-accuracy rules, how videos send people to langoo.org, how to read metrics.

## The whole workflow

1. Run `./scripts/studio plan` to see which day/series slot is missing (2 videos per day: the daily series plus one of two alternating series — PLAYBOOK §4). Pick that day number (`dNN-<slug>`) and series.
2. Find this episode's own visual idea by following `SANG-TAO.md` (story → visible action → three real directions → check the ledger → choose), spread it across hook, body and ending, and record it in the script's `creative` block. Earlier scripts are schema references, not scenes to copy. Write `episodes/<id>/script.json`. Pô speaks in first person (“tớ”); every beat has a `say`; Japanese for VOICEVOX is kana only; any Vietnamese meaning shown on screen must also be spoken verbatim by Pô.
3. Run `./scripts/studio all <id>` and fix whatever it blocks on. Never hand-edit `timeline.json`.
4. Open `out/<id>/sheet.jpg` and `out/<id>/frame0.jpg` and look at them. Review the creative choice in the rendered scene. For sound, listen to the scene. Relay every `⚠` to the user — especially Japanese clips the machine could not confirm.
5. Deliver `out/<id>/<id>.mp4` plus `out/<id>/post.md`. Do not upload or post unless asked.
6. Add the episode to the ledger in `SANG-TAO.md`. Before reporting done, update `NHAT-KY.md` (current state + a dated entry at the top of the history). Same rule for any change to code, config, voice, scripts or docs.

## Non-negotiables

- Every number lives in `studio.config.json`. Change limits there, never in docs or code.
- Do not exaggerate Japanese usage for a hook; nuance goes in the pinned comment.
- Only claim langoo.org features that exist.
- Legacy v3 templates and scripts are for re-rendering ep01–ep03 only.
