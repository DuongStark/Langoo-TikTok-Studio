Chỉ tạo duy nhất 1 file: `episodes/sn03-onsen/script.json`. KHÔNG quét repo, KHÔNG chạy lệnh terminal, KHÔNG sửa file khác.

Tham khảo cấu trúc chuẩn từ `episodes/sn02-capsule/script.json`.

Viết `episodes/sn03-onsen/script.json` cho tập #9 series `po-thu-song-nhat` (`day: 3`, nối tiếp trực tiếp teaser cuối `sn02-capsule`!), chủ đề: **Đi suối nước nóng Nhật không mặc gì?! 3 luật sống còn ở Onsen!** (Nhà tắm gỗ Hinoki bốc khói màu nước 2D, 0% emoji, 0 Lu!).

Yêu cầu BẮT BUỘC:
1. Metadata:
   - `id`: `"sn03-onsen"`, `day`: `3`, `format`: `"po-thu-song-nhat"`, `voice`: `"po-f5"`, `audioV5`: `true`, `bgm`: `"po_ramen_lofi"`.
   - `word`: `{ "jp": "温泉 · かけ湯 · タオル", "kana": "おんせん・かけゆ・たおる", "romaji": "onsen · kakeyu · taoru", "meaning": "suối nước nóng · dội nước trước khi tắm · khăn nhỏ" }`
   - KHÔNG emoji ở bất kỳ trường nào!
   - CHỈ CÓ MỘT MÌNH PÔ (không Lu). KHÔNG dùng chữ "Pô" ở đầu câu hoặc CTA (dùng "tớ").
   - Mọi vế tiếng Việt đứng TRƯỚC `{ja}` phải >= 5 âm tiết! `ja.text` CHỈ KANA!
   - Thời lượng ước lượng ~44–52s. CTA scene cuối (`stage: "langoo"`) <= 9.0s (~22–26 từ, có `*langoo.org*`).
   - Hook scene đầu (`stage: "hook"`, `set: "sn03_onsen"`, `phase: "hook"`):
     * `lines`: `[{ "t": "ĐI SUỐI NƯỚC NÓNG NHẬT" }, { "t": "KHÔNG MẶC GÌ?!", "accent": true }]` (9 từ ≤ 11!)
     * `say`: `"Đi suối nước nóng Nhật mà *không mặc gì*, tớ xém nữa phạm liền ba luật sống còn!"` (xung đột `*không mặc gì*` <= 2.0s, khớp hook card >= 80%!).
2. Diễn biến 6 scene (`set: "sn03_onsen"`, `phase`: `"hook"`, `"rule1"`, `"rule2"`, `"rule3"`, `"milk"`, `"outro"`):
   - `hook`: 1 beat `hook` (`po: "panic"`): khói suối nước nóng cuộn lên che Pô giữ chiếc khăn trắng bé xíu + bảng gỗ `温泉` (onsen)!
   - `rule1`: 1 beat `rule1` (`po: "shock"`): `"Luật một khi vào {ja} là *tắm tráng thật sạch*, nhớ dội nước ấm {ja} trước khi bước xuống bồn chung nha!"` — wait, CHỈ 1 `{ja}` mỗi beat thôi! Sửa lại cực gọn:
     * `"Luật một cực gắt: không mặc đồ bơi và phải làm {ja}, nghĩa là *dội nước rửa sạch* trước khi xuống bồn!"` (`ja`: `かけゆ`, kanji `かけ湯`, speaker 2).
   - `rule2`: 1 beat `rule2` (`po: "cry"`, `ytSubNudge` gắn ở cue `towel_head`): `"Luật hai dễ quên nhất: chiếc khăn nhỏ {ja} tuyệt đối *không nhúng xuống bồn*, phải gấp gọn đội lên đầu giống tớ nè!"` (`ja`: `たおる`, kanji `タオル`, speaker 13).
   - `rule3`: 1 beat `rule3` (`po: "think"`): `"Luật ba cho ai có hình xăm: nhiều quán truyền thống vẫn cấm lộ xăm, nên nhớ hỏi trước hoặc tìm quán dán biển *cho phép* nha!"` (kèm thẻ `温泉 · おんせん` + bảng quy định).
   - `milk`: 1 beat `milk` (`po: "eat"`, `stamp: { "text": "SANG CHẤN #03 · 4/10", "tone": "red" }`): `"Tắm xong ra mua chai *sữa lạnh* uống một hơi ở sảnh gỗ, lúc đó mới hiểu sao người Nhật nghiện {ja} tới vậy!"` (`ja`: `おんせん`, kanji `温泉`, speaker 2).
   - `outro` (`stage: "langoo"`, `phase: "outro"`, `teaser: "TẬP SAU ▸ VÀO QUÁN NHẬT KHÔNG CÓ MENU ẢNH!"`):
     * `cta1` (`po: "stare"`): `"Cậu có dám đi tắm suối nước nóng kiểu Nhật không, bình luận nha!"`
     * `cta2` (`po: "wave"`, `pace: "tight"`): `"Lưu mẹo văn hóa Nhật miễn phí trên *langoo.org* và theo dõi tớ nha!"`
3. SFX hợp lệ từ `public/audio-kit/sfx/`: `sn01_water_jet`, `gulp_milk`, `bell_shop`, `slap`, `pop`, `flip`, `whoosh`, `jingle_reveal`, `jingle_langoo`, `v5_debate_ding`, `v5_pop_vote`, `v5_sub_boom`, `st_mission_clear`, `sy02_thunk`.
4. Đủ khối `creative` và `post` (không emoji, giải thích chi tiết văn hóa tắm onsen, かけ湯, khăn nhỏ, hình xăm và chai sữa thủy tinh コーヒー牛乳 trong `pinnedComment`).
