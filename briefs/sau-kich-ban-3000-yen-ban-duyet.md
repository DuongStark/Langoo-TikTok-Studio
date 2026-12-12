# Sáu kịch bản “Pô & 3.000 yên” · Bản duyệt (29/11/2026)

Chưa dựng, chưa tạo giọng. Chủ kênh đọc duyệt lời trước (PLAYBOOK §5), duyệt xong mới viết `script.json`, tạo tranh bằng Codex và render.

## 1. Vì sao là một loạt 6 tập liền mạch

Vấn đề chủ kênh nêu: có người xem nhưng ít người theo dõi. Các tập hiện tại tập nào cũng trọn vẹn, xem xong là hết lý do quay lại. Loạt này cho người xem một câu hỏi chỉ trả lời được ở tập sau: **Pô còn 3.000 yên, có trụ được tới ngày lĩnh lương không?**

Đây là giả thuyết, `metrics.csv` chưa có số liệu để chứng minh. Đo bằng `new_follows / views` của 6 tập này so với các tập trước.

| Cơ chế | Nằm ở đâu trong tập |
|---|---|
| **Ví của Pô**, một con số chạy xuyên 6 tập | Nhãn ví góc trái trên từ cảnh hai; cuối tập số tiền quay như đồng hồ công-tơ từ số cũ về số mới |
| **Lý do theo dõi nói bằng lời Pô** (không dùng cụm cấm) | Câu kết mỗi tập: “cậu theo dõi xem Pô có trụ nổi không nha”, mỗi tập một lý do khác |
| **Kết treo** | Thẻ `TẬP SAU ▸` là tình huống cụ thể của tập kế, giấu phần bật mí; câu hook tập sau chính là câu đó |
| **Cá cược ở bình luận** | Comment ghim tập 1: “Cậu cược sau tập cuối Pô còn bao nhiêu yên?”; tập 6 ghim người đoán gần nhất |
| **Xem lẻ vẫn hiểu** | Mỗi tập tự nhắc số tiền còn lại trong một câu, dạy trọn một từ, không nhắc “ngày mấy” |

Sổ ví: 3.000 → 2.600 → 2.100 → 1.800 → 700 → 580 → 580.

| # | Id đề xuất | Từ | Kiểu tập | Thế giới hình | Ví sau tập |
|---|---|---|---|---|---|
| 1 | `sy01-otoshi` | お通し | Gói gọn một từ | Mặt bàn quán nhậu nhìn thẳng từ trên xuống | 2.600 |
| 2 | `sy02-anzan` | 暗算 | Giải mã Hán tự | Bảng tin khu chợ → tưởng tượng phim sát thủ → bảng đèn LED nháy số | 2.100 |
| 3 | `sy03-hangaku` | 半額 | Gói gọn một từ | Phim tài liệu “săn mồi” nhìn qua ống nhòm trong siêu thị | 1.800 |
| 4 | `sy04-zeikomi` | 税抜 / 税込 | Hỏi đáp (đoán số tiền) | Màn hình máy tự tính tiền | 700 |
| 5 | `sy05-gaman` | 我慢 | Giải mã Hán tự | Băng chuyền sushi chạy ngang khung | 580 |
| 6 | `sy06-ogori` | おごり | Nói như người Nhật | Vỉ nướng nhìn qua khói | 580 |

Cần chủ kênh chọn: (a) gom cả 6 vào một series mới `po-va-3000-yen` (tag “PÔ & 3.000 YÊN”, một playlist riêng, suất `schedule.extra`), hay (b) rải vào các series cũ. Tôi đề xuất (a): playlist đánh số 1–6 là thứ người xem bấm theo dõi để xem tiếp.

## 2. Điều kiện tiên quyết: hook motion trên 40%

QA đo: thu video về 54×96 xám, mỗi 0,2s đếm tỉ lệ điểm ảnh đổi quá 12 mức, lấy trung bình 2 giây đầu. Kỷ lục hiện tại: `hv01` 38,3% (mưa ô chữ), `hd03` 35,4% (máy quay đẩy + kéo). **Chưa tập nào qua 40%, và con số của 6 tập này chỉ biết được sau khi render.** Cách làm để đạt:

1. **Cả khung di chuyển từ frame 0 tới hết giây thứ hai**, không có 0,2s nào đứng yên: máy quay lia, xoay hoặc đẩy trên tranh nền có nhiều chi tiết tương phản. Mảng màu phẳng trượt đi thì máy không đếm, nên nền phải có vân (vân gỗ, kệ hàng, gạch, khói).
2. **Một lớp tiền cảnh to bay ngược chiều máy quay** (đĩa, nhãn dán, phi tiêu, khói, băng chuyền).
3. **Một lần đổi sáng toàn khung** đúng chữ xung đột (hóa đơn đỏ, đèn pin, chớp `ImpactFrame`).
4. Chữ hook và Pô vẫn hiện đủ ở frame 0 (làm bìa), neo theo khung nhìn, nền chạy phía sau.

