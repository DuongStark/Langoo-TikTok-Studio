Nhiệm vụ Art Director & Motion Engineer (chất lượng cao nhất, 100% 2D Tiệm Băng Cassette Showa 1980s Flat-Lay):
Chỉ tạo duy nhất 1 file: `src/v4/sets/hn02_nghe_that.tsx` (export `export const SETS: Record<string, React.FC<SetProps>> = { hn02_cassette: Hn02Cassette };`).
KHÔNG sửa `src/v4/hooks.tsx` (chủ phiên sẽ tự đăng ký!), KHÔNG chạy lệnh terminal, KHÔNG quét repo!

Đọc nhanh 3 file để khớp interface:
- `episodes/hn02-nghe-that/script.json`
- `src/v4/kit.tsx`
- `src/v4/sets/d34_sayonara.tsx` (chỉ đọc phần đầu để xem safe-zone, phụ đề TV-size và `PoSprite`)

=== TIMELINE ĐÃ BUILD THẬT (`episodes/hn02-nghe-that/timeline.json`, 30fps, 1332 frames = 44.4s) ===
- Scene 0 (`phase: "hook"`, `from: 0`, `to: 101`): beat `hook` (`po: "shock"`), cues: `play_press` @ 1, `vu_red` @ 22, `tapes_pop` @ 78.
- Scene 1 (`phase: "lv1"`, `from: 101`, `to: 404`):
  * beat `lv1_play` (`from: 101`, `po: "think"`, `ja: あざっす`), cues: `lv1_insert` @ 101, `lv1_spin` @ 142.
  * beat `lv1_ans` (`from: 231`, `po: "eureka"`, `ja: ありがとうございます`), cues: `lv1_reveal` @ 231, `lv1_rewind` @ 268, `lv1_swallow` @ 365.
- Scene 2 (`phase: "lv2"`, `from: 404`, `to: 702`):
  * beat `lv2_play` (`from: 404`, `po: "point"`, `ja: おつかれっす`), cues: `lv2_insert` @ 404, `lv2_spin` @ 454.
  * beat `lv2_ans` (`from: 550`, `po: "cheer"`, `ja: お疲れ様です`), cues: `lv2_reveal` @ 550, `lv2_rewind` @ 594, `lv2_cut` @ 661.
- Scene 3 (`phase: "lv3"`, `from: 702`, `to: 990`):
  * beat `lv3_play` (`from: 702`, `po: "panic"`, `ja: わかんない`), cues: `lv3_insert` @ 702, `lv3_tangle` @ 743.
  * beat `lv3_ans` (`from: 836`, `po: "proud"`, `ja: わかりません`, `ytSubNudge` gắn ở `lv3_swap` f=933!), cues: `lv3_reveal` @ 836, `lv3_swap` @ 933, `lv3_done` @ 964.
- Scene 4 (`phase: "note"`, `from: 990`, `to: 1150`): beat `note` (`po: "stare"`), cues: `note_stick` @ 990, `note_friend` @ 1072, `note_boss` @ 1087.
- Scene 5 (`stage: "langoo"`, `phase: "outro"`, `from: 1150`, `to: 1332`):
  * beat `cta1` (`from: 1150`, `po: "cheer"`), cue: `score_pop` @ 1187.
  * beat `cta2` (`from: 1231`, `po: "wave"`), cues: `langoo_ping` @ 1289, `loop_play` @ 1321.

=== ASSET 2D ĐÃ CÀI SẴN TRONG `public/` (hãy ĐỌC TRỰC TIẾP để căn màu & bố cục!) ===
1. `episodes/hn02-nghe-that/art/bg_cassette_table.png` (1080×1920, tranh gouache mặt bàn tiệm băng đĩa Showa nhìn từ trên xuống: gỗ ấm, tấm thảm nỉ xanh teal mòn, bút chì vàng mép trái, 2 vỏ băng pastel góc trên, nắng chiều xiên ấm)

