Nhiệm vụ Circle-2 Polish cho `hn02-nghe-that` (từ 9.4/10 lên 10/10 & VƯỢT QA `hook >= 18%`):
CHỈ sửa duy nhất 1 file: `src/v4/sets/hn02_nghe_that.tsx`. KHÔNG sửa file khác, KHÔNG chạy lệnh terminal!

Đọc nhanh `out/hn02-nghe-that/frame0.jpg` và `out/hn02-nghe-that/sheet.jpg`. Vòng 1 quá đỉnh (trống `0%`, đứng hình max `1.6s`, `-14.1 LUFS`, 0% emoji, 0 Lu)! Chỉ cần sửa đúng 2 điểm:

1. **BẮT BUỘC — Nâng `hook motion` (frames `0..60`) từ `13.2%` lên khoảng `26–36%` (chuẩn `>= 18%`) hoàn toàn hữu cơ theo chất tiệm băng Showa (0% neon / 0% AI slop):**
   - Trong `HookPhase` (`f = 0..60`, vẫn giữ Frame 0 đẹp nét y hệt ảnh bìa, mọi dịch chuyển bắt đầu từ 0 tại `f = 0`):
     * Đẩy camera nền `bg_cassette_table.png` sống động hơn: `scale: 1.0 → 1.15` + `translateY: 0 → -36px` + `translateX: sin(f * 0.36) * 8px` + một dải nắng chiều ấm nhẹ quét ngang mặt bàn gỗ (`opacity ~0.12`).
     * Cho **cuộn băng cassette trắng giữa khung** rung nhịp theo nhạc (`translateY` & `rotate ±1.8°`), 2 trục bánh răng quay tít, **kim VU + sóng âm** nhảy biên độ lớn liên tục từ frame 1.
     * Cho **dải băng từ màu nâu** quấn quanh Pô uốn lượn rõ nhịp hơn + thêm **6–8 vệt sóng âm / nốt nhạc đơn nét mực tàu SVG** tỏa bung ra từ hai bên tai nghe vàng của Pô suốt `f = 0..60`!
     * Cho **3 tem `CẤP 1 / CẤP 2 / CẤP 3`** nhún nhịp so le rõ hơn từ `f = 12..60`.

2. **Căn gọn chữ trên nhãn cuộn băng `frame0.jpg`:**
   - Trong `frame0.jpg`, chữ `"BĂNG NGHE THẬT · 3 CẤP"` trên nhãn cuộn băng trắng có chữ **`P`** ở cuối hơi chạm sát mép phải của khung nhãn. Hãy giảm cỡ chữ dòng này khoảng `4–5px` (hoặc `letterSpacing: -0.5`) để có lề đẹp bên trong khung nhãn băng!

Giữ nguyên 100% các cảnh khác (quá sắc nét, trống 0%, không đè chữ!), 0% emoji, 0 Lu, `tsc` 0 lỗi! Sửa xong báo ngắn gọn.
