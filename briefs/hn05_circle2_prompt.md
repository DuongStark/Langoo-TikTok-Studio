Nhiệm vụ Circle-2 Polish tinh gọn cho `hn05-lech-1-phach` (nâng từ 9.5/10 lên 10/10 & VƯỢT QA `hook >= 18%`):
CHỈ sửa duy nhất 1 file: `src/v4/sets/hn05_lech_1_phach.tsx`. KHÔNG sửa file khác, KHÔNG chạy lệnh terminal!

Đọc nhanh `out/hn05-lech-1-phach/frame0.jpg` và `out/hn05-lech-1-phach/sheet.jpg`. Vòng 1 đã quá đỉnh (trống `0%`, đứng hình `1.4s`, con tem núi Phú Sĩ 84 yên siêu xinh, `-14.1 LUFS`)! Chỉ sửa đúng 3 điểm nhỏ:

1. **BẮT BUỘC — Nâng `hook motion` (frames `0..60`) từ `17.7%` lên `26–35%` (chuẩn `>= 18%`) hoàn toàn hữu cơ (0% neon / 0% AI slop):**
   - Trong `HookPhase` (`f = 0..60`, vẫn giữ Frame 0 đẹp nét y hệt ảnh bìa, mọi dịch chuyển mới bắt đầu từ 0 ở `f = 0`):
     * Tăng biên độ đẩy camera nền `bg_music_desk.png` nhỉnh hơn (`scale` thêm +10% trong `f = 0..60` + `translateY` nhẹ ~-30px) kèm một vệt nắng bóng lá ấm khẽ đung đưa ngang mặt bàn gỗ (`opacity ~0.12`).
     * Cho cây kim máy đếm nhịp lắc nhanh & dứt khoát hơn + thêm **6–8 vệt cung nhịp / nốt nhạc nét mực tàu SVG** tỏa bung ra theo từng cú `TÍCH / TẮC` từ đầu kim máy đếm nhịp suốt `f = 0..60`!
     * Cho Pô (`shock`) nhún nhẹ theo nhịp đếm trong `f = 1..60`.

2. **Tách nhẹ tem `"THÚ NHẬN ĐI!"` ở `cta1 (35.5s)`:**
   - Trong `sheet.jpg` ô `cta1 35.5s`, lúc `"THÚ NHẬN ĐI!"` nảy to lên (overshoot spring) hơi chạm vào dòng `"CÔ THÀNH BÀ CHƯA?"` phía trên (tới `cta2 38.9s` thì gọn). Hãy giảm độ phóng đại overshoot của `"THÚ NHẬN ĐI!"` (vd bắt đầu từ scale `1.35 → 1.0` thay vì quá to) và nâng dòng `"TỪNG ĐỌC NHẦM CÔ THÀNH BÀ CHƯA?"` lên nhẹ `6px` để không bao giờ đè nhau!

3. **Hạ máy đếm nhịp mini ở `pair1/pair2/pair3` xuống `14px`:**
   - Trong `sheet.jpg` (`p1a`, `p1b`, `p2a`, `p3a`), chóp máy đếm nhịp góc trên-trái hơi chạm sát mép trên khung hình (`y ≈ 10`). Hạ xuống khoảng `+14px` để có khoảng thở trên cùng thật thoáng!

Giữ nguyên 100% mọi chi tiết đẹp khác (0% emoji, 0 Lu, trống 0%, `tsc` 0 lỗi). Sửa xong báo ngắn gọn.
