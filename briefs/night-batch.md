# Night batch — produce a week of "Nhật ký Pô" episodes unattended

You are running alone on a cloud VM overnight. The owner is asleep and will review everything in the morning. Nothing you make gets posted automatically, so prefer *fewer, correct* episodes over many sloppy ones.

## 0. Read first (mandatory)

`AGENTS.md` (technical SOP, `script.json` format, what each `studio` command blocks on) and `PLAYBOOK.md` (who Pô is, the three series, writing rules, Japanese-accuracy rules). Study `episodes/d01-benkyou`, `d02-anata`, `d03-mikkabouzu` — they are the quality bar. All numbers live in `studio.config.json`; do not change limits there.

## 1. Setup (once)

```bash
./scripts/setup.sh          # apt fonts + ffmpeg, two Python venvs, npm install (first run downloads ~3 GB of models)
./scripts/studio plan       # shows which day/series slots are missing
```

Sanity check before writing anything new: `./scripts/studio build d01-benkyou && ./scripts/studio render d01-benkyou && ./scripts/studio qa d01-benkyou` must pass. If it does not, fix the environment (not the episode) and write what you changed in the report.

## 2. Goal

Fill the posting schedule **in day order**, 2 episodes per day (the daily series `giai-ma-han-tu` + that day's alternating series — `./scripts/studio plan` shows exactly which slots are missing). Start at the first missing slot.

**Keep going until day 21 is complete, or until quota/time is about to run out — whichever comes first.** Finishing an earlier target (e.g. "day 14") is NOT a reason to stop. If day 21 is done and quota remains, continue to day 28. Only stop starting new episodes when you estimate less than ~30 minutes of quota/time remain; then deliver.

## 3. For each episode

1. **Topic.** Take it from the series' list in PLAYBOOK §10 (or an equally strong one), never reuse a word already used in `episodes/`. One idea per episode, plus a second content turn on the same idea (PLAYBOOK §3).
2. **Verify the Japanese before writing.** Reading (kana), meaning, typical usage, and for `giai-ma-han-tu` the Hán Việt reading and the real Vietnamese word it collides with. Use at least one dictionary source (e.g. jisho.org, Wiktionary) and put the source URL in the report. If you are not sure a claim is true, pick another topic. No exaggeration for the hook; nuance goes in `post.pinnedComment`.
3. **Write `episodes/dNN-<slug>/script.json`** (NN = day, zero-padded; two episodes share a day number). Rules that lint enforces are in AGENTS.md; the ones it cannot enforce:
   - Pô speaks first person ("tớ"), short spoken sentences, a bit lazy/greedy/self-mocking, never lecturing, never advertising.
   - Every Vietnamese meaning shown on screen is also **spoken verbatim** by Pô right after the Japanese voice.
   - Any Japanese inside a Vietnamese line needs a `tts` field with Vietnamese phonetics (`a na ta`, `xan`, `su mi ma xen`); numbers spelled out (`Ngày bốn`).
   - Do not chase a duration: 28–40 s is fine as long as every beat is easy to follow (PLAYBOOK §3b). Never mention a day number on screen or in speech; `day` is only the posting slot. `teaser` = "TẬP SAU ▸ …" announcing the next episode **of the same series**. Decide the next topic of that series before writing the teaser, and actually make that episode in this run if possible.
   - Where a real picture makes the situation instantly clear, add one `photo` scene (AGENTS §4b: `studio media`, look at the candidate sheet, pick a relevant clear image without identifiable faces). At most one per episode; skip it if the search gives nothing good. No memes or film stills from the web.
   - CTA line mentions `langoo.org` and one real thing Pô did there ("lưu vào thẻ ôn"). Do not invent site features.
4. **Run `./scripts/studio all <id>`** and fix whatever it blocks on.
5. **Voice retries.** If `verify` flags a Vietnamese line (`⚠ … NGHE LẠI BẰNG TAI`), delete that clip (`episodes/<id>/voice/vi_<beat>_*.wav`) and rerun `./scripts/studio voice <id> && ./scripts/studio all <id>` — VieNeu samples differently each time. Max 3 retries per line; if it still flags, rewrite the line more simply (shorter words, fewer loanwords) once, then accept and list it in the report.
6. **Look at `out/<id>/sheet.jpg` and `frame0.jpg`.** Text cut off, overlapping, unreadable → fix the script (shorter strings) and rerun.

## 3b. Cross-review every batch (mandatory)

Before delivering each batch of 2–3 episodes, run the separate review pass described in `briefs/review-checklist.md` and act on it. The owner cannot check anything until the run is over, so this pass is the only quality gate. Include the scores and reviewer notes in the report.

## 4. Before delivering the last batch

Run `./scripts/studio plan`. It prints the teaser chain per series: check each teaser really describes the next episode of that series. The last episode of each series may point to a future day you did not make — list those in the report with the planned topic, so the next run can make exactly that episode. Every other teaser warning must be fixed (edit the teaser, rebuild + render that episode).

## 5. Deliver (do this incrementally — after every 2–3 finished episodes, not only at the end)

- Commit `episodes/<id>/` (script.json, timeline.json, voice/) and `public/episodes/<id>/audio.m4a` to branch `night/<YYYY-MM-DD>` and push.
- Create (or update) a GitHub **pre-release** `night-<YYYY-MM-DD>` and upload, per episode: `<id>.mp4`, `<id>.post.md` (copy of `out/<id>/post.md`), `<id>.sheet.jpg`.
- Open (or update) one pull request into `main` titled `Nhật ký Pô — đêm <YYYY-MM-DD>` whose description is the report below, **written in Vietnamese** for the owner.

## 6. Report (PR description, Vietnamese)

1. Table: ngày · series · id · từ · thời lượng · lint/verify/qa · cờ cần người kiểm.
2. For every episode: the dictionary source URL(s) and any claim you were less than sure about.
3. Every line still flagged by `verify`, with what Whisper heard.
4. What failed or was skipped, and why. Environment changes you had to make.

## 7. Never

- Post anything to TikTok or any social network.
- Change `studio.config.json` limits, episodes that already exist on `main`, `src/` layout, or the voice provider.
- Use voice clones of real people/characters, or VOICEVOX speakers other than 2 and 13.
- Force-push, rewrite `main`, or commit secrets.
