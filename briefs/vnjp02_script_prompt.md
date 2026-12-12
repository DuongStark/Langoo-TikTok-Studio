Chỉ tạo duy nhất 1 file: `episodes/vnjp02-gio-cao-su/script.json`. KHÔNG quét repo, KHÔNG chạy lệnh terminal, KHÔNG sửa file khác.

Tham khảo cấu trúc chuẩn từ `episodes/hn04-cap-chu-cua/script.json`.

Viết `episodes/vnjp02-gio-cao-su/script.json` cho tập #6 series `vn-vs-nhat` (`day: 2`), chủ đề: **Hẹn 7 giờ, mấy giờ tới? Giờ cao su Việt Nam vs Đúng giờ kiểu Nhật** (Bảng giờ tàu lật chữ split-flap + sân ga hoàng hôn 2D, 0% emoji!).

Yêu cầu BẮT BUỘC:
1. Metadata:
   - `id`: `"vnjp02-gio-cao-su"`, `day`: `2`, `format`: `"vn-vs-nhat"`, `voice`: `"po-f5"`, `audioV5`: `true`, `bgm`: `"po_comedy_bounce"`.
   - `word`: `{ "jp": "5分前行動 · 遅延証明書", "kana": "ごふんまえこうどう・ちえんしょうめいしょ", "romaji": "gofun-mae koudou · chien shoumeisho", "meaning": "đến trước 5 phút · giấy chứng nhận tàu trễ" }`
   - **QUY TẮC NHÂN VẬT NGHIÊM NGẶT:** Thân bài là **Pô tự tranh luận với chính mình** (Pô Phe Việt áo thoải mái bên trái, `pan: -0.35`, vs Pô Phe Nhật nghiêm túc bên phải, `pan: 0.35`!). **Cún Lu CHỈ xuất hiện cameo đúng 1 giây ở cuối (thổi còi trọng tài không có thoại riêng, toàn bộ lời do Pô dẫn!)** — giữ đúng luật Lu cameo siêu hiếm!
   - KHÔNG emoji ở bất kỳ trường nào!
   - KHÔNG dùng chữ "Pô" ở đầu câu hoặc CTA (dùng "tớ" hoặc "phe Việt / phe Nhật").
   - Mọi vế tiếng Việt trước `{ja}` phải >= 5 âm tiết để F5-TTS không nuốt chữ!
   - `ja.text` CHỈ KANA (không kanji!). Số trong `tts` viết bằng chữ (`bảy giờ`, `sáu giờ năm mươi`, `năm phút`, `mười lăm phút`).
   - Thời lượng ước lượng ~40–48s. CTA scene cuối (`stage: "langoo"`) <= 9.0s (~22–26 từ, có `*langoo.org*`).
   - Hook scene đầu (`stage: "hook"`, `set: "vnjp02_flap"`, `phase: "hook"`):
     * `lines`: `[{ "t": "HẸN 7 GIỜ, MẤY GIỜ TỚI?" }, { "t": "VIỆT NAM VS NHẬT BẢN!", "accent": true }]`
     * `say`: `"Hẹn bảy giờ mà mấy giờ tới? Việt Nam *bảy rưỡi*, còn Nhật đứng chờ từ sáu giờ năm mươi!"` (xung đột `*bảy rưỡi*` <= 2.2s, khớp hook card >= 75%!).
     * `tts`: `"Hẹn bảy giờ mà mấy giờ tới? Việt Nam bảy rưỡi, còn Nhật đứng chờ từ sáu giờ năm mươi!"`
2. Diễn biến 6 scene (`set: "vnjp02_flap"`, `phase`: `"hook"`, `"vn1"`, `"jp1"`, `"jp2"`, `"save"`, `"outro"`):
   - `hook`: 1 beat `hook` (`po: "panic"`): bảng split-flap lật rào rào dừng `19:30` vs `18:50`.
   - `vn1`: 1 beat `vn1` (`po: "smug"`, `pan: -0.35`): `"Phe Việt cãi liền: hẹn bảy giờ thì bảy giờ mới thay đồ, nhắn câu *đang tới rồi* là vẫn còn ở nhà!"`
   - `jp1`: 1 beat `jp1` (`po: "angry"`, `pan: 0.35`): `"Phe Nhật bật lại: ở Nhật có nguyên tắc {ja}, tức là luôn *đến trước năm phút*, trễ một phút cũng mất uy tín!"` (`ja`: `ごふんまえこうどう`, kanji `5分前行動`, speaker 13).
   - `jp2`: 1 beat `jp2` (`po: "shock"`, `pan: 0.35`, `ytSubNudge`): `"Thậm chí tàu trễ năm phút, nhà ga còn phát tờ {ja}, nghĩa là *giấy chứng nhận tàu trễ* để nộp cho sếp!"` (`ja`: `ちえんしょうめいしょ`, kanji `遅延証明書`, speaker 2).
   - `save`: 1 beat `save` (`po: "bow"`, `pan: 0.0`): `"Lỡ kẹt xe hay ngủ quên ở Nhật, nhớ cúi đầu nói câu cứu mạng {ja}, nghĩa là *xin lỗi vì đến trễ* nha!"` (`ja`: `おくれてすみません`, kanji `遅れてすみません`, speaker 2).
   - `outro` (`stage: "langoo"`, `phase: "outro"`, `teaser: "TẬP SAU ▸ LỆCH 1 PHÁCH BIẾN CHỒNG THÀNH TÙ NHÂN!"`):
     * `cta1` (`po: "point"`): `"Cậu theo phe một đúng giờ kiểu Nhật hay phe hai thoải mái kiểu Việt, bình luận đi!"` (cue `lu_whistle` ở đầu beat: Cún Lu thò đầu 1 giây thổi còi trọng tài trước 2 tấm vé tàu vote!).
     * `cta2` (`po: "cheer"`, `pace: "tight"`): `"Học thêm văn hóa Nhật miễn phí trên *langoo.org* và gắn thẻ đứa bạn hay trễ nha!"`
3. SFX hợp lệ từ `public/audio-kit/sfx/`: `clock_fast`, `tick_wood`, `flip`, `slap`, `pop`, `whoosh`, `train`, `transfer_ding`, `jingle_reveal`, `jingle_langoo`, `v5_debate_ding`, `v5_debate_buzzer`, `v5_pop_vote`, `v5_whip_pan`, `v5_sub_boom`, `v5_paper_rip`, `st_mission_clear`, `bell_shop`.
4. Đủ khối `creative` và `post` (không emoji, có bảng 3 cụm từ tiếng Nhật và giải thích văn hóa đúng giờ trong `pinnedComment`).
