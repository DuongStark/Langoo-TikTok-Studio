Nhiệm vụ Art Director & Motion Engineer (chất lượng cao nhất, 100% 2D Quầy Izakaya Đêm & 20 Thẻ Gỗ Thực Đơn Vẽ Gouache — Studio Ghibli Night Izakaya):
Chỉ tạo duy nhất 1 file: `src/v4/sets/stjp03_nha_hang.tsx` (export `export const SETS: Record<string, React.FC<SetProps>> = { stjp03_izakaya: Stjp03Izakaya };`).
KHÔNG sửa `src/v4/hooks.tsx` (chủ phiên sẽ tự đăng ký!), KHÔNG chạy lệnh terminal, KHÔNG quét repo!

Đọc nhanh 3 file để khớp interface:
- `episodes/stjp03-nha-hang/script.json`
- `src/v4/kit.tsx`
- `src/v4/sets/stjp02_tat_thung.tsx` (chỉ đọc phần đầu để xem safe-zone, 3 mộc tim HP, phụ đề TV-size và `PoSprite`)

=== TIMELINE ĐÃ BUILD THẬT (`episodes/stjp03-nha-hang/timeline.json`, 30fps, 975 frames = 32.50s) ===
- Scene 0 (`phase: "hook"`, `from: 0`, `to: 118`): beat `hook` (`po: "panic"`), cues: `hook_cards` @ 1, `hook_menu` @ 20, `hook_abc` @ 74.
- Scene 1 (`phase: "optA"`, `from: 118`, `to: 323`): beat `opt_a` (`po: "shock"`, `ja: ホルモン`), cues: `a_pick` @ 118, `a_fail` @ 187, `a_heart` @ 198, `a_sizzle` @ 274.
- Scene 2 (`phase: "optB"`, `from: 323`, `to: 542`): beat `opt_b` (`po: "cry"`, `ja: すみません`, `ytSubNudge` gắn ở `b_fail` f=386!), cues: `b_pick` @ 323, `b_fail` @ 386, `b_heart` @ 408, `b_bell` @ 498.
- Scene 3 (`phase: "optC"`, `from: 542`, `to: 784`): beat `opt_c` (`po: "cheer"`, `ja: おすすめはどれですか`), cues: `c_pick` @ 542, `c_ask` @ 589, `c_clear` @ 666, `c_dish` @ 717.
- Scene 4 (`stage: "langoo"`, `phase: "outro"`, `from: 784`, `to: 975`):
  * beat `cta1` (`from: 784`, `po: "point"`), cue: `score_pop` @ 826.
  * beat `cta2` (`from: 870`, `po: "proud"`), cue: `langoo_ping` @ 926.

=== ASSET 2D GOUACHE ĐÃ CÀI SẴN TRONG `public/` (hãy ĐỌC TRỰC TIẾP để căn 20 thẻ gỗ thực đơn, đèn lồng & quầy bar!) ===
1. `episodes/stjp03-nha-hang/art/bg_izakaya_counter.png` (1080×1920, tranh gouache quầy Izakaya đêm Tokyo nhìn thẳng chính diện: 2 hàng × 10 thẻ gỗ thực đơn trống kem trên tường gỗ ấm, 6 đèn lồng giấy cam-kem phát sáng phía trên, chén trà & đôi đũa trên quầy tiền cảnh!)

=== LUẬT NGHỆ THUẬT & KỸ THUẬT BẮT BUỘC ===
1. **100% 2D QUẦY IZAKAYA ĐÊM × THẺ GỖ THỰC ĐƠN CHỮ HÁN (Warm Gouache Night Izakaya):**
   - Bảng màu ấm-nịnh mắt: gỗ Izakaya mật ong sẫm `#6E4326`, đèn lồng cam vàng `#F2A93B`, thẻ gỗ kem `#F8EED8`, đỏ son dấu mộc/lửa nướng `#C83C2B`, xanh lá rêu thắng màn `#3F6A48`, mực nâu sẫm `#1F1713`.
   - **ZERO EMOJI** ở mọi chỗ! 3 mộc tim HP đỏ vẽ tay SVG, đĩa lòng nướng `ホルモン` bốc khói xèo xèo trên chảo gang vẽ tay SVG, chiếc chuông gọi bàn đồng vẽ tay SVG, tô/đĩa món đặc sản vàng óng bốc khói vẽ tay SVG, dấu mộc `THUA LIỀN / MẤT TIM / SỐNG SÓT 100%` — TẤT CẢ vẽ bằng SVG nét mực hòa 100% với tranh gouache!
   - **KHÔNG có Cún Lu** (KHÔNG import `LuSprite`). Chỉ có Mèo Pô!
   - **KHÔNG AI slop** (không viền neon, không hộp cyber-arcade!).
