# Marathon THUẦN 2D — kế hoạch 6 tập (Fable 5.2)

Lập ngày 06/12/2026. Nguồn đã đọc: Sổ sáng tạo (`SANG-TAO.md` từ dòng 99) và `studio.config.json → series`. Chưa chạy `studio plan`, chưa đọc file khác.

## Luật chung của loạt

- Thuần 2D: tranh nền/đạo cụ gen bằng Gemini (`image-generator`) + đồ họa biên tập và icon SVG nét mực trong Remotion + Audio Engine v5 Stereo. Không Blender, không ảnh thật.
- 0% emoji trên hình, trong thoại, caption. Dấu tích/gạch chéo vẽ bằng SVG nét mực.
- Mèo Pô là trung tâm. Cún Lu chỉ có **1 cameo duy nhất trong cả loạt** (tập 4, khoảng 1 giây). 5 tập còn lại chỉ mình Pô.
- 6 thế giới mỹ thuật khác nhau hoàn toàn, không trùng 3 tập gần nhất (`hn01` diorama quán ramen, `hn03` kirigami, `hn06` bàn Hinoki giấy Washi) và tránh luôn các thế giới cũ trong Sổ (cyber-arcade, collage báo chí, phòng họp gouache, washlet, băng chuyền...).
- Đuôi prompt dùng chung cho mọi asset Gemini (dán sau mô tả riêng):
  `hand-painted 2D illustration, warm indie picture-book feel, visible brush texture, soft uneven ink outline, flat lighting, no 3D render, no photorealism, no text, no letters, no characters, no cat, vertical 9:16, 1080x1920, leave the lower 20% calm and uncluttered`
  Chữ Nhật/Việt luôn dựng bằng font trong Remotion, không để Gemini vẽ chữ. Pô ghép bằng sprite có sẵn, không gen Pô.

## Thứ tự làm

| # | id | series (`format`) | Thế giới 2D | Lu |
|---|---|---|---|---|
| 1 | `d34-osakini` | `noi-nhu-nguoi-nhat` | Trang manga đen trắng screentone + một màu đỏ | không |
| 2 | `hn02-nghe-that` | `hoc-nhanh-cung-po` | Tiệm băng cassette Showa, flat-lay gouache | không |
| 3 | `stjp02-tat-thung` | `sinh-ton-nhat` | Bàn cờ Sugoroku in mộc bản ukiyo-e | không |
| 4 | `vnjp02-gio-cao-su` | `vn-vs-nhat` | Bảng giờ tàu lật chữ (split-flap) + lịch xé | cameo 1 giây |
| 5 | `hn04-cap-chu-cua` | `hoc-nhanh-cung-po` | Biển men sứ Showa (enamel sign) màu phẳng, gỉ mép | không |
| 6 | `sn02-capsule` | `po-thu-song-nhat` | Nhà búp bê cắt dọc đối xứng, mực nước pastel đêm | không |

---

## 1. `d34-osakini` — Đừng nói Sayonara với sếp

1. **Series:** `noi-nhu-nguoi-nhat` · thời lượng mục tiêu **36–40s**.
2. **Hook 2 giây**
   - Chữ bìa: `ĐỪNG NÓI SAYONARA VỚI SẾP` (6 từ).
   - Thoại: "Tớ chào sếp một câu sayonara, và cả công ty tưởng tớ *nghỉ việc*."
   - Frame 0: khung manga đen trắng, cả văn phòng đứng thành hàng ôm bó hoa, băng rôn `送別会` kéo căng trên đầu, một thùng carton đồ đạc bị dúi vào tay Pô (Pô là thứ duy nhất có màu). Đường tốc độ manga hút vào mặt Pô, chữ tượng thanh `ガーン` đập xuống, hoa giấy rơi ngay từ khung đầu.
