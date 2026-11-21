# Langoo × Pô — Quy Chuẩn Sản Xuất Video TikTok Chống “AI Slop” (v1.0)

Tài liệu này chuẩn hóa **tư duy kịch bản**, **nhịp dựng giữ chân người xem**, và **quy trình kỹ thuật tái sử dụng được** cho kênh TikTok/Reels của **langoo.org** với đại sứ **Mèo Pô** — đảm bảo mỗi video ra lò đều có chất *creator thật*, không rơi vào bẫy “rác AI slop”.

---

## 1. Tự kiểm điểm thẳng thắn: Vì sao bản thử nghiệm mới đạt ~7/10?

Đối chiếu bản thử nghiệm [tiktok-tsundoku-po-saydivoice.mp4](file:///media/duongstark/Du%20lieu/code/Langoo/uploads/tiktok-tsundoku-po-saydivoice.mp4) với chuẩn giữ chân TikTok hiện tại, có **5 “mùi AI” cần loại bỏ triệt để**:

| # | Điểm yếu ở bản thử nghiệm | Hậu quả trên TikTok | Cách nâng cấp chuẩn v2 |
|---|---|---|---|
| **1** | **Nền 100% ảnh tĩnh AI + zoom chậm** | Người xem nhận ra ngay “slideshow AI” trong 1 giây đầu → vuốt qua. | Trộn **video B-roll thật** (đường phố Nhật, lật sách, quay màn hình `langoo.org` thật) + chỉ dùng tối đa 1–2 cảnh nền minh họa có chuyển động động. |
| **2** | **Outro quảng cáo dài tới 10 giây** (`26.8s–36.6s`) | Khán giả tụt mạnh ngay khi nghe mùi quảng cáo → kéo tụt *Completion Rate*, thuật toán ngừng đẩy video. | **Stealth CTA tối đa 3–4 giây**: Pô lật đúng thẻ flashcard của từ vừa học trên `langoo.org`, chốt 1 câu duy nhất rồi cắt dứt khoát (hoặc loop về đầu). |
| **3** | **Nhịp thở còn chậm, khoảng lặng 0.35–0.45s** | Tổng dài 36.6s, cảm giác hơi đều và “trình chiếu”. | Cắt sạch khoảng lặng > **0.20s**, giữ tổng thời lượng ngọt nhất **20–28 giây**, tạo **Pattern Interrupt** (đổi góc/thẻ/biểu cảm Pô) mỗi **2–3 giây**. |
| **4** | **Nhạc nền tổng hợp bằng code (synth loop)** | Nghe sạch nhưng thiếu cảm xúc & độ “đời” so với nhạc thật. | Dùng kho **5–8 track nhạc bản quyền sạch tuyển chọn thật** (Pixabay/CapCut Commercial: lo-fi Nhật, acoustic vui nhộn, jazz café) + bộ **foley SFX thật** (*whoosh, pop, lật giấy, ting*) + **sidechain ducking** (nhạc tự giảm -6dB mỗi khi giọng cất lên). |
| **5** | **Dựng bằng Pillow frame-loop** | Chuyển động chỉ trượt/mờ đơn điệu, không có vật lý đàn hồi (*spring*), không lật thẻ flashcard 3D. | Chuyển sang **Remotion (React)** + **word-level timestamps**: có hiệu ứng lò xo (`spring`), thẻ flashcard lật 3D, phụ đề ngắn nhấn đúng từ khóa, render tái sử dụng bằng 1 file JSON kịch bản. |

---

## 2. Bản sắc kênh & 4 Định dạng Series cho Langoo × Pô

> [!IMPORTANT]
> Đừng biến 100% video thành “giải thích 1 từ vựng”. Theo mô hình của Duolingo và các kênh học ngoại ngữ tăng trưởng nhanh, kênh cần pha trộn **Giải trí/Meme (kéo Reach)** + **Giá trị ngắn gọn (kéo Save & chuyển đổi về `langoo.org`)**.

### Nhân vật Pô & Quy Chuẩn Giọng Nói (Brand Persona)
* **Danh tính:** Chú mèo mập hơi ngô ngô, mặc áo vá có đính logo `∞` Langoo, mê học tiếng Nhật và chia sẻ lại những từ hay / bẫy dễ nhầm cho người học.
* **Nguyên tắc xưng hô & độ chuyên nghiệp:**
  * **Luôn gọi người xem là `"bạn"`** (hoặc `"mọi người"`), **tuyệt đối không dùng `"ông"` / `"ông nào"`**.
  * **Xưng `"Pô"` (tối đa 3 lần / 1 clip) hoặc xưng `"tớ"` tùy ngữ cảnh** (gọi `"bạn"` — xưng `"Pô"` hoặc `"tớ"`).
  * **Trong video:** Ngôn ngữ tự nhiên, câu cú đầy đặn và **có sự chuyên nghiệp nhất định** (đáng tin của kênh dạy tiếng Nhật), pha nét dí dỏm của Pô ở câu trêu nhẹ và bóng thoại.
  * **Tiếng Nhật ra tiếng Nhật:** Mọi từ/câu mục tiêu dùng chuẩn Kanji + Furigana/Romaji + giọng bản xứ VOICEVOX Duo (`Shikoku Metan` + `Aoyama Ryusei`). Giải nghĩa cấu tạo bằng tiếng Việt phổ thông (VD: *"ghép từ chữ Tay và chữ Giấy"*), **không tự đọc Hán-Việt kỳ cục** (như *"thủ chỉ"*).
  * **Ngoài video (Bio / Comment ghim / Comment dạo):** Gần gũi, hơi ngô ngô đời thường như người thật cầm nick, **cấm văn quảng cáo / cấm mở ngoặc liệt kê tính năng** kiểu `(có giọng anime + quiz)`.

### Cấu trúc chuẩn 5 nhịp (Hook → Tên Series → Nội dung → Tương tác → Outro `langoo.org`)
1. **0–3.5s — HOOK (Frame 0):** Vào thẳng tình huống/câu hỏi gây tò mò (cấm mở bài AI *"Bạn có biết..."*, *"Hôm nay hãy cùng khám phá..."*).
2. **Ngay sau Hook (1.6–2.4s) — TÊN SERIES (`seriesBumper`):** Bật thẻ `NotebookSeriesBumper` + đọc tên chuyên mục (VD: **`1 từ tiếng Nhật mỗi ngày`** / **`Đố nhanh tiếng Nhật`** / **`Tiếng Nhật đời thực`**) để tăng nhận diện thương hiệu kênh và gắn gọn vào Playlist TikTok.
3. **Nội dung chính:** Giải nghĩa, ví dụ hoặc đáp án kèm giọng Nhật VOICEVOX Duo `[2, 13]`.
4. **Điểm nhấn tương tác:** Câu hỏi/trêu nhẹ mời **bạn** comment.
5. **Outro `langoo.org` (≤ 5.5s):** Vẫn giới thiệu rõ `langoo.org` (TTS đọc `"lan gu chấm o rờ gờ"`) để tăng độ nhận diện thương hiệu, câu chữ tự nhiên không đọc sớ tính năng.

### Tỷ lệ 4 Series (luân phiên trong tuần)

| Series | Tỷ lệ | Thời lượng | Mục tiêu thuật toán | Ví dụ chủ đề |
|---|---|---|---|---|
| **A. Từ Nhật “đụng chạm”** | 35% | 22–28s | **Share & Tag bạn** | *Tsundoku* (mua sách để mốc), *Kuchi-sabishii* (buồn mồm ăn vặt), *Gogatsu-byou* (bệnh lười tháng 5) |
| **B. Bẫy giao tiếp / Đừng nói câu này!** | 25% | 20–25s | **3s Hold & Comment** | Khen người Nhật *"Nihongo jouzu"* thật ra là chê khéo? Dùng *"Anata"* với người lạ bị hiểu nhầm thành vợ/chồng |
| **C. Mẹo nhớ Kanji 5 giây** | 25% | 18–24s | **Save (Lưu video)** | Chiết tự hình ảnh + câu chuyện bựa 1 câu: `休` (người tựa cây), `好` (nữ + tử), `男` (sức lực + ruộng) |
| **D. Pô cà khịa người lười học** | 15% | 12–16s | **Viral Reach & Follow** | Thuần meme: *"Hứa thi N3 từ 2024 tới giờ vẫn đang đọc lại bảng Hiragana..."* (Pô ngồi chảy dãi + nhạc trend) |

---

## 3. Bộ Quy Chuẩn Kịch Bản “Anti-AI-Slop”

### Cấu trúc vàng 4 nhịp (20–28 giây)

```mermaid
flowchart LR
    H["0-2.5s: HOOK<br/>Đánh thẳng nỗi đau / Cú sốc<br/>Chữ to hiện ngay frame 1"] --> T["2.5-10s: TWIST / REVEAL<br/>Lộ từ Nhật + Phát âm bản xứ<br/>Pô đổi biểu cảm bất ngờ"]
    T --> V["10-21s: CORE VALUE<br/>1 ý duy nhất (Chiết tự / Bẫy / Ví dụ)<br/>Pattern Interrupt mỗi 2-3s"]
    V --> C["21-25s: STEALTH CTA + LOOP<br/>Lật thẻ từ đó trên langoo.org (3-4s)<br/>Câu kết nối mượt về giây 0"]
```

### Quy tắc viết lời thoại (Copywriting Rules)
1. **Cấm tuyệt đối các câu mở đầu “mùi ChatGPT”:**
   * ❌ *"Có một từ tiếng Nhật đẹp đến mức..."*
   * ❌ *"Bạn có biết từ này trong tiếng Nhật nghĩa là gì không?"*
   * ❌ *"Hôm nay hãy cùng khám phá..."*
   * ❌ *"Đừng quên like, share và đăng ký kênh nhé!"*
2. **Bắt đầu giữa cuộc trò chuyện (Mid-Action Hook) rồi nối ngay Tên Series:**
   * ✅ *"Đừng bao giờ khen người Nhật câu này nếu không muốn họ sượng trân..."* → *"Và đây là Tiếng Nhật đời thực cùng Pô."*
   * ✅ *"Bạn nào mua 5 cuốn Minna mà chưa mở quá bài 3 thì điểm danh..."* → *"Cùng Pô đến với 1 từ tiếng Nhật mỗi ngày nhé."*
   * ✅ *"Chỉ mất 5 giây để nhớ vĩnh viễn chữ Kanji này mà không cần chép 100 lần."*
3. **Quy tắc “1 Video = 1 Ý duy nhất”:** Không nhồi 5 từ vựng trong 30 giây. Dạy sâu và vui đúng 1 điểm để người xem nhớ ngay sau khi lướt qua.
4. **Quy tắc Stealth CTA (3–4 giây cuối):**
   * Gắn sản phẩm `langoo.org` như **công cụ giải quyết đúng vấn đề vừa nói**, không đọc sớ tính năng.
   * ✅ *"Lưu ngay từ này vào bộ flashcard miễn phí trên langoo.org kẻo mai lại quên nhé!"*
   * ❌ *"Hãy truy cập langoo.org — ứng dụng học từ vựng thông minh hỗ trợ tra từ Anh–Việt, Nhật–Việt, đọc PDF và ôn tập lặp lại ngắt quãng hoàn toàn miễn phí!"* *(quá dài, đậm mùi quảng cáo)*
5. **Kỹ thuật Seamless Loop (tăng Watch Time > 100%):**
   * Viết câu kết sao cho khi TikTok tự phát lại, câu cuối nối nghĩa tự nhiên vào câu đầu (hoặc chốt bằng một cú punchline siêu gọn rồi cắt dứt khoát không để thừa giây im lặng).

---

## 4. Quy Trình Sản Xuất Chuẩn 5 Bước (Pipeline v2)

```mermaid
flowchart TD
    S1["Bước 1: Kịch bản JSON<br/>Chấm điểm 5 tiêu chí Anti-Slop<br/>(60–75 từ tiếng Việt + 1–2 câu Nhật)"] --> S2["Bước 2: Audio Studio<br/>SaydiVoice Giọng của tôi 1 + Nhật bản xứ<br/>Cắt dead-air > 0.2s + Whisper word timestamps"]
    S2 --> S3["Bước 3: Visual & Asset Pack<br/>B-roll video thật + Quay thao tác langoo.org<br/>+ 8 sticker động Pô (.webm/.png)"]
    S3 --> S4["Bước 4: Remotion Studio Render<br/>Spring physics + Lật Flashcard 3D<br/>+ Keyword Captions + Nhạc thật & SFX ducking"]
    S4 --> S5["Bước 5: Nghiệm thu 10 điểm<br/>Xuất 1080×1920 30fps, -14 LUFS<br/>Kiểm tra 3s đầu + Safe Zone"]
```

### Chi tiết từng lớp kỹ thuật cần nâng cấp so với bản hiện tại

1. **Lớp Audio (giữ cảm giác con người thật):**
   * **Voice chính:** `SaydiVoice` giọng clone **`Giọng của tôi 1`** (`vc_5abead58e00ea85acb401c7609b804a9`, `tts-1-hd`) — đọc trọn từng ý để giữ ngữ điệu tự nhiên.
   * **Voice Nhật:** **`Hirokoji`** (`ja-hirokoji-accurate-japanese`) hoặc **`Kano`** cho từ/câu mẫu chuẩn giọng bản xứ.
   * **Hậu kỳ âm thanh bắt buộc:**
     * Cắt sạch khoảng im lặng > `0.20s` giữa các vế câu.
     * Dùng **thư mục `assets/audio-kit/` cố định**: 5–8 file nhạc nền thật (lo-fi Nhật, jazz nhẹ, comedic pizzicato — tải 1 lần từ nguồn miễn phí bản quyền) + 6 file SFX thật (`pop.wav`, `whoosh.wav`, `ding.wav`, `page_flip.wav`, `boing.wav`, `record_scratch.wav`).
     * Áp dụng **sidechain compression** (`sidechaincompress` trong FFmpeg): nhạc nền tự hạ êm khi giọng đọc vào, tự nâng nhẹ lúc chuyển cảnh.

2. **Lớp Hình ảnh & B-roll (dứt hẳn cảm giác ảnh tĩnh AI):**
   * **B-roll thật:** Tải clip dọc ngắn 3–5s từ Pexels/Pixabay (phố Tokyo, góc bàn học, lật sách, quán cà phê Nhật) lưu dần vào thư mục kho dùng lại.
   * **Demo `langoo.org` sống động:** Thay vì 1 ảnh chụp toàn màn hình nhỏ xíu khó nhìn trên điện thoại, tạo **component Flashcard Langoo phóng to** ngay trong video: gõ từ → hiện nghĩa → **lật thẻ 3D** → bấm nút *"Đã nhớ"*.
   * **Mèo Pô làm nhân vật tương tác:** Pô không đứng im 1 chỗ suốt 6 giây — Pô **nhảy trồi từ cạnh màn hình** (`spring`), đổi biểu cảm đúng beat thoại (`wake_up_hook` → `point_explain` → `idle_drool` → `cta_logo_outro`), có bóng đổ mềm hòa vào nền.

3. **Lớp Render — Chuyển từ script Pillow sang Remotion (React):**
   * Mỗi tập chỉ cần 1 file dữ liệu duy nhất `episodes/ep02-kuchisabishii.json` (chứa kịch bản, audio đã gen, word timestamps, B-roll, biểu cảm Pô).
   * Remotion tự render **60fps hoặc 30fps** cực mượt với:
     * Animation lò xo chuẩn điện ảnh (`spring()`).
     * Phụ đề tối giản (3–5 chữ/nhịp, chỉ tô vàng **từ khóa đắt giá**, nằm trong vùng an toàn TikTok).
     * Preview trực tiếp trong trình duyệt (`remotion studio`) trước khi xuất `.mp4` — chỉnh nhịp lệch 0.1 giây là thấy ngay!

---

### 6. Cloud Auto-Upload & Public Storage (Google Drive)
* **Thư mục Public cho kênh:** `gdrive:Langoo-TikTok-Videos`
* **Public Folder Link (Agent & Team tải trực tiếp):** https://drive.google.com/open?id=1yH7vBY-xRsCZrLmLHcOVUSN-6L9X-Fx4
* `scripts/render-episode.sh` tự động đồng bộ video `.mp4` lên Drive ngay khi render xong và in ra link tải công khai.

> [!TIP]
> Chỉ bấm đăng khi video đạt tối thiểu **9/10 tiêu chí** sau:

- [ ] **Frame 0 (0.0s):** Text Hook chính + hình ảnh gây tò mò đã hiện ngay lập tức, không fade-in từ màn hình đen.
- [ ] **Không có dead-air:** Không có khoảng im lặng nào dài hơn `0.25s` ở đầu và giữa video.
- [ ] **3 giây đầu:** Câu mở đầu đánh thẳng vào 1 tình huống/nỗi đau cụ thể, không có câu rào trước kiểu AI.
- [ ] **Nhịp đổi hình (Pattern Interrupt):** Cứ mỗi `2–3 giây` có ít nhất 1 thay đổi thị giác (đổi cảnh, đổi biểu cảm Pô, bật thẻ chữ, zoom nhẹ, lật flashcard).
- [ ] **Thời lượng gọn:** Nằm trong `15–28 giây` (trừ khi kể chuyện sâu mới vượt 30s).
- [ ] **Safe Zone TikTok:** Không có chữ hay mặt Pô bị che bởi thanh mô tả dưới (`bottom 320px`) hoặc cột icon phải (`right 130px`).
- [ ] **Phát âm & chính tả Nhật–Việt:** Kanji, furigana, romaji và phát âm tiếng Nhật khớp 100%, không sai trường âm/âm ngắt.
- [ ] **Âm thanh chuẩn:** Giọng đọc rõ ở `-14 LUFS`, nhạc nền không lấn tiếng, SFX vừa tai không chói.
- [ ] **Stealth CTA ngắn gọn:** Đoạn giới thiệu `langoo.org` ≤ `4 giây`, gắn tự nhiên với nội dung vừa học.
- [ ] **Test xem không tiếng (Mute Test):** Tắt tiếng xem lại 1 lượt — chỉ đọc chữ trên màn hình + nhìn Pô diễn vẫn hiểu 100% và thấy cuốn.

---

## 6. Đề Xuất Triển Khai Tiếp Theo

Để quy trình này chạy được **bền vững và lặp lại mỗi ngày** mà bạn chỉ cần đưa ý tưởng (hoặc để mình đề xuất chủ đề), có 3 bước xây nền một lần dùng mãi:

1. **Lưu quy chuẩn thành Agent Skill riêng của Langoo** (`.agents/skills/langoo-tiktok-studio/SKILL.md`): Từ nay về sau cứ nói *"làm tập TikTok về từ X"*, agent tự động áp đúng bộ quy tắc Anti-AI-Slop, tự gọi SaydiVoice, tự kiểm tra checklist 10 điểm.
2. **Dựng bộ template Remotion + kho Audio/SFX thật** (nằm gọn ngoài code backend hoặc trong một thư mục studio riêng): có sẵn component Pô, Flashcard Langoo lật 3D, phụ đề tối giản nhấn từ khóa, và đồng bộ word-level timestamps tự động.
3. **Làm thử tập mẫu chuẩn v2 (22–25s)** bằng pipeline mới để so trực tiếp cạnh bản v1 trước khi sản xuất hàng loạt.
