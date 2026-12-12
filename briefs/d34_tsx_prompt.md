Nhiệm vụ Art Director & Motion Engineer (chất lượng cao nhất, 100% 2D thuần):
Chỉ tạo `src/v4/sets/d34_sayonara.tsx` và đăng ký `d34_manga` trong `src/v4/hooks.tsx`.
KHÔNG chạy lệnh terminal (`tsc`, `studio`, `python`), KHÔNG quét cả repo, KHÔNG sửa file khác!

Đọc nhanh 3 file sau để nắm đúng interface & style:
- `episodes/d34-sayonara/script.json`
- `src/v4/kit.tsx` (xem `SetProps`, `PoSprite`, `beatAt`, `cue`, `textOf`)
- `src/v4/sets/hn03_kanji_moc.tsx` (chỉ đọc phần layout safe-zone, `PoBox`, cách render phụ đề TV-size và export `SETS`)

=== TIMELINE ĐÃ BUILD THẬT (`episodes/d34-sayonara/timeline.json`, 30fps, 1104 frames = 36.8s) ===
- Scene 0 (`phase: "hook"`, `from: 0`, `to: 133`): beat `hook` (`po: "shock"`), cues: `boom` @ 1, `rip` @ 43, `freeze` @ 115.
- Scene 1 (`phase: "flashback"`, `from: 133`, `to: 274`): beat `flashback` (`po: "panic"`, `ja: さようなら`), cues: `clock_six` @ 133, `room_freeze` @ 259.
- Scene 2 (`phase: "why"`, `from: 274`, `to: 460`): beat `why` (`po: "think"`, `ja: さようなら`), cues: `strike_sayonara` @ 344, `stamp_no` @ 431.
- Scene 3 (`phase: "osakini"`, `from: 460`, `to: 612`): beat `osakini` (`po: "bow"`, `ja: お先に失礼します`), cues: `osakini_reveal` @ 506, `meaning_pop` @ 579.
- Scene 4 (`phase: "reply"`, `from: 612`, `to: 850`):
  * beat `reply1` (`from: 612`, `po: "point"`, `ja: お疲れ様でした`), cues: `otsukare_pop` @ 631, `otsukare_ok` @ 704.
  * beat `reply2` (`from: 738`, `po: "wave"`, `ja: またね`), cues: `matane_swipe` @ 750, `matane_done` @ 832.
- Scene 5 (`stage: "langoo"`, `phase: "outro"`, `from: 850`, `to: 1104`):
  * beat `cta1` (`from: 850`, `po: "stare"`), cue: `comment_pop` @ 921.
  * beat `cta2` (`from: 966`, `po: "proud"`), cues: `langoo_ping` @ 1008, `loop_bouquet` @ 1069.

=== ASSET 2D ĐÃ CÀI SẴN TRONG `public/` (dùng `staticFile(...)`) ===
1. `episodes/d34-sayonara/art/bg_office_manga.png` (1080×1920, tranh manga đen trắng văn phòng Nhật nét mực + screentone siêu nét)
2. `episodes/d34-sayonara/art/bg_doorway_manga.png` (1080×1920, tranh manga cửa kính văn phòng lúc hoàng hôn 18:00 có dải cam đỏ son ấm)
3. `episodes/d34-sayonara/art/prop_bouquet_box.png` (PNG trong suốt bó hoa chia tay màu đỏ son + thùng carton dọn đồ manga)

=== LUẬT NGHỆ THUẬT BẮT BUỘC (KHÔNG ĐƯỢC VI PHẠM) ===
1. **100% 2D MANGA EDITORIAL (Shonen Jump / Seinen Office Comedy):**
   - Bảng màu kiểm soát chặt: mực đen Sumi `#171412`, giấy manga kem `#FAF6EE`, xám screentone `#57534E`, **đỏ son Vermilion `#C83E2B`** làm màu nhấn duy nhất, xanh chàm băng giá `#1E3A5F` chỉ dùng đúng cú đóng băng `room_freeze`, và **Mèo Pô nguyên màu (`<PoSprite>`)** nổi bật trên nền manga đen trắng!
   - **ZERO EMOJI** ở mọi chỗ (tuyệt đối KHÔNG dùng emoji hệ thống như 🔥👇❌✅💐⏰...). Mọi icon (dấu gạch chéo cọ mực, dấu mộc hanko, kim đồng hồ, giọt mồ hôi manga, tia tốc độ, nét gầm gừ đóng băng, mũi tên) đều là SVG nét mực vẽ tay sắc sảo!
   - **KHÔNG có Cún Lu** (KHÔNG import `LuSprite`). Tập này chỉ có Mèo Pô!
   - **KHÔNG AI slop:** KHÔNG viền neon phát sáng, KHÔNG hộp gradient bóng loáng rẻ tiền, KHÔNG nền trống đơn điệu! Mọi khung panel đều có viền mực đen 5–6px + bóng cứng hard-shadow `6px 6px 0 #171412` + họa tiết screentone chấm bi SVG nhẹ.
2. **SAFE-ZONE TIKTOK / SHORTS NGHIÊM NGẶT (1080×1920):**
   - Toàn bộ chữ quan trọng, thẻ kiến thức, mộc, Pô, phụ đề nằm trong `x: 52..940` (chừa mép phải `x > 955` cho icon TikTok) và `y: 115..1545` (chừa 340px đáy trống cho caption TikTok).
   - Mọi cảnh đều có thanh tiến trình mini manga góc trên gọn gàng (`1/3 · 2/3 · 3/3` hoặc trang manga `CHƯƠNG 34` — tuyệt đối KHÔNG viết chữ "Ngày 34"!) và **phụ đề TV-size** dễ đọc bám đúng `beat.say.marks` / `beat.say.chunks` (chữ đã đọc đậm, chữ chưa đọc mờ 0.35, từ `hl` tô đỏ son `#C83E2B`, chữ Nhật `jp` dùng `JP_SANS` đậm). Ở cảnh `hook`, chữ bìa đặt nổi bật ở phía trên (`y: 130..390`), không để đè lên mặt Pô.