=== LUẬT NGHỆ THUẬT & KỸ THUẬT BẮT BUỘC ===
1. **100% 2D TIỆM BĂNG CASSETTE SHOWA 1980s (Flat-Lay Analog Audio Editorial):**
   - Bảng màu Showa cực sang & ấm: xanh nỉ teal `#2A6F68`, vàng mù tạt `#D99B26`, đỏ san hô `#C94A38`, xanh chàm navy `#1E3554`, giấy nhãn J-card kem `#FAF4E6`, mực nâu sẫm `#211B17`.
   - Mọi cuộn băng cassette (vỏ nhựa bo góc, nhãn giấy kẻ dòng, 2 trục bánh răng quay thật khớp giọng nói/nhạc, cửa sổ băng từ màu nâu sẫm), đồng hồ kim **VU Meter** analog giật kịch vạch đỏ, **sóng âm vẽ tay nét mực**, dải băng từ bung xoăn, nút bấm cơ học `PLAY ▶ / REW ◀◀` — TẤT CẢ vẽ bằng SVG nét mực hòa 100% vào mặt bàn gouache `bg_cassette_table.png`!
   - **ZERO EMOJI** ở mọi chỗ! Không `🎧`, không `🔥`, không `✅`, không `❌`!
   - **KHÔNG có Cún Lu** (KHÔNG import `LuSprite`). Chỉ có Mèo Pô!
   - **KHÔNG AI slop** (không viền neon, không hộp phát sáng nhựa).
2. **SAFE-ZONE, PHỤ ĐỀ & CHUYỂN ĐỘNG HOOK (≥ 25% trong frames 0..60):**
   - Toàn bộ chữ/băng/VU meter/Pô/phụ đề nằm trong `x: 52..940`, `y: 115..1545` (chừa 340px đáy trống cho TikTok).
   - Thanh tiến trình nhỏ gọn kiểu bộ đếm băng cơ học (`CẤP 1/3 · 2/3 · 3/3` — tự ẩn trong 2,6s khi `YtSubToast` hiện ở `lv3_swap` f=933!).
   - Phụ đề TV-size bám `beat.say.marks` / `beat.say.chunks` sắc nét ở `y: 1365..1535`.
   - **Frame 0 (`hook`):** Trên `bg_cassette_table.png` đẩy camera mượt nhẹ — chính giữa là **cuộn băng cassette khổng lồ đang quay tít hai trục bánh răng** + **đồng hồ kim VU Meter analog** giật mạnh sang vùng đỏ ở `vu_red` (f=22) + **sóng âm nét mực chạy liên tục** + **dải băng từ nâu bung ra cuộn quanh Pô (`shock`) đeo cặp tai nghe retro vẽ tay SVG** + chữ bìa 2 tầng kiểu nhãn băng Showa (`TIẾNG NHẬT NGOÀI ĐỜI:` / `CẬU NGHE ĐƯỢC CẤP MẤY?`) ở `y: 120..350` + 3 tem băng `CẤP 1 / CẤP 2 / CẤP 3` (nhãn Cấp 3 dán miếng băng dính chéo rung bần bật ở `tapes_pop` f=78!). Đảm bảo hook motion frames 0..60 đạt **25–40%** hữu cơ!
