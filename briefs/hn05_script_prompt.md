Chỉ tạo duy nhất 1 file: `episodes/hn05-lech-1-phach/script.json`. KHÔNG quét repo, KHÔNG chạy lệnh terminal, KHÔNG sửa file khác.

Tham khảo cấu trúc chuẩn từ `episodes/hn04-cap-chu-cua/script.json`.

Viết `episodes/hn05-lech-1-phach/script.json` cho tập #7 series `hoc-nhanh-cung-po` (`day: 6`), chủ đề: **Đọc lệch 1 phách, biến CHỒNG thành TÙ NHÂN!** (Bàn khuông nhạc gỗ cổ & máy đếm nhịp Metronome 2D màu nước mực tàu, 0% emoji, 0 Lu!).

Yêu cầu BẮT BUỘC:
1. Metadata:
   - `id`: `"hn05-lech-1-phach"`, `day`: `6`, `format`: `"hoc-nhanh-cung-po"`, `voice`: `"po-f5"`, `audioV5`: `true`, `bgm`: `"po_comedy_bounce"`.
   - `word`: `{ "jp": "しゅじん vs しゅうじん · おばさん vs おばあさん · きて vs きって", "kana": "しゅじん・しゅうじん / おばさん・おばあさん / きて・きって", "romaji": "shujin/shūjin · obasan/obāsan · kite/kitte", "meaning": "3 cặp lệch 1 phách đổi hẳn nghĩa" }`
   - KHÔNG emoji ở bất kỳ trường nào!
   - CHỈ CÓ MỘT MÌNH PÔ (không Lu). KHÔNG dùng chữ "Pô" ở đầu câu hoặc CTA (dùng "tớ").
   - Mọi vế tiếng Việt đứng TRƯỚC `{ja}` phải >= 5 âm tiết để F5-TTS không nuốt chữ!
   - `ja.text` CHỈ KANA (không kanji!).
   - Thời lượng ước lượng ~44–54s. CTA scene cuối (`stage: "langoo"`) <= 9.0s (~20–26 từ, có `*langoo.org*`).
   - Hook scene đầu (`stage: "hook"`, `set: "hn05_metronome"`, `phase: "hook"`):
     * `lines`: `[{ "t": "ĐỌC LỆCH 1 PHÁCH," }, { "t": "BIẾN CHỒNG THÀNH TÙ NHÂN!", "accent": true }]`
     * `say`: `"Đọc lệch một phách, biến *chồng thành tù nhân* — ba cặp tiếng Nhật cực dễ lú!"` (xung đột `*chồng thành tù nhân*` <= 2.2s, khớp hook card >= 80%!).
2. Diễn biến 6 scene (`set: "hn05_metronome"`, `phase`: `"hook"`, `"pair1"`, `"pair2"`, `"pair3"`, `"tip"`, `"outro"`):
   - `hook`: 1 beat `hook` (`po: "shock"`): khuông nhạc + máy đếm nhịp lắc gắt, ảnh chân dung chồng bỗng lật thành áo sọc tù nhân!
   - `pair1`: 2 beats:
     * `p1a` (`po: "point"`): `"Cặp một siêu nguy hiểm: đọc ngắn gọn ba phách {ja} là *chồng của mình*."` (`ja`: `しゅじん`, kanji `主人`, speaker 2).
     * `p1b` (`po: "panic"`): `"Kéo dài thêm đúng một phách thành {ja} là biến ngay thành *tù nhân* luôn đó!"` (`ja`: `しゅうじん`, kanji `囚人`, speaker 13).
   - `pair2`: 2 beats (`ytSubNudge` gắn ở `p2b` cue `p2_grandma`):
     * `p2a` (`po: "cheer"`): `"Cặp hai dễ ăn đòn nhất: bốn phách gọn {ja} là gọi *cô hoặc dì*."` (`ja`: `おばさん`, kanji `おばさん`, speaker 2).
     * `p2b` (`po: "cry"`): `"Kéo dài chữ a thành {ja} là gọi thẳng *bà ngoại*, cẩn thận kẻo bị liếc nha!"` (`ja`: `おばあさん`, kanji `おばあさん`, speaker 13).
   - `pair3`: 2 beats:
     * `p3a` (`po: "wave"`): `"Cặp ba dính âm ngắt: đọc liền mạch {ja} nghĩa là *hãy đến đây*."` (`ja`: `きて`, kanji `来て`, speaker 2).
     * `p3b` (`po: "eureka"`): `"Khựng nhẹ một phách ở giữa thành {ja} lại hóa thành *con tem thư*!"` (`ja`: `きって`, kanji `切手`, speaker 13).
   - `tip`: 1 beat `tip` (`po: "proud"`): `"Mẹo nhớ cực nhanh: tiếng Nhật đếm đều từng phách như *máy đếm nhịp*, kéo dài hay khựng một nhịp là đổi nghĩa liền!"`
   - `outro` (`stage: "langoo"`, `phase: "outro"`, `teaser: "TẬP SAU ▸ 5 CẤP ĐỘ XIN LỖI: CÚI SAI GÓC LÀ TOANG!"`):
     * `cta1` (`po: "think"`): `"Cậu từng đọc nhầm cô thành bà bao giờ chưa, bình luận thú nhận đi!"`
     * `cta2` (`po: "wave"`, `pace: "tight"`): `"Luyện phát âm chuẩn từng phách miễn phí trên *langoo.org* nha!"`
3. SFX hợp lệ từ `public/audio-kit/sfx/`: `tick_wood`, `tick`, `clock_fast`, `slap`, `pop`, `flip`, `whoosh`, `jingle_reveal`, `jingle_langoo`, `v5_debate_ding`, `v5_debate_buzzer`, `v5_pop_vote`, `v5_sub_boom`, `v5_door_slam`, `st_mission_clear`.
4. Đủ khối `creative` và `post` (không emoji, giải thích chuẩn về phách mora, trường âm 長音 và âm ngắt 促音 trong `pinnedComment`).
