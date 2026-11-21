# Langoo × Mèo Pô — TikTok Production Studio (`AGENTS.md`)

Tài liệu này là quy chuẩn kỹ thuật & kịch bản bắt buộc cho **mọi AI Agent** (Antigravity, Claude Code, Codex, OpenCode, Cursor, Cline, Windsurf) khi được yêu cầu lên kịch bản, tạo voiceover hoặc render video TikTok/Reels cho **langoo.org** với đại sứ **Mèo Pô**.

* **Thư mục Studio gốc:** `/media/duongstark/Du lieu/code/Langoo-TikTok-Studio`
* **Playbook chi tiết (Anti-AI-Slop & Retention):** `PLAYBOOK.md` (cùng thư mục này)
* **Nguyên tắc cô lập với Backend:** Toàn bộ code Remotion, audio, asset và video xuất ra (`out/*.mp4`) nằm tại `/media/duongstark/Du lieu/code/Langoo-TikTok-Studio`, tuyệt đối không làm bẩn working tree của repo backend `/media/duongstark/Du lieu/code/Langoo`.

---

## 1. Kiến trúc thư mục Studio

```text
/media/duongstark/Du lieu/code/Langoo-TikTok-Studio/
├── AGENTS.md                        # Quy trình chuẩn cho mọi AI Agent (file này)
├── PLAYBOOK.md                      # Tư duy kịch bản Anti-AI-Slop & Checklist 10 điểm
├── remotion.config.ts               # Khóa Playwright Chromium + concurrency=4 (chống chớp đen)
├── public/
│   ├── brand/                       # Logo Langoo (langoo_logo.png) & UI (langoo_ui.png)
│   ├── po_frames/<emotion>/         # 8 bộ chuỗi ảnh WebP nền trong suốt (f_0001.webp..f_0094.webp) dùng trong Remotion
│   ├── po/*.webm                    # 8 file VP9+Alpha WebM dùng cho web frontend
│   ├── audio-kit/
│   │   ├── bgm/                     # Nhạc nền thật CC BY 4.0: study_and_relax.mp3, lobby_time.mp3, local_forecast.mp3
│   │   └── sfx/                     # Foley SFX: pop.wav, flip.wav, sparkle.wav, whoosh.wav, tick.wav, correct.wav
│   └── episodes/<ep-id>/            # Chứa master_audio.m4a của từng tập
├── src/
│   ├── types.ts                     # Schema TypeScript cho cả 3 thể loại video
│   ├── Root.tsx                     # Đăng ký 3 Composition: LangooEpisode, LangooQuiz, LangooCompare
│   ├── components/
│   │   ├── BgMedia.tsx              # Hệ nền đồ họa 2D chuyển động (motion_canvas) 5 bảng màu + hỗ trợ video B-roll
│   │   ├── PoMascot.tsx             # Render Pô bằng chuỗi ảnh <Img> WebP ping-pong (0% chớp đen) + bong bóng thoại
│   │   ├── LangooFlashcard3D.tsx    # Thẻ Flashcard Langoo lật 3D (rotateY 180°)
│   │   ├── KineticCaption.tsx       # Phụ đề tối giản tô vàng từ khóa trong Safe Zone TikTok
│   │   └── StealthOutro.tsx         # Outro gọn (4–6s) hiển thị từ vừa học đã lưu vào sổ từ langoo.org
│   └── templates/
│       ├── LangooEpisode.tsx        # Thể loại 1: Từ hay / Đụng chạm / Chiết tự Kanji
│       ├── LangooQuiz.tsx           # Thể loại 2: Quiz đếm ngược 3–2–1 chọn đáp án A/B/C
│       └── LangooCompare.tsx        # Thể loại 3: Sách giáo khoa (Bẫy) vs. Người Nhật nói thật
├── scripts/
│   ├── build-episode-audio.py       # Tải audio SaydiVoice, chuẩn hóa -14 LUFS, lặp 2x tiếng Nhật, trộn BGM ducking + SFX
│   ├── lint-script.mjs              # Kiểm duyệt kịch bản Anti-AI-Slop tự động trước khi render
│   └── render-episode.sh            # Chạy trọn gói: lint -> Remotion render -> ffprobe QA
├── episodes/                        # Chứa audio_manifest.json, timings.json, episode.json của từng tập
│   ├── ep01-kuchisabishii/          # Tập mẫu chuẩn Thể loại 1 (LangooEpisode)
│   ├── ep02-quiz-tegami/            # Tập mẫu chuẩn Thể loại 2 (LangooQuiz)
│   └── ep03-compare-sayonara/       # Tập mẫu chuẩn Thể loại 3 (LangooCompare)
└── out/                             # Nơi xuất video MP4 thành phẩm (1080x1920, 30fps, H.264 + AAC)
```