Cách kiểm khi dựng: render riêng 0–2s (`--frames=0-60`), đo bằng đúng công thức của `studio qa`, dưới 40% thì sửa hook rồi mới render cả tập. Thêm ngưỡng `motionMinPct` riêng cho series này = 40 và cho QA **chặn** (tập cũ giữ ngưỡng cũ).

## 3. Hình: vẽ tranh, không vẽ khối bằng code

Chủ kênh đã chê đồ họa CSS (`hd03` bản đầu) và duyệt tranh gouache. Cả 6 tập dùng tranh vẽ tay tách lớp tạo bằng Codex (khóa style bằng `out/carousel-01-tu-choi-kheo/art/art-01.jpg` và tranh `hd03`), code chỉ lo máy quay, parallax, vật rơi, chữ. Danh sách tranh ghi ở cuối từng tập; tranh nền từ 1080×1920 trở lên, vật thể nền trong suốt.

Giọng: `po-f5` như `hd03`. Số tiền viết bằng chữ trong `tts`. Chỗ F5 đọc “Pô” thành “cô/bố” thì đổi sang “mình” khi tạo giọng.

---

## Tập 1 · `sy01-otoshi` · Chưa gọi món nào mà mất 400 yên

**Chuyện trong một câu.** Pô ăn sạch đĩa đậu tưởng quán tặng, tới lúc tính tiền mới biết đó là お通し.
**Ý hình.** Cả tập nhìn thẳng từ trần xuống mặt bàn gỗ: chỉ thấy hai tay Pô, đỉnh đầu Pô, đĩa, ly, hóa đơn. Tiền rời ví là đồng xu lăn thật trên mặt bàn.
**Chữ bìa.** CHƯA GỌI MÓN NÀO / MÀ PÔ **MẤT 400 YÊN** · Nhạc `po_ramen_lofi`.

| # | Pô nói | Hình | Tiếng |
|---|---|---|---|
| 1 hook | Chưa gọi món nào mà Pô *mất bốn trăm yên*! | Frame 0: máy quay đang rơi xoáy từ trần xuống mặt bàn (xoay 90° + đẩy), đĩa đậu trượt vào từ mép trên, hóa đơn đỏ trượt vào từ mép phải. Ở “mất bốn trăm yên”: bốn đồng 100 yên bật khỏi ví lăn chéo qua khung, cả bàn nháy đỏ một nhịp, hai tay Pô ôm đầu | `whoosh` → `impact`, xu lăn, ngắt nhạc |
| 2 | Mình chỉ còn đúng ba nghìn yên để sống tới ngày lĩnh lương, vậy mà vừa ngồi xuống quán nhậu đã thấy một đĩa đậu nhỏ được đặt ngay trước mặt. | Tua lại: bàn trống, ví mở lộ ba tờ 1.000 yên, nhãn `VÍ PÔ ¥3.000` bật lên góc trái. Một bàn tay người đặt đĩa đậu xuống, đĩa xoay nhẹ rồi dừng | `bell_shop`, `pop` |
| 3 | Pô tưởng quán tặng nên ăn sạch, ai dè lúc tính tiền, trên hóa đơn có thêm dòng này nè: {お通し}. | Tay Pô bốc lia lịa, vỏ đậu bay thành vòng cung ra mép bàn, đĩa trơ đáy. Hóa đơn giấy nhiệt chạy dọc từ trên xuống, máy quay bám theo, dừng ở dòng `お通し ¥400` khoanh đỏ | `slurp`, `type_key`, giọng Nhật おとおし |
| 4 | Thì ra đó là *món khai vị quán tự mang ra*, cậu không gọi thì vẫn bị tính tiền, coi như phí chỗ ngồi của quán nhậu Nhật đó nha. | Chữ お通し nhấc khỏi hóa đơn, đặt lên chính cái đĩa như nhãn tên; cái ghế Pô ngồi (nhìn từ trên) hiện giá `¥400` như thẻ treo. `MangaSfx gaan` | `jingle_reveal` |
| 5 | Nên lần sau vừa ngồi xuống, cậu chỉ cần hỏi trước câu này: {お通しは、いくらですか。}, nghĩa là *Món khai vị giá bao nhiêu ạ?* | Bàn dọn sạch, thực đơn mở ra, câu Nhật viết từng chữ lên tờ giấy lót ly theo giọng đọc, nghĩa hiện bên dưới đúng lúc Pô đọc | giọng Nhật おとおしは、いくらですか |
| 6 | Còn Pô thì lỡ ăn rồi, nên đành ngồi liếm sạch cái đĩa bốn trăm yên cho đỡ tiếc. | Đỉnh đầu Pô cúi sát đĩa, đĩa xoay tròn theo lưỡi, bóng loáng lên có tia `kira` | `jingle_que` |
| 7 kết | Mình lưu từ này vào thẻ ôn trên *langoo.org* rồi. Ví chỉ còn hai nghìn sáu, cậu theo dõi xem Pô có trụ nổi tới ngày lĩnh lương không nha. | Thẻ từ お通し · おとおし · món khai vị tính tiền. Số ví quay `3.000 → 2.600`. `TẬP SAU ▸ Tấm áp phích treo thưởng làm Pô bỏ chạy` | `jingle_langoo` |

