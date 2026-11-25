# Nhật ký Pô — Playbook sáng tạo (v4)

Kỹ thuật ở `AGENTS.md`. Con số ở `studio.config.json`. File này trả lời: **làm gì để người ta xem hết, quay lại, và ghé langoo.org.**

---

## 1. Vì sao bỏ khuôn v3

Ba tập v3 (ep01–03) đúng kỹ thuật nhưng là *bài giảng có dán sticker mèo*. Đo trên file thật:

| Vấn đề đo được ở v3 | v4 xử lý thế nào |
|---|---|
| Từ/đáp án chỉ xuất hiện ở giây 10–15 | Tiếng Nhật lên hình trong vài giây đầu; lint chặn nếu trễ |
| Thẻ “chuyên mục” chiếm 3–4 giây ngay sau hook | Bỏ. Thay bằng tag tên series nằm cố định suốt video |
| CTA 5.6–6.6 giây, giọng quảng cáo | Một câu trong vai Pô, vài giây, lint chặn nếu dài |
| 40–57% màn hình là nền trống, Pô nhỏ ở góc | Pô đứng giữa, to; stage + hộp thoại lấp khung hình; QA đo tỉ lệ trống |
| 5–6 lần đổi hình trong 30 giây | Mỗi nhịp là một lần đổi hình; QA đo đoạn đứng hình dài nhất |
| Không rõ ai đang nói (người dẫn hay Pô) | Chỉ Pô nói, ngôi thứ nhất |
| Lời dẫn dài, đọc đều như đọc bài | Câu thoại ngắn kiểu tin nhắn, mỗi câu một clip riêng nên có ngắt nghỉ tự nhiên |
| Giọng trong video khác chữ trên màn hình mà không ai biết | Cache theo nội dung + Whisper nghe lại sau khi dựng |
| Không lưu kịch bản, không có caption, không ghi số liệu | `script.json` là nguồn gốc; `post.md` và `metrics.csv` là một phần của pipeline |

---

## 2. Pô là ai

> **Pô là con mèo mập, tham ăn, lười, đang học tiếng Nhật từ con số 0 — và ghi nhật ký từng ngày.**

Pô kể chuyện mình vấp khi học tiếng Nhật, rồi **chỉ lại cho người xem như một người bạn chỉ bài**: nói rõ, nói đủ, nhắm mắt nghe vẫn hiểu.

* **Động cơ:** sang Nhật ăn cho đã. Mọi thứ Pô học đều bị kéo về đồ ăn hoặc sự lười.
* **Tính cách:** tự tin sai, quê nhanh, không giấu dốt. Hay tin sách “sái cổ” rồi bị đời vả.
* **Xưng hô (chủ kênh duyệt 24/11 — chất Doraemon lồng tiếng, xem `giong-van/giong-van-doraemon.md`):** Pô xưng **“Pô”** là chính (đặt ở giữa câu 3–4 lần/tập để khán giả nhớ nhân vật), xen **“mình”** ở đầu câu/CTA (tránh giọng Clone B đọc nhầm “Pô” thành “cô”), và gọi người xem là **“cậu”**. Không bao giờ “ông”, “các bạn thân mến”.
* **Pô dạy thật, kiểu bạn bè:** “Pô dạy bạn câu này”, “Lần sau… bạn chỉ cần nói…”. Pô **không** liệt kê tính năng, không khen sản phẩm, không ra lệnh kiểu “hãy…”.
* **Quan hệ với Langoo:** langoo.org là *cuốn sổ thẻ ôn của Pô*. Pô nhắc tới nó như người ta nhắc tới cái bút của mình.
* **Mạch dài kỳ (lý do để follow):** mỗi tập kết bằng lời nhá hàng “TẬP SAU ▸ …” cho tập kế tiếp của **cùng series**. Câu hỏi treo suốt kênh: *Pô có bỏ cuộc không?* (Không dùng bộ đếm “Ngày N” trên video.)
* **Trò đùa có thể dùng lại.** Pô ngủ gật khi gặp ngữ pháp, con dấu đỏ khi Pô nhận ra sự thật phũ, hoặc ví dụ gắn với đồ ăn. Chọn trò hợp cảnh.
* **Bạn cùng nhà — Cún Lu (chủ kênh chốt tên 25/11):** chú Shiba gầy gọn, lùn ngang Pô, cụp tai trái ngược chiều tai Pô, mặc sơ mi nhàu + cà vạt đỏ + thẻ Langoo, hay cầm ly cà phê & gõ laptop chạy deadline. Lu sáng dạ nhưng vẫn dễ thương, là **nhân vật chính cho kênh Tiếng Anh Langoo** sắp tới. Trên kênh *Nhật ký Pô*, Lu chỉ thỉnh thoảng ghé **cameo ngắn** (phản ứng, cà khịa nhẹ, cứu bồ) — **tuyệt đối không đè spotlight của Mèo Pô**.

