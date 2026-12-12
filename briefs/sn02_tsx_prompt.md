Nhiệm vụ Art Director & Motion Engineer (chất lượng cao nhất, 100% 2D Nhà Búp Bê Mặt Cắt Khách Sạn Con Nhộng — Wes Anderson × Studio Ghibli Pastel Night):
Chỉ tạo duy nhất 1 file: `src/v4/sets/sn02_capsule.tsx` (export `export const SETS: Record<string, React.FC<SetProps>> = { sn02_capsule: Sn02Capsule };`).
KHÔNG sửa `src/v4/hooks.tsx` (chủ phiên sẽ tự đăng ký!), KHÔNG chạy lệnh terminal, KHÔNG quét repo!

Đọc nhanh 3 file để khớp interface:
- `episodes/sn02-capsule/script.json`
- `src/v4/kit.tsx`
- `src/v4/sets/d34_sayonara.tsx` (chỉ đọc phần đầu để xem safe-zone, phụ đề TV-size và `PoSprite`)

=== TIMELINE ĐÃ BUILD THẬT (`episodes/sn02-capsule/timeline.json`, 30fps, 1169 frames = 38.97s) ===
- Scene 0 (`phase: "hook"`, `from: 0`, `to: 94`): beat `hook` (`po: "panic"`), cues: `dolly_in` @ 1, `tail_out` @ 42.
- Scene 1 (`phase: "checkin"`, `from: 94`, `to: 315`): beat `checkin` (`po: "point"`, `ja: カプセルホテル`), cues: `front_sign` @ 94, `curtain_pull` @ 235, `locker_shut` @ 262.
- Scene 2 (`phase: "lightsout"`, `from: 315`, `to: 506`): beat `lightsout` (`po: "sleepy"`, `ja: 消灯`), cues: `shoutou_board` @ 315, `lights_off` @ 450.
- Scene 3 (`phase: "alarm"`, `from: 506`, `to: 786`):
  * beat `alarm1` (`from: 506`, `po: "shock"`), cues: `alarm_ring` @ 506, `phone_shake` @ 568.
  * beat `alarm2` (`from: 630`, `po: "cry"`), cues: `spiral_on` @ 655, `eyes_out` @ 703.
- Scene 4 (`phase: "quiet"`, `from: 786`, `to: 975`): beat `quiet` (`po: "bow"`, `ja: お静かに`, `stamp: "SANG CHẤN #02 · 7/10"`), cues: `quiet_sign` @ 786, `sign_forehead` @ 903, `bow_floors` @ 957.
- Scene 5 (`stage: "langoo"`, `phase: "outro"`, `from: 975`, `to: 1169`):
  * beat `cta1` (`from: 975`, `po: "think"`), cue: `gallery_pop` @ 1042.
  * beat `cta2` (`from: 1059`, `po: "wave"`), cues: `langoo_ping` @ 1099, `loop_dim` @ 1141.

=== ASSET 2D MÀU NƯỚC MỰC TÀU ĐÃ CÀI SẴN TRONG `public/` (dùng `staticFile(...)`, bạn hãy ĐỌC TRỰC TIẾP cả 2 ảnh để căn chuẩn tọa độ từng ô ngủ!) ===
1. `episodes/sn02-capsule/art/bg_capsule_cutaway.png` (1080×1920, tranh mặt cắt nhà búp bê đối xứng 4 cột × 7 hàng = 28 ô ngủ cực đẹp có mái ngói, trăng lưỡi liềm, thang gỗ, rèm kéo, sảnh tầng trệt)
2. `episodes/sn02-capsule/art/bg_pod_interior.png` (1080×1920, tranh màu nước bên trong 1 ô ngủ con nhộng ấm áp, có rèm kéo ở cuối chân, đèn đọc sách, bảng núm xoay bên hông, chăn gấp)

