Chỉ tạo duy nhất 1 file: `episodes/d36-genki-chao/script.json`. KHÔNG quét repo, KHÔNG chạy lệnh terminal, KHÔNG sửa file khác.

Tham khảo cấu trúc chuẩn từ `episodes/d34-sayonara/script.json`.

Viết `episodes/d36-genki-chao/script.json` cho tập #12 series `noi-nhu-nguoi-nhat` (`day: 36`, nối tiếp trực tiếp teaser cuối `stjp04-do-rac`!), chủ đề: **Người Nhật KHÔNG nói "Ogenki desu ka" mỗi ngày!** (Bàn bưu thiếp cổ Nhật & phong thư máy bay vẽ tay gouache 2D, 0% emoji, 0 Lu!).

Yêu cầu BẮT BUỘC:
1. Metadata:
   - `id`: `"d36-genki-chao"`, `day`: `36`, `format`: `"noi-nhu-nguoi-nhat"`, `voice`: `"po-f5"`, `audioV5`: `true`, `bgm`: `"po_sakura_cafe"`.
   - `word`: `{ "jp": "お元気ですか → 最近どう？ · お疲れ様", "kana": "おげんきですか / さいきんどう・おつかれさま", "romaji": "ogenki desu ka → saikin dō? · otsukaresama", "meaning": "lâu ngày không gặp mới hỏi · dạo này sao rồi" }`
   - KHÔNG emoji ở bất kỳ trường nào!
   - CHỈ CÓ MỘT MÌNH PÔ (không Lu). KHÔNG dùng chữ "Pô" ở đầu câu hoặc CTA (dùng "tớ").
   - Mọi vế tiếng Việt đứng TRƯỚC `{ja}` phải >= 5 âm tiết! `ja.text` CHỈ KANA!
   - Thời lượng thực tế khi build ~34–42s (ước lượng lint ~40–48s, CTA <= 9.0s, có `*langoo.org*`).
   - Hook scene đầu (`stage: "hook"`, `set: "d36_postcard"`, `phase: "hook"`):
     * `lines`: `[{ "t": "NGƯỜI NHẬT KHÔNG NÓI" }, { "t": "OGENKI DESU KA MỖI NGÀY!", "accent": true }]` (10 từ ≤ 11!)
     * `say`: `"Người Nhật *không nói Ogenki desu ka* mỗi ngày đâu, nói vậy bạn tưởng cậu sắp đi xa đó!"`
     * `tts`: `"Người Nhật không nói ô ghen ki đê sự ca mỗi ngày đâu, nói vậy bạn tưởng cậu sắp đi xa đó!"` (xung đột <= 2.0s, khớp hook card >= 80%!).
2. Diễn biến 6 scene (`set: "d36_postcard"`, `phase`: `"hook"`, `"why"`, `"daily1"`, `"daily2"`, `"daily3"`, `"outro"`):
   - `hook` (`po: "shock"`): Bưu thiếp máy bay đỏ-xanh `お元気ですか` đập mộc bưu điện `LÂU NGÀY KHÔNG GẶP`!
   - `why` (`po: "think"`): `"Hồi mới học ai cũng tưởng câu {ja} dùng để hỏi thăm mỗi sáng, ai dè câu này chỉ dùng khi *rất lâu mới gặp lại* hoặc viết thư!"` (`ja`: `おげんきですか`, kanji `お元気ですか`, speaker 2).
   - `daily1` (`po: "wave"`): `"Gặp bạn cùng lớp hay đồng nghiệp buổi sáng, chỉ cần cười tươi chào gọn {ja}, là *chào buổi sáng* siêu tự nhiên!"` (`ja`: `おはよう`, kanji `おはよう`, speaker 13).
   - `daily2` (`po: "cheer"`, `ytSubNudge` đặt ở cấp beat trỏ vào cue `saikin_pop`): `"Còn muốn hỏi thăm bạn thân vài tuần chưa gặp, cứ nói nhẹ nhàng {ja}, nghĩa là *dạo này sao rồi*!"` (`ja`: `さいきんどう`, kanji `最近どう？`, speaker 2).
   - `daily3` (`po: "proud"`): `"Với đồng nghiệp gặp hằng ngày ở công ty, câu mở lời tự nhiên nhất vẫn là {ja}, nghĩa là *hôm nay vất vả rồi*!"` (`ja`: `おつかれさま`, kanji `お疲れ様`, speaker 13).
   - `outro` (`stage: "langoo"`, `phase: "outro"`, `teaser: "TẬP SAU ▸ 3 CÂU NHẬT NGHE TƯỞNG KHEN AI DÈ ĐUỔI KHÉO!"`):
     * `cta1` (`po: "stare"`): `"Cậu từng chào bạn Nhật bằng ô ghen ki đê sự ca mỗi sáng chưa, bình luận đi!"` (`say`: `"Cậu từng chào bạn Nhật bằng Ogenki desu ka mỗi sáng chưa, bình luận đi!"`)
     * `cta2` (`po: "wave"`, `pace: "tight"`): `"Ôn câu giao tiếp chuẩn người Nhật miễn phí trên *langoo.org* nha!"`
3. SFX hợp lệ từ `public/audio-kit/sfx/`: `page_turn`, `slap`, `pop`, `flip`, `whoosh`, `jingle_reveal`, `jingle_langoo`, `v5_debate_ding`, `v5_debate_buzzer`, `v5_pop_vote`, `v5_paper_rip`, `st_mission_clear`, `bell_shop`.
4. Đủ khối `creative` và `post` (không emoji, giải thích sắc thái お元気ですか dùng cho thư từ/bưu thiếp/lâu ngày gặp lại vs おはよう / 最近どう？ / お疲れ様 trong `pinnedComment`).
