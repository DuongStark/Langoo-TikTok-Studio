Nhiệm vụ Art Director & Motion Engineer (chất lượng cao nhất, 100% 2D Bảng Giờ Tàu Split-Flap & Sân Ga Hoàng Hôn Nhật):
Chỉ tạo duy nhất 1 file: `src/v4/sets/vnjp02_gio_cao_su.tsx` (export `export const SETS: Record<string, React.FC<SetProps>> = { vnjp02_flap: Vnjp02Flap };`).
KHÔNG sửa `src/v4/hooks.tsx` (chủ phiên sẽ tự đăng ký!), KHÔNG chạy lệnh terminal, KHÔNG quét repo!

Đọc nhanh 3 file để khớp interface:
- `episodes/vnjp02-gio-cao-su/script.json`
- `src/v4/kit.tsx` (xem `SetProps`, `PoSprite`, `LuSprite`, `beatAt`, `cue`, `textOf`)
- `src/v4/sets/d34_sayonara.tsx` (chỉ đọc phần đầu để xem safe-zone, phụ đề TV-size)

=== TIMELINE ĐÃ BUILD THẬT (`episodes/vnjp02-gio-cao-su/timeline.json`, 30fps, 1033 frames = 34.43s) ===
- Scene 0 (`phase: "hook"`, `from: 0`, `to: 111`): beat `hook` (`po: "panic"`), cues: `flap_roll` @ 1, `flap_vn` @ 32, `flap_jp` @ 88.
- Scene 1 (`phase: "jp1"`, `from: 111`, `to: 291`): beat `jp1` (`po: "angry"`, `ja: 5分前行動`), cues: `jp_enter` @ 111, `jp_rule` @ 148, `jp_five` @ 210, `jp_late` @ 267.
- Scene 2 (`phase: "vn1"`, `from: 291`, `to: 446`): beat `vn1` (`po: "smug"`), cues: `vn_enter` @ 291, `vn_dress` @ 361, `vn_msg` @ 393, `vn_home` @ 416.
- Scene 3 (`phase: "jp2"`, `from: 446`, `to: 632`): beat `jp2` (`po: "shock"`, `ja: 遅延証明書`, `ytSubNudge` gắn ở `jp2_cert` f=572!), cues: `jp2_train` @ 446, `jp2_delay` @ 463, `jp2_cert` @ 572, `jp2_boss` @ 608.
- Scene 4 (`phase: "save"`, `from: 632`, `to: 822`): beat `save` (`po: "bow"`, `ja: 遅れてすみません`), cues: `save_center` @ 632, `save_bow` @ 692, `save_flap` @ 784, `save_done` @ 810.
- Scene 5 (`stage: "langoo"`, `phase: "outro"`, `from: 822`, `to: 1033`):
  * beat `cta1` (`from: 822`, `po: "point"`), cues: `lu_whistle` @ 822, `ticket_jp` @ 836, `ticket_vn` @ 863.
  * beat `cta2` (`from: 911`, `po: "cheer"`), cues: `langoo_ping` @ 944, `loop_flap` @ 1011.

=== ASSET 2D ĐÃ CÀI SẴN TRONG `public/` (hãy ĐỌC TRỰC TIẾP cả 2 ảnh để căn chuẩn từng ô lật và mặt đồng hồ treo sân ga!) ===
1. `episodes/vnjp02-gio-cao-su/art/bg_flap_board.png` (1080×1920, tranh gouache bảng giờ tàu lật chữ cơ học khung đồng thau với hàng loạt ô đen rỗng có bản lề bạc cực sắc nét)
2. `episodes/vnjp02-gio-cao-su/art/bg_platform_dusk.png` (1080×1920, tranh màu nước sân ga Nhật hoàng hôn có vạch dẫn hướng màu vàng và MỘT ĐỒNG HỒ TRÒN TREO MẶT KEM TRỐNG ở giữa phía trên để bạn vẽ kim đồng hồ quay thật ngay bên trong!)

