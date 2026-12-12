# Sáu kịch bản “Học Nhanh Cùng Pô” (Dạy tiếng Nhật trực diện) · Bản duyệt (05/12/2026)

Chưa dựng, chưa tạo giọng. Chủ kênh đọc duyệt lời và chọn thứ tự dựng trước (`PLAYBOOK.md` §5), duyệt xong mới đăng ký series, viết `script.json`, dựng giao diện mới và render bằng **Audio Engine v5**.

---

## 1. Chiến lược của loạt 6 tập dạy trực diện

Khác với 2 series giải trí/kể chuyện (`vn-vs-nhat` và `sinh-ton-nhat`), loạt 6 tập này **vào thẳng kiến thức tiếng Nhật từ giây 0** (0% kể chuyện vòng vo), tối ưu cho **tỷ lệ Lưu (Save) + Xem lại (Rewatch) + kéo đúng tệp người học về `langoo.org`**, nhưng vẫn giữ nhịp nhanh **35–46 giây** và phong cách dựng hoàn toàn mới (không dùng slide cũ).

| # | Id đề xuất | Dạng dạy trực diện | Chủ đề & Kiến thức dạy | Thế giới hình ảnh riêng | Mục tiêu chính |
|---|---|---|---|---|---|
| 1 | `hn01-ngon-5-cap` | **🔥 5 Cấp Độ** | 5 cách khen **“NGON QUÁ”** (`おいしい` → `ほっぺが落ちそう`) | **Thanh nhiệt Power Level** (Xanh → Vàng → Cam → Đỏ bốc lửa) + đồ ăn thật cutout | Lưu (Save) + Viral đại chúng |
| 2 | `hn02-test-nuot-am` | **🎧 Test Nghe 3 Câu** | Nghe 3 câu **NUỐT ÂM** tốc độ thật (`食べてる`, `わかんない`, `行かなきゃ`) | **Phòng thu Sóng Âm Neon** (Audio Waveform + nút tốc độ `1.15x → 0.75x`) | Rewatch > 100% + Comment điểm `?/3` |
| 3 | `hn03-kanji-moc` | **🧩 Hack Kanji 30s** | Từ đúng 1 chữ **`木` (cây)** thuộc ngay 5 Kanji (`木・林・森・休・本`) | **Bảng Blueprint / Phấn trắng** (các nét Kanji tự tách & biến hình ghép chữ) | Lưu (Save) + kéo về `langoo.org/dictionary` |
| 4 | `hn04-xin-loi-5-cap` | **🔥 5 Cấp Độ** | 5 cấp độ **“XIN LỖI”** từ bạn bè tới sếp (`ごめん` → `申し訳ありません`) | **Thước đo góc cúi đầu 15° → 90°** + bảng cảnh báo đỏ khi dùng sai với sếp | Lưu (Save) + Share đi làm/du học |
| 5 | `hn05-test-giong-nhau` | **🎧 Test Nghe 3 Cặp** | 3 cặp từ **NGHE Y HỆT NHAU** lệch 1 phách là toang (`おばさん/おばあさん`, `きて/きって`, `しゅじん/しゅうじん`) | **Máy đo nhịp phách Mora Studio** (ô nhịp phát sáng theo đúng từng phách giọng Nhật) | Hài + Xem lại + Comment `?/3` |
| 6 | `hn06-kanji-mieng` | **🧩 Hack Kanji 30s** | Từ 1 ô vuông **`口` (miệng)** hack thuộc 5 Kanji (`口・回・品・言・古`) | **Khối lắp ghép Lego / Mực tàu tối giản** (ô `口` nhân bản & xếp hình thành chữ mới) | Lưu (Save) + Đố chữ thứ 6 ở comment |

