Nhiệm vụ Circle-2 Polish siêu gọn cho `hn07-xin-loi-5-cap` (từ 9.7/10 lên 10/10 & VƯỢT QA `hook >= 18%`):
CHỈ sửa duy nhất 1 file: `src/v4/sets/hn07_xin_loi_5_cap.tsx`. KHÔNG sửa file khác, KHÔNG chạy lệnh terminal!

Vòng 1 đã quá xuất sắc (`blank: 0%`, đứng hình `1.6s`, `-14.1 LUFS`, không một lỗi đè chữ nào trên toàn bộ `frame0.jpg` và `sheet.jpg`!). Chỉ thiếu đúng 1,6% hook motion (`16.4%` / chuẩn `18%`).

Hãy nâng `hook motion` trong `f = 0..60` lên **`25–34%`** hoàn toàn hữu cơ theo chất bản vẽ kiến trúc (0% neon / 0% AI slop, vẫn giữ Frame 0 đẹp nét y hệt ảnh bìa, mọi chuyển động mới bắt đầu từ 0 tại `f = 0`):
1. **Đẩy camera nền `bg_drafting_table.png` sống động hơn trong `f = 0..60`:** tăng zoom lên thêm `+10%` (kết hợp pan Y nhẹ `-36px` và lắc nhẹ `±0.8°`) + thêm **một thanh thước chữ T gỗ/trong mờ mảnh** lướt nhẹ ngang nền ô vuông từ `f = 1..60` (`opacity ~0.18`).
2. **Tăng nhịp quét cây kim thước đo góc + cung gạch chéo đỏ trong `f = 1..60`:** cho kim & nêm gạch chéo đỏ quét liên tục sinh động hơn qua các mốc (`30° → 72° → 12° → 82°`) trong 2 giây đầu để vùng nêm đỏ-kem diện tích lớn liên tục mở-khép tạo biến thiên pixel mạnh!
3. **Thêm 4–6 vệt cung đo kỹ thuật nét mực đỏ/chàm đứt đoạn** tỏa mở quanh vành thước đo góc theo từng cú giật kim + Pô nhún nhẹ theo nhịp trong `f = 1..60`.

Giữ nguyên 100% các cảnh `lv12`, `lv3`, `lv4`, `lv5`, `outro` (quá hoàn hảo rồi!), 0% emoji, 0 Lu, `tsc` 0 lỗi! Sửa xong báo ngắn gọn.
