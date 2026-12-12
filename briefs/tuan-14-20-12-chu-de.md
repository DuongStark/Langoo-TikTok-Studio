# 20 video 14/12/2026 – 2/1/2027 · Bản 3: 10 tập dạy trực diện + 10 tập hoạt hình cài tiếng Nhật

Lập ngày 12/12/2026, chờ chủ kênh chọn. Bản 1 (nối series cũ) và bản 2 (20 tập dạy trực diện) đã được thay bằng bản này. Chưa viết `script.json`, chưa tạo giọng, chưa vẽ.

## Hướng (chủ kênh quyết 12/12)

* **20 tập mới, không nối series cũ nào.** Pô vẫn dẫn.
* **Mục tiêu chính là kéo người vào học trên langoo.org**, không còn là tim hay follow. Vẫn phải giữ chân người xem tới hết video.
* **Đang chuyển đổi, nên chia đôi:**
  * **10 tập dạy trực diện:** dạy thẳng, CTA chỉ đúng tính năng trên web.
  * **10 tập hoạt hình:** chuyện vui của Pô, tiếng Nhật cài vào như trước. Chọn những ý độc nhất.

## Langoo đang có gì (đọc từ mã trang langoo.org ngày 12/12)

Video chỉ được hứa những gì web có thật.

| Tính năng | Chỗ trên web | Cần tài khoản? |
|---|---|---|
| **Luyện thi JLPT N1–N5**, có phần nghe 聴解, tính giờ như phòng thi, chấm ước tính thang 180, có lời giải. **Luyện riêng từng dạng 問題** (ngẫu nhiên / câu mới / làm lại câu sai) | `/practice` | Trang công khai, vào phòng thi thì cần đăng nhập |
| **Tra từ Nhật–Việt** bằng gõ, nói hoặc *viết tay chữ Hán*. Có cách đọc, nghĩa, ví dụ có furigana, thứ tự nét, **Kanji Breakdown**, cấp JLPT. Tự nhận ra thể chia động từ | `/dictionary` | Không |
| **Sổ tay + flashcard lặp lại ngắt quãng**, bộ từ mẫu theo cấp JLPT, **Quiz AI** soạn đề từ sổ tay | `/collections`, `/library` | Có |
| Dịch câu kèm furigana · bôi đen tra trong PDF · nhập sổ từ từ Mazii/Anki/Quizlet · Trợ lý AI | `/translate`, `/pdf`, `/chat` | Một phần |

---

## Phần 1 · 10 tập dạy trực diện

Giữ 4 series để sau một tuần so được cửa nào kéo người vào web nhiều nhất. Mỗi series chỉ giữ những tập mạnh nhất.

**Luật chung:**
* Giây 0 đã có câu hỏi hoặc chữ Nhật trên hình. Dài 25–40 giây, một tập một ý.
* Pô làm thầy giáo, không làm nhân vật bị quê.
* Cuối tập có thẻ tổng kết gọn để bấm Lưu.
* CTA một câu, chỉ đúng mục trên web.
* Câu đố tự viết theo dạng đề, không chép đề JLPT thật.

