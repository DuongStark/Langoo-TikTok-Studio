# Sáng tạo một tập Pô

Chủ kênh duyệt hướng này ngày 24/11/2026, sau khi xem `d03-kaidan` và `hd02-pekopeko`: video về sau phải **động, nhiều hiệu ứng, đặc sắc, sáng tạo**, và **không theo một khuôn mẫu**. Mỗi video sáng tạo theo nội dung của chính nó.

Hai tập đó là bằng chứng rằng studio làm được, không phải mẫu để chép. Tập sau mà lại có tàu chạy, đóng băng hay ba thẻ “CÂU 1–2–3” là làm sai ý.

---

## Prompt giao việc (dán cho bất kỳ agent nào)

```text
Làm một tập Pô về: <từ / câu / chủ đề>, series <giai-ma-han-tu | noi-nhu-nguoi-nhat | goi-gon-mot-tu | hoi-dap-cung-po>, trong repo Langoo-TikTok-Studio.

Đọc NHAT-KY.md, SANG-TAO.md, PLAYBOOK.md, AGENTS.md và giong-van/giong-van-cua-chu-kenh.md trước khi viết.

Tôi muốn một video động, nhiều hiệu ứng, có ý tưởng hình ảnh sinh ra từ chính nội dung tập này, khác hẳn các tập trong Sổ sáng tạo ở cuối SANG-TAO.md. Đừng chép lại cảnh của tập cũ. Cả thân bài cũng phải có cảnh riêng, không chỉ hook.

Trước khi code, gửi tôi: câu chuyện trong 1 câu, 3 ý tưởng hình ảnh khác nhau thật sự, ý bạn chọn và lý do, bảng nhịp (lời Pô, hình làm gì, tiếng gì), và điều tập này có mà chưa tập nào có.
Tôi duyệt rồi thì dựng trọn, chạy studio all, tự xem từng khung như người lạ lướt TikTok, sửa cho tới khi hết chỗ chán, ghi Sổ sáng tạo và NHAT-KY.md.
```

Chủ kênh bảo làm luôn thì bỏ bước chờ duyệt, vẫn giữ đủ các bước còn lại.

---

## Cách tìm ý tưởng cho một tập

Đi theo thứ tự này. Bắt đầu từ “dùng hiệu ứng gì cho đẹp” thì tập nào cũng ra giống nhau.

1. **Tìm chuyện.** Pô gặp chuyện gì, ở đâu, hậu quả ra sao? Viết một câu. Ví dụ: “Pô lỡ tàu vì tưởng biển cầu thang ghi giai đoạn”.
2. **Tìm động từ nhìn thấy được.** Trong câu đó, điều gì có thể *xảy ra* trên màn hình? Lỡ tàu thì tàu chạy mất. Đứng hình thì đóng băng thật. Nghĩa đen của câu nói, hình dạng của chữ Hán, âm thanh của từ, vật trong chuyện đều là nguồn.
   * 積ん読 (mua sách để đó): chồng sách cao dần theo từng câu rồi đổ ập xuống Pô.
   * 猫舌 (lưỡi mèo, sợ nóng): cả khung hình nóng đỏ lên, chữ chảy mềm ra, Pô thổi phù một hơi thì hình nguội lại.
   * 木漏れ日 (nắng lọt qua kẽ lá): màn hình tối, chỉ đọc được chữ ở nơi đốm nắng chạy qua.
   * ちょっと… (từ chối lửng): câu thoại gõ dở trên khung chat, ba chấm cứ nhấp nháy mãi.

   Đây là ví dụ cách nghĩ. Dùng được thì cũng phải dựng theo lời cụ thể của tập.