3. **Kiến thức**
   - `さようなら` nghe như chia tay lâu lắm mới gặp lại, người đi làm gần như không nói mỗi ngày.
   - Về trước mọi người: `お先に失礼します` (おさきにしつれいします) = "em xin phép về trước".
   - Người ở lại đáp: `お疲れ様でした` (おつかれさまでした). Với bạn bè: `じゃあね` / `またね`.
4. **Thế giới 2D:** trang truyện manga, các khung tranh trượt/xé/lật thay cho chuyển cảnh; chỉ có đỏ son (hoa, băng rôn, dấu mộc) và Pô có màu. Thân bài: khung "hồi tưởng" viền răng cưa, đồng hồ 18:00, thẻ so sánh gạch đỏ `さようなら` rồi viết bút lông `お先に失礼します`; kết quay về bó hoa, Pô trả lại hoa (nối hook).
   Asset Gemini (3):
   - `bg_office_manga`: "Japanese open-plan office at 6 pm seen from the doorway, rows of desks, wall clock, window blinds, drawn as a black-and-white manga panel with screentone dot shading and hatching".
   - `prop_bouquet_box`: "a farewell flower bouquet wrapped in paper and an open cardboard moving box with a desk plant and mug inside, black ink manga linework, only the flowers painted red gouache, isolated on white".
   - `bg_speedlines`: "radial manga speed lines and focus burst on white paper, ink brush, empty center".
   - SVG tự vẽ: băng rôn, khung panel, tượng thanh, dấu gạch đỏ.
5. **Vì sao hút View + Sub:** ai cũng biết "sayonara" nên cú lật chạm cả người chưa học tiếng Nhật; chủ đề "sách dạy sai" kéo comment tranh luận và chia sẻ cho bạn đang đi làm/TTS; câu `お先に失礼します` dùng được ngay ngày mai nên dễ Lưu. Kết bằng câu đố tập sau để kéo Follow. **Lu: không.**
   - Âm thanh v5: tiếng văn phòng (máy in, bàn phím) dồn bên trái, tiếng vỗ tay tiễn lan dần hai bên, tape-stop khi Pô nhận ra bị hiểu nhầm.

## 2. `hn02-nghe-that` — Tiếng Nhật trong sách vs ngoài đời, bạn nghe được cấp mấy?

1. **Series:** `hoc-nhanh-cung-po` · **40–46s**.
2. **Hook 2 giây**
   - Chữ bìa: `BẠN NGHE ĐƯỢC TIẾNG NHẬT THẬT CẤP MẤY?` (9 từ).
   - Thoại: "Câu này người Nhật nói mỗi ngày, cậu nghe ra chữ gì? {ja}" (phát ngay `あざっす` tốc độ thật).
   - Frame 0: băng cassette vẽ tay đang quay hai trục, kim VU giật kịch đỏ, dải băng từ bung ra quấn quanh Pô đeo tai nghe to, ba nhãn dán `CẤP 1 · CẤP 2 · CẤP 3` (nhãn 3 dán kín băng keo, rung).
3. **Kiến thức** (3 cặp sách → đời thật; phát bản thật trước, đếm ngược 2 nhịp, rồi lật):
   - Cấp 1: `ありがとうございます` → `あざっす`.
   - Cấp 2: `お疲れ様です` → `おつかれっす` → `おつ`.
   - Cấp 3: `いらっしゃいませ` → `らっしゃっせー`.
   - Một dòng cảnh báo: đây là kiểu nói thân mật/nuốt chữ để **nghe hiểu**, không dùng với sếp và khách.
4. **Thế giới 2D:** mặt bàn tiệm băng đĩa Showa nhìn từ trên xuống: cassette, bìa J-card viết tay, radio, bút chì tua băng. Mỗi cấp là một cuộn băng màu khác; sóng âm vẽ nét mực chạy khớp giọng; chữ "sách" in ngay ngắn bị kéo dãn/nuốt bớt từng kana thành chữ "đời thật"; kết xếp 3 J-card thành bộ thẻ dễ Lưu rồi băng tua ngược về frame 0 (loop).
   Asset Gemini (3):
   - `bg_cassette_table`: "top-down flat-lay of a 1980s Japanese record shop counter, worn teal felt mat, scattered cassette cases, a pencil, soft afternoon light, gouache".
   - `prop_cassette_set`: "three blank cassette tapes in mustard, coral and navy with empty paper labels and clear reel windows, gouache, isolated on white, top-down".
   - `prop_radio_vu`: "a retro portable radio-cassette player with a large blank VU meter dial and blank buttons, gouache, front view, isolated on white".
   - SVG tự vẽ: kim VU, sóng âm, trục băng quay, nhãn cấp.