---

## 2. Ba Thể Loại Video Chuẩn (`template`)

Trước khi làm video mới, xác định tập đó thuộc 1 trong 3 template sau (tham khảo trực tiếp file `episode.json` mẫu trong `episodes/`):

1. **`LangooEpisode`** *(Thể loại 1 — Giới thiệu từ tiếng Nhật hay / đụng chạm / chiết tự Kanji)*
   * Mẫu chuẩn: `episodes/ep01-kuchisabishii/episode.json`
   * Cấu trúc 5 cảnh: `hook` (Frame 0 hiện ngay câu hỏi) → `reveal_flashcard` (Thẻ Langoo Flashcard lật 3D `rotateY 180°` lộ nghĩa) → `breakdown` (2–3 thẻ chiết tự chữ Hán) → `example` (Câu ví dụ thực tế) → `stealth_cta` (`langoo.org`).
2. **`LangooQuiz`** *(Thể loại 2 — Quiz trắc nghiệm tiếng Nhật có đếm ngược 3 giây)*
   * Mẫu chuẩn: `episodes/ep02-quiz-tegami/episode.json`
   * Cấu trúc: Hiện câu hỏi + chữ Kanji + 3 đáp án A/B/C ngay Frame 0 → Đồng hồ vòng tròn đếm ngược `3... 2... 1...` kèm tiếng `tick.wav` (Pô `05_thinking_confused`) → Mở đáp án (`correct.wav` ding!, đáp án đúng bật xanh lá `✓ ĐÚNG!`, lộ Furigana/Romaji, Pô chuyển sang `07_happy_celebrate`, tiếng Nhật đọc lặp 2 lần + giải thích bẫy & kêu gọi comment) → `stealth_cta`.
3. **`LangooCompare`** *(Thể loại 3 — “Sách giáo khoa vs. Người Nhật nói thật” / Bẫy giao tiếp)*
   * Mẫu chuẩn: `episodes/ep03-compare-sayonara/episode.json`
   * Cấu trúc: Cảnh 1 hiện thẻ cảnh báo đỏ `✕ SÁCH GIÁO KHOA HAY DẠY` + đóng dấu `✕` đỏ (Pô `03_wake_up_hook` giật mình) → Cảnh 2 gạch bỏ câu sai ở trên và bật thẻ xanh lá `✓ NGƯỜI NHẬT NÓI THẬT` ở giữa (Pô `06_eureka_excited` mắt sáng sao + giọng Nhật đọc lặp 2 lần) → Cảnh 3 `stealth_cta`.

---

## 3. Quy Tắc Bắt Buộc Về Giọng Đọc (SaydiVoice MCP) & Âm Thanh

### 3.1. Kết nối SaydiVoice MCP
* Endpoint Streamable HTTP: `https://voice.saydi.ai/api/mcp`
* Nếu agent chưa có MCP `saydivoice`, cấu hình vào `~/.gemini/config/mcp_config.json` (hoặc `claude mcp add --transport http saydivoice https://voice.saydi.ai/api/mcp`).
* **QUY TẮC SỐNG CÒN:** Luôn gọi tool `saydivoice_generate_speech` **tuần tự từng câu một (1-by-1, KHÔNG gọi song song cùng lúc)** để tránh lỗi `oauth2: invalid_grant (Refresh token reuse detected)` khi access token hết hạn.

### 3.2. Thông số Voiceover chuẩn
* **Giọng tiếng Việt chính (giọng clone của chủ dự án):**
  * `voice_id`: **`vc_5abead58e00ea85acb401c7609b804a9`** (*Giọng của tôi 1*)
  * `model`: `"tts-1-hd"`, `response_format`: `"wav"`, **`speed`: `1.0`**
  * Trong `audio_manifest.json`: luôn để **`"tempo": 1.0`** (tuyệt đối không nhân tốc độ `atempo` để tránh giọng bị vội hoặc nuốt chữ).
  * **BẮT BUỘC phiên âm tên miền cho TTS tiếng Việt:** Trên màn hình hiển thị **`langoo.org`**, nhưng trong chuỗi `text` gửi cho SaydiVoice tiếng Việt phải viết là **`"lan gu chấm o rờ gờ"`** (tuyệt đối không viết `"langoo.org"` hay `"langoo chấm org"` vì TTS tiếng Việt sẽ đọc méo đuôi `org` thành `"ooosooc"`).