3. **Nghĩ ba hướng khác nhau thật.** Khác về *thế giới* (nơi chốn, chất liệu, góc nhìn), đổi màu nền chưa phải hướng khác. Các thế giới có thể thử: khung chat điện thoại, trang truyện tranh lật ô, trò chơi pixel tự thiết kế, bản tin dự báo thời tiết, sân khấu rối giấy, bản đồ chạy theo xe, mặt bàn nhìn từ trên xuống, màn hình máy bán vé, cuốn vở bị vẽ bậy, hộp cơm, phòng thí nghiệm, camera an ninh, cuộn giấy dài kéo dọc. Danh sách này để mở đầu, cứ nghĩ thêm.
4. **Đối chiếu Sổ sáng tạo** ở cuối file. Gạch hướng nào trùng thế giới, trò chính, bảng màu hoặc nhịp mở của ba tập gần nhất.
5. **Chọn hướng giúp người xem hiểu từ nhanh hơn.** Hai hướng hay ngang nhau thì lấy hướng mà tắt tiếng vẫn hiểu chuyện.
6. **Rải điểm sáng cho cả tập.** Hook có một trò lớn, thân bài có ít nhất một cú nữa (thường ở lúc lật nghĩa hoặc câu dùng được ngay), đoạn kết có một chi tiết nối lại chuyện mở đầu. Cảnh nào chỉ là thẻ chữ đứng yên thì hỏi: chuyện đang kể ở cảnh này nhìn ra sao?

Ghi kết quả vào `script.json`, lint nhắc nếu thiếu:

```jsonc
"creative": {
  "idea": "một câu: chuyện gì thật sự xảy ra trên màn hình",
  "moments": ["hook: …", "giữa: …", "kết: …"],
  "different": "điều chưa tập nào có"
}
```

---

## Điều phải có, cách làm thì tự do

* **Hiệu ứng là hậu quả của lời.** Từ nào được đọc thì hình phản ứng đúng từ đó, đặt mốc bằng `cues`. Bỏ hiệu ứng đi mà chuyện vẫn y nguyên thì đó là trang trí, thay bằng thứ khác.
* **Hai giây đầu** theo PLAYBOOK §3d.
* **Luôn có việc đang xảy ra.** Cứ khoảng một giây có một thay đổi nhìn ra được. Xen một nhịp lặng có chủ ý trước cú lật, để cú lật có lực.
* **Dùng nhiều loại chuyển động trong một tập:** máy quay (đẩy, rung, lia, xoay), vật thể có sức nặng (rơi, nảy, đổ, đẩy nhau), chữ biến dạng theo nghĩa, ánh sáng và màu đổi theo cảm xúc, chuyển cảnh bằng chính vật trong chuyện. Chọn thứ hợp, không nhồi đủ.
* **Âm thanh cùng kể.** Tiếng động theo vật trong chuyện, ngắt nhạc ở cú lật. Tiếng mới thì tự tổng hợp hoặc lấy nguồn có giấy phép, và báo chủ kênh nghe lại.
* **Pô là diễn viên.** Chạy, đổ, trốn, bị đè, thò đầu vào khung, to nhỏ khác nhau. Pô đứng giữa há miệng suốt tập là phí.
* **Chữ Nhật là ngôi sao.** Nhìn rõ, đủ lâu, đúng lúc giọng Nhật đọc.

## Điều không đổi dù sáng tạo tới đâu

Giọng văn (PLAYBOOK §5), độ chính xác tiếng Nhật (§6), nghĩa hiện trên hình thì Pô phải đọc, lời nghe rõ hơn nhạc và tiếng động, chữ đọc được trên điện thoại và nằm ngoài vùng giao diện TikTok, hình Pô giữ nguyên thiết kế, tư liệu có quyền sử dụng, không dựng lại game, phim hay nhân vật có thật của người khác. Không nháy sáng dồn dập.

---

## Dựng bằng gì