**Hook đạt 40% bằng gì.** Máy quay rơi xoáy trên mặt bàn vân gỗ suốt 2s (cả khung đổi), đĩa và hóa đơn trượt ngược chiều, nháy đỏ toàn khung ở chữ xung đột.
**Tranh cần tạo.** Mặt bàn gỗ quán nhậu nhìn từ trên (rộng gấp 1,6 khung để xoay); đĩa đậu đầy / đĩa trống; ví mở; ba tờ 1.000 yên; đồng 100 yên (2 mặt); hóa đơn giấy nhiệt dài; tay Pô nhìn từ trên (3 dáng: bốc, ôm đầu, cầm đĩa); đỉnh đầu Pô; ly nước; thực đơn.
**Comment ghim.** お通し (Kansai hay gọi 突き出し) thường 300–500 yên một người, gần như là phí bàn của quán nhậu; quán ăn thường, quán ramen thì không có. Một số quán cho bỏ nếu hỏi trước, nhiều quán thì không. Cậu cược sau 6 tập Pô còn bao nhiêu yên?

---

## Tập 2 · `sy02-anzan` · Treo thưởng cho ai “ám toán” giỏi nhất

**Chuyện.** Pô đọc áp phích 暗算大会 thành “đại hội ám toán”, tưởng tuyển sát thủ; hóa ra là thi tính nhẩm.
**Ý hình.** Ba chất liệu nối nhau: bảng tin giấy dán chồng lớp → thế giới tưởng tượng đen trắng kiểu phim sát thủ (bóng đổ, phi tiêu) → phi tiêu vỡ ra thành con số trên bảng LED nháy.
**Chữ bìa.** TREO THƯỞNG CHO AI / **ÁM TOÁN** GIỎI NHẤT · Nhạc `po_sneaky_cat`.

| # | Pô nói | Hình | Tiếng |
|---|---|---|---|
| 1 hook | Người ta treo thưởng cho ai *ám toán* giỏi nhất! | Frame 0: máy quay lia nhanh dọc bức tường dán kín áp phích, một tấm 暗算大会 `賞金 5,000円` bị đập dán đè lên giữa khung. Ở “ám toán”: cả khung lật sang âm bản đen trắng, ba phi tiêu xoay bay chéo qua, Pô co rúm | `slap`, `swish_fast` ×3, ngắt nhạc |
| 2 | Đang đói tiền thì Pô thấy tấm áp phích này ở khu chợ: thưởng năm nghìn yên, kèm hai chữ Hán đọc là ám toán, làm mình tưởng người ta tuyển sát thủ luôn á. | Đèn pin quét trên áp phích: sáng tới đâu đọc được tới đó (`賞金 5,000円`, rồi 暗算). Nhãn `VÍ PÔ ¥2.600`. Bóng mấy người đi chợ sau lưng Pô kéo dài thành bóng ninja | `heartbeat` |
| 3 | Bác bán cá chỉ vào áp phích rồi đọc: {暗算}. | Một bàn tay đeo găng cao su cầm con cá chỉ vào chữ; hai chữ 暗算 phóng to kín khung, kana あんざん chạy dưới theo giọng | giọng Nhật nam あんざん |
| 4 | Thì ra trong tiếng Nhật, hai chữ này nghĩa là *tính nhẩm*: chữ đầu là âm thầm, chữ sau là tính toán, tức là tính ở trong đầu chứ không ám hại ai hết trơn. | Âm bản bật lại thành màu. Ba phi tiêu đang bay vỡ ra thành `3` `+` `8`; chữ 暗 chui vào đầu Pô (đầu Pô mở nắp), chữ 算 biến thành bàn tính gảy lách cách bên trong | `jingle_reveal`, `tick_wood` |
| 5 | Thấy thưởng to nên Pô nộp năm trăm yên phí tham gia, nhưng mà các con số cứ nháy nhanh quá trời, mình đếm bằng ngón chân cũng không kịp. | Đồng 500 yên rơi vào hộp. Bảng LED kín khung nháy số `47 · 82 · 19 · 65…` (mỗi số 6–8 frame, đổi màu dịu, không chớp trắng). Pô xòe chân đếm, số cuối cùng trôi tuột qua đầu | `clock_fast`, `glitch_zap` nhẹ |
| 6 | Nếu cậu cũng tính chậm như Pô thì cứ thú thật bằng câu này: {暗算は苦手です。}, nghĩa là *Tôi tính nhẩm kém lắm*. | Bảng LED chạy chữ câu Nhật từ phải sang như bảng ga tàu, dừng lại; nghĩa hiện trên tấm bìa Pô giơ lên | giọng Nhật あんざんはにがてです |
| 7 | Kết quả là Pô về bét, giải an ủi là một gói khăn giấy, vừa đủ để lau nước mắt. | Bục trao giải ba bậc, Pô đứng dưới đất cạnh bục, gói khăn giấy rơi trúng đầu, Pô rút một tờ chấm mắt | `sad_trombone` |
| 8 kết | Hai chữ này mình lưu vào thẻ ôn trên *langoo.org* rồi. Ví tụt xuống còn hai nghìn mốt, cậu theo dõi Pô để xem tối nay mình ăn gì nha. | Thẻ 暗算 · あんざん · tính nhẩm. Ví quay `2.600 → 2.100`. `TẬP SAU ▸ Pô rình một hộp cơm suốt hai tiếng đồng hồ` | `jingle_langoo` |