* **Giọng tiếng Nhật bản xứ — Bộ đôi VOICEVOX miễn phí (mặc định cho mọi tập):**
  * **Lượt 1 (Nữ anime rõ chuẩn):** **Shikoku Metan (四国めたん)** — `speaker: 2`
  * **Lượt 2 (Nam anime trầm ấm):** **Aoyama Ryusei (青山龍星)** — `speaker: 13`
  * Script `build-episode-audio.py` hỗ trợ trực tiếp trường **`voicevox_duo`** (tự gọi API VOICEVOX miễn phí, không tốn ký tự SaydiVoice):
    ```json
    {
      "id": "ans_ja",
      "scene_id": "quiz_reveal",
      "voicevox_duo": {
        "text": "てがみ。",
        "speakers": [2, 13],
        "tempo": 0.88,
        "gap": 0.65
      },
      "gain_db": 2.5,
      "gap_after": 0.65
    }
    ```
  * *(Khi đăng video TikTok, thêm 1 dòng credit nhỏ ở caption: `VOICEVOX:四国めたん・青山龍星` để tuân thủ giấy phép miễn phí thương mại của VOICEVOX).*

### 3.3. Nhạc nền (BGM) & Hiệu ứng (SFX)
* **Bộ âm thanh Foley chuẩn của Langoo (`public/audio-kit/sfx/`):**
  * `tick_wood.wav` — Tiếng đồng hồ gỗ đếm ngược 3–2–1 (`volume: 0.58–0.66`).
  * `answer_chime.wav` — Tiếng chuông mở đáp án / lật thẻ đúng mốc beat (`volume: 0.50`).
  * `page_turn.wav` — Tiếng trượt giấy sổ trầm ấm (`180–1400 Hz`, không chói tai, `volume: 0.30`) khớp đúng frame đầu của cú trượt trang 10 frames sang Outro.
* Sử dụng nhạc thật bản quyền sạch trong `public/audio-kit/bgm/`:
  * `study_and_relax.mp3` — Nhạc piano/chill nhẹ nhàng (hợp tập Từ vựng & So sánh giao tiếp).
  * `lobby_time.mp3` — Nhạc jazz/lounge vui tươi (hợp tập Quiz đếm ngược).
  * `local_forecast.mp3` — Nhạc hóm hỉnh (hợp tập meme Pô).
* Đặt `"bgm_volume": 0.23–0.25` trong `audio_manifest.json`. Script `build-episode-audio.py` tự động chuẩn hóa BGM về `-16 LUFS` và áp dụng `sidechaincompress` nhẹ (`ratio=1.45`) để nhạc nền đều êm trên loa điện thoại mà không lấn phát âm tiếng Nhật.

---

## 4. Quy Tắc Giọng Mèo Pô, Chống “AI Slop”, Đồ Họa Sổ Tay Minh Họa (v3) & Chống Chớp Đen

1. **Quy chuẩn giọng Mèo Pô & xưng hô (bắt buộc):**
   * **Luôn dùng `"bạn"`** (hoặc `"mọi người"`), **cấm dùng `"ông"` / `"ông nào"`**.
   * **Xưng `"Pô"` (tối đa 3 lần / 1 clip) hoặc xưng `"tớ"` tùy trường hợp** (`scripts/lint-script.mjs` tự kiểm tra giới hạn `"Pô"`).
   * **Cấm tuyệt đối câu mở đầu sáo rỗng kiểu AI & ngoặc đơn quảng cáo:** Không dùng *"Bạn có biết..."*, *"Có một từ tiếng Nhật đẹp đến mức..."*, *"Hôm nay hãy cùng khám phá..."*, *"Đừng quên like và đăng ký kênh..."*, không mở ngoặc liệt kê tính năng kiểu `(có giọng anime + quiz)`.
   * **Tự nhiên nhưng có độ đầy đặn & chuyên nghiệp vừa đủ:** Chỗ nào là tiếng Nhật phải giữ chuẩn tiếng Nhật (Kanji + Furigana/Romaji + VOICEVOX Duo), giải thích bằng tiếng Việt rõ ràng dễ hiểu, không chế Hán-Việt lạ tai (như *"thủ chỉ"*).
   * **Cấu trúc bắt buộc: Hook → Tên Series (`seriesBumper`) → Nội dung → Outro `langoo.org`:** Ngay sau đoạn Hook 3 giây đầu, chèn `seriesBumper` (`1.6–2.4s`, hiển thị `NotebookSeriesBumper` + đọc tên chuyên mục, ví dụ **`1 TỪ TIẾNG NHẬT MỖI NGÀY`**, **`ĐỐ NHANH TIẾNG NHẬT`**, hoặc **`TIẾNG NHẬT ĐỜI THỰC`**) để tăng nhận diện thương hiệu kênh và gắn chuẩn vào TikTok Playlist. Đoạn cuối vẫn giới thiệu rõ **`langoo.org`** (TTS đọc `"lan gu chấm o rờ gờ"`).