**Kỹ thuật đi kèm khi dựng:**
* **Series đề xuất:** `hoc-nhanh-cung-po` (tag `HỌC NHANH CÙNG PÔ`, `hookMotionMinPct: 45`, trần `59.5s`).
* **Âm thanh Audio v5:** Stereo Pô (`po-f5`) + Cún Lu (`lu`, cameo chấm điểm/nhắc bẫy), nâng cấp nhẹ `ja.tempo` trong `scripts/studio.py` để 2 tập Test Nghe phát được **tốc độ thật `1.15x` rồi làm chậm `0.75x`** trên chính giọng VOICEVOX chuẩn (`s2` nữ & `s13` nam).

---

## Tập 1 · `hn01-ngon-5-cap` · 5 cấp độ khen “NGON QUÁ!” trong tiếng Nhật

**Dạng:** 🔥 5 Cấp Độ (Power Level) · **Thời lượng dự kiến:** ~38s · **Nhạc:** `po_comedy_bounce` + `po_quiz_tick` (đoạn cấp 4–5).
**Ý hình:** Nền tối tương phản cao có **cột Power Level 5 nấc** chạy dọc mép trái (lên từng nấc màu từ Xanh lam → Xanh lá → Vàng → Cam → Đỏ bốc lửa). Ảnh đồ ăn Nhật thật cắt viền trắng bay theo từng cấp, Pô đổi biểu cảm từ lịch sự (`wave`) → khoái chí (`eat`) → bùng nổ (`eureka`/`cheer`).
**Chữ bìa (9 chữ):** 5 CẤP ĐỘ KHEN **“NGON QUÁ”** / TRONG TIẾNG NHẬT!

| # | Người nói | Lời thoại dự kiến | Hình ảnh | Âm thanh (Audio v5) |
|---|---|---|---|---|
| 1 hook | **Pô** *(1.06x)* | Năm cấp độ khen *“ngon quá”* trong tiếng Nhật — cấp năm cực ít sách dạy luôn á! | Frame 0: Cột nhiệt 5 nấc chạy vọt lên + 3 ảnh đồ ăn Nhật bay vòng + chữ bìa lớn + Pô ôm bát (`eat`). | `v5_sub_boom` + `st_arcade_select` + beat vào thẳng. |
| 2 | **Pô** | Cấp một lịch sự chuẩn sách giáo khoa: {おいしい}, dùng ở đâu cũng an toàn. | Nấc 1 xanh lam sáng: **おいしい** (*oishii · ngon*), nhãn `AN TOÀN · MỌI LÚC`. | VOICEVOX nữ `おいしい` + `v5_debate_ding`. |
| 3 | **Pô** | Cấp hai thân mật hơn hẳn: {うまい！}, đi ăn với bạn bè nghe tự nhiên hơn nhiều nè. | Nấc 2 xanh lá bật lên: **うまい！** (*umai · ngon ghê!*), Pô gật gù khoái chí. | VOICEVOX nam `うまい！` + `pop`. |
| 4 | **Pô** | Cấp ba kiểu giới trẻ Nhật: {めっちゃうまい！}, nghĩa là *ngon cực kỳ luôn*! | Nấc 3 vàng rực rung nhẹ: **めっちゃうまい！** (*meccha umai*), tia sét `SpeedLines`. | VOICEVOX nữ `めっちゃうまい！` + `level_up`. |
| 5 | **Lu** *(phải)* | Cấp bốn nghe tưởng chê mà hóa ra khen: {やばい！} — nghĩa gốc là nguy hiểm, nhưng gặp món đỉnh thì là *ngon điên đảo*! | Nấc 4 cam cháy + whip-pan sang Lu (`eureka`): gạch chữ `NGUY HIỂM` lật sang `NGON ĐỈNH NÓC!`. | `v5_whip_pan` + VOICEVOX `やばい！` + `jingle_reveal`. |
| 6 | **Pô** | Và cấp năm đỉnh nhất kiểu người bản xứ: {ほっぺが落ちそう！}, dịch sát là *ngon muốn rớt cả má xuống luôn*! | Nấc 5 đỏ bốc lửa vỡ trần cột nhiệt! Chữ **ほっぺが落ちそう** kèm hiệu ứng má Pô mềm rớt xuống siêu hài + pháo giấy. | `v5_sub_boom` + VOICEVOX `ほっぺが落ちそう` + `confetti_pop`. |
| 7 kết | **Pô** | Cậu hay dùng cấp mấy nhất, bình luận số một tới năm đi! Cả năm câu mình lưu sẵn trên *langoo.org* rồi, tập sau test nghe ba câu nuốt âm siêu nhanh nha! | Bảng tổng kết 5 cấp gọn + `langoo.org` + teaser `TẬP SAU ▸ TEST NGHE 3 CÂU NHẬT NUỐT ÂM`. | `v5_pop_vote` + `jingle_langoo`. |