**Hook đạt 40%.** Lia dọc tường áp phích nhiều chữ (cả khung trượt) → lật âm bản toàn khung → phi tiêu to bay chéo.
**Tranh cần tạo.** Tường bảng tin khu chợ dài (cao gấp 2,5 khung); áp phích 暗算大会; phi tiêu; bóng ninja; bác bán cá (tay chỉ + cá); bảng LED; bục trao giải; gói khăn giấy; hộp thu phí.
**Comment ghim.** 暗 là tối, thầm; 算 là tính. 暗算 là tính nhẩm trong đầu, ở Nhật có cả môn フラッシュ暗算 (số nháy trên màn hình). “Ám toán” kiểu hại người thì tiếng Nhật không dùng hai chữ này. Cuộc thi trong tập là chuyện Pô kể cho vui.

---

## Tập 3 · `sy03-hangaku` · Rình một hộp cơm suốt hai tiếng

**Chuyện.** Pô nấp trong siêu thị chờ nhãn giảm giá dán đè từng lớp, tới 半額 mới ra tay.
**Ý hình.** Cả tập là phim tài liệu động vật: khung hình là ống nhòm hai mắt của Pô, có vạch ngắm và đồng hồ góc; “con mồi” là hộp cơm, “thợ săn” khác là các bác nội trợ chỉ thấy giỏ hàng.
**Chữ bìa.** PÔ RÌNH MỘT HỘP CƠM / SUỐT **HAI TIẾNG ĐỒNG HỒ** · Nhạc `po_comedy_bounce`.

| # | Pô nói | Hình | Tiếng |
|---|---|---|---|
| 1 hook | Pô rình một hộp cơm suốt *hai tiếng đồng hồ*! | Frame 0: khung ống nhòm đang lia vèo qua các kệ hàng đầy màu, giật dừng và zoom vào hộp cơm `¥600`; Pô lộ nửa mặt sau kệ mì ở mép dưới. Ở “hai tiếng đồng hồ”: đồng hồ góc khung tua 18:00 → 20:00, ánh đèn siêu thị đổi từ trắng sang vàng tối | `swish_fast`, `clock_fast` |
| 2 | Ví chỉ còn hai nghìn mốt nên Pô không dám mua hộp cơm sáu trăm yên, mình nấp sau kệ mì chờ anh nhân viên cầm cuộn nhãn dán đi ra. | Nhãn `VÍ PÔ ¥2.100`. Ống nhòm lia theo đôi giày và cuộn nhãn đỏ vàng của nhân viên; hai giỏ hàng của “đối thủ” nhích dần vào khung từ hai bên | tiếng bước chân tới gần |
| 3 | Sáu giờ, anh ấy dán nhãn đầu tiên: {2割引}, nghĩa là *giảm hai mươi phần trăm*, nhưng mà Pô vẫn nhịn. | Nhãn `2割引` đập lên hộp cơm, cận cảnh; giá quay `600 → 480`. Tay Pô thò ra rồi tay kia tự kéo lại | `slap`, giọng Nhật にわりびき |
| 4 | Đúng tám giờ, anh ấy dán đè lên cái nhãn mà cả siêu thị cùng chờ: {半額}. | Nhịp lặng nửa giây, ngắt nhạc. Nhãn 半額 đỏ rơi chậm rồi đập kín nửa khung hình, `ImpactFrame`, mọi giỏ hàng lao về tâm | `drumroll_hit`, giọng Nhật はんがく |
| 5 | Hai chữ này nghĩa là *nửa giá*: chữ đầu là một nửa, chữ sau là số tiền, nên hộp cơm sáu trăm chỉ còn ba trăm yên thôi. | Chữ 半 chém đôi bảng giá `¥600`, một nửa rơi mất; 額 biến thành bảng giá `¥300`. Giá quay `480 → 300` | `rip`, `jingle_reveal` |
| 6 | Chưa chắc món đó đã giảm thì cậu cứ cầm lên hỏi: {これ、半額ですか。}, nghĩa là *Cái này nửa giá hả anh?* | Ống nhòm hạ xuống, lần đầu thấy cảnh rộng không viền: Pô giơ hộp cơm lên, câu Nhật hiện trong bong bóng theo giọng | giọng Nhật これ、はんがくですか |
| 7 | Còn Pô thì giật được hộp cuối cùng, có điều là rình lâu quá nên cơm nguội ngắt mất tiêu. | Pô ôm hộp cơm chạy, mở nắp: không có khói, một bông tuyết nhỏ bay ra, `MangaSfx shiin` | `jingle_que` |
| 8 kết | Mình lưu hai chữ nửa giá vào thẻ ôn trên *langoo.org* rồi. Ví còn một nghìn tám, cậu theo dõi Pô nha, vì mai mình vào tiệm đồng giá một trăm yên. | Thẻ 半額 · はんがく · nửa giá. Ví quay `2.100 → 1.800`. `TẬP SAU ▸ Tiệm 100 yên, mua 10 món, sao Pô lại thiếu tiền?` | `jingle_langoo` |

