Nhiệm vụ Circle-2 Art Director Upgrade cho `stjp02-tat-thung` (nâng từ 9.2/10 lên 10/10 & VƯỢT QA `hook >= 45%`):
CHỈ sửa duy nhất 1 file: `src/v4/sets/stjp02_tat_thung.tsx`. KHÔNG sửa file khác, KHÔNG chạy lệnh terminal!

Đầu tiên hãy ĐỌC ảnh render thật để tự nhìn bằng mắt:
- `out/stjp02-tat-thung/frame0.jpg`
- `out/stjp02-tat-thung/sheet.jpg`

Vòng 1 đã đẹp xuất sắc như triển lãm mộc bản Ukiyo-e (max static `0.8s`, blank `14%`, `-14.1 LUFS`)! Chỉ còn ĐÚNG 1 lỗi QA và 2 điểm tinh chỉnh nhỏ:

1. **BẮT BUỘC — Nâng `hook motion` (frames 0..60) từ `28.5%` lên `52–60%` (chuẩn `sinh-ton-nhat` là `>= 45%`) hoàn toàn hữu cơ theo chất mộc bản Ukiyo-e (0% neon / 0% AI slop!):**
   - `studio qa` đo tỉ lệ pixel thay đổi mỗi 0.2s (cách nhau 6 frame) trong 2 giây đầu (`f = 0..60`). Hiện nền `bg_genkan_ukiyoe.png` chiếm >70% khung hình nhưng zoom quá chậm nên độ biến thiên pixel mới đạt `28.5%`.
   - Hãy kết hợp đồng thời các chuyển động mộc bản 2D tự nhiên sau trong `f = 0..60` (vẫn giữ Frame 0 đẹp nét y hệt ảnh bìa!):
     * **Đẩy camera nền `bg_genkan_ukiyoe.png` mạnh & sống động hơn trong `f = 0..60`:** zoom liên tục `scale: 1.0 → 1.24` kết hợp pan mượt theo trục Y (`0 → -55px`) + rung nhẹ điện ảnh (`translateX(Math.sin(f * 0.42) * 10)`) tạo cảm giác hốt hoảng cúi sát nhìn chiếc tất thủng!
     * **Dải sóng Seigaiha ở đáy + 3 dải mây Kasumi** trôi nhanh, rõ nhịp hơn trong `f = 0..60` (sóng chạy ~16–20px/frame, mây trôi ngang rõ rệt ở trên, giữa và dưới!).
     * **Con xúc xắc gỗ Edo SVG (`hook_dice` f=1..60)** phóng to hơn (~165–180px), lăn nảy mạnh ngang suốt sàn đá genkan (`x: -60 → 1060`) kèm nét tốc độ mực tàu theo sau!
     * **Tia giật mình mộc bản quanh chiếc tất thủng** co giãn & xoay nhịp rõ hơn (`scale` 0.92..1.14, `rotate` ±7°), ngón chân Pô ngoe nguẩy mạnh hơn, cộng thêm ~10–12 **cánh lá phong/bạch quả vẽ nét mộc bản SVG** (đỏ gạch & vàng ngà, có viền mực đen) bay chéo qua khung hình trong `f = 0..60`!
     * Nhờ nền zoom/pan mạnh + sóng/mây chạy + xúc xắc lớn + lá mộc bản bay, độ đổi pixel mỗi 0.2s chắc chắn sẽ nhảy từ `28.5%` lên **`52–62%`** (vượt xa ngưỡng 45% an toàn!) mà vẫn 100% chuẩn thẩm mỹ Ukiyo-e!

2. **Tinh chỉnh nhẹ ở `opt_c (22.2s)`:**
   - Nhìn `sheet.jpg` ô `opt_c 22.2s`: nhãn `MŨI GIÀY RA CỬA` và con dấu `上がり SỐNG SÓT!` phía bên trái đang hơi sát mép trên của đôi giày `prop_sneakers.png`. Hãy đẩy `上がり SỐNG SÓT!` lên nhẹ ~20px và tạo khoảng thở sạch ~10px giữa nhãn `MŨI GIÀY RA CỬA` với mũi giày.

3. **Tinh chỉnh nhẹ ở `opt_b (14.5s)` & vòng lặp `cta2`:**
   - Ở `opt_b`, góc phải bàn cờ Sugoroku có chữ `上` bị cắt nửa ngay mép màn hình — dịch nhẹ hoặc co nhẹ tọa độ bàn cờ/nhãn cho khỏi bị cắt nửa chữ ở mép phải.
   - Đảm bảo phần cuối `cta2` giữ huy hiệu `langoo.org` nét 100% tới sát cuối (`scene.to - 14`), rồi lướt nhanh 14 frame cuối bằng cú quét mành giấy Ukiyo-e về Frame 0 (không crossfade mờ chồng).

Giữ nguyên 0% emoji, 0 Lu, safe-zone `x: 52..940, y: 115..1545`, và `tsc` 0 lỗi! Sửa xong báo ngắn gọn.