**Comment ghim:** Cậu đang ở cấp mấy (1–5)? Lưu ý nhỏ: `うまい` và `やばい` dùng với bạn bè cực tự nhiên, còn ăn cùng sếp hay người lớn tuổi thì cứ dùng `おいしいですね` hoặc `絶品です` cho lịch sự nha! Cả 5 từ có sẵn miễn phí trong bộ thẻ trên langoo.org.

---

## Tập 2 · `hn02-test-nuot-am` · Test nghe 3 câu tiếng Nhật NUỐT ÂM tốc độ thật

**Dạng:** 🎧 Test Phản Xạ Nghe · **Thời lượng dự kiến:** ~44s · **Nhạc:** `po_quiz_tick` (ngắt sạch mỗi khi phát câu Nhật để nghe rõ 100%).
**Ý hình:** Giao diện **Phòng thu Sóng Âm Neon (Spotify/DAW Studio)** — nền đen-xanh đậm, sóng âm EQ nhảy thật theo giọng VOICEVOX, đồng hồ đếm ngược 2s, nút tốc độ `⚡ 1.15x (TỐC ĐỘ THẬT)` bấm tách sang `🐢 0.75x (LÀM CHẬM)` làm các chữ bị nuốt rơi rụng xuống!
**Chữ bìa (10 chữ):** ĐỐ CẬU NGHE RA 3 CÂU NHẬT / **NUỐT ÂM** SIÊU NHANH!

| # | Người nói | Lời thoại dự kiến | Hình ảnh | Âm thanh (Audio v5) |
|---|---|---|---|---|
| 1 hook | **Pô** *(1.06x)* | Đố cậu nghe ra ba câu tiếng Nhật *nuốt âm* tốc độ thật — câu ba chín mươi phần trăm rớt luôn á! | Frame 0: Sóng âm neon đập mạnh + đồng hồ `0/3` + 3 thẻ mờ `CÂU 1 · CÂU 2 · BOSS` + Pô đeo tai nghe/há hốc (`shock`). | `v5_sub_boom` + `st_arcade_select`. |
| 2 | **Pô** | Câu một dễ nhất, nghe kỹ nha: {たべてる} — đoán được chưa? | Nút `⚡ 1.15x` sáng đỏ, sóng âm nhảy, đồng hồ đếm ngược `2 → 1`. | Ngắt BGM hoàn toàn → VOICEVOX `たべてる` (`1.15x`) + `tick_wood` ×2. |
| 3 | **Pô** | Đó là rút gọn của {たべている}, nuốt mất chữ i, nghĩa là *đang ăn* đó! | Chữ `食べている` hiện ra, chữ **`い`** bật đỏ rồi rớt xuống đất ghép thành **`食べてる` = ĐANG ĂN ✓**. | `correct` + VOICEVOX `たべている` (`0.85x`). |
| 4 | **Lu** *(phải)* | Câu hai khó hơn chút nè: {わかんない} — nghe ra chữ nào không? | Chuyển sang `CÂU 2/3` màu cam, sóng âm nhảy nhanh, đếm ngược `2 → 1`. | Ngắt BGM → VOICEVOX nam `わかんない` (`1.15x`) + `tick_wood` ×2. |
| 5 | **Lu** | Nó là dạng nói nhanh của {わからない}, đổi ra thành ừn, nghĩa là *không biết đâu*! | Chữ `ら` biến hình chớp sáng thành **`ん`** → **`わかんない` = KHÔNG BIẾT ĐÂU ✓**. | `correct` + VOICEVOX `わからない` (`0.85x`). |
| 6 | **Pô** | Câu ba trùm cuối, sẵn sàng chưa: {いかなきゃ} — ba giây đoán nghĩa! | Khung chuyển đỏ `⚠ BOSS 3/3`, đèn cảnh báo + sóng âm cực gắt, đếm ngược `2 → 1`. | `v5_tension_tick` + ngắt BGM → VOICEVOX `いかなきゃ` (`1.15x`). |
| 7 | **Pô** | Dạng gốc dài ngoằng là *ikanakereba naranai*, người Nhật nuốt gọn còn đúng bốn tiếng {いかなきゃ}, nghĩa là *phải đi thôi*! | Thanh chữ dài `行かなければならない` bị máy ép thủy lực ép bẹp dí lại thành **`行かなきゃ` = PHẢI ĐI THÔI! ✓**. | `v5_sub_boom` + `jingle_reveal` + VOICEVOX `いかなきゃ` (`0.85x`). |
| 8 kết | **Pô** | Cậu nghe đúng mấy trên ba câu, khoe điểm dưới bình luận đi! Mình lưu đủ cả ba mẫu nuốt âm trên *langoo.org* rồi, tập sau hack năm chữ Kanji trong ba mươi giây nha! | Bảng điểm `0/3 · 1/3 · 2/3 · 3/3 PRO` + `langoo.org` + teaser `TẬP SAU ▸ 1 CHỮ 木 HACK 5 KANJI`. | `v5_pop_vote` + `jingle_langoo`. |