**Hook đạt 40%.** Lia ngang qua kệ hàng nhiều màu (cả khung trượt nhanh) + viền ống nhòm rung + đổi sáng toàn khung khi tua đồng hồ.
**Tranh cần tạo.** Dãy kệ siêu thị dài ngang (rộng gấp 3 khung); quầy cơm hộp; hộp cơm (đóng / mở); ba loại nhãn `2割引` `3割引` `半額`; mặt nạ ống nhòm; giày + tay nhân viên cầm cuộn nhãn; giỏ hàng; Pô nấp sau kệ mì.
**Comment ghim.** 1割 là 10%, nên 2割引 là giảm 20%, 半額 là giảm một nửa. Giờ dán nhãn mỗi siêu thị một khác, thường là một hai tiếng trước giờ đóng cửa, không phải nơi nào cũng giảm tới 半額.

---

## Tập 4 · `sy04-zeikomi` · Tiệm 100 yên mà Pô thiếu tiền (tập đố)

**Chuyện.** Pô cầm đúng 1.000 yên mua 10 món “100 yên”, máy báo 1.100.
**Ý hình.** Người xem đứng ở chỗ Pô trước máy tự tính tiền: hàng chạy trên băng, tia quét đỏ, tổng tiền nhảy. Mỗi câu đố là một nhãn giá phóng to; đếm ngược là ba đồng xu lần lượt rơi vào khe.
**Chữ bìa.** TIỆM 100 YÊN / MÀ PÔ **THIẾU TIỀN** · Nhạc `po_quiz_tick`.