=== LUẬT NGHỆ THUẬT & KỸ THUẬT BẮT BUỘC ===
1. **100% 2D NHÀ BÚP BÊ MÀU NƯỚC ĐÊM (Pastel Night Watercolor & Ink):**
   - Bảng màu: xanh đêm chàm `#1A2744`, vàng đèn ngủ mật ong `#F6C86E`, đào phấn `#F4B89A`, giấy kem ngà `#FAF4E6`, đỏ dấu mộc `#C83E2B`, mực nâu sẫm `#231A16`.
   - **ZERO EMOJI** ở mọi chỗ! Mọi đạo cụ (39/28 cặp mắt ló sau rèm, bảng số ô `27`, đồng hồ báo thức 05:00 rung bần bật, sóng âm vòng tròn nét mực, mành rèm kéo xuống, ổ khóa tủ locker `ロッカー`, tờ giấy `お静かに` dán lên trán Pô, con dấu `SANG CHẤN #02 · 7/10`) đều vẽ thủ công bằng SVG nét mực hài hòa với tranh màu nước!
   - **KHÔNG có Cún Lu** (KHÔNG import `LuSprite`). Chỉ có Mèo Pô!
   - **KHÔNG AI slop** (không viền neon, không hộp phát sáng nhựa).
2. **ĐẶC BIỆT QUAN TRỌNG — HOOK MOTION >= 45% (luật QA series `po-thu-song-nhat`!):**
   - `studio qa` đo độ biến thiên pixel mỗi 0.2s trong 2 giây đầu (`f = 0..60`) và BẮT BUỘC **>= 45%**!
   - Hãy thiết kế cảnh mở đầu `hook` (0..94) đạt **`52–65%`** HOÀN TOÀN HỮU CƠ & ĐIỆN ẢNH:
     * Frame 0 mở ra toàn cảnh tòa nhà mặt cắt `bg_capsule_cutaway.png` cực ấn tượng + chữ bìa 2 tầng sạch đẹp ở `y: 120..350` (`NGỦ TRONG CÁI HỘP 2 MÉT,` / `39 NGƯỜI LẠ SÁT VÁCH!`) + Pô (`panic`) ở vùng dưới-trái.
     * Từ `f = 1..60` (`dolly_in`): **máy quay đẩy zoom điện ảnh mạnh (`scale: 1.0 → 1.38`) lao thẳng vào ô trung tâm gắn thẻ đồng `#27`** kết hợp các ô đèn hàng xóm trên lưới 4×7 nhấp nháy bật/tắt luân phiên tạo nhịp đêm Tokyo + các chữ `Zzz` mực vẽ tay bay lên từ nhiều ô + bóng đèn lồng sảnh đung đưa + từ `tail_out` (f=42) một cái **đuôi mèo vằn cam** thò ra khỏi khe rèm ô #27 ngoe nguẩy mạnh kèm 6–8 **cặp mắt ló sáng nháy nhẹ** trong các ô xung quanh!
     * Nhờ cú zoom `1.0 → 1.38` phủ toàn bộ 100% khung hình `bg_capsule_cutaway.png` + đèn ô nhấp nháy + chữ `Zzz` trôi, độ biến thiên pixel mỗi 0.2s chắc chắn vượt **55%** một cách cực kỳ điện ảnh!