3. **CHUYỂN ĐỘNG MẠNH & SẮC NÉT TỪ FRAME 0:**
   - Frame 0 KHÔNG bao giờ tĩnh! Phải có: `bg_office_manga.png` đẩy camera chậm + vòng tia tốc độ manga SVG (`speedlines`) rung/xoay mạnh theo nhịp + biểu ngữ dọc `送別会` treo góc phải đung đưa + Mèo Pô (`shock`, size ~470px, lệch trái/giữa) ôm `prop_bouquet_box.png` rung bần bật + chữ bìa manga 2 tầng (`ĐỪNG NÓI SAYONARA VỚI SẾP,` / `TƯỞNG TỚ NGHỈ VIỆC!`) đóng khung đậm nét mực. Tại cue `rip` (f=43) bật hiệu ứng xé trang/rung nhẹ + chữ SFX manga `ガーン!!`; tại cue `freeze` (f=115) chớp tương phản mạnh kiểu manga đứng hình!
4. **DIỄN HOẠT CHI TIẾT TỪNG PHASE:**
   - `flashback`: `bg_office_manga.png` chia bố cục trang truyện (khung trên đồng hồ tường SVG kim quay gắt về đúng `18:00`, bóng chữ SFX `カチン`), Pô (`panic`) bật bong bóng thoại nhọn manga ghi lớn `さようなら` (`sayōnara`). Đúng `room_freeze` (f=259): phủ lớp mực xanh băng giá `#1E3A5F` kết hợp vệt sọc dọc trầm uất manga (`シーン…`) + vết nứt băng mực trắng quanh viền!
   - `why`: Nền giấy manga kem + screentone viền + thẻ giải nghĩa lớn chính giữa: chữ cọ mực khổng lồ `さようなら` + phụ đề nghĩa `CHIA TAY RẤT LÂU MỚI GẶP LẠI`. Đúng `strike_sayonara` (f=344): hai nhát cọ đỏ son chéo nhau gạch phăng chữ `さようなら`! Đúng `stamp_no` (f=431): con dấu hanko đỏ vuông `KHÔNG DÙNG MỖI NGÀY` đập mạnh xuống kèm rung nhẹ khung hình. Pô (`think`, đứng góc dưới-phải hoặc trái đổi chỗ so với cảnh trước).
   - `osakini`: Đổi nền sang `bg_doorway_manga.png` (hoàng hôn ấm rực rỡ!) + tia sáng chéo ấm từ cửa kính. Pô (`bow`, size ~460px) cúi chào lễ phép. Đúng `osakini_reveal` (f=506): thẻ thư pháp ngang/dọc mở bung ra cực sang — **`お先に失礼します`** (furigana `おさきにしつれいします`, romaji `osaki ni shitsurei shimasu`) + mộc đỏ `CHUẨN CÔNG SỞ`. Đúng `meaning_pop` (f=579): dải băng đỏ son bật lên nguyên văn **`EM XIN PHÉP VỀ TRƯỚC`**!
   - `reply`: Trên nền `bg_doorway_manga.png` (chia 2 tầng panel manga đối đáp):
     * Beat `reply1` (`otsukare_pop` f=631): bong bóng thoại đồng nghiệp từ phải bung ra **`お疲れ様でした`** (`おつかれさまでした · otsukaresama deshita`), đúng `otsukare_ok` (f=704) bật nghĩa **`HÔM NAY VẤT VẢ RỒI`** + dấu tích mực vẽ tay. Pô (`point`) ở bên trái.
     * Beat `reply2` (`matane_swipe` f=750): chuyển panel chéo manga tươi sáng! Thẻ bạn thân **`またね`** (`mata ne · hẹn gặp lại nha — BẠN THÂN`) bung ra với nền halftone ấm, Pô (`wave`) chuyển sang phải vẫy tay!
   - `outro` (`stage: "langoo"`): Bảng tổng kết 3 dòng siêu đáng Lưu (Save-worthy Manga Pocket Card):
     * Dòng 1 (gạch đỏ): `さようなら` — tránh nói lúc tan làm
     * Dòng 2 (viền đỏ son nổi bật): `お先に失礼します` — em xin phép về trước
     * Dòng 3 (mực đen): `お疲れ様でした · またね` — đáp lại · chào bạn thân
     Kèm nhãn biên tập `langoo.org` (bật nhịp ở `langoo_ping` f=1008) + dải teaser `TẬP SAU ▸ TẤT THỦNG Ở NHÀ BẠN NHẬT: CHỌN A, B HAY C?` + Mèo Pô (`stare` → `proud`) ôm lại `prop_bouquet_box.png` ở góc dưới, và từ `loop_bouquet` (f=1069) kéo nhanh bố cục về gợi nhớ frame 0 (loop mượt!).

5. **TYPE-SAFETY:** Kiểm tra kỹ mọi type import (`SetProps`, `PoSprite`, `beatAt`, `cue`, `textOf` từ `../kit`, `FONT`, `HAND`, `JP_SANS`, `pop` từ `../ui`, `AbsoluteFill`, `Img`, `interpolate`, `spring`, `staticFile`, `Easing` từ `remotion`) để đảm bảo `npx tsc --noEmit` 0 lỗi ngay lần đầu!

Thực hiện ngay bây giờ và báo ngắn gọn các file đã ghi.
