Nhiệm vụ Circle-2 Art Director Upgrade cho `hn04-cap-chu-cua` (từ 9.1/10 lên 10/10):
CHỈ sửa duy nhất 1 file: `src/v4/sets/hn04_cap_chu_cua.tsx`. KHÔNG sửa file khác, KHÔNG chạy lệnh terminal!

Đầu tiên hãy ĐỌC ảnh render thật để tự nhìn bằng mắt:
- `out/hn04-cap-chu-cua/frame0.jpg`
- `out/hn04-cap-chu-cua/sheet.jpg`

Vòng 1 đã qua QA `✓ ĐẠT` (trống 3%, `-14.1 LUFS`, tường 8 biển men Showa cực đỉnh!). Hãy tinh chỉnh đúng 5 điểm Art Director soi được từ ảnh thật:

1. **Frame 0 (`hook`) — Nâng cấp thân hình sếp trong thang máy:**
   - Trong `frame0.jpg`, thân sếp màu xanh navy đang kéo thẳng một khối chữ nhật đơn điệu từ ngực xuống tận đáy cửa trông giống cây cột xanh.
   - Hãy vẽ sếp cân đối, hài hước và chuẩn 2D hơn: thêm **ve áo vest + hàng cúc áo + đường thắt lưng + quần tây xám sẫm tách 2 ống + đôi giày da đen** ở phần chân, cộng thêm **chiếc cặp táp da nâu** bị kẹp ngang hông và **3–4 tờ giấy tài liệu bay tung** ra từ khe cửa lúc `door_slam`! Đồng thời thêm nhẹ đẩy camera/rung nhẹ cửa thang máy trong `f = 0..60` để hook motion nâng từ `19.6%` lên khoảng `26–34%` (giữ Frame 0 sắc nét!).

2. **`p1b (12.3s)` — Chữ `"ĐÓNG CỬA"` hơi chạm mép hộp kem:**
   - Trong `sheet.jpg` ô `p1b 12.3s`, dòng chữ đỏ `"ĐÓNG CỬA"` đang sát/tràn nhẹ hai mép trái phải của ô chữ nhật kem. Hãy giảm cỡ chữ nhẹ (~6–8px) hoặc `letterSpacing: -0.5` cho `"MỞ CỬA"` và `"ĐÓNG CỬA"` để chữ nằm gọn có lề đẹp bên trong ô.

3. **`p4 (29.5s)` — Bỏ dấu chấm giữa thừa `"まん · "`:**
   - Trong `sheet.jpg` ô `p4 29.5s`, khi nghĩa `"HẾT CHỖ"` chưa hiện thì dòng dưới hiện `"まん · "` bị dư dấu chấm `·` lửng lơ. Hãy chỉ render dấu `·` khi phần nghĩa tiếng Việt đã xuất hiện (cả cho `くうしゃ` và `まん`).

4. **`cta2 (36.9s)` — Tách Pô không đè lên `langoo.org` và dải teaser:**
   - Trong `sheet.jpg` ô `cta2 36.9s`, Mèo Pô (`panic`) ở góc dưới-trái đang hơi chạm đè vào mép trái của biển `langoo.org` và thanh vàng `TẬP SAU...`.
   - Hãy dịch Pô sang trái thêm ~25px và thu nhẹ size (~90%), đồng thời căn cụm bên phải (`BÌNH LUẬN` / `langoo.org` / `TẬP SAU`) gọn gàng (giữ `x <= 940`) sao cho Pô và cụm `langoo.org` + teaser tách rời nhau sạch sẽ, 0% đè chữ!

5. **Giữ nguyên 0% emoji, 0 Lu, safe-zone `x: 52..940, y: 115..1545`, và `tsc` 0 lỗi!** Sửa xong báo ngắn gọn các thay đổi.
