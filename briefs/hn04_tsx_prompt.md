Nhiệm vụ Art Director & Motion Engineer (chất lượng cao nhất, 100% 2D Biển Sắt Tráng Men Showa):
Chỉ tạo duy nhất 1 file: `src/v4/sets/hn04_cap_chu_cua.tsx` (export `export const SETS: Record<string, React.FC<SetProps>> = { hn04_enamel: Hn04Enamel };`).
KHÔNG sửa `src/v4/hooks.tsx` (chủ phiên sẽ tự đăng ký!), KHÔNG chạy lệnh terminal, KHÔNG quét repo!

Đọc nhanh 3 file để khớp interface:
- `episodes/hn04-cap-chu-cua/script.json`
- `src/v4/kit.tsx`
- `src/v4/sets/d34_sayonara.tsx` (chỉ đọc phần đầu để xem safe-zone, phụ đề TV-size và `PoSprite`)

=== TIMELINE ĐÃ BUILD THẬT (`episodes/hn04-cap-chu-cua/timeline.json`, 30fps, 1132 frames = 37.73s) ===
- Scene 0 (`phase: "hook"`, `from: 0`, `to: 136`): beat `hook` (`po: "panic"`), cues: `elev_ding` @ 1, `door_slam` @ 32.
- Scene 1 (`phase: "pair1"`, `from: 136`, `to: 396`):
  * beat `p1a` (`from: 136`, `po: "point"`, `ja: 開ける`), cues: `p1_sign` @ 136, `p1_hands` @ 211.
  * beat `p1b` (`from: 256`, `po: "shock"`, `ja: 閉める`), cues: `p1_latch` @ 316, `p1_slam` @ 370.
- Scene 2 (`phase: "pair2"`, `from: 396`, `to: 642`):
  * beat `p2a` (`from: 396`, `po: "eureka"`, `ja: 引く`), cues: `p2_sign` @ 396, `p2_bow` @ 465 (`ytSubNudge` gắn ở `p2_bow`!).
  * beat `p2b` (`from: 524`, `po: "point"`, `ja: 押す`), cues: `p2_push` @ 524, `p2_ok` @ 616.
- Scene 3 (`phase: "pair3"`, `from: 642`, `to: 767`): beat `p3` (`po: "cheer"`, `ja: 入口`), cues: `p3_in` @ 642, `p3_out` @ 733.
- Scene 4 (`phase: "pair4"`, `from: 767`, `to: 916`): beat `p4` (`po: "proud"`, `ja: 空車`), cues: `p4_empty` @ 767, `p4_full` @ 880, `p4_done` @ 906.
- Scene 5 (`stage: "langoo"`, `phase: "outro"`, `from: 916`, `to: 1132`):
  * beat `cta1` (`from: 916`, `po: "cheer"`), cue: `gallery_pop` @ 966.
  * beat `cta2` (`from: 1000`, `po: "panic"`), cues: `langoo_ping` @ 1034, `loop_ding` @ 1097.

=== ASSET 2D SHOWA ĐÃ CÀI SẴN TRONG `public/` (dùng `staticFile(...)`, bạn có thể đọc trực tiếp để căn tọa độ) ===
1. `episodes/hn04-cap-chu-cua/art/bg_elevator_doors.png` (1080×1920, tranh gouache cửa thang máy văn phòng Nhật cổ màu xanh rêu xám + đồng hồ chỉ tầng đồng thau + tường gạch kem)
2. `episodes/hn04-cap-chu-cua/art/bg_enamel_wall.png` (1080×1920, tranh màu nước mực tàu bức tường ván gỗ tuyết tùng Showa cũ có đinh và vết gỉ ấm)

=== LUẬT NGHỆ THUẬT & KỸ THUẬT BẮT BUỘC ===
1. **100% 2D TƯỜNG BIỂN SẮT TRÁNG MEN SỨ SHOWA (Retro Enamel Sign Aesthetic):**
   - Bảng màu Showa chân thực: đỏ men son `#C43628`, xanh cô ban `#1F4A78`, kem ngà `#F7F0DF`, vàng mù tạt `#D89C2B`, nâu gỉ sét `#6E3822`, mực đen `#1C1814`.
   - Mọi tấm biển đều được vẽ thủ công bằng SVG/HTML như tấm sắt tráng men thật: bo góc nhỏ, viền kép men trắng-mực, **4 đinh tán đồng ở 4 góc**, **vài mảng sứt men lộ gỉ nâu ở mép**, bóng cứng đổ xuống tường gỗ!
   - **ZERO EMOJI** ở mọi chỗ! Mọi hình minh họa mẹo nhớ đều vẽ bằng **nét mực tàu SVG vẽ đè trực tiếp lên mặt biển men** (hai bàn tay nhấc thanh then trong `開`, cái chốt cài ngang trong `閉`, dây cung kéo căng trong bộ `弓` của `引`, mũi tên vào/ra trên `入口/出口`, đèn hộp taxi `空車 / 満`!).
   - **KHÔNG có Cún Lu** (KHÔNG import `LuSprite`). Chỉ có Mèo Pô!
   - **KHÔNG AI slop** (không viền neon, không gradient bóng loáng!).