**Comment ghim:** Thật lòng nha: cậu nghe chuẩn mấy trên 3 câu (`1/3`, `2/3` hay `3/3`)? Quy tắc vàng để nghe tiếng Nhật đời thực không bị “điếc”: `〜ている → 〜てる`, `〜らない → 〜んない`, `〜なければならない → 〜なきゃ`. Lưu trọn bộ nghe kèm phát âm trên langoo.org nha!

---

## Tập 3 · `hn03-kanji-moc` · Từ đúng 1 chữ 木, hack thuộc 5 Kanji trong 30 giây

**Dạng:** 🧩 Hack Kanji 30s · **Thời lượng dự kiến:** ~38s · **Nhạc:** `po_sakura_cafe`.
**Ý hình:** **Bảng Blueprint / Phấn trắng đồ họa kiến trúc** (nền xanh bản vẽ `#0D253F` có lưới tọa độ mảnh, nét chữ Kanji vẽ sắc nét tự tách-ghép và biến hình sang hình minh họa cây/rừng/người tựa cây).
**Chữ bìa (10 chữ):** CHỈ TỪ 1 CHỮ **木**, / HACK THUỘC 5 KANJI TRONG 30S!

| # | Người nói | Lời thoại dự kiến | Hình ảnh | Âm thanh (Audio v5) |
|---|---|---|---|---|
| 1 hook | **Pô** *(1.06x)* | Chỉ từ một chữ *cái cây* này, cậu hack thuộc luôn năm chữ Kanji trong ba mươi giây! | Frame 0: Chữ **`木`** to rực vàng vẽ nét live ở tâm, phóng tia phân nhánh ra 5 ô mờ sáng `1·2·3·4·5` + đồng hồ `30s` chạy ngược. | `v5_sub_boom` + `sy05_brush` (tiếng bút vẽ). |
| 2 | **Pô** | Chữ một: {き} — nhìn giống thân cây có cành và rễ, nghĩa là *cái cây*. | Chữ **`木`** biến hình thành hình vẽ cây cổ thụ rồi khớp lại thành nét Kanji chuẩn. Ô `1/5 ✓`. | VOICEVOX `き` + `v5_debate_ding`. |
| 3 | **Pô** | Chữ hai: ghép hai cái cây đứng cạnh nhau là {はやし}, nghĩa là *rừng thưa*. | Chữ `木` nhân đôi trượt ghép `木 + 木 = 林`, hiện 2 tán cây xanh. Ô `2/5 ✓`. | `pop` + VOICEVOX `はやし`. |
| 4 | **Pô** | Chữ ba: xếp ba cái cây thành chồng cao là {もり}, nghĩa là *rừng rậm* luôn nè! | Cây thứ 3 rơi từ trên xuống tạo thành **`森`** (rừng rậm sâu hun hút). Ô `3/5 ✓`. | `v5_plates_stack` (rơi khớp) + VOICEVOX `もり`. |
| 5 | **Pô** | Chữ bốn cực dễ nhớ: thêm bộ *người* tựa lưng vào gốc cây là {やすむ}, nghĩa là *nghỉ ngơi*! | Nét bộ nhân `亻` bước vào tựa lưng ngủ khò vào thân cây **`木`** → hóa thành **`休`** (Pô ngồi tựa cây ngủ!). Ô `4/5 ✓`. | `jingle_reveal` + VOICEVOX `やすむ`. |
| 6 | **Pô** | Chữ năm: gạch ngang ngay gốc cây để đánh dấu *cội nguồn* — đó là chữ {ほん}, nghĩa phổ biến nhất là *quyển sách*! | Nét bút đỏ gạch ngang dưới chân **`木`** → **`本`** bật mở ra thành quyển sách bay trang. Ô `5/5 ✓`. | `v5_paper_rip` + VOICEVOX `ほん` + `confetti_pop`. |
| 7 kết | **Lu** *(phải)* | Đố cậu thêm chữ thứ sáu: nếu gạch ngang ở *ngọn cây* là chữ *Mạt* nghĩa là gì? Bình luận đi — tập viết cả năm chữ có sẵn trên *langoo.org* đó nha! | Hiện câu đố chữ **`末`** (gạch dài trên ngọn `木`) + nút `BÌNH LUẬN ĐÁP ÁN!` + dải `langoo.org/dictionary`. | `v5_pop_vote` + `jingle_langoo`. |

