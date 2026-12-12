Chỉ tạo duy nhất 1 file: `episodes/hn02-nghe-that/script.json`. KHÔNG quét repo, KHÔNG chạy lệnh terminal, KHÔNG sửa file khác.

Tham khảo cấu trúc chuẩn từ `episodes/hn04-cap-chu-cua/script.json`.

Viết `episodes/hn02-nghe-that/script.json` cho tập #5 series `hoc-nhanh-cung-po` (`day: 5`), chủ đề: **Tiếng Nhật trong sách vs ngoài đời: bạn nghe được cấp mấy?** (Tiệm băng cassette Showa flat-lay 2D, 0% emoji, 0 Lu!).

Yêu cầu BẮT BUỘC:
1. Metadata:
   - `id`: `"hn02-nghe-that"`, `day`: `5`, `format`: `"hoc-nhanh-cung-po"`, `voice`: `"po-f5"`, `audioV5`: `true`, `bgm`: `"po_sakura_cafe"` (tươi trẻ retro Showa cassette!).
   - `word`: `{ "jp": "あざっす · おつかれっす · わかんない", "kana": "あざっす・おつかれっす・わかんない", "romaji": "azassu · otsukaressu · wakannai", "meaning": "3 câu tiếng Nhật ngoài đời nuốt chữ" }`
   - Lưu ý về 3 câu tiếng Nhật (CHỌN CÂU VOICEVOX ĐỌC CỰC TỰ NHIÊN & RÕ):
     * Cấp 1 (Dễ): `ありがとうございます` → ngoài đời: **`あざっす`** (`azassu`, speaker 13) = cảm ơn nhiều!
     * Cấp 2 (Khá): `お疲れ様です` → ngoài đời: **`おつかれっす`** (`otsukaressu`, speaker 13) = hôm nay vất vả rồi!
     * Cấp 3 (Khó — đời thật 100%): `わかりません` → ngoài đời: **`わかんない`** (`wakannai`, speaker 2) = tớ không biết đâu! (Cực kỳ tự nhiên trên VOICEVOX, 100% người Nhật nói mỗi ngày, và dễ đối chiếu sách `わかりません` → đời thật `わかんない`!)
     * Kèm 1 câu nhắc ngắn: kiểu nói rút gọn này dùng để **nghe hiểu và nói với bạn thân**, còn với sếp cứ nói đủ câu cho an toàn!
   - KHÔNG emoji ở bất kỳ trường nào!
   - CHỈ CÓ MỘT MÌNH PÔ (không Lu). KHÔNG dùng chữ "Pô" ở đầu câu hoặc CTA (dùng "tớ").
   - Mọi vế tiếng Việt trước `{ja}` phải >= 5 âm tiết để F5-TTS không nuốt chữ!
   - `ja.text` CHỈ KANA (không kanji!).
   - Thời lượng ước lượng ~40–48s. CTA scene cuối (`stage: "langoo"`) <= 9.0s (~22–26 từ, có `*langoo.org*`).
   - Hook scene đầu (`stage: "hook"`, `set: "hn02_cassette"`, `phase: "hook"`):
     * `lines`: `[{ "t": "TIẾNG NHẬT NGOÀI ĐỜI:" }, { "t": "CẬU NGHE ĐƯỢC CẤP MẤY?", "accent": true }]`
     * `say`: `"Tiếng Nhật ngoài đời *nuốt hết chữ*, thử xem cậu nghe được cấp mấy nha!"` (xung đột `*nuốt hết chữ*` <= 2.2s, khớp hook card >= 75%!).
2. Diễn biến 6 scene (`set: "hn02_cassette"`, `phase`: `"hook"`, `"lv1"`, `"lv2"`, `"lv3"`, `"note"`, `"outro"`):
   - `hook`: 1 beat `hook` (`po: "shock"`), băng cassette Showa quay tít, kim VU giật đỏ, 3 cuộn băng Cấp 1 / 2 / 3.
   - `lv1`: 2 beats:
     * `lv1_play` (`po: "think"`): `"Băng cấp một bắt đầu nè, nghe thật kỹ câu này xem là gì nha: {ja}!"` (`ja`: `あざっす`, speaker 13).
     * `lv1_ans` (`po: "eureka"`): `"Đó chính là *cảm ơn nhiều*, viết đủ trong sách là {ja} nhưng ngoài đời nuốt gọn thành a dát sự!"` (`ja`: `ありがとうございます`, speaker 2).
   - `lv2`: 2 beats:
     * `lv2_play` (`po: "point"`): `"Lên băng cấp hai khó hơn xíu, đồng nghiệp tan làm hay nói {ja}!"` (`ja`: `おつかれっす`, speaker 13).
     * `lv2_ans` (`po: "cheer"`): `"Là câu *hôm nay vất vả rồi*, bản gốc là {ja} bị rút gọn phần đuôi lại đó!"` (`ja`: `おつかれさまです`, speaker 2).
   - `lv3`: 2 beats (`ytSubNudge` ở `lv3_ans`):
     * `lv3_play` (`po: "panic"`): `"Còn băng cấp ba này nghe quen mà dễ lú lắm nè: {ja}!"` (`ja`: `わかんない`, speaker 2).
     * `lv3_ans` (`po: "proud"`): `"Chính là *không biết*, trong sách dạy {ja} còn ngoài đời đổi chữ ri thành âm mũi cực gọn!"` (`ja`: `わかりません`, speaker 13).
   - `note`: 1 beat `note` (`po: "stare"`): `"Nhớ nha, ba câu rút gọn này để *nghe hiểu* và nói với bạn thân, còn gặp sếp cứ nói đủ câu cho chắc!"`
   - `outro` (`stage: "langoo"`, `phase: "outro"`, `teaser: "TẬP SAU ▸ HẸN 7 GIỜ, MẤY GIỜ TỚI?!"`):
     * `cta1` (`po: "cheer"`): `"Cậu nghe đúng mấy trên ba câu, khoe điểm dưới bình luận đi!"`
     * `cta2` (`po: "wave"`, `pace: "tight"`): `"Luyện nghe tiếng Nhật đời thật miễn phí trên *langoo.org* nha!"`
3. SFX hợp lệ từ `public/audio-kit/sfx/`: `bell_shop`, `slap`, `pop`, `flip`, `whoosh`, `jingle_reveal`, `jingle_langoo`, `v5_debate_ding`, `v5_pop_vote`, `v5_whip_pan`, `v5_sub_boom`, `st_mission_clear`, `st_arcade_select`, `type_key`, `tick`.
4. Đủ khối `creative` và `post` (không emoji, có bảng tổng kết 3 cấp trong caption và giải thích chi tiết trong pinnedComment).