3. **DIỄN HOẠT CHI TIẾT 6 PHASE (CƠ CHẾ NGHE ĐOÁN → LẬT ĐÁP ÁN SIÊU CUỐN):**
   - `lv1` (101..404 — **Băng Vàng Mù Tạt · CẤP 1**):
     * Beat `lv1_play` (101..231): Cuộn băng vàng mù tạt trượt vào khay (`lv1_insert`), trục quay tít, **trong lúc giọng Nhật `あざっす` đang phát (`beat.ja.from..beat.ja.to`), CHƯA lộ chữ đáp án mà hiện sóng âm nhảy mạnh + nhãn `? ? ? · ĐANG PHÁT...` + kim VU đập đỏ** để người xem tự đoán!
     * Beat `lv1_ans` (231..404): Lật thẻ J-card kem ngay lập tức (`lv1_reveal`): dòng **TRONG SÁCH**: `ありがとうございます` → đúng `lv1_swallow` (f=365) các chữ giữa bị ép/gạch đỏ nuốt gọn biến thành **NGOÀI ĐỜI**: **`あざっす`** (`azassu · CẢM ƠN NHIỀU`)! Pô (`think` → `eureka`).
   - `lv2` (404..702 — **Băng Đỏ San Hô · CẤP 2**):
     * Beat `lv2_play` (404..550): Cuộn băng đỏ san hô trượt vào, phát `おつかれっす` với sóng âm + `? ? ? · CẤP 2` + đồng hồ đếm thời gian chạy!
     * Beat `lv2_ans` (550..702): Lật thẻ J-card: **TRONG SÁCH** `お疲れ様です` (`おつかれさまです`) → đúng `lv2_cut` (f=661) phần đuôi `さまです` bị kéo cắt/gạch đỏ rút thành **`おつかれっす`** (`otsukaressu · HÔM NAY VẤT VẢ RỒI`)! Pô (`point` → `cheer`, đổi vị trí!).
   - `lv3` (702..990 — **Băng Xanh Navy · CẤP 3 KHÓ**):
     * Beat `lv3_play` (702..836): Cuộn băng xanh navy trượt vào, phát `わかんない` với sóng âm rung mạnh + dây băng xoắn rối nhẹ lúc `lv3_tangle` (f=743) + `? ? ? · CẤP 3 (KHÓ)`!
     * Beat `lv3_ans` (836..990): Lật thẻ J-card: **TRONG SÁCH** `わかりません` → đúng `lv3_swap` (f=933) chữ `り` nổi đỏ đổi thành `ん` biến thành **`わかんない`** (`wakannai · KHÔNG BIẾT`) + dấu tích mực `ĐỦ 3 CẤP!` ở `lv3_done` (f=964)! Pô (`panic` → `proud`).
   - `note` (990..1150 — **Mảnh Giấy Note Dán Trên Mặt Bàn**): Tờ giấy vàng ghi chú dán băng keo Showa (`note_stick` f=990) chia 2 ô sắc nét:
     * Ô 1 (`note_friend` f=1072, viền xanh teal + dấu tích mực): **BẠN THÂN · NGHE HIỂU** (`あざっす · おつかれっす · わかんない`)
     * Ô 2 (`note_boss` f=1087, viền đỏ san hô + dấu mộc đỏ): **GẶP SẾP · NÓI ĐỦ CÂU!** (`ありがとうございます · お疲れ様です · わかりません`)
     Pô (`stare`) chỉ lên tờ note!
   - `outro` (1150..1332, `stage: "langoo"`): Xếp **3 bìa J-card thu gọn** trên mặt bàn nỉ teal (bộ sưu tập 3 cấp cực đáng Lưu!): `1. あざっす`, `2. おつかれっす`, `3. わかんない` + thanh `langoo.org` kiểu nhãn băng cổ nét 100% (`langoo_ping` f=1289) + teaser `TẬP SAU ▸ HẸN 7 GIỜ, MẤY GIỜ TỚI?!` + Pô (`cheer` → `wave`, TÁCH RỜI hoàn toàn khỏi thẻ `langoo.org` và teaser, 0% đè chữ!). Giữ nét 100% tới `f = 1318`, rồi **14 frame cuối (`f = 1318..1332`)** tua băng cơ học / quét ngang sắc nét về thẳng Frame 0 (KHÔNG crossfade mờ!).
4. **TYPE-SAFETY:** Kiểm kỹ mọi import & type để `npx tsc --noEmit` 0 lỗi ngay lần đầu!

Ghi xong `src/v4/sets/hn02_nghe_that.tsx` và báo ngắn gọn.