---

## 3. Khung gợi ý cho một tập

Chọn cách kể và thứ tự các nhịp theo câu chuyện của tập. Dùng các ý dưới đây để kiểm xem người xem có theo kịp tình huống, hiểu tiếng Nhật và muốn xem tiếp.

1. **Frame 0 — hook** theo §3d: câu đầu nói xong chuyện xui hoặc xung đột, chữ trên hình chính là câu đó (≤ 11 chữ), hình chuyển động ngay. Không chào hỏi, không “Bạn có biết…”.
2. **Kể tình huống cụ thể** — ở đâu, với ai, chuyện gì. Không nói “ngày mấy”: mỗi tập xem riêng lẻ vẫn hiểu.
3. **Tiếng Nhật lên hình + giọng bản xứ.**
4. **Một ý chính**, mở ra qua các nhịp cần thiết. Chọn cách nhấn cú lật phù hợp với cảnh, chẳng hạn phản ứng của Pô, đổi hình hoặc một nhịp ngắt nhạc.
5. **Lượt hai — cho tập đủ dày:** một cú lật, một ví dụ dùng được ngay, hoặc một màn tự thú của Pô (danh sách `list`). Lượt hai phải *đẩy cùng ý đó đi xa hơn*, không mở ý mới.
6. **Kết trong vai.** Pô nhắc thẻ ôn trên langoo.org rồi gợi bằng lời một tình huống cụ thể của tập kế tiếp cùng series, giữ lại phần bật mí.

Mỗi nhịp là **một câu nói trọn vẹn** đưa câu chuyện đi tiếp: kể tiếp tình huống, giải thích nghĩa, chỉ cách dùng, hoặc chốt một câu đùa.

---

## 3b. Nhịp độ: đừng gò thời lượng

Bản đầu (25 giây) bị chủ kênh nhận xét “khó hiểu, nhịp quá nhanh”. Đo lại thì đúng: sau mỗi câu chỉ nghỉ 0,24 giây, sau tiếng Nhật 0,30 giây, thẻ hook 8–13 chữ chỉ hiện ~2,3 giây trong lúc Pô nói một câu khác. Giọng đọc không nhanh (3,9 tiếng/giây) — thiếu là **khoảng thở**.

* Mỗi câu có khoảng nghỉ; sau tiếng Nhật nghỉ lâu hơn; cuối cảnh dừng thêm một nhịp; thẻ hook ở lại đủ lâu để đọc hết (các số ở `studio.config.json → pacing`).
* **Thời lượng là hệ quả, không phải mục tiêu.** Tập theo giọng văn ở §5 thường dài 45–60 giây. Dễ theo quan trọng hơn ngắn; đừng cắt ý hay nói dồn để ngắn hơn.
* Mỗi nhịp đưa **một** ý mới bằng một câu nói trọn vẹn. Thẻ hook ≤ 11 chữ.
* Ảnh thật giúp hiểu nhanh hơn chữ: xem stage `photo` (AGENTS §4b).

## 3c. Mỗi video có một lựa chọn sáng tạo riêng

**Từ 24/11 làm theo `SANG-TAO.md`** (động, nhiều hiệu ứng, mỗi tập một ý tưởng riêng, rải khắp tập). Mục này liệt kê vài chất liệu.

Khi lên kịch bản, chọn các chi tiết hình ảnh và âm thanh có chủ đích cho tập đó. Chọn ngay cảnh hoặc nhịp sẽ dùng và xác định chi tiết ấy giúp người xem hiểu tình huống nhanh hơn, cảm được phản ứng của Pô hay thấy cú lật buồn cười hơn.

