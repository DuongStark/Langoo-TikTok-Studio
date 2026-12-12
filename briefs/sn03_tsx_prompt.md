Nhiệm vụ Art Director & Motion Engineer (chất lượng cao nhất, 100% 2D Nhà Tắm Suối Nước Nóng Gỗ Hinoki Bốc Khói Màu Nước — Studio Ghibli Twilight Onsen):
Chỉ tạo duy nhất 1 file: `src/v4/sets/sn03_onsen.tsx` (export `export const SETS: Record<string, React.FC<SetProps>> = { sn03_onsen: Sn03Onsen };`).
KHÔNG sửa `src/v4/hooks.tsx` (chủ phiên sẽ tự đăng ký!), KHÔNG chạy lệnh terminal, KHÔNG quét repo!

Đọc nhanh 3 file để khớp interface:
- `episodes/sn03-onsen/script.json`
- `src/v4/kit.tsx`
- `src/v4/sets/sn02_capsule.tsx` (chỉ đọc phần đầu để xem safe-zone, phụ đề TV-size khoảng cách chữ thoáng và `PoSprite`)

=== TIMELINE ĐÃ BUILD THẬT (`episodes/sn03-onsen/timeline.json`, 30fps, 1034 frames = 34.47s) ===
- Scene 0 (`phase: "hook"`, `from: 0`, `to: 126`): beat `hook` (`po: "panic"`), cues: `steam_rise` @ 1, `towel_reveal` @ 39, `three_rules` @ 97.
- Scene 1 (`phase: "rule1"`, `from: 126`, `to: 286`): beat `rule1` (`po: "shock"`, `ja: かけ湯`), cues: `rule_one` @ 126, `no_swimsuit` @ 156, `kakeyu_pour` @ 227.
- Scene 2 (`phase: "rule2"`, `from: 286`, `to: 461`): beat `rule2` (`po: "cry"`, `ja: タオル`, `ytSubNudge` gắn ở `towel_head` f=424!), cues: `rule_two` @ 286, `towel_alarm` @ 371, `towel_head` @ 424.
- Scene 3 (`phase: "rule3"`, `from: 461`, `to: 648`): beat `rule3` (`po: "think"`), cues: `rule_three` @ 461, `rule_board` @ 540, `allow_sign` @ 623.
- Scene 4 (`phase: "milk"`, `from: 648`, `to: 831`): beat `milk` (`po: "eat"`, `ja: 温泉`, `stamp: "SANG CHẤN #03 · 4/10"`), cues: `milk_bottle` @ 648, `milk_gulp` @ 692, `onsen_glow` @ 767.
- Scene 5 (`stage: "langoo"`, `phase: "outro"`, `from: 831`, `to: 1034`):
  * beat `cta1` (`from: 831`, `po: "stare"`), cue: `vote_pop` @ 900.
  * beat `cta2` (`from: 918`, `po: "wave"`), cues: `langoo_ping` @ 967, `loop_steam` @ 1006.

=== ASSET 2D MÀU NƯỚC ĐÃ CÀI SẴN TRONG `public/` (hãy ĐỌC TRỰC TIẾP để căn bồn nước ngọc bích, xô gỗ Hinoki & 2 đèn lồng!) ===
1. `episodes/sn03-onsen/art/bg_onsen_twilight.png` (1080×1920, tranh màu nước mực tàu Studio Ghibli nhà tắm suối nước nóng gỗ Hinoki hoàng hôn có bồn nước ngọc bích bốc khói, xô gỗ + khăn trắng + gáo tre trên thành đá, 2 đèn lồng giấy phát sáng, hàng rào tre và núi thông chàm)

=== LUẬT NGHỆ THUẬT & KỸ THUẬT BẮT BUỘC ===
1. **100% 2D NHÀ TẮM GỖ HINOKI MÀU NƯỚC & MỰC TÀU (Studio Ghibli Twilight Onsen):**
   - Bảng màu ấm-dịu tuyệt đẹp: gỗ Hinoki mật ong `#C48446`, xanh ngọc bích suối khoáng `#46A6A3`, chàm hoàng hôn `#1C2C4A`, kem giấy/khăn trắng `#FAF5EA`, đỏ mộc onsen `♨` (vẽ SVG, KHÔNG dùng emoji!) `#C83E2B`, mực nâu sẫm `#211A16`.
   - **ZERO EMOJI** ở mọi chỗ! Biểu tượng suối nước nóng `♨` (3 làn khói cong + vòng cung bồn vẽ tay SVG nét mực!), xô gỗ Hinoki nghiêng dội nước `かけ湯`, chiếc khăn trắng gấp gọn đội đầu, bảng gỗ nội quy onsen, chai sữa thủy tinh nắp giấy Nhật (`コーヒー牛乳`), con dấu `SANG CHẤN #03 · 4/10` — TẤT CẢ vẽ bằng SVG nét mực hòa 100% với tranh màu nước!
   - **KHÔNG có Cún Lu** (KHÔNG import `LuSprite`). Chỉ có Mèo Pô!
   - **KHÔNG AI slop** (không viền neon, không hộp phát sáng nhựa).