2. **Không ghi chú máy móc lên màn hình:** Tuyệt đối không viết chữ `(Đọc 2 lần)` hay `(Nghe lặp 2 lần)` vào badge hoặc phụ đề hiển thị.
3. **Hệ đồ họa chuẩn v3 — “Sổ tay minh họa của Pô” (`src/components/NotebookTheme.tsx`):**
   * Toàn bộ 3 template (`LangooEpisode`, `LangooQuiz`, `LangooCompare`) dùng chung thư viện `NotebookTheme.tsx`: nền giấy kem/đào/matcha tĩnh có chấm bi mờ (không chữ trôi gây rối), thẻ viền mực nâu `#301C12` dày `3.5–4px` + bóng cứng lệch phẳng đồng chất với nét vẽ tay của Pô.
   * **Phụ đề đứng yên, căn giữa đối xứng (`SteadyCaption`):** Cố định trong vùng an toàn chung của TikTok/Reels/Shorts (`bottom: 335px`, `left/right: 130px`, `maxWidth: 820px`) — vừa cân giữa trục tâm thẻ vừa né sạch cột icon bên phải, không giật nảy mỗi câu.
   * **Chuyển trang 10 frames chồng mốc (`PaperSheetSlide`):** Chuyển từ nội dung sang `NotebookStealthOutro` bằng cú trượt tờ giấy phẳng `10 frames` (`0.33s`) trùng mốc số nguyên `ctaStartFrame`, đảm bảo **0 khung hình hở đen** và khớp tiếng `page_turn.wav`.
4. **Quy tắc 0% Chớp đen (Zero Black-Frame Flicker):**
   * **Không bao giờ** dùng `/usr/bin/google-chrome` hệ thống để render Remotion (bị lỗi GPU ANGLE rớt tile chớp đen). `remotion.config.ts` đã khóa cứng vào **Playwright Chromium** (`/home/duongstark/.cache/ms-playwright/chromium-1148/chrome-linux/chrome`) với `concurrency: 4`.
   * **Không bao giờ** render Pô bằng thẻ `<Video>` `.webm` trong Remotion. Luôn dùng component `PoMascot.tsx` (đọc chuỗi ảnh `public/po_frames/<emotion>/f_%04d.webp` qua `<Img>`).
   * Danh sách 8 biểu cảm `emotion` của Pô:
     `01_idle_drool`, `02_wave_hello`, `03_wake_up_hook`, `04_point_explain`, `05_thinking_confused`, `06_eureka_excited`, `07_happy_celebrate`, `08_cta_logo_outro`.

---

## 5. Quy Trình 4 Bước Tạo Video Mới (SOP Cho Mọi Agent)

Khi người dùng yêu cầu làm 1 video mới (ví dụ: `ep04-...`):

### Bước 1: Tạo thư mục tập & gọi SaydiVoice MCP tuần tự
* Tạo thư mục `episodes/<ep-id>/`.
* Gọi `saydivoice_generate_speech` **lần lượt từng clip** (`vc_5abead58e00ea85acb401c7609b804a9` cho tiếng Việt ở `speed: 1.0`; `ja-hirokoji-accurate-japanese` cho tiếng Nhật ở `speed: 0.95`).
* Lưu các URL trả về (thêm `&download=1`) vào `episodes/<ep-id>/audio_manifest.json` (copy cấu trúc từ `ep01`, `ep02` hoặc `ep03`).

### Bước 2: Trộn Master Audio & Lấy Timestamp Chính Xác
```bash
cd "/media/duongstark/Du lieu/code/Langoo-TikTok-Studio"
python3 scripts/build-episode-audio.py episodes/<ep-id>
```
* Lệnh này tự tải audio, giữ đuôi âm `60ms` không nuốt chữ, lặp 2 lần câu tiếng Nhật (`+7.5 dB` + nghỉ `0.50s`), trộn BGM + SFX, xuất `public/episodes/<ep-id>/master_audio.m4a` và ghi timestamp chính xác từng clip vào `episodes/<ep-id>/timings.json`.

### Bước 3: Viết `episodes/<ep-id>/episode.json`
* Đọc `episodes/<ep-id>/timings.json` vừa sinh ra để điền `totalDurationSec`, `startSec`/`endSec` (hoặc `countdownStartSec`, `switchToRightSec`, `ctaStartSec`) và `captions` khớp chính xác từng phần trăm giây với giọng đọc.

### Bước 4: Kiểm duyệt Anti-AI-Slop, Render & Kiểm tra QA
```bash
cd "/media/duongstark/Du lieu/code/Langoo-TikTok-Studio"
./scripts/render-episode.sh episodes/<ep-id>/episode.json
```
* Trích xuất 3–4 ảnh preview bằng `ffmpeg -ss ... -vframes 1` để kiểm tra trực quan bố cục chữ/Pô không bị đè nhau trước khi gửi link `out/<ep-id>.mp4` cho người dùng.