* **Nền và bố cục.** Dùng không gian của câu chuyện, chẳng hạn bối cảnh quán cơm khi Pô lỡ từ chối ăn thêm.
* **Hiệu ứng và chuyển cảnh.** Chuyển từ chữ Hán sang ảnh đồ vật thật ngay lúc lật nghĩa, hoặc dùng một cú cắt theo hành động của Pô để nối hai cảnh.
* **Nhạc nền và âm thanh.** Chọn bản nhạc hợp không khí, đổi nhạc hoặc ngắt nhạc ở một nhịp có dụng ý. Giữ lời thoại và giọng Nhật dễ nghe.
* **Meme, ảnh và clip minh họa.** Chèn phản ứng bằng meme Pô, ảnh chụp biển chỉ đường hoặc một clip ngắn để làm rõ chuyện đang xảy ra. Dùng tư liệu tự làm hoặc có quyền sử dụng phù hợp, theo AGENTS §4b.

Các cách trên có thể dùng riêng hoặc phối hợp. Khi xem bản dựng, kiểm tra chi tiết đã chọn có phát huy tác dụng ở đúng nhịp và chữ, hình, lời thoại vẫn dễ theo dõi. Xem AGENTS §1 để áp dụng trong studio.

## 3d. Hai giây đầu

Số liệu ngày 24/11 (chủ kênh cung cấp, mới có 2 video nên là hướng để thử): `d01` giữ lại 20,6% người xem YouTube, TikTok báo phần lớn dừng ở 0:02. `hd01` giữ lại 36,6%. Người đã ở lại với `d01` xem tới 83% video, vậy phần rơi nằm ở mở đầu. Hai video có hình gần giống nhau, khác ở lời: `hd01` nói xong xung đột trong 2 giây, `d01` mới dẫn chuyện và thẻ lại ghi một câu khác.

Khi viết hook cho tập mới:

* **Câu đầu là hậu quả, bối cảnh kể sau.** “Tớ *lỡ tàu* chỉ vì hai chữ này.” rồi mới tới “Thang máy ở ga bị hỏng…”. Tô cam cụm xung đột, cụm đó phải nghe xong trước `hook.conflictBySec`.
* **Chữ trên hình là chính câu Pô đang nói.** Người xem chỉ phải theo một câu. Lint so chữ trên thẻ với lời và cảnh báo khi lệch (`hook.cardVoiceMatchMin`).
* **Vật gây chuyện có mặt ở frame 0.** Tấm biển 階段, câu hỏi của nhân viên. Lời nói “hai chữ này”, “câu này” thì người xem nhìn thấy ngay nó là gì.
* **Hình có chuyện xảy ra.** Đoàn tàu chạy mất, Pô đóng băng. Cứ khoảng một giây có một thay đổi gắn với lời. QA đo chuyển động trong `hook.motionWindowSec` giây đầu.
* **Mỗi tập một bối cảnh.** Hai tập liền nhau không dùng chung màu nền, dáng Pô và bố cục mở đầu.
* **Sau xung đột là câu hỏi cho người xem.** “Bạn đoán xem biển này chỉ đi đâu?” Phần trả lời để lại cho thân bài, và chữ đáp án chỉ bật đúng lúc Pô đọc tới (`cues`, AGENTS §2).
* **Cất thương hiệu trong hook.** Tag series và langoo.org hiện từ cảnh thứ hai để khung đầu không giống quảng cáo.
* Câu hook vẫn theo giọng ở §5: câu đủ chủ ngữ, nhắm mắt nghe vẫn hiểu.