2. **ĐẶC BIỆT QUAN TRỌNG — HOOK MOTION >= 45% (luật QA series `po-thu-song-nhat`!):**
   - `studio qa` đo độ biến thiên pixel mỗi 0.2s (cách nhau 6 frame) trong `f = 0..60` trên ảnh xám 54×96 và BẮT BUỘC **>= 45%**!
   - Hãy tạo chuyển động hơi nước & ánh nước 2D hữu cơ phủ rộng khung hình trong `f = 0..60` để đạt **`52–65%`** tự nhiên (giữ Frame 0 đẹp như ảnh bìa!):
     * Nền `bg_onsen_twilight.png` đẩy zoom điện ảnh (`scale: 1.04 → 1.24` + pan Y `0 → -45px` + lắc nhẹ `±1.2°`).
     * **Nhiều lớp đám hơi nước màu kem/ngọc bích vẽ SVG bán trong suốt (8–10 dải mây hơi nước có viền mực mềm)** cuộn trôi nhanh lên trên và lướt chéo ngang suốt khung hình (chạy đều 16–22px mỗi 6 frame để pixel thay đổi rõ rệt trên diện rộng!).
     * **Các gợn sóng nước ánh vàng phản chiếu đèn lồng** lấp lánh chạy ngang mặt hồ bồn tắm + 10–12 giọt hơi nước/bọt khoáng bay lên!
     * **Pô (`panic`)** đứng sau đám hơi nước cuộn ngang bụng, hai tay ôm chiếc **khăn bông trắng nhỏ xíu vẽ SVG** rung bần bật (`towel_reveal` f=39) + biển gỗ treo `温泉 · ♨` đung đưa phía trên + chữ bìa 2 tầng gỗ Hinoki (`ĐI SUỐI NƯỚC NÓNG NHẬT` / `KHÔNG MẶC GÌ?!`) ở `y: 115..355`!
3. **DIỄN HOẠT CHI TIẾT 6 PHASE:**
   - `hook` (0..126): Toàn cảnh nhà tắm bốc khói rực rỡ + Pô ôm khăn trắng bé xíu + 3 thẻ gỗ mini `LUẬT 1 / 2 / 3` nảy lên ở `three_rules` (f=97).
   - `rule1` (126..286): Bảng gỗ Hinoki **`LUẬT 1/3`** + hình đồ bơi bị đóng dấu gạch chéo đỏ mực (`no_swimsuit` f=156) + thẻ thư pháp **`かけ湯`** (`かけゆ · DỘI NƯỚC RỬA SẠCH`) + **xô gỗ Hinoki SVG nghiêng xuống đổ làn nước ngọc bích lấp lánh** (`kakeyu_pour` f=227)! Pô (`shock`).
   - `rule2` (286..461): Bảng gỗ **`LUẬT 2/3`** + thẻ **`タオル`** (`たおる · KHĂN NHỎ — KHÔNG NHÚNG BỒN`) có dấu gạch đỏ chiếc khăn thả xuống nước (`towel_alarm` f=371), rồi đúng `towel_head` (f=424, `ytSubNudge` ẩn HUD trên 2,6s!): một **chiếc khăn trắng gấp gọn vẽ tay SVG đáp thẳng lên đỉnh đầu/mũ Pô (`cry`)** cực dễ thương!
   - `rule3` (461..648): Bảng gỗ **`LUẬT 3/3`** + bảng nội quy nhà tắm Nhật truyền thống (`rule_board` f=540) minh họa quy định hình xăm + tấm tem xanh-vàng **`HỎI TRƯỚC · TÌM BIỂN CHO PHÉP`** bật lên ở `allow_sign` (f=623)! Pô (`think`, đổi bên!).
   - `milk` (648..831): Ánh đèn sảnh gỗ ấm áp rực lên! **Chai sữa thủy tinh Nhật cổ nắp giấy vẽ tay SVG** (`milk_bottle` f=648) bật nắp, Pô (`eat`) uống một hơi đầy sảng khoái (`milk_gulp` f=692) + thẻ thư pháp vàng ấm **`温泉`** (`おんせん · SUỐI NƯỚC NÓNG`, `onsen_glow` f=767) + con dấu mộc đỏ **`SANG CHẤN #03 · 4/10`** đập xuống rõ nét ở góc phải trên Pô!
   - `outro` (831..1034, `stage: "langoo"`): Bảng gỗ tổng kết 3 luật Onsen siêu đáng Lưu (`1. かけ湯 · Dội nước`, `2. タオル · Khăn đội đầu`, `3. 温泉 · Hỏi trước nếu có xăm`) + huy hiệu gỗ **`langoo.org`** nét 100% (`langoo_ping` f=967) + teaser `TẬP SAU ▸ VÀO QUÁN NHẬT KHÔNG CÓ MENU ẢNH!` + Pô (`stare` → `wave`, TÁCH RỜI hoàn toàn khỏi bảng & `langoo.org`, 0% đè chữ!). Giữ nét 100% tới `f = 1018`, rồi **16 frame cuối (`f = 1018..1034`)** một màn hơi nước trắng ấm dày cuộn kín rồi tan nhanh lộ thẳng Frame 0 (KHÔNG crossfade mờ chồng!).
4. **SAFE-ZONE, PHỤ ĐỀ TV-SIZE & TYPE-SAFETY:**
   - Toàn bộ chữ/bảng/Pô/phụ đề trong `x: 52..940`, `y: 115..1545`.
   - Phụ đề TV-size sắc nét ở `y: 1365..1535` (khoảng cách từ `>= 0.34 * fontSize` & `whiteSpace: 'pre-wrap'`).
   - Kiểm kỹ mọi import & type để `npx tsc --noEmit` 0 lỗi ngay lần đầu!

Ghi xong `src/v4/sets/sn03_onsen.tsx` và báo ngắn gọn.
