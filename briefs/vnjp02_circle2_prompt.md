Nhiệm vụ Circle-2 Polish tinh gọn cho `vnjp02-gio-cao-su` (nâng từ 9.6/10 lên 10/10):
CHỈ sửa duy nhất 1 file: `src/v4/sets/vnjp02_gio_cao_su.tsx`. KHÔNG sửa file khác, KHÔNG chạy lệnh terminal!

Đọc nhanh `out/vnjp02-gio-cao-su/frame0.jpg` và `out/vnjp02-gio-cao-su/sheet.jpg`. Vòng 1 đã quá xuất sắc (`hook motion: 76.6%`, trống `2%`, đứng hình `1.2s`, đồng hồ treo sân ga khớp từng pixel, vé tàu vote cực đỉnh!). Sửa đúng 3 chi tiết nhỏ:

1. **Làm dịu nhẹ lớp lưới 156 ô nền ở `hook` (`frame0.jpg`):**
   - Trong `frame0.jpg`, nền 156 ô lật đang có nhiều ô kem sáng tinh sau lưng chữ bìa và Pô nên hơi tranh mắt với `19:30` / `18:50`. Hãy hạ nhẹ `opacity` (khoảng `0.68`) hoặc làm tông nền ô sáng dịu hơn một chút ở riêng lớp lưới nền (KHÔNG động tới thẻ `19:30`, `18:50`, chữ bìa, hay Pô!) để tiền cảnh bật nổi 3D hơn nữa mà hook motion vẫn dư sức `> 55%` (chuẩn 45%)!

2. **Chỉnh nhãn `PHE NHẬT` ở `jp1 (8.5s)`:**
   - Trong `sheet.jpg` ô `jp1 8.5s`, biển nhỏ `PHE NHẬT` đang nằm tận mép trái (`x~150`) trong khi Pô (`angry`) đứng bên phải! Hãy đưa nhãn `PHE NHẬT` sang gần ngay phía trên hoặc ngay cạnh Pô ở bên phải (giống cách đặt cực gọn ở `jp2 19.8s` và `vn1 13.8s`)!

3. **Mở dòng nghĩa `XIN LỖI VÌ ĐẾN TRỄ` ở `save` sớm hơn ~15 frame:**
   - Hiện `save_flap` ở f=784 (`26.13s`), nên người xem chỉ kịp nhìn khoảng 1.2 giây. Hãy cho các ô lật dòng nghĩa `XIN LỖI VÌ ĐẾN TRỄ` bắt đầu lật từ `saveFlapAt - 18` để hiện rõ đẹp lâu hơn!

Giữ nguyên 100% mọi thứ khác (Lu cameo đúng 1,1 giây ở `f = 822..855`, 0% emoji, `tsc` 0 lỗi). Sửa xong báo ngắn gọn.
