Chỉ tạo duy nhất 1 file: `episodes/stjp03-nha-hang/script.json`. KHÔNG quét repo, KHÔNG chạy lệnh terminal, KHÔNG sửa file khác.

Tham khảo cấu trúc chuẩn từ `episodes/stjp02-tat-thung/script.json`.

Viết `episodes/stjp03-nha-hang/script.json` cho tập #10 series `sinh-ton-nhat` (`day: 3`, nối tiếp trực tiếp teaser cuối `sn03-onsen`!), chủ đề: **Vào quán Nhật không có menu ảnh: A, B hay C?!** (Quầy Izakaya đêm & 20 thẻ gỗ thực đơn vẽ gouache 2D, 0% emoji, 0 Lu!).

Yêu cầu BẮT BUỘC:
1. Metadata:
   - `id`: `"stjp03-nha-hang"`, `day`: `3`, `format`: `"sinh-ton-nhat"`, `voice`: `"po-f5"`, `audioV5`: `true`, `bgm`: `"po_comedy_bounce"`.
   - `word`: `{ "jp": "おすすめはどれですか · お会計お願いします", "kana": "おすすめはどれですか・おかいけいおねがいします", "romaji": "osusume wa dore desu ka · okaikei onegaishimasu", "meaning": "món đặc sản là món nào ạ · cho tôi thanh toán" }`
   - KHÔNG emoji ở bất kỳ trường nào!
   - CHỈ CÓ MỘT MÌNH PÔ (không Lu). KHÔNG dùng chữ "Pô" ở đầu câu hoặc CTA (dùng "tớ").
   - Mọi vế tiếng Việt đứng TRƯỚC `{ja}` phải >= 5 âm tiết! `ja.text` CHỈ KANA!
   - Thời lượng thực tế khi build PHẢI >= 32s (ước lượng lint ~38–44s, CTA <= 8.5s, có `*langoo.org*`).
   - Hook scene đầu (`stage: "hook"`, `set: "stjp03_izakaya"`, `phase: "hook"`):
     * `lines`: `[{ "t": "QUÁN NHẬT KHÔNG MENU ẢNH," }, { "t": "CHỌN A, B HAY C?!", "accent": true }]` (10 từ ≤ 11!)
     * `say`: `"Vào quán Nhật *không có menu ảnh*, toàn chữ Hán — cậu chọn A, B hay C?!"`
     * `tts`: `"Vào quán Nhật không có menu ảnh, toàn chữ Hán — cậu chọn a, bê hay xê?!"` (xung đột `*không có menu ảnh*` <= 2.0s, khớp hook card >= 80%!).
2. Diễn biến 5 scene (`set: "stjp03_izakaya"`, `phase`: `"hook"`, `"optA"`, `"optB"`, `"optC"`, `"outro"`):
   - `hook` (`po: "panic"`): 20 thẻ gỗ chữ Hán trên tường Izakaya rung lắc + 3 mộc tim HP đỏ + 3 nút chọn A / B / C!
   - `optA` (`po: "shock"`): `"Chọn A, chỉ đại một thẻ gỗ cầu may? Thua liền! Quán bưng ra ngay đĩa {ja}, tức là *lòng nướng siêu dai* ăn xỉu luôn!"` (`tts`: `"Chọn a, chỉ đại một thẻ gỗ cầu may? Thua liền! Quán bưng ra ngay đĩa {ja}, tức là lòng nướng siêu dai ăn xỉu luôn!"`, `ja`: `ほるもん`, kanji `ホルモン`, speaker 13).
   - `optB` (`po: "cry"`, `ytSubNudge` đặt ở cấp beat trỏ vào cue `b_fail`): `"Chọn B, ngại quá ngồi im chờ nhân viên tới? Mất tim! Ở quán Nhật phải gọi nhẹ {ja} thì nhân viên mới chạy tới bàn nha!"` (`tts`: `"Chọn bê, ngại quá ngồi im chờ nhân viên tới? Mất tim! Ở quán Nhật phải gọi nhẹ {ja} thì nhân viên mới chạy tới bàn nha!"`, `ja`: `すみません`, kanji `すみません`, speaker 2).
   - `optC` (`po: "cheer"`, `hold: 0.4`): `"Chọn C sống sót trăm phần trăm: hỏi ngay {ja}, nghĩa là *món đặc sản là món nào ạ*, vừa ngon vừa không bao giờ dính bẫy!"` (`tts`: `"Chọn xê sống sót trăm phần trăm: hỏi ngay {ja}, nghĩa là món đặc sản là món nào ạ, vừa ngon vừa không bao giờ dính bẫy!"`, `ja`: `おすすめはどれですか`, kanji `おすすめはどれですか`, speaker 2).
   - `outro` (`stage: "langoo"`, `phase: "outro"`, `teaser: "MÀN 4 ▸ ĐỔ RÁC SAI NGÀY Ở NHẬT BỊ HÀNG XÓM NHẮC!"`):
     * `cta1` (`po: "point"`): `"Cậu chọn A, B hay C, thú nhận dưới bình luận nha!"` (`tts`: `"Cậu chọn a, bê hay xê, thú nhận dưới bình luận nha!"`)
     * `cta2` (`po: "proud"`, `pace: "tight"`): `"Lưu câu gọi món ăn chắc miễn phí trên *langoo.org* nha!"`
3. SFX hợp lệ từ `public/audio-kit/sfx/`: `st_arcade_select`, `st_gameover`, `st_heart_lost`, `st_mission_clear`, `bell_shop`, `hot_sizzle`, `slap`, `pop`, `flip`, `jingle_reveal`, `jingle_langoo`, `v5_pop_vote`, `v5_sub_boom`.
4. Đủ khối `creative` và `post` (không emoji, giải thích cách gọi nhân viên すみません, hỏi món đặc sản おすすめはどれですか và câu tính tiền お会計お願いします trong `pinnedComment`).