=== LUẬT NGHỆ THUẬT & KỸ THUẬT BẮT BUỘC ===
1. **100% 2D BẢNG SPLIT-FLAP CƠ KHÍ × SÂN GA HOÀNG HÔN NHẬT:**
   - Bảng màu: đen than bảng lật `#1F1D1B`, vàng đồng thau `#D4A13B`, kem chữ lật `#FAF5E8`, đỏ cờ VN/mộc `#C83E2B`, chàm Nhật `#1E4470`, cam hoàng hôn `#E68A3E`.
   - **ZERO EMOJI** ở mọi chỗ! Không `🇻🇳`, không `🇯🇵`, không `⏰`, không `🚆`, không `🔥`! Vẽ **cờ Việt Nam & cờ Nhật Bản SVG sắc nét**, ô chữ lật cơ học có khe bản lề ngang giữa ô, kim đồng hồ sân ga, tờ giấy chứng nhận tàu trễ `遅延証明書` có mộc đỏ nhà ga, 2 tấm vé tàu giấy bìa có lỗ bấm, cái còi trọng tài đồng!
   - **LUẬT CAMEO CÚN LU (CỰC KỲ NGHIÊM NGẶT):**
     * Suốt 5 cảnh đầu (`hook`, `jp1`, `vn1`, `jp2`, `save`): **TUYỆT ĐỐI KHÔNG CÓ CÚN LU!** Thân bài là **Pô tự tranh luận với chính mình** (Pô Phe Việt mé trái có mũ/khăn phụ kiện vui vui hoặc tem `PHE VIỆT`, Pô Phe Nhật mé phải có cà vạt đỏ + tem `PHE NHẬT`).
     * **Cún Lu (`<LuSprite />`) CHỈ xuất hiện CAMEO DUY NHẤT ĐÚNG ~1 GIÂY (khoảng 34 frame, `f = 822..856`)** ở đầu `outro` tại cue `lu_whistle` (f=822): Lu thò đầu từ mép trên/cạnh thổi cái còi trọng tài SVG (`TUÝT!!`), rồi thụt biến mất hoàn toàn ở `f = 856`! Từ `f = 856..1033` chỉ còn Mèo Pô!
2. **ĐẶC BIỆT QUAN TRỌNG — HOOK MOTION >= 45% (luật QA series `vn-vs-nhat`!):**
   - `studio qa` đo độ biến thiên pixel mỗi 0.2s (cách nhau 6 frame) trong `f = 0..60` trên ảnh xám 54×96 và YÊU CẦU **>= 45%**!
   - Hãy tạo chuyển động cơ khí split-flap cực đã & hữu cơ phủ kín toàn bộ bảng `bg_flap_board.png` trong `f = 0..60` (giữ Frame 0 đẹp như ảnh bìa!):
     * **Toàn bộ 10–12 hàng ô lật trên `bg_flap_board.png` LẬT CHỮ RÀO RÀO LIÊN TỤC** (các ký tự số/giờ/chữ lật đảo mỗi 2–3 frame với thanh gập giữa ô, nửa sáng kem nửa tối than luân phiên chớp lật khắp cả bảng từ trên xuống dưới, rồi nửa trên bên trái chốt **`19:30 · VIỆT NAM`** tại `flap_vn` f=32 và bên phải chốt **`18:50 · NHẬT BẢN`**!).
     * Kết hợp **2 kim đồng hồ khổng lồ SVG** quay vèo ngược chiều nhau kéo nhẹ 2 bên khung + Pô (`panic`) rung lắc ở giữa + zoom nhẹ `bg_flap_board.png` (`1.0 → 1.12`)!
     * Vì hàng chục ô split-flap đen↔kem lật rào rào phủ >70% diện tích màn hình mỗi 3 frame, độ đổi pixel mỗi 0.2s sẽ tự nhiên đạt **`55–70%`** (vượt xa 45% mà 100% đúng chất cơ khí bảng tàu, 0% neon slop!).