**Comment ghim:** Đố cậu chữ `末` (gạch dài ở trên ngọn cây `木`) nghĩa là gì? Gợi ý: từ này nằm trong “cuối tuần” `週末` đó! Tập viết nét từng chữ Kanji miễn phí ngay tại mục Từ điển trên langoo.org nha.

---

## Tập 4 · `hn04-xin-loi-5-cap` · 5 cấp độ nói “XIN LỖI” — nhầm cấp với sếp là toang!

**Dạng:** 🔥 5 Cấp Độ (Góc cúi đầu) · **Thời lượng dự kiến:** ~40s · **Nhạc:** `po_sneaky_cat` → `po_quiz_tick`.
**Ý hình:** **Thước đo góc cúi đầu (`0° → 15° → 30° → 45° → 90°`)** vẽ kiểu kỹ thuật đo góc ngay cạnh Pô; mỗi nấc bật 1 thẻ tình huống cụ thể (bạn thân / lỡ va vai / phạm lỗi nặng / gặp sếp).
**Chữ bìa (10 chữ):** 5 CẤP ĐỘ **“XIN LỖI”** TIẾNG NHẬT — / NHẦM CẤP LÀ TOANG!

| # | Người nói | Lời thoại dự kiến | Hình ảnh | Âm thanh (Audio v5) |
|---|---|---|---|---|
| 1 hook | **Pô** *(1.06x)* | Năm cấp độ nói *“xin lỗi”* trong tiếng Nhật — dùng nhầm cấp với sếp là mất điểm ngay lập tức! | Frame 0: Thước đo góc quay vọt từ `0° → 90°` + biển báo đỏ `⚠ NHẦM CẤP = TOANG!` + Pô cúi gập người (`bow`). | `v5_sub_boom` + `v5_debate_buzzer`. |
| 2 | **Pô** | Cấp một cực nhẹ với bạn thân: {ごめん}, kiểu *“ơi xin lỗi nha”* lúc lỡ trễ vài phút. | Góc `15°` xanh mint: **ごめん** (*gomen*), nhãn `CHỈ DÙNG VỚI BẠN BÈ`. | VOICEVOX `ごめん` + `pop`. |
| 3 | **Lu** *(phải)* | Cấp hai chất con trai hoặc phim anime: {すまん}, nghe ngắn gọn nhưng *tuyệt đối đừng nói với sếp* nha! | Góc `15°` tím: **すまん** (*suman*), dấu đỏ gạch chéo `✕ SẾP`. | VOICEVOX nam `すまん` + `v5_record_scratch` nhẹ. |
| 4 | **Pô** | Cấp ba đa năng nhất ngoài đời: {すみません}, lỡ va nhẹ người lạ hay nhờ vả ai đều dùng được hết. | Góc `30°` xanh dương: **すみません** (*sumimasen*), nhãn `DÙNG MỌI NƠI ✓`. | VOICEVOX `すみません` + `v5_debate_ding`. |
| 5 | **Pô** | Cấp bốn chân thành nhận lỗi rõ ràng: {ごめんなさい}, dùng khi làm ai đó buồn thật sự. | Góc `45°` cam ấm: **ごめんなさい** (*gomennasai*), Pô mếu mắt long lanh (`cry`). | VOICEVOX `ごめんなさい` + `pop`. |
| 6 | **Pô** | Và cấp năm nặng đô nhất trong công việc: {もうしわけありません}, nghĩa là *vô cùng xin lỗi*, gặp sếp hay khách hàng bắt buộc phải dùng câu này! | Góc **`90°`** vàng-đỏ trang trọng! Chữ **申し訳ありません** đóng khung VIP + Pô cúi gập chuẩn Nhật. | `v5_sub_boom` + VOICEVOX nam `もうしわけありません` + `jingle_reveal`. |
| 7 kết | **Pô** | Nhớ kỹ nha: với sếp đừng nói *gomen* kẻo toang đó! Cả năm câu mình cất sẵn trên *langoo.org* rồi, tập sau test tai ba cặp từ nghe y hệt nhau! | Bảng tổng hợp 5 cấp + `langoo.org` + teaser `TẬP SAU ▸ 3 CẶP TỪ NGHE Y HỆT NHAU`. | `v5_pop_vote` + `jingle_langoo`. |

