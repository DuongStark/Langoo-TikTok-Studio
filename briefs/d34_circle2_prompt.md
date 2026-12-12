Nhiệm vụ Circle-2 Art Director Upgrade cho `d34-sayonara` (từ 9.3/10 lên 10/10):
CHỈ sửa duy nhất 1 file: `src/v4/sets/d34_sayonara.tsx`. KHÔNG sửa file khác, KHÔNG chạy lệnh terminal!

Đầu tiên hãy ĐỌC ảnh render thật để tự nhìn bằng mắt:
- `out/d34-sayonara/frame0.jpg`
- `out/d34-sayonara/sheet.jpg`

Vòng 1 đã qua QA `✓ ĐẠT` (hook motion 42.1%, blank 15%, max static 1.2s) và cực đẹp! Hãy tinh chỉnh đúng 5 điểm Art Director soi được từ ảnh thật:

1. **Frame 0 (`hook`):**
   - Trong `frame0.jpg`, hai nét mồ hôi/khói nhỏ bị bay lạc sang phải trên bó hoa (tọa độ gần x=600, y=880) trông rời rạc. Hãy kéo giọt mồ hôi manga áp sát ngay cạnh đầu/mũ Pô (bên trái & phải đầu Pô) với nét giọt nước manga chuẩn (không giống hình mắt kính bay lạc).
   - Phóng Pô + `prop_bouquet_box.png` nhỉnh hơn ~10–12% và nâng nhẹ lên trên (~40px) cho cân bố cục giữa khung.
   - Làm mềm vòng sáng radial phía sau Pô (gradient dịu hơn, vd tâm 0.82 → giữa 0.45 → ngoài 0) để nét văn phòng manga đen trắng hòa tự nhiên, không bị lộ viền hình tròn trắng cắt cứng.

2. **Cảnh `why` (`14.1s` trong `sheet.jpg`):**
   - Vùng nửa dưới quanh Pô và bó hoa đang hơi trống trên nền trắng phẳng. Hãy thêm khung panel manga thứ hai cho nửa dưới + nền `bg_office_manga.png` rất nhạt (~10–12% opacity) hoặc họa tiết screentone góc + một nét mặt sàn/bóng đổ ink rõ dưới chân Pô và thùng carton để Pô đứng vững trong khung truyện, không bị lơ lửng trên khoảng trắng.

3. **Cảnh `reply1` (`23.8s` trong `sheet.jpg`):**
   - Bóng đồng nghiệp SVG bên phải có khuôn mặt cười tròn đang hơi đơn giản so với nền manga siêu chi tiết. Hãy nâng cấp thành bóng dáng nhân vật manga công sở chất hơn (kiểu bóng ngược sáng manga kinh điển: tóc vẽ nét manga gọn, cổ áo sơ mi trắng + cà vạt đỏ son nổi bật, không cần vẽ mắt/miệng kiểu smiley đơn giản — chỉ bóng đầu mực đen gọn + đường viền trắng rim-light + bàn tay giơ vẫy kèm vài nét rung chuyển động manga) để hòa 100% vào thế giới Shonen Jump!

4. **Cảnh `reply2` (`27.6s` trong `sheet.jpg`):**
   - Đổi dòng chữ `"hẹn gặp lại nha"` trên khung `またね` thành `"CHÀO BẠN THÂN · TỰ NHIÊN"` (khớp nguyên văn lời Pô nói, tránh dư chữ Pô không đọc).

5. **Cảnh `cta2` (`35.9s` trong `sheet.jpg`) — XÓA LỖI CHỒNG MỜ DOUBLE-EXPOSURE:**
   - Ở `35.9s` hiện đang crossfade quá sớm (35 frames) khiến `langoo.org` và thẻ bỏ túi bị mờ chồng lên chữ bìa frame 0 trông hơi rối.
   - Hãy giữ nguyên thẻ bỏ túi + huy hiệu `langoo.org` đậm rõ 100% opacity đến tận `f = 1086` (`36.2s`), rồi trong **18 frame cuối (`f = 1086..1104`)** dùng **cú lật/quét trang manga sắc nét** (clipPath diagonal wipe hoặc slide trang có viền mực đen 8px, KHÔNG dùng opacity crossfade mờ chồng!) để trở về Frame 0 sạch tinh tươm!

Đảm bảo giữ nguyên 0% emoji, 0 Lu, safe-zone `x: 52..940, y: 115..1545`, hook motion ≥ 35%, và `tsc` 0 lỗi! Sửa xong báo ngắn gọn các thay đổi.