3. **DIỄN HOẠT CHI TIẾT 6 PHASE:**
   - `hook` (0..111): Bảng `bg_flap_board.png` lật rào rào + chữ bìa kiểu bảng lật đồng thau (`HẸN 7 GIỜ, MẤY GIỜ TỚI?` / `VIỆT 7 RƯỠI, NHẬT 6:50!`) ở `y: 115..355` + 2 dòng giờ khổng lồ **`19:30`** (đỏ VN) vs **`18:50`** (chàm Nhật) + Pô (`panic`).
   - `jp1` (111..291, trên `bg_platform_dusk.png`!): Nhìn đồng hồ tròn treo sân ga trong ảnh `bg_platform_dusk.png` — vẽ **mặt số & 2 kim đồng hồ SVG quay lùi về đúng `18:55`** (đánh dấu cung đỏ 5 phút `18:55 → 19:00`!)! Bảng lật mini trên sân ga hiện **`5分前行動`** (`ごふんまえこうどう · ĐẾN TRƯỚC 5 PHÚT`) + cờ Nhật SVG + thanh tỉ số split-flap `VIỆT 00 : 01 NHẬT`. Pô (`angry`) bên phải gắn cà vạt đỏ nhỏ.
   - `vn1` (291..446, chuyển sang `bg_flap_board.png` ấm đỏ-vàng!): Thanh tỉ số nhảy `VIỆT 01 : 01 NHẬT`! Khung lật bên trái hiện dòng tin nhắn kiểu bảng lật **`"ĐANG TỚI RỒI!"`** (`vn_msg` f=393) kèm đồng hồ chỉ `19:05` và dấu mộc châm biếm **`VẪN CÒN Ở NHÀ!`** (`vn_home` f=416)! Pô (`smug`) bên trái.
   - `jp2` (446..632, trở lại `bg_platform_dusk.png` hoàng hôn đậm!): Thanh tỉ số nhảy `VIỆT 01 : 02 NHẬT`! Đúng `jp2_delay` (f=463): dòng cảnh báo tàu trễ `DELAY +5 PHÚT` bật lên; đúng `jp2_cert` (f=572, `ytSubNudge` ẩn HUD trên 2,6s!): một **tờ giấy chứng nhận tàu trễ chính thức Nhật Bản vẽ tay SVG** rơi xuống từ trên kèm con dấu tròn đỏ nhà ga: **`遅延証明書`** (`ちえんしょうめいしょ · GIẤY CHỨNG NHẬN TÀU TRỄ`)! Pô (`shock`) bên phải mắt chữ A mồm chữ O!
   - `save` (632..822, trên `bg_platform_dusk.png` dịu sáng): Pô (`bow`, ở giữa) cúi gập đầu lễ phép (`save_bow` f=692) dưới tấm bảng lật lớn sáng ấm: **`遅れてすみません`** (`おくれてすみません · XIN LỖI VÌ ĐẾN TRỄ`) + nhãn **`CÂU CỨU MẠNG`** (`save_done` f=810).
   - `outro` (822..1033, `stage: "langoo"`, trên `bg_flap_board.png`):
     * **CAMEO CÚN LU ĐÚNG 1 GIÂY (`f = 822..856`):** `<LuSprite />` thò đầu ra bên góc trên cùng cái còi đồng SVG + chữ SFX **`TUÝT!!`** rồi biến mất sạch từ `f = 856`!
     * **Hai tấm vé tàu giấy bìa bấm lỗ lớn để Vote:** `1 · ĐÚNG GIỜ KIỂU NHẬT` (chàm Nhật, `ticket_jp` f=836) vs `2 · THOẢI MÁI KIỂU VIỆT` (đỏ VN, `ticket_vn` f=863) + huy hiệu bảng lật **`langoo.org`** nét 100% (`langoo_ping` f=944) + dải teaser `TẬP SAU ▸ LỆCH 1 PHÁCH BIẾN CHỒNG THÀNH TÙ NHÂN!` + Pô (`point` → `cheer`, tách rời sạch khỏi 2 vé & `langoo.org`!).
     * Giữ nét 100% tới `f = 1018`, rồi **15 frame cuối (`f = 1018..1033`)** dùng cú lật bảng split-flap đóng-mở sắc nét về thẳng Frame 0 (KHÔNG crossfade mờ!).
4. **SAFE-ZONE, PHỤ ĐỀ TV-SIZE & TYPE-SAFETY:**
   - Toàn bộ chữ/vé/bảng/Pô/phụ đề nằm trong `x: 52..940`, `y: 115..1545`.
   - Phụ đề TV-size sắc nét ở `y: 1365..1535` (dùng khoảng cách từ thoáng `>= 0.32 * fontSize` & `whiteSpace: 'pre-wrap'` để không bao giờ dính chữ!).
   - Kiểm kỹ mọi import & type để `npx tsc --noEmit` 0 lỗi ngay lần đầu!

Ghi xong `src/v4/sets/vnjp02_gio_cao_su.tsx` và báo ngắn gọn.
