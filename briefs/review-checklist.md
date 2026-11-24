# Cross-review checklist (run as a separate pass, with fresh eyes)

Nobody will look at these episodes before the owner does, so the review must be real. Do it **after** a batch of 2–3 episodes is rendered and **before** delivering it. If you can start a separate reviewer (a child session / subagent with fresh context, ideally a different model), give it this file plus the episode folders and let it report; otherwise do the pass yourself, re-reading every file from disk as if someone else wrote it. Never review from memory of what you intended.

For each episode, open `script.json`, `out/<id>/sheet.jpg`, `out/<id>/post.md` and check:

## A. Japanese accuracy (blocking)
- Reading (kana), meaning and usage confirmed in **two** sources (e.g. jisho.org + Wiktionary/Weblio). `ja.text` kana matches the kanji shown.
- Example sentence is something a Japanese speaker would really say, at the right politeness level for the scene.
- `giai-ma-han-tu`: the Hán Việt reading is correct AND the Vietnamese word it collides with is a real, common word with the meaning claimed.
- No overclaim ("never", "always", "Japanese people don't…"). Nuance and exceptions are in `post.pinnedComment`.

## B. Can a beginner follow it? (blocking)
- Read only the on-screen text in order, then only Pô's lines in order: each alone must tell the story.
- One new thing per beat. The hook card (≤ 11 words) makes sense without the voice.
- Every Vietnamese meaning shown is spoken verbatim. No Japanese appears before the viewer is told what it is about.
- Nothing mentions a day number.

## C. The owner's voice (rewrite if any fails) — PLAYBOOK §5, samples in `giong-van/giong-van-cua-chu-kenh.md`
- Read every Pô line aloud with eyes closed: each one must be a complete, natural spoken Vietnamese sentence that makes sense without the screen (subject, connectors). No clipped quips, no lead-ins that only wait for the Japanese ("Bạn đáp vầy.").
- Japanese sits inside the sentence via `{ja}`, followed by its meaning ("…, nghĩa là ‘…’").
- Pô explains like a friend teaching: literal meaning / word parts, plus one tip the viewer can reuse.
- The situation is concrete and plausible; Pô only "reads the Hán Việt" of a word he can SEE.
- Humour is a full sentence at the end of an idea, tied to food / laziness / embarrassment.
- Variety across the set: do not reuse the same story skeleton or punchline again and again.

## D. Picture and sound
- `SANG-TAO.md`: the episode has its own visual idea, tied to its words, across hook and body; it cannot be confused with the last three rows of the ledger.
- `sheet.jpg`: no clipped, overlapping or tiny text; photo (if any) is relevant, clear, no identifiable faces, credit recorded in `media.json`.
- `verify` flags handled per the brief; Japanese clips flagged twice in a row are listed for the owner.
- `./scripts/studio plan`: the teaser really describes the next episode of the same series.

## Scoring and action
Give each episode 1–10 for **accuracy**, **clarity**, **fun**.
- Any score < 7: fix the script and re-run `studio all` (once). Re-score.
- Still < 7 after one rewrite: keep it, but mark it `CẦN NGƯỜI XEM` in the report with the reason. Do not silently drop or silently ship.
- Put the three scores and a one-line reviewer note per episode in the report table.