* **Cảnh kín khung:** stage `hook` với `props.set`. Dùng được ở mở đầu và ở **bất kỳ cảnh nào giữa tập**. Viết `src/v4/sets/<tên>.tsx` cho đúng câu chuyện rồi đăng ký trong `src/v4/hooks.tsx`. Tên theo chuyện (`bookfall`), không theo hiệu ứng.
* **Mảnh ghép sẵn** ở `src/v4/kit.tsx`: `PoSprite`, `Headline`, `Caption`, `TopBar`, `cue`, `shake`, `outlined`. Dùng cho nhanh, thấy hai tập trông giống nhau vì cùng `Headline` hay `Caption` thì viết kiểu khác.
* **Kho hiệu ứng hình ảnh (`src/v4/fx.tsx`):** 18 hiệu ứng anime/TikTok deterministic + 6 kiểu chuyển cảnh phủ kín khung hình (`TransitionWipe`: `iris`, `slash`, `curtain`, `blinds`, `zoom`, `dots`). Gồm: `SpeedLines`, `ImpactFlash`, `ConfettiBurst`, `SparkleField`, `ShockBolts`, `SweatDrops`, `SteamPuffs`, `FloatingNotes`, `HeartPop`, `QuestionSwarm`, `VignetteFocus`, `ComicSticker`, `RedXSlash`, `CheckDraw`, `HandCircle`, `GlitchJitter`, **`MangaSfx`** (8 chữ tượng thanh manga Nhật: `gaan` ガーン!!, `shiin` シーン…, `dokidoki` ドキドキ, `pekopeko` ペコペコ, `kira` キラキラ✦, `bikkuri` ビクッ!!, `gakkari` ガッカリ…, `nikoniko` ニコニコ), và **`PassportStamp`** (con dấu Hộ chiếu Nhật `#NN/100 ✓`). Stage `langoo` hỗ trợ thêm tùy chọn `passport` và `riddle` (câu đố 2 giây cuối kích comment). Chọn hiệu ứng gắn trực tiếp với lời thoại, không nhồi trang trí.
* **Kho âm thanh SFX (`public/audio-kit/sfx/`, 40 tiếng không bản quyền):** 3 **âm thanh thương hiệu độc quyền (Sonic Branding)** (`jingle_reveal` mở bảo bối lật nghĩa, `jingle_que` Pô quê xệ, `jingle_langoo` chốt thẻ/đóng dấu hộ chiếu), cơ bản (`whoosh`, `pop`, `flip`, `page_turn`, `tick`, `tick_wood`, `correct`, `answer_chime`, `sparkle`), kịch tính & cảnh (`impact`, `train`, `freeze`, `slap`, `rip`, `trash`, `scan_beep`, `msg_pop`, `type_key`, `clock_fast`), và bộ anime/hài (`boing`, `record_scratch`, `sad_trombone`, `vine_boom`, `ding_idea`, `buzzer_wrong`, `camera_shutter`, `confetti_pop`, `glitch_zap`, `swish_fast`, `knock_door`, `heartbeat`, `bell_shop`, `slurp`, `snore_zzz`, `anger_steam`, `level_up`, `drumroll_hit`).
* **Dàn nhân vật (`public/po_frames/` + `public/shiba_frames/`):** Mèo Pô có **20 bộ animation** (`studio.config.json → po.moods`: `sleepy`, `wave`, `shock`, `stare`, `point`, `think`, `eureka`, `cheer`, `proud`, `eat`, `cry`, `panic`, `bow`, `phone`, `blanket`, `smug`, `sing`, `nervous`, `study`, `angry`, `dizzy`); bạn cùng nhà **Cún Lu** (Shiba vẽ tay indie chibi lùn ngang Pô, sơ mi + cà vạt + thẻ Langoo, host kênh Tiếng Anh tương lai & cameo ngắn trên kênh Pô) có **10 bộ animation + 1 dáng tĩnh** (`studio.config.json → shiba.moods`: `idle`, `coffee`, `wave`, `shock`, `point`, `think`, `eureka`, `cheer`, `deadline`, `laugh`, `laptop`; gọi qua `<LuSprite mood="..." />` trong `kit.tsx`).
* **Kho 8 bản nhạc nền (`studio.config.json → bgm`):** 5 bản nhạc gốc độc quyền của Langoo tạo bằng Google Flow Music (`po_ramen_lofi` chill quán ramen, `po_comedy_bounce` hoạt hình vui nhộn, `po_quiz_tick` đố vui game-show, `po_sneaky_cat` mèo lém lỉnh, `po_sakura_cafe` bossa nova tiệm bánh) + 3 bản CC BY cũ (`lobby_time`, `study_and_relax`, `local_forecast`). *(Khi dùng nhạc AI, nhớ bật nhãn AI trên TikTok/YouTube khi đăng.)*
* **Mốc thời gian** lấy từ `cues` (`{do, on, sfx, vol, musicBreak}`, AGENTS §2). Không gõ tay số giây của lời. Trong set, tính theo `f - scene.from` để cảnh đặt ở đâu cũng chạy.
* **Hiệu ứng phải lặp lại được:** chỉ phụ thuộc `f`. Không `Math.random()`, `Date`, CSS animation hay transition, vì Remotion render nhiều khung song song. Cần ngẫu nhiên thì dùng `random(seed)` của Remotion hoặc công thức theo chỉ số.
* **Được mở rộng studio** khi ý tưởng cần: stage mới, SVG, canvas, clip-path, ảnh thật, chuyển cảnh mới. Đặt theo tùy chọn của tập để tập cũ render như cũ.
* **Xem nhanh khi đang làm:** `npx remotion render src/index.ts PoDiary <file>.mp4 --props=episodes/<id>/timeline.json --frames=0-250 --scale=0.5`, rồi ghép khung bằng ffmpeg `tile`. Xem từng nửa giây.

