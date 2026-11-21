---
name: langoo-tiktok-studio
description: Use this skill whenever planning, scripting, generating voiceover, or rendering TikTok/Reels videos for Langoo (langoo.org) starring mascot Mèo Pô. Enforces Anti-AI-Slop script standards, SaydiVoice cloned voice + native Japanese voiceover, Remotion 3D flashcard & spring motion rendering, and 10-point retention QA inside /media/duongstark/Du lieu/code/Langoo-TikTok-Studio.
---

# Langoo × Pô — TikTok Production Studio Skill

## Workspace & Assets
- **Studio Root (outside BE repo):** `/media/duongstark/Du lieu/code/Langoo-TikTok-Studio`
- **Playbook Reference:** `/media/duongstark/Du lieu/code/Langoo-TikTok-Studio/PLAYBOOK.md`
- **Transparent Pô Stickers (`520x520` zero-flicker RGBA WebP sequences + `.webm` for web):**
  - Remotion uses `public/po_frames/<emotion>/f_%04d.webp` via `<Img>` (NEVER `<Video>` VP9+Alpha `.webm` inside Remotion — headless Chromium randomly drops the VP9 alpha plane on seeks causing black-box flashes!).
  - Web frontend (`langoo.org`) can use `public/po/*.webm`.
  - `01_idle_drool.webm` — Sleepy drooling idle
  - `02_wave_hello.webm` — Friendly waving
  - `03_wake_up_hook.webm` — Comical jump shock (best for 0–2s Hooks)
  - `04_point_explain.webm` — Goofy professor pointing upper-right (Kanji/value breakdown)
  - `05_thinking_confused.webm` — Wide-eyed confused stare (quiz/trap questions)
  - `06_eureka_excited.webm` — Sparkling star eyes (word reveal / aha moment)
  - `07_happy_celebrate.webm` — Both paws celebrating
  - `08_cta_logo_outro.webm` — Patting Langoo infinity logo patch on belly (Stealth CTA)
- **Voices (SaydiVoice MCP):**
  - Primary Vietnamese cloned voice: `vc_5abead58e00ea85acb401c7609b804a9` (`Giọng của tôi 1`, model `tts-1-hd`, format `wav`, **`speed: 1.0` natural cadence — NEVER double-speed with `atempo`!**). **Domain phonetic rule:** Display `langoo.org` on screen, but in Vietnamese TTS `text` ALWAYS write **`"lan gu chấm o rờ gờ"`** (never `"langoo.org"` or `"langoo chấm org"`, otherwise Vietnamese TTS mangles `org` into `"ooosooc"`).
  - Native Japanese Duo (FREE via VOICEVOX in `build-episode-audio.py` — zero SaydiVoice quota spent!): **Turn 1: Shikoku Metan (`speaker: 2`, anime female, `tempo: 0.88`) → `0.65s` gap → Turn 2: Aoyama Ryusei (`speaker: 13`, warm anime male, `tempo: 0.88`) → `0.65s` absorption pause (`gap_after: 0.65`)**. Use `"voicevox_duo": {"text": "...", "speakers": [2, 13], "tempo": 0.88, "gap": 0.65}` with `"gain_db": 2.5`. Keep on-screen labels natural (never write `(Đọc 2 lần)` on screen) and remind user to include caption credit `VOICEVOX:四国めたん・青山龍星`.
- **Visual & Motion Standard (v3 Illustrated Notebook — `src/components/NotebookTheme.tsx`):**
  - All 3 templates (`LangooEpisode`, `LangooQuiz`, `LangooCompare`) share the unified **Illustrated Notebook** system matching Mèo Pô's hand-drawn ink lines (`#301C12` `3.5–4px` borders, hard flat offset shadows, calm stationery paper backgrounds with zero distracting floating glyphs).
  - **Steady Centered Captions (`SteadyCaption`):** Symmetrically centered with `left/right: 130px` (`maxWidth: 820px`, `bottom: 335px`) so captions stay centered AND clear of TikTok/Reels/Shorts right-side buttons, with zero per-line scale bounce.
  - **10-Frame Paper Slide Outro (`PaperSheetSlide`):** Integer-aligned `ctaStartFrame` overlap (10 frames) revealing `NotebookStealthOutro` seamlessly with zero black gap frames, synced to soft warm `page_turn.wav` (`volume: 0.30`).
- **Audio & Foley Standard:**
  - Use real curated gentle royalty-free BGM (`study_and_relax.mp3`, `lobby_time.mp3`, `local_forecast.mp3`), normalized to `-16 LUFS` at `bgm_volume: 0.23` with mild phone-safe sidechain ducking (`ratio=1.45`).
  - Use the Langoo Foley SFX kit (`tick_wood.wav`, `answer_chime.wav`, `page_turn.wav` low-passed `180–1400 Hz` at `0.30` volume).
  - Trim silence gently (`-52dB`, keep `60ms` tail padding) so final Vietnamese syllables and tones are NEVER swallowed.