2. **ĐẶC BIỆT QUAN TRỌNG — HOOK MOTION >= 45% (luật QA series `sinh-ton-nhat`!):**
   - `studio qa` đo độ biến thiên pixel mỗi 0.2s (cách nhau 6 frame) trong `f = 0..60` trên ảnh xám 54×96 và BẮT BUỘC **>= 45%**!
   - Hãy tạo chuyển động 2D hữu cơ phủ rộng khung hình ngay trong `f = 0..60` để đạt **`52–65%`** (giữ Frame 0 đẹp như ảnh bìa!):
     * **Đẩy camera nền `bg_izakaya_counter.png` sống động (`scale: 1.04 → 1.24`, pan Y `0 → -45px`, rung nhẹ `±1.2°`)** + **ánh đèn lồng ấm & làn khói nướng bán trong suốt** lướt chéo liên tục khắp phòng!
     * **20 thẻ gỗ thực đơn trên tường gỗ** lấp đầy chữ Hán khó (`ホルモン`, `軟骨`, `砂肝`, `煮込み`, `鳥皮`, `手羽先`, `馬刺し`, `牛すじ`...) rung lắc đung đưa mạnh từng hàng so le + nhiều dấu `?` mực đỏ bay bung ra từ tường thẻ gỗ (`hook_cards` f=1, `hook_menu` f=20)!
     * **Dải noren vải chàm/đỏ** khẽ vén & các dải khói trắng ấm cuộn lên từ quầy dưới + Pô (`panic`) rung hoảng + 3 mộc tim HP đỏ trên cùng + 3 thẻ gỗ `A · CHỈ ĐẠI / B · NGỒI IM / C · HỎI ĐẶC SẢN` bung lên ở `hook_abc` (f=74)!
     * Chữ bìa 2 tầng kiểu biển gỗ Izakaya (`QUÁN NHẬT KHÔNG MENU ẢNH,` / `CHỌN A, B HAY C?!`) ở `y: 115..355`!
3. **DIỄN HOẠT CHI TIẾT 5 PHASE:**
   - `hook` (0..118): Toàn cảnh 20 thẻ gỗ chữ Hán rung lắc + đèn lồng đung đưa + khói bếp + Pô (`panic`) + 3 nút A/B/C ở `hook_abc` (f=74).
   - `optA` (118..323): Chọn thẻ `A · CHỈ ĐẠI` → đập dấu mộc đen-đỏ **`負 · THUA LIỀN!`** (`a_fail` f=187) + vỡ tim HP (`a_heart` f=198, `3/3 → 0/3`) → chảo gang lòng nướng bốc khói xèo xèo (`a_sizzle` f=274) trượt lên quầy kèm thẻ **`ホルモン`** (`ほるもん · LÒNG NƯỚNG SIÊU DAI`)! Pô (`shock`).
   - `optB` (323..542): Chọn thẻ `B · NGỒI IM CHỜ` → không khí lạnh ngắt, đồng hồ chờ quay, đập mộc **`減 · MẤT TIM!`** (`b_fail` f=386, `ytSubNudge` ẩn HUD trên 2,6s!) + mất 1 tim HP (`3/3 → 2/3` ở `b_heart` f=408) → chuông gọi bàn đồng bật sáng + thẻ **`すみません`** (`sumimasen · GỌI NHÂN VIÊN!`) ở `b_bell` (f=498)! Pô (`cry`).
   - `optC` (542..784): Ánh đèn vàng ấm bừng sáng! Chọn `C · HỎI MÓN ĐẶC SẢN` → bảng gỗ lớn sang trọng bung lên **`おすすめはどれですか`** (`MÓN ĐẶC SẢN LÀ MÓN NÀO Ạ?`, `c_ask` f=589) + mộc vàng-xanh **`SỐNG SÓT 100%!`** (`c_clear` f=666) + đĩa món đặc sản Nhật bốc khói thơm phức trượt ra giữa quầy (`c_dish` f=717)! Pô (`cheer`).
   - `outro` (784..975, `stage: "langoo"`): Bảng tổng kết 3 thẻ gỗ Izakaya siêu đáng Lưu (`A ✗ ホルモン`, `B ✗ Ngồi im`, `C ✓ おすすめはどれですか`) + biển gỗ **`langoo.org`** nét 100% (`langoo_ping` f=926) + teaser `MÀN 4 ▸ ĐỔ RÁC SAI NGÀY Ở NHẬT BỊ HÀNG XÓM NHẮC!` + Pô (`point` → `proud`, TÁCH RỜI hoàn toàn khỏi bảng & `langoo.org`, 0% đè chữ!). Giữ nét 100% tới `f = 961`, rồi **14 frame cuối (`f = 961..975`)** vén rèm noren 2 cánh đóng-mở sắc nét về thẳng Frame 0 (KHÔNG crossfade mờ!).
4. **SAFE-ZONE, PHỤ ĐỀ TV-SIZE & TYPE-SAFETY:**
   - Toàn bộ chữ/thẻ/Pô/phụ đề trong `x: 52..940`, `y: 115..1545`.
   - Phụ đề TV-size sắc nét ở `y: 1365..1535` (khoảng cách từ `>= 0.34 * fontSize` & `whiteSpace: 'pre-wrap'`).
   - Kiểm kỹ mọi import & type để `npx tsc --noEmit` 0 lỗi ngay lần đầu!

Ghi xong `src/v4/sets/stjp03_nha_hang.tsx` và báo ngắn gọn.
