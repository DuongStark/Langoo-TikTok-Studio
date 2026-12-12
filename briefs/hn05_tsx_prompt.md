Nhiệm vụ Art Director & Motion Engineer (chất lượng cao nhất, 100% 2D Bàn Khuông Nhạc Cổ & Máy Đếm Nhịp Metronome Nhật):
Chỉ tạo duy nhất 1 file: `src/v4/sets/hn05_lech_1_phach.tsx` (export `export const SETS: Record<string, React.FC<SetProps>> = { hn05_metronome: Hn05Metronome };`).
KHÔNG sửa `src/v4/hooks.tsx` (chủ phiên sẽ tự đăng ký!), KHÔNG chạy lệnh terminal, KHÔNG quét repo!

Đọc nhanh 3 file để khớp interface:
- `episodes/hn05-lech-1-phach/script.json`
- `src/v4/kit.tsx`
- `src/v4/sets/d34_sayonara.tsx` (chỉ đọc phần đầu để xem safe-zone, phụ đề TV-size và `PoSprite`)

=== TIMELINE ĐÃ BUILD THẬT (`episodes/hn05-lech-1-phach/timeline.json`, 30fps, 1187 frames = 39.57s) ===
- Scene 0 (`phase: "hook"`, `from: 0`, `to: 114`): beat `hook` (`po: "shock"`), cues: `metro_swing` @ 1, `portrait_flip` @ 36, `bars_slam` @ 45.
- Scene 1 (`phase: "pair1"`, `from: 114`, `to: 349`):
  * beat `p1a` (`from: 114`, `po: "point"`, `ja: 主人`), cues: `p1_staff` @ 114, `p1_three` @ 163, `p1_husband` @ 208.
  * beat `p1b` (`from: 228`, `po: "panic"`, `ja: 囚人`), cues: `p1_stretch` @ 229, `p1_prisoner` @ 323.
- Scene 2 (`phase: "pair2"`, `from: 349`, `to: 601`):
  * beat `p2a` (`from: 349`, `po: "cheer"`, `ja: おばさん`), cues: `p2_staff` @ 349, `p2_aunt` @ 445.
  * beat `p2b` (`from: 466`, `po: "cry"`, `ja: おばあさん`, `ytSubNudge` gắn ở `p2_grandma`!), cues: `p2_stretch` @ 467, `p2_grandma` @ 542, `p2_glare` @ 578.
- Scene 3 (`phase: "pair3"`, `from: 601`, `to: 802`):
  * beat `p3a` (`from: 601`, `po: "wave"`, `ja: 来て`), cues: `p3_staff` @ 601, `p3_come` @ 678.
  * beat `p3b` (`from: 698`, `po: "eureka"`, `ja: 切手`), cues: `p3_stop` @ 701, `p3_stamp` @ 781.
- Scene 4 (`phase: "tip"`, `from: 802`, `to: 988`): beat `tip` (`po: "proud"`), cues: `tip_metro` @ 802, `tip_beat` @ 887, `tip_done` @ 966.
- Scene 5 (`stage: "langoo"`, `phase: "outro"`, `from: 988`, `to: 1187`):
  * beat `cta1` (`from: 988`, `po: "think"`), cue: `gallery_pop` @ 1065.
  * beat `cta2` (`from: 1085`, `po: "wave"`), cue: `langoo_ping` @ 1143.

=== ASSET 2D MÀU NƯỚC ĐÃ CÀI SẴN TRONG `public/` (hãy ĐỌC TRỰC TIẾP để căn đúng tờ khuông nhạc kem ở giữa & máy đếm nhịp góc trên-trái!) ===
1. `episodes/hn05-lech-1-phach/art/bg_music_desk.png` (1080×1920, tranh màu nước mực tàu mặt bàn gỗ sồi nắng chiều với bóng lá cây, máy đếm nhịp gỗ cổ góc trên-trái và tờ giấy khuông nhạc kem đóng ghim đồng chính giữa!)

=== LUẬT NGHỆ THUẬT & KỸ THUẬT BẮT BUỘC ===
1. **100% 2D BÀN NHẠC CỔ ĐIỂN × MÁY ĐẾM NHỊP GỖ NHẬT (Antique Sheet Music Editorial):**
   - Bảng màu ấm sang: gỗ sồi ấm `#8D5B34`, giấy khuông nhạc kem `#FAF3E3`, mực nâu sẫm `#221914`, đỏ son cảnh báo `#C43728`, xanh chàm mực `#224870`, vàng đồng thau `#C9952B`.
   - **CƠ CHẾ ĐẾM PHÁCH MORA TRỰC QUAN (linh hồn của tập!):** Trên tờ khuông nhạc ở giữa, mỗi phách (mora) hiện bằng **một chấm nốt nhạc tròn đậm đều nhau (`●`)** sáng lần lượt theo nhịp lắc của **cây kim máy đếm nhịp gỗ SVG**! Khi kéo dài trường âm (`う`, `あ`) → một **thanh nốt dài màu đỏ son (`━`)** kéo giãn phách đó ra gấp đôi; khi gặp âm ngắt (`っ`) → một **dấu lặng âm nhạc SVG màu đỏ (`𝄽` vẽ bằng SVG!)** chen khựng vào giữa!
   - **ZERO EMOJI** ở mọi chỗ! Không `👨`, không `👮`, không `👵`, không `📮`, không `🔥`! Mọi minh họa nhỏ (chân dung vẽ nét mực anh chồng đeo nơ → lật sang áo sọc tù nhân sau song sắt; chân dung cô gái trẻ → lật thành bà cụ đeo kính tròn cầm que đan; bàn tay vẫy → con tem thư Nhật có răng cưa SVG!) đều vẽ tay bằng SVG nét mực hài hòa với giấy kem!
   - **KHÔNG có Cún Lu** (KHÔNG import `LuSprite`). Chỉ có Mèo Pô!
   - **KHÔNG AI slop** (không viền neon, không hộp phát sáng nhựa).
