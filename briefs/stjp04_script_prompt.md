Chỉ tạo duy nhất 1 file: `episodes/stjp04-do-rac/script.json`. KHÔNG quét repo, KHÔNG chạy lệnh terminal, KHÔNG sửa file khác.

Tham khảo cấu trúc chuẩn từ `episodes/stjp03-nha-hang/script.json`.

Viết `episodes/stjp04-do-rac/script.json` cho tập #11 series `sinh-ton-nhat` (`day: 4`, nối tiếp trực tiếp teaser cuối `stjp03-nha-hang`!), chủ đề: **Đổ rác sai ngày ở Nhật bị dán giấy trả về: A, B hay C?!** (Góc phố buổi sáng 7:55 AM Tokyo & bảng lịch đổ rác màu nước 2D, 0% emoji, 0 Lu!).

Yêu cầu BẮT BUỘC:
1. Metadata:
   - `id`: `"stjp04-do-rac"`, `day`: `4`, `format`: `"sinh-ton-nhat"`, `voice`: `"po-f5"`, `audioV5`: `true`, `bgm`: `"po_comedy_bounce"`.
   - `word`: `{ "jp": "燃えるゴミ · 燃えないゴミ · ペットボトル", "kana": "もえるごみ・もえないごみ・ぺっとぼとる", "romaji": "moeru gomi · moenai gomi · petto botoru", "meaning": "rác cháy được · rác không cháy được · chai nhựa" }`
   - KHÔNG emoji ở bất kỳ trường nào!
   - CHỈ CÓ MỘT MÌNH PÔ (không Lu). KHÔNG dùng chữ "Pô" ở đầu câu hoặc CTA (dùng "tớ").
   - Mọi vế tiếng Việt đứng TRƯỚC `{ja}` phải >= 5 âm tiết! `ja.text` CHỈ KANA!
   - Thời lượng thực tế khi build PHẢI >= 32s (ước lượng lint ~39–44s, CTA <= 8.5s, có `*langoo.org*`).
   - Hook scene đầu (`stage: "hook"`, `set: "stjp04_gomi"`, `phase: "hook"`):
     * `lines`: `[{ "t": "ĐỔ RÁC SAI NGÀY Ở NHẬT," }, { "t": "CHỌN A, B HAY C?!", "accent": true }]` (10 từ ≤ 11!)
     * `say`: `"Đổ rác *sai ngày ở Nhật*, bị dán giấy trả về — cậu chọn A, B hay C?!"`
     * `tts`: `"Đổ rác sai ngày ở Nhật, bị dán giấy trả về — cậu chọn a, bê hay xê?!"` (xung đột `*sai ngày ở Nhật*` <= 1.8s, khớp hook card >= 80%!).
2. Diễn biến 5 scene (`set: "stjp04_gomi"`, `phase`: `"hook"`, `"optA"`, `"optB"`, `"optC"`, `"outro"`):
   - `hook` (`po: "panic"`): Túi rác bị dán tem cảnh báo đỏ trả về + bảng lịch phường + 3 mộc tim HP + 3 lựa chọn A/B/C!
   - `optA` (`po: "shock"`): `"Chọn A, nhét chai nhựa lẫn vào túi {ja} cho nhanh? Thua ngay! Xe rác không thu và dán giấy đỏ nhắc cả xóm thấy luôn!"` (`tts`: `"Chọn a, nhét chai nhựa lẫn vào túi {ja} cho nhanh? Thua ngay! Xe rác không thu và dán giấy đỏ nhắc cả xóm thấy luôn!"`, `ja`: `もえるごみ`, kanji `燃えるゴミ`, speaker 13).
   - `optB` (`po: "cry"`, `ytSubNudge` đặt ở cấp beat trỏ vào cue `b_fail`): `"Chọn B, lén mang ra vứt từ đêm hôm trước? Mất tim! Nhiều khu chỉ cho mang ra trước tám giờ sáng đúng ngày {ja} thôi!"` (`tts`: `"Chọn bê, lén mang ra vứt từ đêm hôm trước? Mất tim! Nhiều khu chỉ cho mang ra trước tám giờ sáng đúng ngày {ja} thôi!"`, `ja`: `もえないごみ`, kanji `燃えないゴミ`, speaker 2).
   - `optC` (`po: "cheer"`, `hold: 0.4`): `"Chọn C mới sống sót: riêng chai nhựa {ja} nhớ *tháo nắp, bóc nhãn, rửa sạch*, rồi mang ra đúng sáng lịch phường nha!"` (`tts`: `"Chọn xê mới sống sót: riêng chai nhựa {ja} nhớ tháo nắp, bóc nhãn, rửa sạch, rồi mang ra đúng sáng lịch phường nha!"`, `ja`: `ぺっとぼとる`, kanji `ペットボトル`, speaker 2).
   - `outro` (`stage: "langoo"`, `phase: "outro"`, `teaser: "TẬP SAU ▸ NGƯỜI NHẬT KHÔNG NÓI OGENKI DESU KA MỖI NGÀY!"`):
     * `cta1` (`po: "point"`): `"Cậu từng bị dán giấy trả túi rác bao giờ chưa, bình luận nha!"`
     * `cta2` (`po: "proud"`, `pace: "tight"`): `"Lưu bảng phân loại rác Nhật miễn phí trên *langoo.org* nha!"`
3. SFX hợp lệ từ `public/audio-kit/sfx/`: `st_arcade_select`, `st_gameover`, `st_heart_lost`, `st_mission_clear`, `trash`, `slap`, `pop`, `flip`, `jingle_reveal`, `jingle_langoo`, `v5_pop_vote`, `v5_sub_boom`, `clock_fast`.
4. Đủ khối `creative` và `post` (không emoji, giải thích chuẩn phân loại 燃えるゴミ / 燃えないゴミ / ペットボトル tháo nắp bóc nhãn rửa sạch và lịch phường trong `pinnedComment`).
