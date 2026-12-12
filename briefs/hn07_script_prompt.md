Chỉ tạo duy nhất 1 file: `episodes/hn07-xin-loi-5-cap/script.json`. KHÔNG quét repo, KHÔNG chạy lệnh terminal, KHÔNG sửa file khác.

Tham khảo cấu trúc chuẩn từ `episodes/hn04-cap-chu-cua/script.json`.

Viết `episodes/hn07-xin-loi-5-cap/script.json` cho tập #8 series `hoc-nhanh-cung-po` (`day: 7`), chủ đề: **5 cấp độ XIN LỖI ở Nhật — cúi sai góc là toang!** (Bàn vẽ kỹ thuật kiến trúc & thước đo góc gỗ Nhật `0° → 15° → 30° → 45° → 90°` 2D, 0% emoji, 0 Lu!).

Yêu cầu BẮT BUỘC:
1. Metadata:
   - `id`: `"hn07-xin-loi-5-cap"`, `day`: `7`, `format`: `"hoc-nhanh-cung-po"`, `voice`: `"po-f5"`, `audioV5`: `true`, `bgm`: `"po_comedy_bounce"`.
   - `word`: `{ "jp": "ごめん → すみません → ごめんなさい → 申し訳ありません → 土下座", "kana": "ごめん・すみません・ごめんなさい・もうしわけありません・どげざ", "romaji": "gomen · sumimasen · gomennasai · mōshiwake arimasen · dogeza", "meaning": "5 cấp độ xin lỗi và góc cúi đầu ở Nhật" }`
   - KHÔNG emoji ở bất kỳ trường nào!
   - CHỈ CÓ MỘT MÌNH PÔ (không Lu). KHÔNG dùng chữ "Pô" ở đầu câu hoặc CTA (dùng "tớ").
   - Mọi vế tiếng Việt đứng TRƯỚC `{ja}` phải >= 5 âm tiết để F5-TTS không nuốt chữ!
   - `ja.text` CHỈ KANA (không kanji!).
   - Thời lượng ước lượng ~44–55s. CTA scene cuối (`stage: "langoo"`) <= 9.0s (~20–26 từ, có `*langoo.org*`).
   - Hook scene đầu (`stage: "hook"`, `set: "hn07_bow_angle"`, `phase: "hook"`):
     * `lines`: `[{ "t": "5 CẤP ĐỘ XIN LỖI Ở NHẬT:" }, { "t": "CÚI SAI GÓC LÀ TOANG!", "accent": true }]`
     * `say`: `"Năm cấp độ xin lỗi ở Nhật, *cúi sai góc là toang* — cấp cuối quỳ rạp chín mươi độ!"` (xung đột `*cúi sai góc là toang*` <= 2.2s, khớp hook card >= 80%!).
     * `tts`: `"Năm cấp độ xin lỗi ở Nhật, cúi sai góc là toang — cấp cuối quỳ rạp chín mươi độ!"`
2. Diễn biến 6 scene (`set: "hn07_bow_angle"`, `phase`: `"hook"`, `"lv12"`, `"lv3"`, `"lv4"`, `"lv5"`, `"outro"`):
   - `hook`: 1 beat `hook` (`po: "shock"`): thước đo góc gỗ trên bản vẽ kiến trúc quét vèo từ 0° đến 90°!
   - `lv12`: 2 beats:
     * `lv1` (`po: "wave"`): `"Cấp một với bạn thân chỉ cần giơ tay nói {ja}, nghĩa là *xin lỗi nha*, không cần cúi luôn!"` (`ja`: `ごめん`, kanji `ごめん`, speaker 2).
     * `lv2` (`po: "point"`): `"Cấp hai va nhẹ ngoài đường thì cúi mười lăm độ nói {ja}, vừa *xin lỗi* vừa *cảm ơn* cực tiện!"` (`ja`: `すみません`, kanji `すみません`, speaker 13).
   - `lv3`: 1 beat `lv3` (`po: "cry"`): `"Cấp ba khi lỡ làm sai rõ ràng hơn thì cúi ba mươi độ nói {ja}, nghĩa là *tớ thật lòng xin lỗi*."` (`ja`: `ごめんなさい`, kanji `ごめんなさい`, speaker 2).
   - `lv4`: 1 beat `lv4` (`po: "bow"`, `ytSubNudge` gắn ở cue `lv4_angle`): `"Cấp bốn lỡ làm hỏng việc lớn với sếp phải cúi sâu bốn lăm độ nói {ja}, là *vô cùng xin lỗi*!"` (`ja`: `もうしわけありません`, kanji `申し訳ありません`, speaker 13).
   - `lv5`: 1 beat `lv5` (`po: "panic"`): `"Còn cấp năm kịch khung trên phim là {ja}, quỳ rạp chạm trán xuống đất chín mươi độ, ngoài đời cực kỳ hiếm dùng!"` (`ja`: `どげざ`, kanji `土下座`, speaker 13).
   - `outro` (`stage: "langoo"`, `phase: "outro"`, `teaser: "TẬP SAU ▸ ĐI NHÀ HÀNG NHẬT GỌI MÓN KHÔNG CẦN SỢ!"`):
     * `cta1` (`po: "cheer"`): `"Cậu hay dùng cấp mấy nhất, bình luận cho tớ biết với nha!"`
     * `cta2` (`po: "proud"`, `pace: "tight"`): `"Lưu trọn bộ năm cấp xin lỗi miễn phí trên *langoo.org* nha!"`
3. SFX hợp lệ từ `public/audio-kit/sfx/`: `tick_wood`, `tick`, `clock_fast`, `slap`, `pop`, `flip`, `whoosh`, `jingle_reveal`, `jingle_langoo`, `v5_debate_ding`, `v5_pop_vote`, `v5_sub_boom`, `v5_door_slam`, `st_mission_clear`, `bell_shop`.
4. Đủ khối `creative` và `post` (không emoji, giải thích 3 góc cúi đầu truyền thống Nhật 会釈 15° · 敬礼 30° · 最敬礼 45° và 土下座 trong `pinnedComment`).
