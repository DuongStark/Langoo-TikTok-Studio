Nhiệm vụ Circle-2 Polish tinh gọn cho `sn02-capsule` (nâng từ 9.6/10 lên 10/10):
CHỈ sửa duy nhất 1 file: `src/v4/sets/sn02_capsule.tsx`. KHÔNG sửa file khác, KHÔNG chạy lệnh terminal!

Đọc nhanh `out/sn02-capsule/sheet.jpg` và sửa đúng 3 chi tiết nhỏ siêu rõ ràng sau:

1. **Đuôi mèo ở ô `#27` (`hook 2.5s` và `alarm2 25.2s`):**
   - Trong `sheet.jpg`, cái đuôi mèo đang mọc thấp hơi lấn xuống ô hàng 5 bên dưới ô `#27`. Hãy nâng gốc đuôi mèo lên trên khoảng **35–42px** để đuôi thò ra gọn gàng ngay từ khe rèm giữa-phải bên trong chính ô `#27`!

2. **Con dấu đỏ `SANG CHẤN #02 · 7/10` ở cảnh `quiet`:**
   - Hiện con dấu bám `bow_floors` (f=957 = 31.9s) nên chỉ hiện 0.6 giây cuối cảnh. Hãy cho con dấu `SANG CHẤN #02 · 7/10` đập xuống sớm hơn một chút (tại `Math.min(bowFloorsAt, signForeheadAt + 14)`, khoảng f=917 = 30.6s) ở góc phải trống phía trên Pô (không đè lên tờ `お静かに` trên trán Pô và không đè lên phụ đề) để người xem nhìn rõ trọn gần 2 giây!

3. **Khoảng trắng giữa chữ đã đọc & chữ chưa đọc trong phụ đề (`checkin 9.0s`):**
   - Trong `sheet.jpg` ô `checkin 9.0s`, `"trong"` và `"tủ"` hơi dính nhau (`trongtủ`) vì trình duyệt gộp khoảng trắng đầu/cuối của `<span>`. Hãy thêm `whiteSpace: 'pre-wrap'` (hoặc giữ khoảng trắng không bị nuốt giữa phần đã đọc và phần mờ) trong component phụ đề để không bao giờ dính chữ!

Giữ nguyên 100% mọi hiệu ứng khác (hook motion 64.4%, blank 0%, 0% emoji, 0 Lu, `tsc` 0 lỗi). Sửa xong báo ngắn gọn.