2. **SAFE-ZONE, PHỤ ĐỀ & CHUYỂN ĐỘNG HOOK (≥ 25% trong frames 0..60):**
   - Toàn bộ chữ quan trọng, biển men, Pô, phụ đề nằm trong `x: 52..940`, `y: 115..1545` (trừ 340px đáy trống cho TikTok).
   - Ở đầu mỗi cảnh có thanh tiến trình gọn kiểu tem sắt (`CẶP 1/4 · 2/4 · 3/4 · 4/4` — tự ẩn khi `YtSubToast` hiện trong 2,6s sau `p2_bow` f=465 để không đè nhau!).
   - Phụ đề TV-size bám `beat.say.marks` / `beat.say.chunks` sắc nét ở `y: 1365..1535`.
   - **Frame 0 (`hook`):** Nền `bg_elevator_doors.png` + hai cánh cửa thang máy SVG phủ khớp hai bên đang khép mạnh vào khe giữa kẹp chiếc **cà vạt sọc đỏ của sếp** (và 2 tờ giấy bay ra từ khe cửa lúc `door_slam` f=32!) + đồng hồ bán nguyệt đồng thau phía trên kim rung mạnh + **2 nút bấm thang máy men sứ tròn lớn `開` và `閉`** có bàn chân mèo Pô bấm lún nút `閉` đỏ rực + chữ bìa 2 tầng kiểu biển men đóng đinh (`BẤM NHẦM NÚT THANG MÁY,` / `KẸP LUÔN SẾP!`) ở `y: 120..360` + Mèo Pô (`panic`, ~440px) rung hốt hoảng! Đảm bảo hook motion frames 0..60 đạt **25–45%** tự nhiên!
3. **DIỄN HOẠT CHI TIẾT 6 PHASE:**
   - `pair1` (136..396, trên `bg_enamel_wall.png`): Đóng 2 tấm biển men đối xứng lớn **`開` (あける · MỞ CỬA)** màu xanh cô ban bên trái và **`閉` (しめる · ĐÓNG CỬA)** màu đỏ son bên phải. Đúng `p1_hands` (f=211): nét mực tàu đỏ/vàng vẽ động **hai bàn tay nhấc thanh then** ngay bên trong cửa `門` của chữ `開`! Đúng `p1_latch` (f=316): nét mực vẽ **cái chốt cài ngang** khóa chặt trong `閉`; đúng `p1_slam` (f=370): biển `閉` rung mạnh tụt 1 đinh góc, cà vạt sếp kẹp nhô ra! Pô đổi vị trí giữa `p1a` (`point`) và `p1b` (`shock`).
   - `pair2` (396..642, trên `bg_enamel_wall.png`): Cặp biển men cửa kính **`引` (ひく · KÉO)** và **`押` (おす · ĐẨY)**. Đúng `p2_bow` (f=465): nét mực tàu vẽ **cây cung `弓` giương dây kéo căng sang trái** khiến cả tấm biển `引` bị kéo nghiêng lệch khỏi đinh tán! Đúng `p2_push` (f=524): tấm biển `押` bật sáng với mũi tên đẩy thẳng + dấu tích mực ở `p2_ok` (f=616).
   - `pair3` (642..767, trên `bg_enamel_wall.png`): Hai tấm biển men dài kiểu nhà ga **`入口` (いりぐち · LỐI VÀO)** xanh cô ban (bật `p3_in` f=642 + mũi tên mực chỉ vào trong) và **`出口` (でぐち · LỐI RA)** đỏ son / vàng mù tạt (bật `p3_out` f=733 + mũi tên chỉ ra ngoài). Pô (`cheer`) chỉ từng biển.
   - `pair4` (767..916, trên `bg_enamel_wall.png` có ánh đèn đêm): Tấm đèn hộp taxi cổ Nhật lật 2 mặt: đúng `p4_empty` (f=767) sáng biển xanh/đỏ **`空車` (くうしゃ · CÒN TRỐNG)**; đúng `p4_full` (f=880) lật đánh tách sang biển đỏ son rực **`満` (まん · HẾT CHỖ!)** kèm con dấu `ĐỦ 4 CẶP!` ở `p4_done` (f=906). Pô (`proud`).
   - `outro` (916..1132, `stage: "langoo"`): Bảng tổng kết 4 cặp (8 biển men mini 2×4 trên tường gỗ — cực đáng Lưu!): `開 MỞ / 閉 ĐÓNG`, `引 KÉO / 押 ĐẨY`, `入口 VÀO / 出口 RA`, `空 TRỐNG / 満 HẾT CHỖ`. Đúng `langoo_ping` (f=1034): huy hiệu biển men `langoo.org` bật nét **100% opacity** cùng teaser `TẬP SAU ▸ NGỦ TRONG CÁI HỘP 2 MÉT Ở TOKYO!`. Giữ 100% opacity tới `f = 1114` (KHÔNG crossfade mờ chồng!), rồi trong **18 frame cuối (`f = 1114..1132`)** quét cửa thang máy khép-mở sắc nét thẳng về Frame 0 (loop sạch 100%)!
4. **TYPE-SAFETY:** Kiểm kỹ mọi import & type để `npx tsc --noEmit` 0 lỗi ngay lần đầu!

Ghi xong `src/v4/sets/hn04_cap_chu_cua.tsx` và báo ngắn gọn.