Tham khảo thêm: [12.842 video Douyin, 2025](https://www.mdpi.com/0718-1876/20/2/69) thấy hình thay đổi nhiều và khớp với âm thanh đi cùng mức tương tác cao hơn; [TikTok for Business](https://sharkzmarketing.com/wp-content/uploads/2020/10/Auction_Ads_Creative_Playbook_One-pager.pdf) ghi 63% quảng cáo có CTR cao nhất đưa ý chính trong 3 giây đầu. Cả hai là tương quan, nguồn thứ hai là số liệu quảng cáo.

Tập đã làm theo cách này: `d03-kaidan`, `hd02-pekopeko`. Xem để biết mức độ, đừng chép cảnh.

## 4. Ba series và lịch đăng

Mỗi ngày đăng **2 video**. Một series ngày nào cũng có; hai series còn lại xen kẽ nhau.

| Series (`format`) | Nhịp đăng | Cốt lõi | Người xem làm gì | Ví dụ |
|---|---|---|---|---|
| **Giải Mã Hán Tự** `giai-ma-han-tu` | **mỗi ngày** | Chữ Hán đọc âm Hán–Việt ra một nghĩa, tiếng Nhật dùng nghĩa khác | lưu, gửi cho bạn cùng học | `d01` 勉強 = “miễn cưỡng” |
| **Nói Như Người Nhật** `noi-nhu-nguoi-nhat` | ngày chẵn | Sách dạy một câu, người Nhật ngoài đời nói khác — Pô dùng câu sách và bị quê | comment kể chuyện quê của mình | `d02` あなた |
| **Gói Gọn Một Từ** `goi-gon-mot-tu` | ngày lẻ | Cả một tình huống, cảm giác hay thói quen đời thường (thường là “bệnh” của Pô) mà tiếng Nhật gói trong một từ | tag bạn | `d03` 三日坊主 |

* **Vì sao Giải Mã Hán Tự là series hằng ngày:** đây là góc chỉ người Việt mới có (không kênh tiếng Anh nào làm được), kho chữ gần như vô tận, và là loại nội dung người học hay lưu lại nhất. Đây là lựa chọn ban đầu, chưa có số liệu: sau khoảng 2 tuần, nếu series khác thắng rõ trong `metrics.csv` thì đổi `schedule.daily` trong `studio.config.json`.
* **Nhận diện:** tag góc trái mỗi video ghi tên series; mỗi series là một playlist TikTok cùng tên. Video **không** ghi “ngày mấy” (chủ kênh bỏ ngày 22/11) — số ngày chỉ còn là suất trong lịch đăng.
* **Giờ đăng** (`schedule.slots`): series xen kẽ **11:30**, series hằng ngày **19:30** (giờ Việt Nam). Cơ sở và cách kiểm lại ở §8.
* **Kiểm lịch:** `./scripts/studio plan` in ra từng ngày cần 2 tập nào, đã có tập nào, còn thiếu gì. Lint chặn tập đặt sai ngày (ví dụ “Nói Như Người Nhật” vào ngày lẻ).
* **Hỏi Đáp Cùng Pô** `hoi-dap-cung-po` (thêm 23/11, series đăng thêm, chưa có suất cố định — `schedule.extra`): Pô đố trắc nghiệm 2–3 câu, đếm ngược rồi lật đáp án kèm một câu giải thích/đùa, tối đa `series.hoi-dap-cung-po.maxDurationSec` giây. Trộn nhiều kiểu câu hỏi (bảng 9 kiểu trong `briefs/hoi-dap-cung-po-01.md`) để không tiêu kho từ bẫy của Giải Mã Hán Tự; câu bẫy Hán Việt chỉ dùng lại từ của tập đã đăng. Id: `hdNN-<từ khóa>`. Tập mẫu: `hd01-otona`.
* **Pô meme** (không dạy gì, chỉ một khoảnh khắc lười học) không còn là series cố định: để dành làm video thứ ba khi có trend.

## 5. Giọng văn của Pô (chuẩn do chủ kênh viết mẫu + chất Doraemon lồng tiếng)

Mẫu gốc: `giong-van/giong-van-cua-chu-kenh.md` (30 câu chủ kênh tự viết ngày 22/11/2026) và **`giong-van/giong-van-doraemon.md`** (chủ kênh duyệt 24/11/2026: pha nhịp nói, tiểu từ `nè / nha / đó nha / luôn á / thì ra` và cách giải thích như móc bảo bối từ 12 tập Doraemon lồng tiếng Việt, xưng **Pô / mình — cậu**). **Đọc cả hai file trước khi viết tập mới.** Tập chuẩn nền: `d19-muri`.

### Tám điều làm nên giọng Pô

1. **Câu đầy đủ, có chủ ngữ và từ nối.** Dùng “mà”, “thì”, “nhưng nếu”, “ai dè”, “nên”, “để” để dắt người nghe từ ý này sang ý kia. Một câu thoại thường 15–30 tiếng. Ngắn hơn cũng được nếu vẫn đủ nghĩa, nhưng không bao giờ gọt câu cho ngắn.
2. **Mỗi câu tự đứng được.** Nhắm mắt chỉ nghe vẫn hiểu: ai, ở đâu, chuyện gì. Không viết câu chỉ có nghĩa khi nhìn màn hình (“Bạn đáp vầy.”, “Tớ được bồi bổ à?”).
3. **Tiếng Nhật nằm ngay trong câu, nghĩa đi liền sau.** Dùng `{ja}` (AGENTS §2): “…thì bạn ý nói {ja}”, “…câu này: {ja}, nghĩa là ‘Không muốn học đâu’”.
4. **Pô nói chuyện thẳng với người xem và dạy thật.** “Pô dạy bạn câu này”, “Bạn có hay… không?”, “Nghe có quen không?”, “Lần sau vào quán, bạn chỉ cần nói câu này”.
5. **Giải thích cho ra nhẽ, có thứ mang về.** Nghĩa sát (“Dịch sát thì là…”), cấu tạo từ (“Từ này ghép từ hai ý…”), và một mẹo dùng được ngay (“bạn cứ thay にんじん bằng tên món đó”).
6. **Tình huống cụ thể, hợp lý.** Thực đơn quán Nhật, bạn cùng phòng, buổi học đầu tiên. Pô chỉ “đọc ra âm Hán Việt” khi Pô **nhìn thấy chữ** (thực đơn, biển, giấy, tin nhắn), không phải khi chỉ nghe.
7. **Hài nhẹ, nằm trọn trong một câu ở cuối ý.** “Còn Pô thì đã lỡ gọi rồi, nên đành ngồi ăn hết đĩa ‘nhân sâm’ này vậy.” Không có câu chốt cụt kiểu “Né cho chuẩn.”, “Lười mà vẫn lịch sự.”
8. **Câu kết là lý do thật kèm lời mời.** “Pô đã lưu chữ 人参 vào thẻ ôn trên langoo.org, để lần sau vào quán không gọi nhầm nữa.” / “Ghé vào để học cùng Pô nhé.”

### Cũ → mới (trích từ bản chủ kênh viết lại)

| Bản cũ (bị chê) | Chủ kênh viết lại |
|---|---|
| Tớ rủ mai đi ăn ramen. Bạn đáp vầy. | Một hôm Pô rủ bạn cùng phòng ở Nhật đi ăn thì bạn ý nói あしたは、ちょっと。 |
| Nghĩa đen là chất đống… đọc. | Từ này ghép từ hai ý: “chất đống để đó” và “đọc sách”. |
| Hôm nay thì hơi kẹt. Khỏi cần lý do. | Dịch sát thì là “hôm nay thì… hơi…”, nói lửng lơ vậy thôi, nhưng người Nhật nghe là hiểu ngay: hôm nay thì hơi kẹt rồi. |
| Tớ được bồi bổ à? | Thấy chữ 人参 trên thực đơn Nhật, bạn có nghĩ là nhân sâm không? Pô thì nghĩ vậy thật, và đã gọi ngay một đĩa. |
| Tớ gạt ra mép đĩa. Nhân sâm để dành. | Còn Pô thì đã lỡ gọi rồi, nên đành ngồi ăn hết đĩa “nhân sâm” này vậy. |

### Những thứ đã làm hỏng bản cũ — không làm lại

* Viết “như tin nhắn”, câu 5–10 tiếng, bỏ chủ ngữ và từ nối.
* Để chữ trên màn hình gánh dữ kiện, còn lời Pô chỉ là câu bình. Ngược lại mới đúng: **lời Pô tự kể đủ chuyện**, màn hình chỉ minh hoạ.
* Câu dẫn cụt chỉ để chờ giọng Nhật (“Bạn đáp vầy.”, “Chữ này nè.”).
* Câu chốt nén chữ, dấu ba chấm lửng lơ, chơi chữ không giải thích.
* Gò câu cho vừa thời lượng. Tập theo giọng này thường dài **45–60 giây**, vậy là bình thường.

### Quy tắc kỹ thuật vẫn giữ

* Nghĩa tiếng Việt hiện trên màn hình thì Pô **đọc lên nguyên văn**. Lint chặn nếu thiếu.
* Tô cam (`*…*`) đúng **một** cụm đắt nhất trong câu.
* Số, từ mượn, chữ Nhật mà giọng Việt phải đọc thì phiên âm trong `tts` (AGENTS §4).
* Câu kết có `langoo.org`. Chỉ nói tính năng **có thật** trên web.
* Cụm từ cấm nằm ở `studio.config.json → banned`.
* **Không làm hàng loạt trước khi chủ kênh đọc duyệt 2–3 kịch bản đầu bằng chữ.** Điểm do AI chấm không thay được người đọc.

---

## 6. Độ chính xác tiếng Nhật (uy tín của kênh)

* **Không nói quá để câu view.** “Đừng bao giờ nói さようなら” là sai; “sách dạy X, ngoài đời hay nói Y” là đúng. Trò đùa nằm ở phản ứng của Pô, không nằm ở việc bóp méo sự thật.
* **Comment ghim là nơi nói đủ sắc thái.** Video nói một ý; comment ghim bổ sung ngoại lệ (xem `d02`).
* **Hán–Việt chỉ dùng khi đó là từ tiếng Việt có thật** (“miễn cưỡng”, “đại trượng phu”). Không tự ghép âm Hán–Việt lạ tai.
* `ja.text` luôn viết bằng kana. Sau `studio verify`, clip nào bị đánh dấu ⚠ thì người phải nghe lại.
* Mỗi từ mới: tra lại nghĩa và cách đọc ở ít nhất một từ điển trước khi viết. Danh sách ở §10 là ý tưởng, **chưa phải dữ kiện đã kiểm**.

---

## 7. Kéo người xem về langoo.org

Người ta không rời TikTok vì một câu “miễn phí tại…”. Họ rời vì **có một thứ cụ thể đang chờ**.

* **Thứ đang chờ = bộ thẻ “Nhật ký Pô”**: một bộ flashcard công khai trên langoo.org chứa đúng những từ Pô đã học, cập nhật theo từng tập. Khi gắn được link bio, link trỏ thẳng vào bộ thẻ đó, không trỏ về trang chủ.
* Trong video: thẻ ở cảnh cuối hiện đúng từ vừa học với nhãn “Đã lưu vào thẻ ôn”; góc phải luôn có `langoo.org`.
* Trong comment ghim: nhắc tên bộ thẻ, không dán link (TikTok không cho bấm).
* **Link bio — điều kiện của TikTok:** tài khoản cá nhân chỉ gắn được link website khi có **≥1.000 follower**; tài khoản doanh nghiệp đã xác minh gắn được ngay nhưng cần giấy phép kinh doanh và chỉ dùng được thư viện nhạc thương mại. Langoo do 2 cá nhân làm, không phải công ty → dùng tài khoản cá nhân. Trước mốc 1.000: ghi `langoo.org` trong phần mô tả hồ sơ (chữ thường, chưa bấm được) và cảnh cuối video ghi “gõ vào trình duyệt” (`brand.ctaHint`). Qua mốc 1.000: gắn link có `?utm_source=tiktok`, đổi `brand.ctaHint` thành “link ở bio”.
* Trả lời comment hỏi nghĩa/cách dùng bằng **video trả lời** — mỗi câu hỏi là một tập mới miễn phí.

**Việc cần làm ở phía web** (ngoài phạm vi repo này, nhưng thiếu thì video kéo về cũng rơi):

- [ ] Trang bộ thẻ “Nhật ký Pô” xem được **không cần đăng nhập** (hiện `/collections` đang chặn bot và cần tài khoản).
- [ ] Pô xuất hiện trên trang đó (đã có sẵn `public/po/*.webm`) để người từ TikTok sang nhận ra đúng chỗ.
- [ ] Khi đủ 1.000 follower: gắn link bio có `?utm_source=tiktok` để đo được lượt ghé và lượt đăng ký từ kênh.

---

## 8. Đăng bài

* `out/<id>/post.md` có sẵn caption, hashtag, credit bắt buộc (VOICEVOX + nhạc CC BY) và comment ghim — dán nguyên khối.
* Ảnh bìa = frame 0. Chữ bìa lấy từ `post.coverText`.
* Đăng theo đúng thứ tự ngày và đúng suất trong `post.md` (2 video/ngày). Vì video không ghi số ngày, lỡ một ngày thì cứ đăng tiếp theo thứ tự.
* 30 phút đầu sau khi đăng: ghim comment, trả lời mọi comment bằng giọng của Pô.
* Lên lịch trước bằng TikTok Studio bản web (đặt lịch được tối đa 30 ngày) — luôn giữ sẵn ít nhất một tuần tập đã render.

### Giờ đăng và tần suất: dựa trên đâu

Kết luận ngắn: **giờ đăng ảnh hưởng rất ít; đăng đều quan trọng hơn; nội dung quan trọng nhất.** Vì vậy lịch chỉ cần “đúng lúc khán giả đang thức và rảnh”, không cần tối ưu từng giờ.

| Câu hỏi | Bằng chứng | Độ tin cậy |
|---|---|---|
| Giờ đăng có quan trọng không? | Layers (working paper 8/2026, 12,7 triệu video, so mỗi kênh với chính nó): giờ + thứ trong tuần giải thích **0,007%** chênh lệch hiệu quả; giờ tốt nhất và tệ nhất chỉ cách nhau 0,86 điểm phần trăm. Klug và cộng sự (ACM WebSci 2021, có bình duyệt, 300.617 video trending) thấy giờ đăng có liên quan tới việc lọt top 10% — nhưng dữ liệu không có múi giờ và chỉ 16 ngày. | Trung bình: hai nghiên cứu nghiêm túc nhất nghiêng về “ảnh hưởng nhỏ” |
| Giờ nào tốt nhất? | Buffer (7,1 triệu bài): tối 18–23h mạnh nhất, cuối tuần tốt. Sprout Social (307.000 tài khoản): thứ Ba–Năm 14–18h, cuối tuần **yếu** nhất. Hootsuite, RecurPost: lại khác. | Thấp: các nghiên cứu ngành mâu thuẫn nhau, mỗi bên chỉ đo khách hàng của mình |
| Người Việt xem lúc nào? | Báo cáo Nhu cầu Giải trí số 2024–2025 (Appota × SOI.Pro): cao điểm **19–23h**. TikTok Việt Nam (2019): cao điểm 18–20h cuối tuần. Giờ nghỉ trưa là giả định từ thói quen làm việc, chưa có số liệu. | Trung bình cho buổi tối, thấp cho buổi trưa |
| Đăng trước cao điểm bao lâu? | TikTok Creator Academy: đăng vào những ngày follower hoạt động nhiều, ở đỉnh hoặc **trước đỉnh tối đa 2 giờ** (dẫn qua hai nguồn độc lập; chưa mở được trang gốc). Biểu đồ Follower activity chỉ hiện khi có ≥100 follower. | Trung bình — là khuyến nghị của chính nền tảng |
| 2 video/ngày có nhiều quá không? | Buffer (11,4 triệu bài, 150.000 tài khoản, so mỗi kênh với chính nó): 11+ bài/tuần được **+34%** view mỗi bài so với 1 bài/tuần, nhờ nhiều cơ hội viral hơn. Virlo (804 tài khoản): 11–20 bài/tuần giữ nguyên view mỗi bài, chỉ tụt khi ≥21. PostEverywhere: 8–14 bài/tuần mỗi video kém ~15% nhưng tổng view tuần +36%. | Khá: nhiều nguồn cùng chiều — tổng view tăng, mỗi video có thể giảm nhẹ |

**Lịch đang dùng** (giờ Việt Nam, mọi ngày kể cả cuối tuần):

* **11:30** — series xen kẽ. Trước giờ nghỉ trưa; cách video tối 8 tiếng để hai video không giành nhau giờ vàng đầu tiên.
* **19:30** — Giải Mã Hán Tự. Đầu khung cao điểm 19–23h, đúng luật “trước đỉnh tối đa 2 giờ”.

Hai giờ này là **giả thuyết khởi đầu**, không phải đáp án. Kiểm lại như sau:

1. **Tuần 1–2:** giữ nguyên hai giờ trên, ghi `posted_at` và số liệu 24h/72h vào `metrics.csv`.
2. **Khi có ≥100 follower:** mở TikTok Studio → Analytics → Followers, xem giờ hoạt động (biểu đồ theo giờ địa phương), dời mỗi suất về đỉnh hoặc trước đỉnh tối đa 2 giờ.
3. **Thử giờ khác:** mỗi lần chỉ đổi một suất (ví dụ 19:30 → 21:00) trong 2 tuần, các yếu tố khác giữ nguyên. So **trung vị** view ở cùng mốc tuổi (24h), không so trung bình — một video viral sẽ làm lệch kết quả.
4. **Chênh lệch nhỏ thì thôi:** nếu hai giờ chênh không rõ, giờ không phải thứ đang kìm kênh. Dồn sức vào kịch bản.

Nguồn: [Layers 2026](https://layers.com/research/posting/paper/) · [Klug et al., WebSci 2021](https://doi.org/10.1145/3447535.3462512) · [Buffer — giờ đăng](https://buffer.com/resources/best-time-to-post-on-tiktok/) · [Buffer — tần suất](https://buffer.com/resources/how-often-should-you-post-on-tiktok/) · [So sánh Buffer/Sprout/Hootsuite/RecurPost](https://refract.social/guides/best-time-to-post-on-tiktok) · [Virlo](https://virlo.ai/data/how-often-should-you-post-on-tiktok) · [PostEverywhere](https://posteverywhere.ai/blog/how-often-to-post-on-social-media) · [Appota × SOI.Pro 2024–2025](https://vietnamfinance.vn/bao-cao-nhu-cau-giai-tri-so-viet-nam-2024-2025-d128168.html) · [TikTok Creator Academy — Analytics](https://www.tiktok.com/creator-academy/article/tool-analytics-intro) · [TikTok Creator Academy — lịch đăng bền vững](https://www.tiktok.com/creator-academy/en/article/building-a-sustainable-posting-routine)

---

## 9. Đọc số liệu

Điền `metrics.csv` ở mốc 24h và 72h. Chưa có dữ liệu kênh nên **không đặt ngưỡng tuyệt đối**: so mỗi tập với trung vị của các tập trước.

| Tín hiệu thấp hơn trung vị | Nghĩa là | Sửa ở đâu |
|---|---|---|
| Giữ 3 giây đầu | Hook chưa nói xong xung đột, lời lệch chữ, hoặc hình tĩnh | cảnh `hook` theo §3d |
| % xem trung bình | Giữa video có nhịp chết | xem `sheet.jpg`, cắt nhịp không lộ gì mới |
| Xem hết | Kết dài hoặc lộ mùi quảng cáo | câu CTA |
| Share / save | Ý không đủ “phải gửi cho ai đó” | chọn chủ đề, không phải kỹ thuật |
| Follow / lượt xem | Không ai tò mò ngày mai | lời nhá hàng (`teaser`) |
| Ghé bio / lượt xem | Không có lý do ghé web | §7 |

Mỗi lần chỉ đổi **một** biến rồi so tiếp (giờ đăng: xem cách thử ở §8). Thí nghiệm đáng làm sớm nhất: cùng một chủ đề, một bản ~20 giây (một ý) và một bản ~30 giây (hai lượt nội dung), so tỉ lệ xem hết.

---

## 10. Kho ý tưởng (chưa kiểm — tra lại trước khi viết)

**Giải Mã Hán Tự:** 大丈夫 (đại trượng phu → “ổn mà”) · 手紙 (thư; bên Trung là giấy vệ sinh) · 愛人 (ái nhân → nhân tình) · 怪我 (quái ngã → bị thương) · 床 (sàng → sàn nhà) · 娘 (nương → con gái) · 汽車 (khí xa → tàu hỏa) · 新聞 (tân văn → báo giấy) · 丈夫 (trượng phu → bền, chắc)

**Nói Như Người Nhật:** さようなら với bạn mới quen · 大丈夫です khi được mời thêm cơm · ちょっと… nghĩa là “không” · 結構です là đồng ý hay từ chối

**Gói Gọn Một Từ:** 別腹 (bụng riêng cho đồ ngọt) · 口寂しい (buồn mồm) · 積ん読 (mua sách để đó) · 二度寝 (ngủ nướng hiệp hai) · 寝落ち (ngủ gục giữa chừng) · 食い倒れ (ăn đến sạt nghiệp) · 木漏れ日 (nắng lọt qua kẽ lá) · 猫舌 (lưỡi mèo — sợ đồ nóng)

**Pô meme:** bảng Hiragana lần thứ 7 · “từ mai tớ học nghiêm túc” · streak 1 ngày