**Comment ghim:** Lưu lại ngay để đi làm công ty Nhật không bị “quê” nha! Nhiều bạn mới học hay dùng `ごめんなさい` với sếp vì tưởng dài là lịch sự, nhưng trong môi trường công sở Nhật từ đó nghe hơi trẻ con — chuẩn nhất vẫn là `申し訳ありません` hoặc `失礼いたしました` nhé!

---

## Tập 5 · `hn05-test-giong-nhau` · Test tai 3 cặp từ Nhật NGHE Y HỆT NHAU (nhầm 1 phách là toang!)

**Dạng:** 🎧 Test Tai Phản Xạ · **Thời lượng dự kiến:** ~45s · **Nhạc:** `po_quiz_tick` (ngắt nhạc mỗi câu nghe).
**Ý hình:** **Máy đo Phách Mora (Mora Beat Visualizer)** — mỗi phách là 1 khối neon phát sáng đúng theo nhịp giọng VOICEVOX, phách thừa (trường âm `あ`/`う` hoặc âm ngắt `っ`) bật đỏ rực!
**Chữ bìa (10 chữ):** 3 CẶP TỪ NHẬT NGHE Y HỆT — / **NHẦM 1 PHÁCH LÀ TOANG!**

| # | Người nói | Lời thoại dự kiến | Hình ảnh | Âm thanh (Audio v5) |
|---|---|---|---|---|
| 1 hook | **Pô** *(1.06x)* | Ba cặp từ tiếng Nhật *nghe y hệt nhau* — chỉ lệch một phách là biến chồng thành… tù nhân luôn á! | Frame 0: 2 sóng âm song song chớp đỏ + dấu `≠` nổ tung giữa khung + Pô che tai hoảng (`shock`). | `v5_sub_boom` + `st_glitch`. |
| 2 | **Pô** | Cặp một kinh điển: nghe xem từ này là *cô* hay *bà* nha — {おばあさん}! | 5 ô phách `お・ば・あ・さ・ん` bật sáng, đồng hồ đếm ngược `2 → 1`. | Ngắt BGM → VOICEVOX `おばあさん` + `tick_wood` ×2. |
| 3 | **Pô** | Đáp án là *bà*! Vì có trường âm *a* kéo dài, còn {おばさん} ngắn hơn một nhịp mới là *cô* nha! | So sánh 4 ô `おばさん (CÔ)` vs 5 ô `おば[あ]さん (BÀ)` — ô **`あ`** phát sáng đỏ! | `correct` + VOICEVOX `おばさん`. |
| 4 | **Lu** *(phải)* | Cặp hai cẩn thận âm ngắt nè: {きって} — nghĩa là *đến đây* hay *cắt đi*? | 3 ô phách có 1 ô lặng `き・[っ]・て`, đếm ngược `2 → 1`. | Ngắt BGM → VOICEVOX `きって` + `tick_wood` ×2. |
| 5 | **Lu** | Là *cắt đi* hoặc *con tem* đó! Nhờ có chữ *tsư* nhỏ khựng lại một nhịp, còn đọc liền {きて} mới là *đến đây*! | Chữ `っ` bật đỏ kiểu nút PAUSE `⏸`: `きて (ĐẾN)` vs `き[っ]て (CẮT / TEM)`. | `correct` + VOICEVOX `きて`. |
| 6 | **Pô** | Cặp ba trùm cuối dễ gây án mạng nhất: {しゅうじん} — đoán xem là *chồng mình* hay *tù nhân*?! | Khung đỏ `⚠ BOSS 3/3`: 2 thẻ `CHỒNG MÌNH 💍` vs `TÙ NHÂN ⛓️`, đếm ngược `2 → 1`. | `v5_tension_tick` + ngắt BGM → VOICEVOX nam `しゅうじん`. |
| 7 | **Pô** | Là *tù nhân* đó trời ơi! Kéo dài chữ *ư* là thành {しゅうじん} tù nhân, còn đọc ngắn gọn {しゅじん} mới là *chồng mình* nha! | Song sắt nhà tù rơi xuống quanh chữ **`囚人 (しゅうじん)`**, Pô cười xỉu (`dizzy`)! | `v5_door_slam` + `jingle_que` + VOICEVOX `しゅじん`. |
| 8 kết | **Pô** | Cậu nghe đúng mấy trên ba cặp, bình luận ngay đi! Mình lưu đủ cả ba cặp bẫy trên *langoo.org* rồi, tập sau hack năm chữ Kanji từ đúng một ô vuông nha! | Bảng điểm `?/3` + `langoo.org` + teaser `TẬP SAU ▸ 1 Ô VUÔNG 口 HACK 5 KANJI`. | `v5_pop_vote` + `jingle_langoo`. |