## Tự chấm trước khi giao

Xem bảng khung dày (2–3 khung mỗi giây) của cả tập, trả lời thật:

1. Chỉ nhìn khung đầu, che tên series: có biết đây là tập nào không?
2. Tắt tiếng: hiểu chuyện không? Nhắm mắt: hiểu lời không?
3. Đoạn nào hơn hai giây mà mình muốn lướt? Sửa đoạn đó.
4. Bỏ trò chính ra, tập còn gì đáng nhớ không?
5. Đặt cạnh ba tập gần nhất: có nhầm được không? Có thì đổi hướng.
6. Hiệu ứng nào che chữ, lấn lời hoặc chỉ để khoe? Bỏ.

Máy đo được chuyển động, không đo được hay dở. QA đạt mà câu 3 hoặc câu 5 chưa ổn thì chưa xong.

---

## Sổ sáng tạo

Làm xong một tập thì thêm một dòng lên đầu. Tập mới phải khác ba dòng gần nhất ở thế giới, trò chính và nhịp mở.

| Tập | Thế giới | Trò chính | Màu và nhịp mở | Thân bài |
|---|---|---|---|---|
| `en01-pretty-petty` *(Kênh Anh · Cún Lu)* | Hộp chat thả thính Gen Z + phòng tách chữ 3D + phòng nghe phát âm `langoo.org` | Tin nhắn `You're so petty! 😍` bị crush chuyển xám `BLOCKED! 🚫` ngay ở 1,3s, chữ `R` vàng trên khối 3D `PRETTY` rớt theo trọng lực vỡ thành 7 mảnh rồi `ImpactFrame` lộ `NHỎ MỌN · CHẤP NHẶT!`, 2 thẻ loa `langoo.org` nhảy sóng âm khớp giọng Mỹ `en-US-JennyNeural` | Hồng pastel → đỏ báo động BLOCK → hồng phấn tách chữ → tím đêm kịch tính → xanh lam từ điển → vàng mint mẹo nhớ; khung chat + tim bay chuyển động ngay 0–2s (`30,0%`) | Toàn bộ tập dùng set kín khung (`src/v4/sets/pretty_petty.tsx`) + Cún Lu host chính (`8` tâm trạng), cài `langoo.org` nghe phát âm ngay giữa tập, chốt dấu `BẪY TỪ QUEN #01/50 ✓` + đố tập sau `diary vs dairy` |
| `d05-ooya` | Camera chuông cửa Intercom + cuộn thư pháp Nhật | Màn hình camera báo `RING!!` chìa danh thiếp mạ vàng `大家`, lật 3D sang hóa đơn tiền nhà đỏ `¥55,000` + dấu `ĐÒI TIỀN NHÀ!` + `ガーン!!`, rồi mở cuộn thư pháp mực tàu so sánh hai cách đọc `おおや` vs `たいか` | Đen-vàng kim sang chảnh → đỏ báo động → kem giấy thư pháp; đèn cam nhấp nháy + ánh kim quét ngay 0–2s | Toàn thân bài là set kín khung: danh thiếp vàng lật 3D hóa đơn (`bill_flip`), cuộn giấy thư pháp (`brush_scroll`), chốt `PassportStamp` #05 + câu đố `丁寧` |
| `d05-betsubara` | Máy chụp X-quang phòng khám + tiệm bánh pastel | Thanh pin bụng đỏ `100% FULL` + 3 bát cơm rỗng + bánh flan nảy, **cameo đầu tiên của Cún Lu** cầm cà phê cà khịa (giọng riêng, nhịp `tight` 0,12s), tia X-quang tách đôi `別腹` lộ 3 ngăn bụng cơm/trà sữa/bánh flan | Xanh mint phòng khám → xanh lam tối X-quang → hồng sọc tiệm bánh; thanh pin + bánh flan chuyển động ngay 0–2s | Toàn thân bài là set kín khung: X-quang tách 3 ngăn bụng (`xray_split`), thẻ tiệm bánh `甘い物は別腹` (`dessert_card`), chốt `PassportStamp` #05 |
| `d04-chotto` | Ứng dụng nhắn tin sống kiểu Nhật | Bong bóng `明日はちょっと…` nhảy ba chấm, đồng hồ tua 18:00→23:00 tối mịt, gạch nghĩa sách giáo khoa rồi lật 3D ra `KHÔNG ĐI ĐÂU`, bàn phím tự gõ `今日はちょっと…` gửi né chạy bộ | Xanh trời sáng có họa tiết nổi → tím đêm; tin nhắn bật + rung ở 1,3s | Toàn thân bài là set kín khung: thẻ sách giáo khoa gạch đỏ + lật 3D (`chat_flip`), bàn phím gõ gửi + ngủ chế độ tối (`chat_dodge`), không chèn CTA giữa tập |
| `d04-meiwaku` | Hành lang & cánh cửa chung cư Nhật + hộp thư điện thoại | Tờ giấy vàng `迷惑` đập lên cửa rung nhạc karaoke, mở `langoo.org` quét ảnh OCR xé nhãn `MÊ HOẶC` lộ `PHIỀN` + 110dB + `CỘC CỘC!`, thư rác bay vào thùng rác | Xanh xám sáng sớm + giấy vàng + chớp đèn karaoke; tờ giấy & vòng đỏ ngay 0–1,6s | Toàn thân bài là set kín khung: điện thoại `langoo.org` quét ảnh (`door_langoo_scan`), hộp thư rác (`spam_inbox`), giấy xin lỗi dán cửa (`apology_door`) |
| `hd02-pekopeko` | Quầy quán ăn Nhật, đèn lồng | Pô và cả quán đóng băng ở “đứng hình”, băng vỡ ở câu sau | Nâu đỏ ấm → xanh băng; câu Nhật trong bong bóng, ngắt nhạc | Thẻ quiz, hóa đơn rơi xuống thay đáp án sai (**còn kiểu thẻ cũ**) |
| `d03-kaidan` | Sân ga lúc hoàng hôn | Tàu chạy mất sau lưng Pô, biển hạ xuống, thang máy dán HỎNG | Tím cam; khung đầu đã chuyển động, vòng đỏ khoanh chữ | Thẻ chữ, bậc thang sáng dần trên ảnh, hai chữ đổi chỗ (**còn kiểu thẻ cũ**) |
| `d03-mikkabouzu` | Nền đồ họa, ảnh thật trong khung | Hai cú slash cắt cảnh, dấu tích hiện dần, cận mặt Pô “HẸN MAI” | Xanh đêm, vàng chanh; ảnh hòa mờ | Ảnh và trang giấy kẻ |
| `hd01-otona` | Thẻ trên nền navy | Đồng hồ đếm ngược, pháo giấy | Navy, thẻ trắng | Thẻ quiz |
| `d02-daijoubu` | Thẻ trên nền màu | Ảnh chén cơm, hộp bánh | Thẻ trắng | Thẻ chữ, ảnh |
| `d01-benkyou` | Thẻ trên nền navy | Pô há miệng | Navy, thẻ trắng | Thẻ chữ, ảnh chợ |