| # | Pô nói | Hình | Tiếng |
|---|---|---|---|
| 1 hook | Tiệm một trăm yên mà Pô *thiếu tiền*! | Frame 0: mười món hàng đang trôi nhanh trên băng chuyền kín khung, tia quét đỏ quét dọc qua lại, số tổng nhảy `100 · 200 · 300…`. Ở “thiếu tiền”: số nhảy vọt `1.100`, màn hình máy chuyển đỏ, tờ 1.000 yên trong tay Pô rũ xuống | `scan_beep` dồn, `buzzer_wrong`, ngắt nhạc |
| 2 | Mình cầm đúng một nghìn yên, nhặt đúng mười món, vậy mà máy vẫn kêu thiếu. Cậu đoán thử ba câu này xem có giữ ví giỏi hơn Pô không nha. | Nhãn `VÍ PÔ ¥1.800`. Mười món xếp hàng, mỗi món bật `¥100`; phép tính `10 × 100 = 1.000` bị gạch đỏ | `pop`, `record_scratch` |
| 3 hỏi 1 | Câu một, nhãn ghi một trăm yên, bên cạnh có hai chữ nhỏ: {税抜}. Pô phải trả một trăm, hay một trăm mười yên? | Kính lúp trượt trên nhãn giá, phóng to hai chữ 税抜. Hai lựa chọn là hai khay tiền: `¥100` / `¥110`. Xu rơi đếm ngược | giọng Nhật ぜいぬき, `tick` |
| 4 lật 1 | Là *một trăm mười yên*, vì hai chữ đó nghĩa là *chưa tính thuế*, ra quầy mới cộng thêm mười phần trăm. | Khay `¥110` sáng lên; chữ 抜 rút đồng 10 yên ra khỏi nhãn rồi đồng đó rơi lại vào hóa đơn ở quầy | `correct` |
| 5 hỏi 2 | Câu hai, nhãn ghi một trăm mười yên, kèm hai chữ này: {税込}. Ra quầy Pô trả một trăm mười, hay một trăm hai mươi mốt yên? | Nhãn thứ hai xoay vào; khay `¥110` / `¥121`; xu rơi đếm ngược | giọng Nhật ぜいこみ, `tick` |
| 6 lật 2 | Là *một trăm mười yên*, vì đây là giá *đã gồm thuế*, thấy hai chữ này là cậu yên tâm, ghi bao nhiêu trả bấy nhiêu. | Chữ 込 mở ra như cái túi, đồng 10 yên nằm sẵn bên trong; dấu tích vẽ tay | `correct` |
| 7 hỏi 3 | Câu cuối, ở cửa hàng tiện lợi, cùng một nắm cơm một trăm yên chưa thuế, Pô ngồi ăn luôn tại tiệm. Vậy là rẻ hơn, hay đắt hơn mang về? | Nắm cơm tách đôi đường đi: một mũi tên ra cửa, một mũi tên tới ghế ngồi; khay `RẺ HƠN` / `ĐẮT HƠN` | `tick` |
| 8 lật 3 | Là *đắt hơn*, vì ăn tại chỗ thuế mười phần trăm, còn *mang về* chỉ tám phần trăm thôi, cậu chỉ cần nói: {持ち帰りで。}. | Hai hóa đơn in song song `¥110` và `¥108`; Pô ôm nắm cơm chạy ra cửa, cửa tự động mở | `correct`, giọng Nhật もちかえりで |
| 9 | Ba câu cậu đúng được *mấy câu*? Ghi số vào bình luận cho Pô biết nha. | Ba đồng xu `1` `2` `3` xoay trên mặt quầy | `drumroll_hit` |
| 10 kết | Mình lưu cả ba từ này vào thẻ ôn trên *langoo.org* rồi. Trả xong một nghìn một, ví còn đúng bảy trăm yên, cậu theo dõi xem Pô nhịn được tới đâu nha. | Ba thẻ từ. Ví quay `1.800 → 700` (rơi mạnh nhất loạt, rung khung). `TẬP SAU ▸ Bạn thân dán lên trán Pô hai chữ “ngã mạn”` | `jingle_langoo` |

**Hook đạt 40%.** Băng chuyền kín khung chạy liên tục + tia quét đỏ + màn hình đổi đỏ toàn khung.
**Lưu ý độ dài.** 10 nhịp + 3 lần đếm ngược dễ chạm trần 59,5s; khi dựng đặt đếm ngược 2 giây và nhịp `tight` ở các câu lật, nếu vẫn vượt thì bỏ nhịp 9 (đưa câu hỏi vào comment ghim).
**Tranh cần tạo.** Quầy máy tự tính tiền; băng chuyền (lặp được); 10 món đồ lặt vặt; nhãn giá 税抜 / 税込; khay tiền; xu 10 và 100 yên; nắm cơm; cửa tự động + ghế ăn tại chỗ; hóa đơn.
**Comment ghim.** 税抜 (ぜいぬき) là giá chưa thuế, 税込 (ぜいこみ) là giá đã gồm thuế. Thuế tiêu dùng ở Nhật là 10%, riêng đồ ăn thức uống mang về là 8% (ăn tại chỗ 10%). Tiệm 100 yên thường ghi 100 yên chưa thuế, trả 110.

---

## Tập 5 · `sy05-gaman` · Bạn thân dán lên trán Pô hai chữ “ngã mạn”

**Chuyện.** Bạn Nhật viết 我慢 dán lên trán Pô ở quán sushi băng chuyền; Pô đọc ra “ngã mạn” nên giận, hóa ra là “ráng nhịn”.
**Ý hình.** Băng chuyền sushi chạy ngang khung suốt tập, không bao giờ dừng. Cơn thèm của Pô là một cái kim áp suất; mỗi đĩa chạy qua kim nhích lên, đọc がまん thì kim tụt.
**Chữ bìa.** BẠN THÂN DÁN LÊN TRÁN PÔ / HAI CHỮ **NGÃ MẠN** · Nhạc `po_sakura_cafe`.