**Comment ghim:** Cậu nghe đúng mấy trên 3 cặp (`1/3`, `2/3` hay `3/3`)? Ở Nhật trường âm (`あ・い・う・え・お`) và âm ngắt (`っ`) đều được tính đúng bằng 1 nhịp phách (mora), đọc thiếu 1 nhịp là đổi sạch nghĩa luôn! Luyện nghe từng từ miễn phí trên langoo.org nha.

---

## Tập 6 · `hn06-kanji-mieng` · Chỉ từ 1 ô vuông 口, hack thuộc 5 Kanji cực dễ nhớ

**Dạng:** 🧩 Hack Kanji 30s · **Thời lượng dự kiến:** ~38s · **Nhạc:** `po_ramen_lofi`.
**Ý hình:** **Khối lắp ghép tối giản + mực đen trên giấy kỹ thuật** — ô vuông **`口`** màu cam tự trượt, xoay, nhân bản thành 5 chữ Kanji liên hoàn như trò xếp hình Tetris!
**Chữ bìa (10 chữ):** CHỈ TỪ 1 Ô VUÔNG **口**, / HACK THUỘC 5 KANJI SIÊU NHANH!

| # | Người nói | Lời thoại dự kiến | Hình ảnh | Âm thanh (Audio v5) |
|---|---|---|---|---|
| 1 hook | **Pô** *(1.06x)* | Chỉ từ một ô vuông *cái miệng* này, cậu hack thuộc luôn năm chữ Kanji trong chớp mắt! | Frame 0: Ô vuông **`口`** nảy giữa khung như khối Tetris, nhân bản bay tỏa ra 5 ô `1·2·3·4·5` + Pô chỉ bảng (`point`). | `v5_sub_boom` + `st_arcade_select`. |
| 2 | **Pô** | Chữ một: {くち} — vẽ y chang cái miệng đang mở, nghĩa là *cái miệng* hoặc *lối vào*. | Ô **`口`** nhấp nháy biến thành cái miệng Pô đang há ra ngoạm bánh. Ô `1/5 ✓`. | VOICEVOX `くち` + `v5_debate_ding`. |
| 3 | **Pô** | Chữ hai: nhét một ô vuông nhỏ lồng vào trong ô lớn là {かい}, giống vòng xoáy — nghĩa là *lần* hoặc *vòng quay*! | Ô nhỏ bay chui vào trong ô lớn xoay tít tạo thành **`回`** (`1回 = 1 LẦN`). Ô `2/5 ✓`. | `v5_whip_pan` + VOICEVOX `かい`. |
| 4 | **Pô** | Chữ ba: xếp chồng ba ô vuông thành hình tháp là {しな}, giống đống hộp hàng — nghĩa là *hàng hóa, sản phẩm*! | 3 ô `口` rơi xếp tháp `1-2-3` thành **`品`** (3 kiện hàng có mã vạch). Ô `3/5 ✓`. | `v5_plates_stack` + VOICEVOX `しな`. |
| 5 | **Pô** | Chữ bốn: thêm sóng âm phát ra phía trên cái miệng là {こと}, nghĩa là *lời nói, ngôn từ*! | 4 gạch sóng âm bật ra trên đỉnh ô **`口`** hóa thành chữ **`言`** (âm Hán Việt: NGÔN). Ô `4/5 ✓`. | `jingle_reveal` + VOICEVOX `こと`. |
| 6 | **Pô** | Chữ năm cực dễ nhớ: đặt số mười lên trên cái miệng là {ふるい} — chuyện truyền qua mười đời miệng kể lại, nghĩa là *cổ xưa, cũ kỹ*! | Chữ **`十`** (số 10) rơi khớp lên đỉnh **`口`** thành **`古`** phủ màu giấy cổ vintage. Ô `5/5 ✓`. | `v5_paper_rip` + VOICEVOX `ふるい` + `confetti_pop`. |
| 7 kết | **Lu** *(phải)* | Đố cậu chữ thưởng: ghép *cái miệng* đứng cạnh chữ *chim* hay chữ *nước* thì nhớ chữ nào dễ nhất? Bình luận chia sẻ mẹo học Kanji của cậu đi — bộ thẻ đầy đủ đã có trên *langoo.org* rồi nha! | Thẻ tổng kết 5 chữ `口 · 回 · 品 · 言 · 古` + `langoo.org` + nút `BÌNH LUẬN MẸO KANJI!`. | `v5_pop_vote` + `jingle_langoo`. |

**Comment ghim:** Trong 5 chữ `口・回・品・言・古`, cậu thấy chữ nào dễ nhớ nhất? *(Lưu ý nhỏ: giải thích “10 cái miệng” cho chữ `古` là mẹo nhớ trực quan giúp người mới thuộc mặt chữ nhanh, còn gốc giáp cốt văn là hình chiếc khiên/vật cổ đã cứng theo thời gian nha.)* Tập viết & ôn toàn bộ miễn phí tại langoo.org!