| # | id | Series (tên tạm) | Dạy gì | Giữ chân bằng | CTA dẫn về |
|---|---|---|---|---|---|
| T1 | `jl01-ga-wa` | Bẫy Đề JLPT | だれ（　）来ましたか → **が**. Từ để hỏi làm chủ ngữ thì đi với が, câu trả lời cũng が | Câu hỏi ở giây 0, đếm ngược 3 giây, lật đáp án | `/practice`: làm thêm câu điền trợ từ đề N5 |
| T2 | `jl03-aku-akeru` | Bẫy Đề JLPT | ドアが（　）います → **開いて**. が đi với 開く (cửa tự mở), を đi với 開ける (ai đó mở) | Cánh cửa tự mở và bị mở, nhìn là thấy khác | `/practice`, đề N4 |
| T3 | `jl05-kureru` | Bẫy Đề JLPT | 友だちが私にプレゼントを（　）→ **くれました**. Cho mình: くれる · mình cho: あげる · mình nhận: もらう | Mũi tên quà bay theo ba hướng | `/practice`, đề N4 |
| T4 | `da01-atsui` | Một Âm Nhiều Chữ | あつい: 暑い (trời nóng) · 熱い (vật nóng) · 厚い (dày) | Đọc lên trước, người xem đoán chữ | `/dictionary`: gõ あつい ra đủ 3 chữ, lưu vào sổ tay |
| T5 | `da03-au` | Một Âm Nhiều Chữ | あう: 会う (gặp người) · 合う (vừa, hợp) · 遭う (gặp chuyện xui, chữ nâng cao) | Chữ thứ ba bất ngờ và buồn cười | `/dictionary` |
| T6 | `bo01-thuy` | Nhìn Bộ Đoán Chữ | 氵: 海 · 池 · 泳 · 洗 · 酒 (酒 có thêm 酉 là bình rượu) | Hiện bộ trước, người xem đoán nghĩa từng chữ | `/dictionary`: viết tay chữ, mở Kanji Breakdown |
| T7 | `bo05-tam` | Nhìn Bộ Đoán Chữ | 忄: 情 · 性 · 快 · 慣 · 忙 (mẹo nhớ: tim + 亡 mất = bận đến mất cả tâm trí) | Mẹo nhớ 忙 để cuối làm cú chốt | `/dictionary`, Kanji Breakdown |
| T8 | `ng02-chau` | Nghe Ra Không? | 〜てしまう → 〜ちゃう: 宿題、忘れちゃった | Phát tốc độ thật, đếm ngược, phát chậm tách từng mảnh | `/practice`: phần nghe 聴解 |
| T9 | `ng03-nakya` | Nghe Ra Không? | 〜なければ → 〜なきゃ: もう行かなきゃ | như T8 | `/practice`, 聴解 |
| T10 | `ng04-tte` | Nghe Ra Không? | 〜と言っていた → 〜って: 明日、休みだって | như T8 | `/practice`, 聴解 |

**Hình của từng series:**
* **Bẫy Đề:** tờ đề trắc nghiệm, ô tô chì, đồng hồ đếm ngược.
* **Một Âm Nhiều Chữ:** một âm đi qua lăng kính, tách thành nhiều chữ.
* **Nhìn Bộ:** bộ thủ là miếng ghép giữa khung, các mảnh khác bay tới ghép thành chữ theo đúng thứ tự nét.
* **Nghe Ra Không?:** sóng âm bị nén ở chỗ rút gọn, giãn ra thành dạng đầy đủ.

**Độ chính xác:**
* Mẹo nhớ thì nói là mẹo, không nói là nguồn gốc chữ.
* 遭う là chữ nâng cao, phải ghi rõ trên hình.
* Dạng rút gọn chỉ dùng với bạn bè, người thân, không dùng với sếp hay khách.
* VOICEVOX đọc dạng rút gọn có thể không tự nhiên, người phải nghe lại từng câu.

---

## Phần 2 · 10 tập hoạt hình cài tiếng Nhật

**Cách chọn:**
* Từ hoặc câu tiếng Nhật phải tự có chuyện để kể, và chưa tập nào làm.
* Có cái gì đó *xảy ra được trên hình*.
* Gắn với người xem: người đang học, đang ở Nhật, hoặc đúng mùa cuối năm.

**Luật chung:**
* Vẫn theo SANG-TAO.md: hook nói xong chuyện xui trong 2 giây, Pô là diễn viên, mỗi tập một thế giới hình riêng.
* Dài 30–45 giây.
* CTA nhẹ trong vai Pô, ví dụ: “Pô lưu từ này vào sổ tay trên langoo.org rồi, cậu tra thử xem còn mấy cách dùng nữa.”

Bốn ý đầu là những ý tôi thấy độc nhất. Cả bốn chơi đúng chỗ Pô là mèo, hoặc đúng chuyện người học tiếng Nhật đang gặp hằng ngày.

### H1 · `ph01-neko-kaburu` · 猫をかぶる: mèo đội lốt mèo
* **Hook:** “Ở Nhật người ta bảo Pô *đội lốt mèo*, mà Pô vốn là mèo thật mà!”
* **Tiếng Nhật:** 猫をかぶる (ねこをかぶる), nghĩa là giả hiền, giấu bản chất thật. Ví dụ: 彼女は猫をかぶっている.
* **Chuyện:** buổi phỏng vấn làm thêm, Pô đeo một cái mặt nạ mèo ngoan hiền lên trên mặt mèo thật. Cứ mỗi lần đói hay buồn ngủ, mặt nạ lại trượt ra, lộ cái mặt mèo lười tham ăn bên dưới.
* **Thế giới:** sân khấu kịch Noh bằng gỗ, mặt nạ treo đầy tường.
* **Vì sao độc:** thành ngữ về mèo, mà nhân vật chính lại là mèo. Kênh nào cũng có thể dạy câu này, nhưng chỉ Pô diễn được nó.

