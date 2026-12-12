Nhiệm vụ Art Director & Motion Engineer (chất lượng cao nhất, 100% 2D Bàn Vẽ Kỹ Thuật Kiến Trúc & Thước Đo Góc Cúi Đầu Nhật `0° → 90°`):
Chỉ tạo duy nhất 1 file: `src/v4/sets/hn07_xin_loi_5_cap.tsx` (export `export const SETS: Record<string, React.FC<SetProps>> = { hn07_bow_angle: Hn07BowAngle };`).
KHÔNG sửa `src/v4/hooks.tsx` (chủ phiên sẽ tự đăng ký!), KHÔNG chạy lệnh terminal, KHÔNG quét repo!

Đọc nhanh 3 file để khớp interface:
- `episodes/hn07-xin-loi-5-cap/script.json`
- `src/v4/kit.tsx`
- `src/v4/sets/d34_sayonara.tsx` (chỉ đọc phần đầu để xem safe-zone, phụ đề TV-size và `PoSprite`)

=== TIMELINE ĐÃ BUILD THẬT (`episodes/hn07-xin-loi-5-cap/timeline.json`, 30fps, 1123 frames = 37.43s) ===
- Scene 0 (`phase: "hook"`, `from: 0`, `to: 109`): beat `hook` (`po: "shock"`), cues: `ruler_drop` @ 1, `wrong_angle` @ 5, `sweep_90` @ 74.
- Scene 1 (`phase: "lv12"`, `from: 109`, `to: 405`):
  * beat `lv1` (`from: 109`, `po: "wave"`, `ja: ごめん`), cues: `lv1_angle` @ 109, `lv1_hand` @ 146.
  * beat `lv2` (`from: 247`, `po: "point"`, `ja: すみません`), cues: `lv2_bump` @ 261, `lv2_angle` @ 297, `lv2_double` @ 375.
- Scene 2 (`phase: "lv3"`, `from: 405`, `to: 567`): beat `lv3` (`po: "cry"`, `ja: ごめんなさい`), cues: `lv3_mistake` @ 405, `lv3_angle` @ 466, `lv3_tear` @ 538.
- Scene 3 (`phase: "lv4"`, `from: 567`, `to: 752`): beat `lv4` (`po: "bow"`, `ja: 申し訳ありません`, `ytSubNudge` gắn ở `lv4_angle`!), cues: `lv4_boss` @ 586, `lv4_angle` @ 646, `lv4_stamp` @ 726.
- Scene 4 (`phase: "lv5"`, `from: 752`, `to: 940`): beat `lv5` (`po: "panic"`, `ja: 土下座`), cues: `lv5_wind` @ 752, `lv5_angle` @ 827, `lv5_rare` @ 905.
- Scene 5 (`stage: "langoo"`, `phase: "outro"`, `from: 940`, `to: 1123`):
  * beat `cta1` (`from: 940`, `po: "cheer"`), cue: `fan_pop` @ 971.
  * beat `cta2` (`from: 1018`, `po: "proud"`), cues: `langoo_ping` @ 1079, `loop_tick` @ 1112.

=== ASSET 2D BÀN VẼ KIẾN TRÚC ĐÃ CÀI SẴN TRONG `public/` (hãy ĐỌC TRỰC TIẾP để căn chuẩn khung giấy ô vuông!) ===
1. `episodes/hn07-xin-loi-5-cap/art/bg_drafting_table.png` (1080×1920, tranh vẽ tay 2D bàn vẽ kiến trúc Nhật nền giấy kẻ ô vuông xanh chàm cyanotype & kem ngà, viền gỗ hai bên, compa đồng thau và bút chì cổ góc trên-phải!)

=== LUẬT NGHỆ THUẬT & KỸ THUẬT BẮT BUỘC ===
1. **100% 2D BẢN VẼ KỸ THUẬT KIẾN TRÚC × THƯỚC ĐO GÓC GỖ NHẬT (`青焼き` Drafting Aesthetic):**
   - Bảng màu cực sang & nhất quán: xanh chàm bản vẽ `#1E436E`, kem giấy kỹ thuật `#F8F4EA`, đỏ son nét ghi chú kiến trúc `#C63A2B`, vàng đồng thau thước/compa `#C8942A`, mực đen kỹ thuật `#1B1917`.
   - **TRỤC CHUYỂN ĐỘNG TRUNG TÂM (linh hồn của tập!):** Một **Thước Đo Góc Kiến Trúc SVG Cỡ Lớn (0° → 90°)** có chia vạch độ sắc nét, **cung rẻ quạt tô đỏ son mở rộng theo góc cúi thật**, cùng **hình vẽ kỹ thuật mảnh (technical silhouette diagram) mô phỏng góc cúi đầu `0° / 15° / 30° / 45° / 90°`** quay mượt theo đúng từng cấp độ!
   - **ZERO EMOJI** ở mọi chỗ! Không `🙇`, không `📐`, không `🔥`, không `✅`!
   - **KHÔNG có Cún Lu** (KHÔNG import `LuSprite`). Chỉ có Mèo Pô!
   - **KHÔNG AI slop** (không viền neon, không hộp phát sáng nhựa).