## Mandatory Anti-AI-Slop & Mèo Pô Voice Rules
1. **Duration Sweet Spot:** Target **20–32 seconds** total (never exceed 36s).
2. **Frame-0 Hook → Post-Hook Series Bumper (`seriesBumper`):** Visual hook text + Pô reaction MUST appear at `frame 0` (no fade-in from black). Immediately after the Hook (~3–4s), insert a crisp **1.6–2.4s `seriesBumper`** (`NotebookSeriesBumper`, e.g. **`1 TỪ TIẾNG NHẬT MỖI NGÀY`**, **`ĐỐ NHANH TIẾNG NHẬT`**, **`TIẾNG NHẬT ĐỜI THỰC`**) to reinforce channel brand recall and map cleanly to TikTok Playlists.
3. **Mèo Pô Voice & Pronouns:**
   - **Always address viewers as `"bạn"`** (or `"mọi người"`) and self-reference as **`"Pô"` (max 3 times/video) or `"tớ"`** depending on context — **NEVER `"ông"` / `"ông nào"`**.
   - **Natural, full sentences with clean educational professionalism:** Sound like a real friendly Japanese-learning creator with Pô's charming lightness — NOT choppy slang and NOT robotic marketing copy. Keep Japanese accurate (Kanji + Furigana/Romaji + VOICEVOX Duo; never invent awkward Sino-Vietnamese terms like *"thủ chỉ"*).
   - **Zero AI Clichés & Ad Brackets:** Strictly forbidden: *"Có một từ tiếng Nhật đẹp đến mức..."*, *"Bạn có biết..."*, *"Hôm nay hãy cùng khám phá..."*, *"Đừng quên like/share/subscribe..."*, or promotional feature brackets like `(có giọng anime + quiz)`.
4. **Stealth CTA (`langoo.org`, ≤ 5.5s):** Keep clearly introducing **`langoo.org`** (spoken `"lan gu chấm o rờ gờ"`) at the end for brand recognition, naturally tied to the word just learned without reading a laundry list of features.
5. **Aggressive Dead-Air Removal:** Trim gaps > `0.18s`. Use `scripts/build-episode-audio.py` which applies `-14 LUFS` vocal loudness + true FFmpeg `sidechaincompress` ducking on BGM + tactile SFX (`pop`, `flip`, `sparkle`, `whoosh`).
6. **4 Series Formats:** Rotate between `A_relatable_word` (35%), `B_trap_mistake` (25%), `C_kanji_hack` (25%), and `D_po_meme` (15%).

## Supported Remotion Templates (`src/Root.tsx`)
1. **`LangooEpisode`** (`template: "LangooEpisode"` or omitted) — Vocabulary / Idiom / Kanji explainer with 3D Flipping Flashcard (`LangooFlashcard3D`), Kanji breakdown cards, real-life example, and Stealth CTA.
2. **`LangooQuiz`** (`template: "LangooQuiz"`) — Interactive Japanese Quiz format:
   - Frame-0 Question + Giant Kanji Card + A/B/C choices
   - Animated 3-second Countdown Ring + draining progress bar + `tick.wav` (3×) while Pô (`05_thinking_confused`) stares wide-eyed
   - Instant Answer Reveal (`correct.wav` ding!): winning choice highlights emerald green with `✓ ĐÚNG!`, furigana/romaji appear, Pô switches to `07_happy_celebrate`, Japanese pronunciation repeats 2× (`+7.5 dB` + `0.5s` delay), then witty Vietnamese explanation + comment bait
   - Compact Stealth CTA (`langoo.org`) with Pô (`08_cta_logo_outro`)
3. **`LangooCompare`** (`template: "LangooCompare"`) — "Sách giáo khoa vs. Người Nhật nói thật" (Communication Trap & Natural Native Expression):
   - Frame-0 Warning Badge + Red Trap Card (`✕ SÁCH GIÁO KHOA HAY DẠY`) with slammed X stamp + Pô (`03_wake_up_hook`)
   - Split Comparison switching to Emerald Green Real Japanese Card (`✓ NGƯỜI NHẬT NÓI THẬT`) + Pô (`06_eureka_excited`) + Japanese pronunciation repeated 2× (`+7.5 dB` + `0.5s` delay)
   - Compact Stealth CTA (`langoo.org`) with Pô (`08_cta_logo_outro`)

## SaydiVoice MCP Best Practice
- **Call `saydivoice_generate_speech` sequentially (1-by-1, NOT in parallel burst)** if the session has been idle, to prevent concurrent OAuth refresh-token collisions (`invalid_grant`).

## Standard 5-Step Production Workflow
1. **Draft & Validate Script:** Write punchy human Vietnamese lines (55–75 words total + 1–2 Japanese sentences).
2. **Generate Voiceover via SaydiVoice MCP:** Call `saydivoice_generate_speech` (`tts-1-hd`, `wav`) for each scene beat. Write `episodes/<ep-id>/audio_manifest.json`.
3. **Master Audio & Extract Exact Timings:**
   ```bash
   python3 scripts/build-episode-audio.py episodes/<ep-id>
   ```
   This creates `public/episodes/<ep-id>/master_audio.m4a` and `episodes/<ep-id>/timings.json`.
4. **Assemble Episode Spec & Visuals:** Place vertical 9:16 B-roll videos (`bgType: "video"`) or images (`bgType: "image"`) in `public/episodes/<ep-id>/`, and write `episodes/<ep-id>/episode.json` using the exact timestamps from `timings.json`.
5. **Lint, Render & Visually QA:**
   ```bash
   ./scripts/render-episode.sh episodes/<ep-id>/episode.json
   ```
   Extract 1 preview frame per scene via `ffmpeg` and visually inspect all frames before delivering the final `.mp4` in `out/<ep-id>.mp4`.