5. **Vì sao hút View + Sub:** dạng tự kiểm tra buộc người xem nghe lại (Rewatch) và khoe "nghe được 2/3" (Comment); bộ 3 thẻ đáng Lưu; hứa "cấp 4–6 ở tập sau" kéo Follow. **Lu: không.**
   - Rủi ro phải kiểm bằng tai: VOICEVOX đọc `あざっす`, `らっしゃっせー` có tự nhiên không (`ja.text` kana, có thể cần tăng tốc độ đọc theo tùy chọn của tập). Cảnh báo verify tiếng Nhật phải báo lại chủ kênh.
   - Âm thanh v5: giọng Nhật pan theo cuộn băng đang phát, tiếng bấm PLAY/tua băng cơ học, hiss băng từ nhẹ làm nền.

## 3. `stjp02-tat-thung` — Sinh tồn #2: lộ tất thủng ở nhà bạn Nhật

1. **Series:** `sinh-ton-nhat` · **32–36s** (nối đúng lời hứa cuối `stjp01`).
2. **Hook 2 giây**
   - Chữ bìa: `TẤT THỦNG Ở NHÀ BẠN NHẬT: A, B HAY C?` (10 từ).
   - Thoại: "Cửa mở, cả nhà bạn Nhật ra đón, còn tất của cậu thì *thủng một lỗ*."
   - Frame 0: tranh mộc bản nhìn từ sàn nhà lên, ngón chân Pô thò qua lỗ tất to giữa khung, phía sau là ba cái bóng gia đình chủ nhà cúi nhìn xuống; xúc xắc gỗ lăn ngang, ba ô cờ `A / B / C` nảy lên, ba dấu mộc tim HP đỏ.
3. **Kiến thức**
   - A: đi cả giày vào cho khỏi lộ → GAME OVER, `土足厳禁` (どそくげんきん) = cấm mang giày vào nhà.
   - B: quay lưng vào nhà để cởi và xếp giày → mất tim, chĩa lưng về phía chủ nhà là thất lễ.
   - C (sống): cởi giày khi mặt hướng vào nhà, nói `お邪魔します` (おじゃまします) = "xin phép làm phiền", xoay mũi giày ra cửa, xỏ `スリッパ` che luôn lỗ thủng.
4. **Thế giới 2D:** bàn cờ Sugoroku thời Edo in mộc bản: giấy ngả vàng, chàm – đỏ gạch – xanh rêu, vân gỗ in lệch màu. Quân cờ Pô nhảy ô; Game Over là ô cờ bị đóng dấu mộc đen `負` và quân cờ lật úp; cửa sống là ô `上がり` bung quạt giấy. Hoàn toàn khác cyber-arcade của `stjp01` nhưng giữ luật chơi A/B/C + HP.
   Asset Gemini (4):
   - `bg_sugoroku_board`: "antique Edo-period sugoroku board game sheet, winding path of empty rectangular squares, aged yellow washi paper, indigo and brick-red woodblock print texture with slight misregistration".
   - `bg_genkan_ukiyoe`: "Japanese house entrance genkan with stone step, wooden raised floor, shoe cabinet, sliding door, low angle from the floor, ukiyo-e woodblock print style, flat colors, indigo outlines".
   - `prop_slippers_shoes`: "a pair of house slippers and a pair of sneakers, ukiyo-e woodblock style, flat colors, isolated on white".
   - `prop_dice_fan`: "a wooden die with blank faces and an open paper folding fan with a red sun, woodblock print style, isolated on white".
   - SVG tự vẽ: tất thủng + ngón chân, tim HP dạng dấu mộc, nhãn A/B/C.
