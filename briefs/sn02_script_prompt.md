Chỉ tạo duy nhất 1 file: `episodes/sn02-capsule/script.json`. KHÔNG quét repo, KHÔNG chạy lệnh terminal, KHÔNG sửa file khác.

Tham khảo cấu trúc chuẩn từ `episodes/hn04-cap-chu-cua/script.json` (đọc nhanh file đó nếu cần).

Viết `episodes/sn02-capsule/script.json` cho tập #4 series `po-thu-song-nhat` (`day: 2`, nối tiếp `sn01-conbini`), chủ đề: **Pô ngủ thử khách sạn con nhộng 2 mét ở Tokyo**.

Yêu cầu BẮT BUỘC:
1. Metadata:
   - `id`: `"sn02-capsule"`, `day`: `2`, `format`: `"po-thu-song-nhat"`, `voice`: `"po-f5"`, `audioV5`: `true`, `bgm`: `"po_night_vibe"` (hoặc `"po_comedy_bounce"` — dùng `"po_night_vibe"` cho đêm yên tĩnh rồi bật hài ở lúc báo thức!).
   - `word`: `{ "jp": "カプセルホテル · 消灯 · お静かに", "kana": "かぷせるほてる・しょうとう・おしずかに", "romaji": "kapuseru hoteru · shoutou · oshizukani", "meaning": "khách sạn con nhộng · tắt đèn · giữ yên lặng" }`
   - KHÔNG BAO GIỜ dùng emoji ở bất kỳ trường nào (say, coverText, caption, pinnedComment, teaser).
   - CHỈ CÓ MỘT MÌNH PÔ (không Lu, không nhân vật phụ nói).
   - KHÔNG dùng từ "Pô" ở đầu câu hoặc trong CTA (dùng "tớ" thay thế để F5-TTS không đọc thành "cô").
   - Mọi vế tiếng Việt đứng TRƯỚC `{ja}` phải dài >= 5 âm tiết để F5-TTS không nuốt chữ!
   - KHÔNG viết kanji trong `ja.text` (chỉ kana!). Nếu `say` có từ mượn/tiếng Anh/số thì thêm `tts` phiên âm tự nhiên tiếng Việt (vd `5 giờ` → `năm giờ`, `2 mét` → `hai mét`).
   - Thời lượng ước lượng 38–46s. **CTA scene cuối (`stage: "langoo"`) phải <= 9.0s ước lượng** (tổng ~22–28 từ cho cả scene cuối, chứa `*langoo.org*`!).
   - Hook scene đầu (`stage: "hook"`, `set: "sn02_capsule"`, `phase: "hook"`):
     * `lines`: `[{ "t": "NGỦ TRONG CÁI HỘP 2 MÉT," }, { "t": "39 NGƯỜI LẠ SÁT VÁCH!", "accent": true }]` (8–10 từ, trùng >= 80% với `say` của beat hook, xung đột nghe trong <= 2.2s!).
     * `say`: `"Tớ ngủ trong cái hộp hai mét, *ba mươi chín người lạ* nằm ngay sát vách!"` (xung đột rõ ngay <2.2s!).
2. Diễn biến 6 scene (`set: "sn02_capsule"`, mỗi scene có `phase`):
   - Scene 1 (`phase: "hook"`): 1 beat `hook` (`po: "panic"`) — mặt cắt nhà búp bê 40 ô đối xứng lao thẳng vào ô 27, đuôi Pô thò ra ngoài rèm.
   - Scene 2 (`phase: "checkin"`): 1 beat `checkin` (`po: "point"`) — dạy `カプセルホテル` (`かぷせるほてる`, speaker 2) = khách sạn con nhộng, ô ngủ chỉ có rèm kéo, đồ đạc khóa hết trong tủ `ロッカー`.
   - Scene 3 (`phase: "lightsout"`): 1 beat `lightsout` (`po: "sleepy"`) — tối xuống, bảng `消灯` (`しょうとう`, speaker 13) = giờ tắt đèn, cả 40 ô tối om chỉ còn tiếng thở nhẹ.
   - Scene 4 (`phase: "alarm"`): 2 beats:
     * `alarm1` (`po: "shock"`): 5 giờ sáng báo thức tớ đặt chuông to reo ầm lên giữa đêm, quên để chế độ rung!
     * `alarm2` (`po: "cry"`): 39 ô bật đèn sáng trưng theo vòng xoắn ốc, 39 cặp mắt thò ra nhìn chằm chằm!
   - Scene 5 (`phase: "quiet"`): 1 beat `quiet` (`po: "bow"`) — dạy câu biển dán `お静かに` (`おしずかに`, speaker 2) = xin giữ yên lặng, tớ dán thẳng lên trán cúi đầu xin lỗi từng tầng! Chốt mộc `SANG CHẤN #02 · 7/10`.
   - Scene 6 (`stage: "langoo"`, `phase: "outro"`, `teaser: "TẬP SAU ▸ ĐI SUỐI NƯỚC NÓNG KHÔNG MẶC GÌ?!"`):
     * `cta1` (`po: "think"`): `"Cậu có dám ngủ trong cái hộp hai mét này một đêm không, bình luận nha!"`
     * `cta2` (`po: "wave"`, `pace: "tight"`): `"Lưu mẹo sinh tồn ở Nhật miễn phí trên *langoo.org* và theo dõi tớ đi tập sau nha!"`
3. SFX trong `cues` chỉ dùng các tên hợp lệ của studio: `bell_shop`, `slap`, `pop`, `flip`, `whoosh`, `jingle_reveal`, `jingle_langoo`, `v5_door_slam`, `v5_sub_boom`, `v5_debate_ding`, `v5_pop_vote`, `v5_paper_rip`, `st_mission_clear`, `st_alarm_beep`, `st_stamp_thud`, `impact`.
4. Có đầy đủ khối `creative` (`idea`, `moments`, `different`) và khối `post` (`coverText`, `caption`, `hashtags`, `pinnedComment` — không emoji, giải thích văn hóa khách sạn con nhộng & từ vựng cực có tâm).