| # | Pô nói | Hình | Tiếng |
|---|---|---|---|
| 1 hook | Bạn thân dán lên trán Pô hai chữ *ngã mạn*! | Frame 0: Pô to gần kín khung, sau lưng và trước mặt là hai làn băng chuyền chạy ngược chiều nhau đầy đĩa màu; một bàn tay đập tờ giấy 我慢 lên trán Pô, máy quay giật đẩy vào. Ở “ngã mạn”: tờ giấy rung, Pô phồng má đỏ mặt, khói giận xịt hai bên | `slap`, `anger_steam`, ngắt nhạc |
| 2 | Ví còn bảy trăm yên mà Pô vẫn theo bạn vào quán sushi băng chuyền, vừa ngồi xuống thì bạn ấy viết hai chữ Hán rồi dán thẳng lên trán mình. | Nhãn `VÍ PÔ ¥700`. Cận cảnh bút lông viết 我 rồi 慢 đúng thứ tự nét trên giấy; đĩa vẫn trôi phía sau, mỗi màu đĩa có thẻ giá nhỏ | tiếng bút lông |
| 3 | Hai chữ đó đọc âm Hán Việt là ngã mạn, tức là kiêu căng, nên Pô giận lắm, mình nghèo chứ có kiêu với ai đâu. | Trong đầu Pô: Pô đội vương miện giấy ngồi trên chồng đĩa, rồi chồng đĩa sụp vì ví lộn ngược rơi ra đúng bảy đồng xu | `boing`, xu rơi |
| 4 | Bạn ấy cười rồi chỉ vào tờ giấy, đọc chậm cho Pô nghe: {我慢}. | Ngón tay bạn chỉ; hai chữ trên trán Pô sáng từng chữ theo giọng, kana がまん trôi trên băng chuyền như ba cái đĩa | giọng Nhật nữ がまん |
| 5 | Thì ra trong tiếng Nhật, hai chữ này nghĩa là *ráng nhịn*, bạn ấy đang nhắc Pô nhịn bớt lại để giữ tiền đó nha. | Vương miện rơi. Kim áp suất “THÈM” bên cạnh Pô đang ở vạch đỏ, tờ giấy 我慢 thành cái van, kim tụt về xanh | `jingle_reveal`, tiếng xì hơi nhẹ |
| 6 | Mỗi lần đĩa cá hồi chạy ngang mà thấy thèm, cậu cứ tự nhủ như người Nhật: {我慢、我慢。}, nghĩa là *nhịn nào, nhịn nào*. | Đĩa cá hồi phóng to trôi sát ống kính, mắt Pô dán theo từ trái sang phải; tay Pô run thò ra, chữ 我慢 kéo tay lại hai lần theo hai tiếng đọc | giọng Nhật がまん、がまん |
| 7 | Pô nhịn được mười hai đĩa liền, tới đĩa thứ mười ba là trứng cuộn thì mình chịu thua, may mà đĩa đó chỉ có một trăm hai mươi yên. | Bộ đếm `1…12` nhảy theo từng đĩa trôi qua (tua nhanh), đĩa 13 vàng óng trôi chậm lại, kim vọt đỏ, tờ giấy trên trán bay mất, Pô ăn | `clock_fast`, `ding_idea`, `slurp` |
| 8 kết | Mình lưu hai chữ này vào thẻ ôn trên *langoo.org* rồi. Ví còn năm trăm tám, cậu theo dõi Pô nha, tập sau là biết mình có cháy túi hay không. | Thẻ 我慢 · がまん · ráng nhịn. Ví quay `700 → 580`. `TẬP CUỐI ▸ Hết tiền rồi mà Pô bị rủ đi ăn thịt nướng` | `jingle_langoo` |

**Hook đạt 40%.** Hai làn băng chuyền ngược chiều phủ trên và dưới khung chạy không nghỉ + máy quay giật đẩy vào mặt Pô + bàn tay to đập xuống.
**Tranh cần tạo.** Quán sushi băng chuyền (nền); băng chuyền lặp được; 8 loại đĩa sushi (màu đĩa khác nhau); tờ giấy 我慢 viết bút lông; bàn tay bạn (đập, chỉ, cầm bút); đồng hồ áp suất; vương miện giấy; chồng đĩa.
**Comment ghim.** 我慢 (がまん) là nhịn, chịu đựng: トイレを我慢する, 我慢できない. Gốc là từ nhà Phật giống “ngã mạn” của tiếng Việt, nhưng tiếng Nhật ngày nay gần như chỉ còn nghĩa “nhịn”.

---

## Tập 6 · `sy06-ogori` · Hết tiền rồi mà bị rủ đi ăn thịt nướng (tập cuối)

**Chuyện.** Pô chỉ dám uống nước lọc trong quán thịt nướng cho tới khi hiểu câu 今日は私のおごり.
**Ý hình.** Máy quay nằm ngay mặt vỉ nướng nhìn lên qua khói: khói che và mở cảnh, thịt đặt xuống là che ống kính, lật thịt là chuyển cảnh.
**Chữ bìa.** HẾT TIỀN RỒI MÀ PÔ / BỊ **RỦ ĐI ĂN THỊT NƯỚNG** · Nhạc `po_comedy_bounce` (đổi bản khác nếu nghe trùng tập 3).