5. **Vì sao hút View + Sub:** tình huống xấu hổ ai cũng từng gặp nên khựng tay ngay; ba cửa buộc chọn và comment; hai cửa chết gây cười để thả tim, cửa B là kiến thức ít người biết nên dễ gửi bạn sắp sang Nhật; cuối hé Stage 3 kéo Follow. **Lu: không** (tập trước Lu làm Game Master, tập này bỏ).
   - Âm thanh v5: trống taiko nhỏ + shamisen gảy thay nhạc arcade, xúc xắc lăn pan trái sang phải, tiếng mõ gỗ `hyoshigi` cho mỗi cú lật ô.

## 4. `vnjp02-gio-cao-su` — Hẹn 7 giờ, mấy giờ tới?

1. **Series:** `vn-vs-nhat` · **38–44s**.
2. **Hook 2 giây**
   - Chữ bìa: `HẸN 7 GIỜ, MẤY GIỜ TỚI?` (6 từ).
   - Thoại: "Hẹn bảy giờ, người Việt mình bảy rưỡi mới dắt xe ra, còn người Nhật đã đứng chờ từ *sáu giờ năm mươi*."
   - Frame 0: bảng giờ tàu lật chữ chiếm kín khung, các ô đang lật rào rào; nửa trái dừng ở `19:30`, nửa phải dừng ở `18:50`; Pô bị kẹp ở giữa, hai kim đồng hồ khổng lồ kéo hai tai về hai phía.
3. **Kiến thức**
   - `5分前行動` (ごふんまえこうどう) = luôn có mặt trước 5 phút.
   - `遅延証明書` (ちえんしょうめいしょ) = giấy chứng nhận tàu trễ, nhà ga phát khi tàu trễ từ khoảng 5 phút để nộp cho công ty/trường.
   - Câu cứu mạng khi lỡ trễ: `遅れてすみません` (おくれてすみません).
4. **Thế giới 2D:** nhà ga chỉ gồm bảng lật chữ cơ học, vé tàu bấm lỗ và lịch xé; mọi chữ và tỉ số đều hiện bằng ô lật. Thanh tỉ số là hàng ô lật `VIỆT xx : xx NHẬT` đổi sau mỗi cú phản đòn. Phe Việt: "tới sớm thì ngồi chờ ai"; phe Nhật: tờ `遅延証明書` rơi xuống như lá bài tẩy; phản đòn: "trễ 3 phút mà phải xin lỗi cả phòng thì sống sao". Chốt hai vé tàu lớn `1 · ĐÚNG GIỜ KIỂU NHẬT` và `2 · THOẢI MÁI KIỂU VIỆT`.
   Asset Gemini (3):
   - `bg_flap_board`: "vintage train station split-flap departure board filling the frame, rows of blank black flaps with tiny hinges, warm brass frame, gouache with ink outline".
   - `prop_tickets_calendar`: "two blank old-style cardboard train tickets with punched holes and a tear-off wall calendar pad with blank pages, gouache, isolated on white".
   - `bg_platform_dusk`: "empty Japanese train platform at dusk, yellow tactile line, hanging station clock with blank face, soft watercolor wash, muted teal and amber".
   - SVG tự vẽ: ô lật, kim đồng hồ, tờ giấy chứng nhận, cờ hai phe.