3. **DIỄN HOẠT CHI TIẾT 6 PHASE:**
   - `checkin` (94..315, trên `bg_pod_interior.png` ấm áp!): Biển lễ tân kiểu hộp gỗ-vải treo trên cùng **`カプセルホテル`** (`かぷせるほてる · KHÁCH SẠN CON NHỘNG`, bật khi giọng Nhật đọc). Đúng `curtain_pull` (f=235): tấm rèm kéo SVG màu be kéo rẹt từ trên xuống che khung cửa sau. Đúng `locker_shut` (f=262): thẻ minh họa tủ sắt `ロッカー` đóng sập + khóa chìa xoay tách! Pô (`point`).
   - `lightsout` (315..506, trên `bg_capsule_cutaway.png` — toàn cảnh lưới ô ngủ!): Đúng `shoutou_board` (f=315): bảng đèn khách sạn sáng ấm **`消灯`** (`しょうとう · GIỜ TẮT ĐÈN`). Đúng `lights_off` (f=450, lúc nhạc ngắt hẳn!): từng hàng ô từ tầng trên cùng xuống tầng trệt **tắt phụt đèn chuyển sang xanh đêm tối om** lần lượt từng ô, chỉ còn chữ `Zzz` nhỏ bay lơ lửng trong im lặng! Pô (`sleepy`) cuộn tròn ngủ gà gật.
   - `alarm` (506..786 — CAO TRÀO 2 BEAT ĐỈNH NHẤT TẬP!):
     * Beat `alarm1` (506..630, trên `bg_pod_interior.png` tối om rồi chớp đèn đỏ-vàng): Đúng `alarm_ring` (f=506): chiếc điện thoại/đồng hồ SVG hiện **`05:00`** đỏ rực rung giật mạnh + vòng sóng chuông mực bung liên tục; đúng `phone_shake` (f=568) khung hình rung lắc mạnh, Pô (`shock`) nhảy dựng!
     * Beat `alarm2` (630..786, cắt rộng ra toàn cảnh `bg_capsule_cutaway.png` tối om!): Đúng `spiral_on` (f=655): **toàn bộ 27 ô hàng xóm lần lượt BẬT ĐÈN VÀNG SÁNG TRƯNG THEO HÌNH XOẮN ỐC** tỏa ra từ ô #27 ở giữa! Đúng `eyes_out` (f=703): **27 cặp mắt manga/màu nước nhìn chằm chằm đồng loạt thò ra từ khe rèm mọi ô** hướng về phía ô #27! Pô (`cry`) co rúm khóc ròng ở góc dưới!
   - `quiet` (786..975, trên `bg_pod_interior.png` hoặc nền sáng dịu): Đúng `quiet_sign` (f=786): tấm giấy dán tường khách sạn Nhật truyền thống bật lên **`お静かに`** (`おしずかに · XIN GIỮ YÊN LẶNG`). Đúng `sign_forehead` (f=903): một tờ giấy `お静かに` nhỏ dán thẳng lên trán/mũ Pô (`bow`) đang cúi gập đầu xin lỗi! Đúng `bow_floors` (f=957): con dấu mộc đỏ lớn **`SANG CHẤN #02 · 7/10`** đập rầm xuống góc!
   - `outro` (975..1169, `stage: "langoo"`): Bảng tổng kết 3 thẻ khách sạn con nhộng siêu đáng Lưu (`カプセルホテル`, `消灯`, `お静かに`) đặt gọn trên nền `bg_capsule_cutaway.png` đêm dịu + huy hiệu `langoo.org` nét 100% ở `langoo_ping` (f=1099) + teaser `TẬP SAU ▸ ĐI SUỐI NƯỚC NÓNG KHÔNG MẶC GÌ?!` + Pô (`think` → `wave`). Giữ 100% opacity tới `f = 1153` (KHÔNG crossfade mờ!), rồi trong **16 frame cuối (`f = 1153..1169`)** dùng cú kéo rèm mành be mở ra thẳng Frame 0 (loop sạch 100%)!
4. **SAFE-ZONE & PHỤ ĐỀ TV-SIZE:**
   - Toàn bộ chữ/thẻ/Pô/phụ đề nằm trong `x: 52..940`, `y: 115..1545`.
   - Phụ đề TV-size bám `beat.say.marks` / `beat.say.chunks` sắc nét ở `y: 1365..1535`.
   - Kiểm kỹ type để `npx tsc --noEmit` 0 lỗi ngay lần đầu!

Ghi xong `src/v4/sets/sn02_capsule.tsx` và báo ngắn gọn.