2. **SAFE-ZONE, PHỤ ĐỀ & CHUYỂN ĐỘNG HOOK (≥ 25% trong frames 0..60):**
   - Toàn bộ chữ/thước/Pô/phụ đề nằm trong `x: 52..940`, `y: 115..1545`.
   - Phụ đề TV-size bám `beat.say.marks` / `beat.say.chunks` sắc nét ở `y: 1365..1535` (khoảng cách từ `>= 0.34 * fontSize` & `whiteSpace: 'pre-wrap'` để không dính chữ!).
   - Thanh tiến trình 5 nấc góc kiểu thước kỹ thuật (`0° · 15° · 30° · 45° · 90°` — tự ẩn 2,6s khi `YtSubToast` hiện ở `lv4_angle`!).
   - **Frame 0 (`hook`):** Trên `bg_drafting_table.png` đẩy camera mượt (`scale 1.0 → 1.14`) — chính giữa là **Thước Đo Góc khổng lồ đang quét vèo cung đỏ son từ `0° → 90°`** kèm 5 vạch mốc `15° / 30° / 45° / 90°` bật đèn mực lần lượt + nét vẽ kỹ thuật mũi tên cong + chữ bìa 2 tầng kiểu khung tên bản vẽ kiến trúc (`5 CẤP XIN LỖI Ở NHẬT:` / `CÚI SAI GÓC LÀ TOANG!`) ở `y: 115..355` + Pô (`shock`) rung hoảng! Đảm bảo hook motion frames 0..60 đạt **28–42%** hữu cơ!
3. **DIỄN HOẠT CHI TIẾT 6 PHASE (LEO THANG 5 CẤP GÓC CÚI SIÊU DỄ NHỚ):**
   - `lv12` (109..405):
     * Beat `lv1` (109..247): Thước chỉ **`0° · CẤP 1 (BẠN THÂN)`** — thẻ bản vẽ **`ごめん`** (`gomen · XIN LỖI NHA`) + biểu đồ kỹ thuật người đứng thẳng `0°` giơ tay vẫy nhẹ (`lv1_hand` f=146). Pô (`wave`).
     * Beat `lv2` (247..405): Thước quét sang **`15° · CẤP 2 (会釈 · VA NHẸ)`** — thẻ **`すみません`** (`sumimasen`) + 2 tem đỏ-xanh bật ở `lv2_double` (f=375): **`XIN LỖI`** + **`CẢM ƠN`**! Biểu đồ cúi nhẹ `15°`. Pô (`point`).
   - `lv3` (405..567): Thước quét xuống **`30° · CẤP 3 (敬礼 · LÀM SAI RÕ)`** — thẻ **`ごめんなさい`** (`gomennasai · TỚ THẬT LÒNG XIN LỖI`), biểu đồ cúi rõ `30°` + giọt nước mắt nét mực ở `lv3_tear` (f=538). Pô (`cry`).
   - `lv4` (567..752): Thước quét sâu xuống **`45° · CẤP 4 (最敬礼 · SẾP / VIỆC LỚN)`** — thẻ bản vẽ trang trọng **`申し訳ありません`** (`もうしわけありません · VÔ CÙNG XIN LỖI`) + mộc đỏ `CÔNG SỞ CHUẨN` ở `lv4_stamp` (f=726). Biểu đồ cúi sâu `45°`! Pô (`bow`).
   - `lv5` (752..940): Thước đập kịch sàn **`90° · CẤP 5 (KỊCH KHUNG TRÊN PHIM)`** — thẻ đóng khung đỏ son **`土下座`** (`どげざ · QUỲ RẠP CHẠM TRÁN 90°`) + hình vẽ kỹ thuật quỳ rạp 90° + dấu mộc cảnh báo **`NGOÀI ĐỜI CỰC HIẾM DÙNG!`** (`lv5_rare` f=905)! Pô (`panic`) nghiêng người chấn động!
   - `outro` (940..1123, `stage: "langoo"`): **Quạt Thước Đo Góc Tổng Hợp 5 Cấp** (siêu đáng Lưu! Liệt kê đủ 5 dòng gọn nét từ `0° ごめん` → `15° すみません` → `30° ごめんなさい` → `45° 申し訳ありません` → `90° 土下座`) + khung tên bản vẽ **`langoo.org`** nét 100% (`langoo_ping` f=1079) + teaser `TẬP SAU ▸ ĐI NHÀ HÀNG NHẬT GỌI MÓN KHÔNG CẦN SỢ!` + Pô (`cheer` → `proud`, TÁCH RỜI hoàn toàn khỏi bảng tổng kết & `langoo.org`, 0% đè chữ!). Giữ nét 100% tới `f = 1109`, rồi **14 frame cuối (`f = 1109..1123`)** quét thước kiến trúc gọn sắc về thẳng Frame 0 (KHÔNG crossfade mờ!).
4. **TYPE-SAFETY:** Kiểm kỹ mọi import & type để `npx tsc --noEmit` 0 lỗi ngay lần đầu!

Ghi xong `src/v4/sets/hn07_xin_loi_5_cap.tsx` và báo ngắn gọn.