5. **Vì sao hút View + Sub:** "giờ cao su" là chủ đề người Việt nào cũng có ý kiến nên kéo comment chọn phe 1/2 và tag đứa bạn hay trễ; tờ giấy chứng nhận tàu trễ là chi tiết gây sốc đáng Share; tập sau hé chủ đề cãi tiếp để Follow.
   - **Lu: cameo duy nhất của cả loạt**, khoảng 1 giây ở cuối: thò đầu thổi còi trọng tài trước hai vé vote. Thân bài Pô tự cãi với chính mình (Pô áo ba lỗ dép tổ ong bên trái, Pô vest cặp táp bên phải, pan stereo trái/phải).
   - Cần chủ kênh duyệt: playlist đang ghi "Pô Đấu Khẩu Lu", cách dựng này lệch công thức tập 1 để giữ luật "Lu rất hiếm".
   - Âm thanh v5: tiếng ô lật `tạch tạch` chạy ngang stereo, chuông sân ga, kim giây làm nhịp nền.

## 5. `hn04-cap-chu-cua` — 4 cặp chữ Hán trên cửa không biết là toang

1. **Series:** `hoc-nhanh-cung-po` · **38–44s**.
2. **Hook 2 giây**
   - Chữ bìa: `BẤM NHẦM NÚT NÀY, KẸP LUÔN SẾP` (7 từ).
   - Thoại: "Sếp chạy tới thang máy, tớ bấm giữ cửa, và cửa *đóng sầm* vào mặt sếp."
   - Frame 0: hai nút tròn men sứ khổng lồ `開` và `閉` cạnh nhau, bàn chân mèo của Pô đang ấn lún nút `閉`; hai cánh cửa thang máy khép dần kẹp chiếc cặp táp, giấy tờ bay ra khe cửa.
3. **Kiến thức** (4 cặp + mẹo nhớ một hình):
   - `開` mở / `閉` đóng: trong `開` có hai tay nhấc then cửa, trong `閉` có cái chốt cài.
   - `押` đẩy / `引` kéo: `引` có cây cung `弓`, kéo dây cung.
   - `入口` lối vào / `出口` lối ra.
   - `空` còn trống / `満` hết chỗ (bãi xe, taxi `空車`).
4. **Thế giới 2D:** bức tường biển men sứ Showa: màu phẳng đỏ – trắng kem – xanh cô ban, mép sứt lộ gỉ, đinh tán bốn góc. Mỗi cặp là hai tấm biển treo đối nhau; tấm sai rung, tuột đinh rơi xuống. Mẹo nhớ vẽ đè bằng nét mực: hai bàn tay nhấc then, cây cung giương dây. Kết lia ra cả bức tường 8 biển thành bảng tra để Lưu, rồi về lại hai nút thang máy (loop).
   Asset Gemini (3):
   - `bg_enamel_wall`: "weathered wooden plank wall of an old Japanese alley shop covered with blank retro enamel signs in red, cream and cobalt blue, chipped rusty edges, rivets, gouache".
   - `prop_enamel_blank_set`: "set of eight blank vintage enamel sign plates, round and rectangular, flat red, cream, cobalt, mustard, chipped edges with rust, isolated on white".
   - `bg_elevator_doors`: "front view of old Japanese office elevator doors half closed, brass floor indicator arc above, cream tile wall, flat retro poster colors, gouache".
   - SVG tự vẽ: nét chữ Hán, tay nhấc then, cây cung, mũi tên đẩy/kéo.
5. **Vì sao hút View + Sub:** hook là tai nạn công sở ai cũng sợ; nội dung dùng được ngay ngày đầu ở Nhật mà không cần biết ngữ pháp nên tỉ lệ Lưu/Share cao (du học sinh, TTS, khách du lịch); bảng 8 biển cuối tập là lý do xem lại; hứa "4 cặp ở nhà ga" kéo Follow. **Lu: không.**
   - Khác `hn03`/`hn06`: không ghép bộ thủ thành chữ mới, mà là cặp đối nghĩa trên đồ vật thật.
   - Âm thanh v5: `ting` thang máy, tiếng biển sắt rơi loảng xoảng pan theo vị trí biển, cửa trượt đóng.

## 6. `sn02-capsule` — Pô ngủ thử khách sạn con nhộng