### H2 · `ph02-kusa` · 草: gõ “www” thì cỏ mọc
* **Hook:** “Pô gõ ba chữ *w* cho bạn Nhật, và cả màn hình mọc đầy cỏ.”
* **Tiếng Nhật:** w / www = cười (giống “haha”). Nhiều chữ w trông như một bãi cỏ, nên dân mạng Nhật gọi luôn là 草 (くさ, cỏ). 草生える = buồn cười quá.
* **Chuyện:** Pô càng cười, cỏ càng mọc kín khung chat, cuối cùng phải đẩy máy cắt cỏ đi dọn.
* **Thế giới:** bàn phím khổng lồ nhìn từ trên xuống, cỏ mọc lên giữa các phím.
* **Độ chính xác:** là tiếng lóng trên mạng, không dùng khi nói chuyện trang trọng.

### H3 · `ph03-kidoku-suru` · 既読スルー: “đã xem” rồi im luôn
* **Hook:** “Pô nhắn bạn Nhật, hiện chữ *既読*, rồi ba ngày không ai trả lời.”
* **Tiếng Nhật:** 既読 (きどく) là chữ “đã xem” hiện cạnh tin nhắn trên LINE. 既読スルー là xem rồi lờ đi. Ghép thêm 未読スルー (chưa đọc đã lờ) làm cú chốt.
* **Thế giới:** đài quan sát thiên văn. Pô ngồi ngóng qua kính viễn vọng, chữ 既読 lóe lên như một ngôi sao rồi tắt.
* **Vì sao độc:** ai dùng LINE với người Nhật cũng từng gặp. Hình không phải khung chat quen thuộc.

### H4 · `ph04-dotakyan` · ドタキャン + クリぼっち: Noel bị hủy kèo
* **Hook:** “Pô đặt gà rán cho hai người từ tháng 11, và người kia *hủy kèo* đúng đêm Noel.”
* **Tiếng Nhật:**
  * ドタキャン = hủy vào phút chót (rút từ 土壇場キャンセル).
  * クリぼっち = Noel một mình.
  * Chi tiết thật: ở Nhật đêm 24/12 là ngày của các cặp đôi. Gà KFC Giáng sinh thường phải đặt trước: năm nay nhận đặt từ 11/11 và giao từ 19 đến 25/12.
* **Thế giới:** Pô ngồi một mình trong quả cầu tuyết, trước một bàn hai ghế với xô gà hai phần. Ai đó lắc quả cầu, tuyết bay.
* **Cú kết:** Pô ăn hết cả hai phần, thế là vui.
* **Đăng:** gần Noel nhất có thể (20/12, hoặc dời sang 23/12).

### H5 · `ph05-kotatsumuri` · こたつむり: Pô hóa ốc sên
* **Tiếng Nhật:**
  * こたつ = bàn sưởi có chăn.
  * こたつむり = こたつ + かたつむり (ốc sên): người chui trong kotatsu không chịu ra.
  * みかん là món ăn kèm.
* **Chuyện:** chăn kotatsu biến thành vỏ ốc trên lưng Pô. Pô bò đi lấy quýt mà không chịu rời cái vỏ.
* **Thế giới:** cảnh cắt ngang từ gầm kotatsu, ánh đèn sưởi đỏ cam.

### H6 · `ph06-ikezu` · Kyoto khen mà đuổi
* **Hook:** “Cô hàng xóm Kyoto khen Pô *hiếu động ghê*, mà thật ra là đang chê ồn.”
* **Tiếng Nhật:** ba câu kiểu いけず:
  * 元気なお子さんやねえ (hiếu động ghê → ồn quá);
  * ええ時計してはりますなあ (đồng hồ đẹp ghê → nói lâu rồi đó);
  * ぶぶ漬けでもどうどす (mời ăn cơm chan trà → về đi).
  * Hiểu ý thì đáp: そろそろ失礼します.
