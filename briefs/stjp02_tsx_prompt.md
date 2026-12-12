Nhiệm vụ Art Director & Motion Engineer (chất lượng cao nhất, 100% 2D Ukiyo-e Woodblock Sugoroku):
Chỉ tạo duy nhất 1 file: `src/v4/sets/stjp02_tat_thung.tsx` (export `export const SETS: Record<string, React.FC<SetProps>> = { stjp02_sugoroku: Stjp02Sugoroku };`).
KHÔNG sửa `src/v4/hooks.tsx` (chủ phiên sẽ tự đăng ký để không đụng lúc đang render tập khác!), KHÔNG chạy lệnh terminal, KHÔNG quét repo!

Đọc nhanh 3 file để khớp interface:
- `episodes/stjp02-tat-thung/script.json`
- `src/v4/kit.tsx`
- `src/v4/sets/d34_sayonara.tsx` (chỉ đọc phần đầu để xem cách dùng safe-zone, phụ đề TV-size và `PoSprite`)

=== TIMELINE ĐÃ BUILD THẬT (`episodes/stjp02-tat-thung/timeline.json`, 30fps, 916 frames = 30.53s) ===
- Scene 0 (`phase: "hook"`, `from: 0`, `to: 103`): beat `hook` (`po: "panic"`), cues: `hook_dice` @ 1, `hook_abc` @ 60.
- Scene 1 (`phase: "optA"`, `from: 103`, `to: 293`): beat `opt_a` (`po: "shock"`, `ja: 土足厳禁`), cues: `a_pick` @ 103, `a_fail` @ 156, `a_heart` @ 175.
- Scene 2 (`phase: "optB"`, `from: 293`, `to: 471`): beat `opt_b` (`po: "cry"`), cues: `b_pick` @ 293, `b_fail` @ 358, `b_heart` @ 447.
- Scene 3 (`phase: "optC"`, `from: 471`, `to: 713`): beat `opt_c` (`po: "bow"`, `ja: お邪魔します`), cues: `c_pick` @ 471, `c_clear` @ 585, `c_slipper` @ 652.
- Scene 4 (`stage: "langoo"`, `phase: "outro"`, `from: 713`, `to: 916`):
  * beat `cta1` (`from: 713`, `po: "cheer"`), cue `score_pop` @ 754.
  * beat `cta2` (`from: 796`, `po: "point"`), cue `langoo_ping` @ 819.

=== ASSET 2D UKIYO-E ĐÃ CÀI SẴN TRONG `public/` (dùng `staticFile(...)`, bạn có thể đọc trực tiếp để căn tọa độ) ===
1. `episodes/stjp02-tat-thung/art/bg_genkan_ukiyoe.png` (1080×1920, góc nhìn sát sàn genkan nhà Nhật phong cách mộc bản Ukiyo-e cổ)
2. `episodes/stjp02-tat-thung/art/bg_sugoroku_board.png` (1080×1920, bàn cờ Sugoroku thời Edo giấy washi vàng ngà + ô cờ quanh co)
3. `episodes/stjp02-tat-thung/art/prop_slippers.png` (PNG trong suốt 444×552, đôi dép đi trong nhà Ukiyo-e)
4. `episodes/stjp02-tat-thung/art/prop_sneakers.png` (PNG trong suốt 433×574, đôi giày thể thao Ukiyo-e)

=== LUẬT NGHỆ THUẬT & KỸ THUẬT BẮT BUỘC ===
1. **100% 2D MỘC BẢN UKIYO-E × BÀN CỜ SUGOROKU THỜI EDO:**
   - Bảng màu mộc bản cổ: giấy washi vàng ngà `#F5ECD7`, chàm Indigo `#1E3A5F`, đỏ gạch son `#B83B2A`, xanh rêu `#4B6B4C`, mực đen Sumi `#1C1814`. Viền mực in mộc bản + bóng cứng lệch màu nhẹ (misregistration print aesthetic).
   - **ZERO EMOJI** ở mọi chỗ! Trái tim HP (3 mạng), dấu mộc `負` (thua), `減` (mất tim), `上がり` (thắng/về đích), chiếc tất thủng thò ngón chân, con xúc xắc gỗ Edo, chiếc quạt giấy bung mở, bóng 3 người nhà chủ — TẤT CẢ vẽ bằng SVG nét mực Ukiyo-e tinh xảo!
   - **KHÔNG có Cún Lu** (KHÔNG import `LuSprite`). Chỉ có Mèo Pô!
   - **KHÔNG AI slop** (không viền neon, không hộp cyber-arcade!).