| # | Pô nói | Hình | Tiếng |
|---|---|---|---|
| 1 hook | Hết tiền rồi mà Pô bị *rủ đi ăn thịt nướng*! | Frame 0: khói cuộn kín khung đang tan dần, lửa than hắt sáng cam chập chờn; ví của Pô mở ngược rũ xuống, một đồng xu rơi “keng” lên vỉ. Ở “thịt nướng”: miếng thịt to đập xuống sát ống kính, mỡ bắn, khung ửng cam, Pô nuốt nước bọt sau làn khói | `hot_sizzle`, `impact` nhẹ, ngắt nhạc |
| 2 | Trong ví chỉ còn năm trăm tám mươi yên, nên cả buổi Pô chỉ dám gọi đúng một ly nước lọc miễn phí, ngồi nhìn thịt của người ta xèo xèo trên vỉ. | Nhãn `VÍ PÔ ¥580`. Lấy nét qua ly nước: mặt Pô méo trong ly, phía sau đũa của bạn lật thịt liên tục; thực đơn trôi qua, giá nào lớn hơn 580 đều bị Pô gạch | `hot_sizzle`, `stomach_growl` |
| 3 | Thấy vậy bạn Pô đặt đũa xuống rồi nói một câu mà mình nghe không hiểu gì hết trơn: {今日は私のおごり。}. | Đôi đũa đặt xuống gác đũa, khói dạt ra hai bên như kéo rèm, câu Nhật hiện từng cụm trong khoảng trống theo giọng. Pô `think`, dấu hỏi bay lên theo khói | giọng Nhật nữ きょうはわたしのおごり |
| 4 | Thì ra câu đó nghĩa là *Hôm nay tớ bao*, người Nhật gói cả chuyện mời bạn một bữa vào đúng một từ ngắn: {おごり}. | Nhịp lặng ngắn rồi lửa bùng: chữ おごり cháy sáng trên than, hóa đơn bay sang phía bạn, ví Pô tự khép lại thở phào | `jingle_reveal`, giọng Nhật おごり |
| 5 | Hiểu ra một cái là Pô gọi liền ba đĩa thịt, hai bát cơm với một cây kem, ví thì vẫn nằm im không mất đồng nào. | Đĩa thịt trượt vào từ ba phía, từng miếng đập xuống vỉ che ống kính rồi lật lên (mỗi lần lật là một món mới); nhãn ví `¥580` đứng yên giữa cơn bão đồ ăn, có tia `kira` | `hot_sizzle` dồn, `level_up` |
| 6 | Được bao thì ăn xong cậu nhớ cảm ơn cho đàng hoàng bằng câu này nha: {ごちそうさまでした。}, nghĩa là *Cảm ơn vì bữa ăn*. | Vỉ trống, than tàn ấm; Pô `bow`, câu Nhật hiện trên làn khói mỏng cuối cùng | giọng Nhật ごちそうさまでした |
| 7 | Nhưng mà bạn ấy vỗ vai Pô rồi nói thêm: {次はポーのおごりね。}, nghĩa là *Lần sau tới lượt Pô bao nhé*. | Bàn tay vỗ vai, Pô đông cứng; cái ví `¥580` run bần bật, hóa đơn bữa nay hiện ra dài chạm đất | `vine_boom`, giọng Nhật つぎはポーのおごりね |
| 8 kết | Mình lưu từ này vào thẻ ôn trên *langoo.org* rồi. Pô sống sót với năm trăm tám mươi yên, cậu theo dõi nha, vì kỳ lương tới mình phải bao lại rồi đó. | Thẻ おごり · tớ bao. Dấu `SỐNG SÓT ✓ ¥580` đóng xuống. `MÙA SAU ▸ Pô lĩnh lương, và món nợ một bữa thịt nướng` | `jingle_langoo`, `confetti_pop` |

**Hook đạt 40%.** Khói cuộn kín khung + ánh lửa chập chờn làm đổi sáng toàn khung liên tục (biên độ dịu, không nháy gắt) + miếng thịt to đập sát ống kính.
**Tranh cần tạo.** Bàn thịt nướng nhìn từ mặt vỉ; vỉ + than (2 mức lửa); các lớp khói trong suốt (6–8 tấm để xoay vòng); miếng thịt sống / chín; đũa + gác đũa; ly nước; thực đơn; ví; bàn tay bạn; hóa đơn dài; kem.
**Comment ghim.** おごり là “bao”, động từ là おごる; người được bao nói ごちそうさまです với người trả tiền. Ở Nhật bạn bè đi ăn chia tiền (割り勘) vẫn là phổ biến nhất. Ai đoán trúng Pô còn 580 yên thì Pô ghim tên ở đây.

---

## 4. Thứ tự làm sau khi duyệt

1. Chủ kênh sửa lời, chốt (a)/(b) ở mục 1 và giọng (`po-f5`).
2. Tra lại từng câu Nhật với từ điển, viết `script.json`, chạy `studio lint`.
3. Tạo tranh bằng Codex theo danh sách từng tập, ghi prompt vào `briefs/`.
4. Dựng hook từng tập trước, đo 0–2s, đạt trên 40% mới dựng thân bài.
5. `studio all`, xem `sheet.jpg` + `frame0.jpg`, ghi Sổ sáng tạo và `NHAT-KY.md`.