* **Thế giới:** kính giải mã lọc đỏ. Nghĩa bề mặt in xanh trên tấm thiệp, đưa kính đỏ qua thì nghĩa thật hiện lên.
* **Độ chính xác:** đây là khuôn mẫu nổi tiếng hay đem ra đùa, không phải người Kyoto nào cũng vậy. Câu ぶぶ漬け nhiều người coi là truyền thuyết. Sắc thái để ở comment ghim.

### H7 · `ph07-nengajo` · Gửi thiệp Tết sớm, thiệp tới luôn trong năm
* **Hook:** “Pô gửi thiệp Tết từ giữa tháng 12, và thiệp tới tay bạn *ngay trong năm*.”
* **Tiếng Nhật:** 年賀状, あけましておめでとうございます, 今年もよろしくお願いします.
* **Chi tiết thật (Japan Post):** năm nay bưu điện chỉ nhận thiệp Tết từ 20/12. Bỏ thùng trước ngày đó thì thiệp bị giao như bưu thiếp thường. Bỏ thùng từ 20 tới 27/12 thì thiệp tới đúng mùng 1. Lịch này muộn hơn năm ngoái 5 ngày.
* **Thế giới:** góc nhìn từ trong lòng hòm thư đỏ, dấu bưu điện đập xuống.
* **Đăng:** 18–19/12 (phải trước ngày 20).

### H8 · `ph08-kamiza` · Tiệc tất niên, Pô ngồi ghế sếp
* **Hook:** “Tiệc tất niên công ty Nhật, Pô ngồi ngay ghế trong cùng, và cả bàn im bặt.”
* **Tiếng Nhật:** 忘年会 (tiệc tất niên), 上座 (かみざ, ghế xa cửa nhất, dành cho sếp), 下座 (しもざ, gần cửa, cho người mới), 乾杯 (cụng ly; để ly mình thấp hơn ly sếp).
* **Thế giới:** bàn cờ Shogi. Mỗi người là một quân cờ ghi chức vụ, và Pô ngồi đúng ô của quân vua.
* **Lưu ý:** không cổ vũ uống rượu. Có câu “không uống được thì cụng ly bằng nước ngọt”.

### H9 · `ph09-oshi` · 推し: Pô đu idol là… cái bánh cá
* **Hook:** “Pô tiêu hết tiền tháng này cho *推し* của mình, và 推し là một cái bánh cá nướng.”
* **Tiếng Nhật:** 推し (おし, người hay thứ mình mê nhất), 推し活 (đu idol, ủng hộ hết mình), 尊い (とうとい, quá đỉnh, dùng khi xúc động vì 推し).
* **Thế giới:** khán đài concert. Pô cầm quạt cổ vũ uchiwa và que đèn, trên sân khấu là chiếc taiyaki tỏa sáng.
* **Vì sao độc:** người học tiếng Nhật qua anime và idol gặp từ này hằng ngày. Đúng chất Pô ham ăn.

### H10 · `ph10-yoiotoshi` · Chúc mừng năm mới… quá sớm
* **Hook:** “Lần cuối gặp đồng nghiệp trước Tết, Pô chúc *あけましておめでとう*, và cả phòng bật cười.”
* **Tiếng Nhật:** trước Tết, lần cuối gặp nhau thì chúc よいお年を (chúc năm mới tốt lành). あけましておめでとう chỉ nói từ mùng 1 trở đi.
* **Thế giới:** đồng hồ cát khổng lồ chảy theo các ngày cuối năm. Câu chúc đúng hay sai tùy hạt cát đang ở nửa nào.
* **Đăng:** cuối tuần. Câu này dùng được ngay tuần sau.

**Ý dự phòng nếu chủ kênh muốn đổi:**
* 猫の額 (trán mèo = chỗ chật hẹp): phòng trọ Tokyo nhỏ bằng trán Pô.
* 猫舌 (lưỡi mèo, sợ đồ nóng) là ý hay nhưng đã làm ở `d01-nekojita`, nên không dùng lại.

---

## Lịch đăng (chủ kênh chốt 12/12: mỗi ngày 1 video lúc 11:30)

20 tập kéo dài 20 ngày, từ 14/12/2026 tới 2/1/2027. Dạy và hoạt hình xen kẽ từng ngày. Các tập có hạn ngày được đặt đúng chỗ:
* Thiệp Tết đăng 17/12, trước ngày bưu điện bắt đầu nhận (20/12).
* Tiệc tất niên đăng 19/12, giữa mùa 忘年会.
* Noel đăng 23/12, ngay trước đêm 24.
* よいお年を đăng 27/12, trước ngày làm việc cuối năm của nhiều công ty Nhật (thứ Hai 28/12).

