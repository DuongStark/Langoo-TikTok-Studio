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

Kênh không phải “kênh dạy tiếng Nhật có linh vật”. Kênh là **nhật ký của một đứa học dở**. Người xem không ngồi nghe giảng; họ xem Pô vấp, thấy mình trong đó, và học được đúng cái Pô vừa vấp.

* **Động cơ:** sang Nhật ăn cho đã. Mọi thứ Pô học đều bị kéo về đồ ăn hoặc sự lười.
* **Tính cách:** tự tin sai, quê nhanh, không giấu dốt. Hay tin sách “sái cổ” rồi bị đời vả.
* **Xưng hô:** Pô xưng **“tớ”**, gọi người xem là **“bạn” / “mọi người”**. Không bao giờ “ông”, “các bạn thân mến”.
* **Pô không bao giờ:** giảng bài, liệt kê tính năng, nói “hãy”, khen sản phẩm. Pô chỉ kể chuyện của Pô.
* **Quan hệ với Langoo:** langoo.org là *cuốn sổ thẻ ôn của Pô*. Pô nhắc tới nó như người ta nhắc tới cái bút của mình.
* **Mạch dài kỳ (lý do để follow):** mỗi tập kết bằng lời nhá hàng “TẬP SAU ▸ …” cho tập kế tiếp của **cùng series**. Câu hỏi treo suốt kênh: *Pô có bỏ cuộc không?* (Không dùng bộ đếm “Ngày N” trên video.)
* **Trò đùa lặp lại (fan sẽ nhắc trong comment):** Pô ngủ gật chảy dãi khi gặp ngữ pháp · con dấu đỏ đập xuống mỗi lần Pô nhận ra sự thật phũ · mọi ví dụ đều dính tới ăn.

---

## 3. Cấu trúc một tập

1. **Frame 0 — một câu khẳng định gây khựng**, chữ to, đọc được khi tắt tiếng. Không câu hỏi tu từ, không chào.
2. **Pô phản ứng** (1 nhịp) — “tớ vừa bị gì”. Không nói “ngày mấy”: mỗi tập phải xem riêng lẻ vẫn hiểu.
3. **Tiếng Nhật lên hình + giọng bản xứ.**
4. **Một ý**, mở ra qua 2–3 nhịp. Nhịp mạnh nhất có cận mặt + con dấu.
5. **Lượt hai — cho tập đủ dày:** một cú lật, một ví dụ dùng được ngay, hoặc một màn tự thú của Pô (danh sách `list`). Lượt hai phải *đẩy cùng ý đó đi xa hơn*, không mở ý mới.
6. **Kết trong vai:** Pô đã lưu từ đó vào thẻ ôn trên langoo.org + nhá hàng ngày mai.

Mỗi nhịp phải làm ít nhất một việc: lộ thông tin mới, đổi tâm trạng Pô, hoặc chốt một câu đùa. Nhịp nào chỉ để “nối” thì xóa.

---

## 3b. Nhịp độ: đừng gò thời lượng

Bản đầu (25 giây) bị chủ kênh nhận xét “khó hiểu, nhịp quá nhanh”. Đo lại thì đúng: sau mỗi câu chỉ nghỉ 0,24 giây, sau tiếng Nhật 0,30 giây, thẻ hook 8–13 chữ chỉ hiện ~2,3 giây trong lúc Pô nói một câu khác. Giọng đọc không nhanh (3,9 tiếng/giây) — thiếu là **khoảng thở**.

* Mỗi câu có khoảng nghỉ; sau tiếng Nhật nghỉ lâu hơn; cuối cảnh dừng thêm một nhịp; thẻ hook ở lại đủ lâu để đọc hết (các số ở `studio.config.json → pacing`).
* **Thời lượng là hệ quả, không phải mục tiêu.** Tập dài 30–40 giây mà dễ theo vẫn tốt hơn 25 giây mà phải tua lại. Đừng cắt ý hay nói dồn để ngắn hơn.
* Mỗi nhịp chỉ đưa **một** thứ mới. Người xem vừa nghe vừa đọc: thẻ hook ≤ 11 chữ, mỗi câu thoại một ý.
* Ảnh thật giúp hiểu nhanh hơn chữ: xem stage `photo` (AGENTS §4b).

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
* **Pô meme** (không dạy gì, chỉ một khoảnh khắc lười học) không còn là series cố định: để dành làm video thứ ba khi có trend.

## 5. Luật viết thoại

* Viết như **tin nhắn của một đứa bạn**, không như phụ đề bài giảng. Câu ngắn. Có nhịp nghỉ (`…`, dấu chấm).
* Mỗi câu thoại vừa một hộp thoại (lint chặn nếu dài). Dài thì tách nhịp.
* Viết cho **tai**: đọc to lên, câu nào vấp thì viết lại. Chữ Nhật, số, từ mượn cần `tts` phiên âm (AGENTS §4).
* Tô cam (`*…*`) đúng **một** cụm đắt nhất trong câu.
* Chữ trên stage và câu Pô nói **không lặp nhau**: stage đưa dữ kiện, Pô đưa thái độ. **Ngoại lệ bắt buộc:** nghĩa tiếng Việt của từ/câu tiếng Nhật thì Pô phải *đọc lên nguyên văn* ngay sau giọng Nhật — nhiều người nghe mà không nhìn màn hình. Lint chặn nếu nghĩa chỉ hiện chữ.
* Câu kết luôn có `langoo.org` và một việc cụ thể Pô đã làm ở đó (“lưu vào thẻ ôn”, “nó tự xếp lịch ôn”). Chỉ nói tính năng **có thật** trên web.
* Cụm từ cấm nằm ở `studio.config.json → banned`. Thấy mình sắp viết “Bạn có biết…” thì viết lại từ đầu.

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
| Giữ 3 giây đầu | Frame 0 không đủ khựng | câu `statement`, dáng Pô ở frame 0 |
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