2. **ĐẶC BIỆT QUAN TRỌNG — HOOK MOTION >= 45% (luật QA series `sinh-ton-nhat`!):**
   - `studio qa` đo độ biến thiên pixel giữa các khung hình trong 2 giây đầu (frames 0..60) của series `sinh-ton-nhat` và YÊU CẦU **>= 45%** (nếu dưới 45% sẽ bị báo lỗi!).
   - Hãy tạo chuyển động 2D tự nhiên, sống động, có ý nghĩa kể chuyện phủ rộng khung hình ngay trong frames 0..60:
     * Nền `bg_genkan_ukiyoe.png` zoom/pan mạnh mẽ (vd scale 1.0 → 1.18 kết hợp pan Y nhẹ để tạo cảm giác cúi nhìn xuống sàn genkan!).
     * Hai dải mây Ukiyo-e (kasumi) / sóng mực chạy lướt ngang ở nền trước & nền sau.
     * Con xúc xắc gỗ Edo SVG lớn lăn xoay băng ngang qua khung hình (`hook_dice` f=1..55).
     * Hình vẽ SVG chiếc tất len bị thủng một lỗ tròn lớn có ngón chân Pô thò ra ngoe nguẩy mạnh + tia giật mình mộc bản xoay nhịp!
     * Ba thẻ gỗ `A · ĐI CẢ GIÀY` / `B · QUAY LƯNG XẾP` / `C · HƯỚNG VÀO NHÀ` trồi trượt vào sống động cùng 3 mộc tim HP đỏ ở góc trên!
     * Mèo Pô (`panic`, ~440px) rung hốt hoảng bên cạnh!
   - Nhớ vẫn đảm bảo **Frame 0** đẹp như ảnh bìa (chữ bìa `TẤT THỦNG NHÀ BẠN NHẬT,` / `A, B HAY C?!` rõ rực ngay frame 0 ở vùng trên `y: 120..360`, KHÔNG che mặt Pô, KHÔNG đặt chữ ở `x > 945` hoặc `y > 1545`).
3. **DIỄN HOẠT 5 PHASE SẮC NÉT:**
   - `hook` (0..103): Trên `bg_genkan_ukiyoe.png` — góc nhìn sát sàn genkan, 3 cái bóng mực nhà chủ cúi nhìn từ trên xuống, chiếc tất thủng to giữa khung, xúc xắc gỗ lăn ngang, 3 mộc tim HP đỏ (3/3), thẻ A/B/C bung ra ở `hook_abc` (f=60).
   - `optA` (103..293): Trên `bg_sugoroku_board.png` — quân cờ Pô (`shock`) nhảy vào ô A cùng `prop_sneakers.png` bước thẳng lên sàn gỗ! Đúng `a_fail` (f=156): con dấu mộc đen-đỏ khổng lồ **`負 · THUA NGAY`** đập rầm xuống + thẻ thư pháp mộc bản **`土足厳禁`** (`どそくげんきん · CẤM MANG GIÀY VÀO NHÀ`) nổ ra! Đúng `a_heart` (f=175): mộc tim HP vỡ tan (vẽ vết nứt mực, giảm về `0/3` rồi hồi lại `3/3` cho lượt thử B!).
   - `optB` (293..471): Trên `bg_sugoroku_board.png` — ô B, Pô (`cry`) quay lưng xếp `prop_sneakers.png` sai hướng, mũi tên mực chỉ vào lưng Pô cảnh báo thất lễ. Đúng `b_fail` (f=358): dấu mộc đỏ **`MẤT TIM · THẤT LỄ`** đóng xuống; đúng `b_heart` (f=447): 1 mộc tim HP nứt vỡ (`3/3 → 2/3`)!
   - `optC` (471..713): Trở lại `bg_genkan_ukiyoe.png` ấm áp + ánh quạt giấy đỏ-vàng thời Edo! Pô (`bow`, mặt hướng vào nhà) cúi chào. Đúng `c_clear` (f=585): quạt giấy mở rộng rực rỡ sau thẻ thư pháp **`お邪魔します`** (`おじゃまします · XIN PHÉP LÀM PHIỀN`) + dấu mộc vàng-đỏ **`上がり · SỐNG SÓT!`**! Đúng `c_slipper` (f=652): `prop_sneakers.png` xoay mượt 180° hướng mũi ra cửa, rồi `prop_slippers.png` trượt êm vào che kín chiếc tất thủng!
   - `outro` (713..916, `stage: "langoo"`): Bảng tổng kết Sugoroku gọn đẹp (3 ô A ✗ / B ✗ / C ✓ `お邪魔します`), thanh `langoo.org` mộc bản (`langoo_ping` f=819), teaser `MÀN 3 ▸ BẤM NHẦM NÚT THANG MÁY KẸP LUÔN SẾP!`, Pô (`cheer` → `point`), 25 frame cuối lướt êm về khung genkan gợi nhớ frame 0 (loop!).
4. **SAFE-ZONE & PHỤ ĐỀ TV-SIZE:**
   - Toàn bộ chữ/thẻ/Pô/phụ đề trong `x: 52..940`, `y: 115..1545`.
   - Phụ đề TV-size bám `beat.say.marks` & `beat.say.chunks` sắc nét ở `y: 1365..1535` (không để chữ chạm đáy 340px TikTok).
   - Type-safe 100%, không để sót import thừa hay lỗi TS.

Ghi xong `src/v4/sets/stjp02_tat_thung.tsx` và báo ngắn gọn.