2. **SAFE-ZONE, PHỤ ĐỀ & CHUYỂN ĐỘNG HOOK (≥ 25% trong frames 0..60):**
   - Toàn bộ chữ/khuông nhạc/Pô/phụ đề nằm trong `x: 52..940`, `y: 115..1545`.
   - Phụ đề TV-size bám `beat.say.marks` / `beat.say.chunks` sắc nét ở `y: 1365..1535` (dùng khoảng cách từ thoáng `>= 0.34 * fontSize` & `whiteSpace: 'pre-wrap'` để không bao giờ dính chữ!).
   - Thanh tiến trình kiểu số ô nhịp (`CẶP 1/3 · 2/3 · 3/3` — tự ẩn trong 2,6s khi `YtSubToast` hiện ở `p2_grandma`!).
   - **Frame 0 (`hook`):** Trên `bg_music_desk.png` đẩy camera zoom/pan mượt (`scale 1.0 → 1.15`) + vệt nắng bóng lá đung đưa nhẹ — chính giữa khuông nhạc là **tấm thẻ chân dung vẽ mực** ban đầu ghi `しゅじん · CHỒNG` (3 chấm phách `● ● ●`) kèm **máy đếm nhịp gỗ SVG lớn lắc gắt qua lại** (`metro_swing` f=1); đúng `portrait_flip` (f=36) & `bars_slam` (f=45) một chấm đỏ `+1 PHÁCH` nảy vào → thẻ lật 180° thành **`しゅうじん · TÙ NHÂN!`** với **song sắt đen sập rầm xuống**! Chữ bìa 2 tầng (`ĐỌC LỆCH 1 PHÁCH,` / `BIẾN CHỒNG THÀNH TÙ NHÂN!`) ở `y: 115..355`, Pô (`shock`) rung hoảng! Đảm bảo hook motion frames 0..60 đạt **26–38%** hữu cơ!
3. **DIỄN HOẠT CHI TIẾT 6 PHASE:**
   - `pair1` (114..349): Tầng trên khuông nhạc: **`しゅじん`** (`3 phách: しゅ · じ · ん` → `CHỒNG CỦA MÌNH` + chân dung mực đeo cà vạt). Tầng dưới (`p1_stretch` f=229): phách 2 kéo đỏ dài ra **`しゅうじん`** (`4 phách: しゅ · う · じ · ん` → `TÙ NHÂN!` + áo sọc + song sắt sập ở `p1_prisoner` f=323!). Pô (`point` → `panic`).
   - `pair2` (349..601): Tầng trên: **`おばさん`** (`4 phách: お · ば · さ · ん` → `CÔ / DÌ` + chân dung tóc ngắn tươi tắn). Tầng dưới (`p2_stretch` f=467): thêm phách đỏ **`あ`** thành **`おばあさん`** (`5 phách` → `BÀ NGOẠI!` + chân dung bà đeo kính tròn + 2 tia liếc đỏ sắc ở `p2_glare` f=578!). Pô (`cheer` → `cry`, đổi góc!).
   - `pair3` (601..802): Tầng trên: **`きて`** (`2 phách: き · て` → `HÃY ĐẾN ĐÂY` + bàn tay mực vẫy). Tầng dưới (`p3_stop` f=701): chen **dấu lặng đỏ 1 phách `っ`** vào giữa thành **`きって`** (`3 phách: き · っ · て` → `CON TEM THƯ!` + con tem răng cưa cổ Nhật ở `p3_stamp` f=781!). Pô (`wave` → `eureka`).
   - `tip` (802..988): **Máy đếm nhịp gỗ SVG lớn ở giữa** lắc đều nhịp `TÍCH — TẮC — TÍCH — TẮC` cùng 2 quy tắc vàng trên khuông nhạc: `TRƯỜNG ÂM (━) = +1 PHÁCH` và `ÂM NGẮT (っ) = KHỰNG 1 PHÁCH`! Pô (`proud`).
   - `outro` (988..1187, `stage: "langoo"`): Bảng tổng kết 3 cặp trên tờ khuông nhạc siêu đáng Lưu (`しゅじん / しゅうじん`, `おばさん / おばあさん`, `きて / きって`) + huy hiệu `langoo.org` nét 100% (`langoo_ping` f=1143) + teaser `TẬP SAU ▸ 5 CẤP ĐỘ XIN LỖI: CÚI SAI GÓC LÀ TOANG!` + Pô (`think` → `wave`, TÁCH RỜI hoàn toàn khỏi `langoo.org` & teaser, 0% đè chữ!). Giữ nét 100% tới `f = 1173`, rồi **14 frame cuối (`f = 1173..1187`)** lật trang bản nhạc sắc nét về thẳng Frame 0 (KHÔNG crossfade mờ!).
4. **TYPE-SAFETY:** Kiểm kỹ mọi import & type để `npx tsc --noEmit` 0 lỗi ngay lần đầu!

Ghi xong `src/v4/sets/hn05_lech_1_phach.tsx` và báo ngắn gọn.