1. **Series:** `po-thu-song-nhat` · **42–48s** (nối lời hứa cuối `sn01`).
2. **Hook 2 giây**
   - Chữ bìa: `NGỦ TRONG CÁI HỘP 2 MÉT, 1 ĐÊM` (8 từ).
   - Thoại: "Đêm nay tớ ngủ trong một cái hộp, và ba mươi chín người lạ nằm *ngay sát vách*."
   - Frame 0: mặt cắt dọc cả tòa nhà như tủ ngăn kéo 40 ô đối xứng, mỗi ô một ánh đèn vàng nhỏ; máy quay lao thẳng vào ô số 27 nơi Pô đang bị nhét vào như ổ bánh mì, đuôi còn thò ra ngoài rèm.
3. **Kiến thức** (học lỏm qua đạo cụ):
   - `カプセルホテル` = khách sạn con nhộng; ô ngủ chỉ có rèm, đồ đạc khóa ở `ロッカー`.
   - `消灯` (しょうとう) = giờ tắt đèn.
   - `お静かに` (おしずかに) = xin giữ yên lặng; báo thức phải để rung.
4. **Thế giới 2D:** nhà búp bê cắt dọc, bố cục đối xứng tuyệt đối, mực nước pastel đêm (xanh chàm, hồng đào, vàng đèn ngủ). Trò chính: 5 giờ sáng báo thức của Pô reo to, 39 ô lần lượt bật đèn theo hình xoắn ốc, 39 cặp mắt ló ra sau rèm; Pô dán tờ `お静かに` lên trán, cúi đầu xin lỗi từng tầng. Chốt mộc `SANG CHẤN #02 · 7/10`, hé món kỳ lạ tập 3.
   Asset Gemini (4):
   - `bg_capsule_cutaway`: "symmetrical cross-section cutaway of a Japanese capsule hotel, grid of 40 identical small sleeping pods with curtains, tiny ladders, each pod softly lit, dollhouse view, pastel night watercolor and ink, perfectly frontal".
   - `bg_pod_interior`: "inside view of a single capsule hotel pod looking toward the feet, low curved ceiling, small blank control panel, reading lamp, folded blanket, warm peach light, watercolor and ink".
   - `prop_locker_row`: "row of narrow metal lockers with blank number plates and a pair of hotel slippers, pastel watercolor, front view, isolated on white".
   - `prop_curtain_alarm`: "a beige roll-down pod curtain and a small ringing bedside alarm clock with blank face, watercolor and ink, isolated on white".
   - SVG tự vẽ: 39 cặp mắt, vòng sóng chuông, biển `消灯`, tờ `お静かに`.
5. **Vì sao hút View + Sub:** hình mặt cắt 40 ô là thứ chưa có trên kênh và rất dễ khựng tay; cú 39 ô bật đèn là điểm để xem lại và gửi bạn; chủ đề "Nhật kỳ lạ" hút cả người không học tiếng Nhật; thang điểm sang chấn + món tiếp theo kéo Follow theo series. **Lu: không.**
   - Âm thanh v5: tiếng thở/ngáy rải khắp stereo, báo thức đột ngột ở giữa, đèn bật `tách` lan từ trái sang phải.

---

## Việc cần xác nhận trước khi dựng

- `d34-osakini`: số ngày `34` là suy từ `d32-bimyou` (ngày chẵn = `noi-nhu-nguoi-nhat`); phải chạy `./scripts/studio plan` để chốt suất trước khi tạo thư mục tập.
- `vnjp02`: chủ kênh chọn giữa "Pô tự cãi với Pô + Lu cameo 1 giây" (đề xuất) hoặc giữ công thức Pô đấu Lu như tập 1.
- `hn02`: giọng VOICEVOX cho câu nói nuốt chữ cần người nghe duyệt.
- Mỗi tập khi làm vẫn phải đọc đủ `SANG-TAO.md`, `PLAYBOOK.md`, kiểm tra tài liệu tham khảo cho kiến thức tiếng Nhật, và thêm dòng vào Sổ sáng tạo + `NHAT-KY.md`.