| Ngày | Tập | Nhóm |
|---|---|---|
| T2 14/12 | T1 `jl01-ga-wa` · は/が | Dạy |
| T3 15/12 | H1 `ph01-neko-kaburu` · 猫をかぶる | Hoạt hình |
| T4 16/12 | T4 `da01-atsui` · あつい | Dạy |
| T5 17/12 | H7 `ph07-nengajo` · 年賀状 | Hoạt hình |
| T6 18/12 | T8 `ng02-chau` · ちゃう | Dạy |
| T7 19/12 | H8 `ph08-kamiza` · 上座 | Hoạt hình |
| CN 20/12 | T6 `bo01-thuy` · 氵 | Dạy |
| T2 21/12 | H5 `ph05-kotatsumuri` · こたつむり | Hoạt hình |
| T3 22/12 | T2 `jl03-aku-akeru` · 開く/開ける | Dạy |
| T4 23/12 | H4 `ph04-dotakyan` · ドタキャン/クリぼっち | Hoạt hình |
| T5 24/12 | T9 `ng03-nakya` · なきゃ | Dạy |
| T6 25/12 | H2 `ph02-kusa` · 草 | Hoạt hình |
| T7 26/12 | T5 `da03-au` · あう | Dạy |
| CN 27/12 | H10 `ph10-yoiotoshi` · よいお年を | Hoạt hình |
| T2 28/12 | T7 `bo05-tam` · 忄 | Dạy |
| T3 29/12 | H3 `ph03-kidoku-suru` · 既読スルー | Hoạt hình |
| T4 30/12 | T10 `ng04-tte` · って | Dạy |
| T5 31/12 | H6 `ph06-ikezu` · Kyoto いけず | Hoạt hình |
| T6 1/1 | T3 `jl05-kureru` · くれる/あげる (ví dụ có thể dùng お年玉) | Dạy |
| T7 2/1 | H9 `ph09-oshi` · 推し | Hoạt hình |

Thứ tự dựng: cần xong theo ngày đăng, ưu tiên 4 tập đầu và tập thiệp Tết. Tập thiệp Tết hết giá trị nếu không lên trước 20/12.

## Đo kết quả

* **So dạy với hoạt hình:** mỗi nhóm có bao nhiêu lượt ghé hồ sơ, tỉ lệ xem hết và lượt lưu. Thêm cột “nhóm” và “series” vào `metrics.csv`.
* **Việc phía web, ngoài repo này:** so lượt vào `/practice` và `/dictionary`, cùng số tài khoản đăng ký mới mỗi ngày, trước và trong tuần đăng.

## Việc cần chủ kênh quyết

1. Duyệt danh sách 10 + 10, hoặc đổi tập nào (có 1 ý dự phòng ở trên).
2. ~~Suất đăng~~: đã chốt 11:30 mỗi ngày 1 video.
3. Chọn 2–3 tập để viết kịch bản bằng chữ trước (PLAYBOOK §5). Gợi ý: H1 `ph01-neko-kaburu`, T1 `jl01-ga-wa`, H7 `ph07-nengajo` (phải đăng trước 20/12).

Duyệt xong mới đăng ký series trong `studio.config.json` và sửa PLAYBOOK theo hướng mới.

## Nguồn đã tra (12/12/2026)

* Japan Post, thiệp Tết 2027: https://www.post.japanpost.jp/question/140.html
* KFC Nhật, lịch Giáng sinh 2026: https://japan.kfc.co.jp/news_release/8191 · Nippon.com: https://www.nippon.com/en/articles/-/19532
* Kyoto いけず: https://kyotolove.kyoto/I0000565/ · https://mittun-zakki.com/kyoto-dialect-honne-tatemae/
* Nghi thức tiệc tất niên: https://bonenkai.keihinking.jp/shinjin · https://impression-management.jp/higuchi_06/
* クリぼっち: https://happymail.co.jp/happylife/questionnaire/alone-christmas/
* Tính năng langoo.org: đọc từ `sitemap.xml`, `robots.txt` và mã trang ngày 12/12.
