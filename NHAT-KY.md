# Nhật ký làm việc của studio

File này giúp phiên làm việc sau (người hoặc AI agent) biết **đã làm gì, đang dở gì, đã quyết định gì**.
Mỗi lần làm xong một video hoặc thay đổi gì trong studio (code, config, giọng, tài liệu, quy trình), phải **ghi thêm vào đây trước khi báo xong**.

Cách ghi:

* Cập nhật mục **Trạng thái hiện tại** sao cho luôn đúng với repo lúc này.
* Thêm một mục mới lên **đầu** phần Lịch sử: `### YYYY-MM-DD — tóm tắt`, rồi vài gạch đầu dòng: đã làm gì, vì sao, file/tập nào bị ảnh hưởng, cảnh báo ⚠ còn treo, việc còn lại.
* Quyết định của chủ kênh (chọn giọng, chê/duyệt kịch bản, đổi luật) thì ghi rõ là chủ kênh quyết định, kèm ngày.
* Luật lâu dài thì vẫn sửa trong `AGENTS.md` / `PLAYBOOK.md` / `studio.config.json`; ở đây chỉ ghi là đã đổi và trỏ tới chỗ đó.

---

## Trạng thái hiện tại

* **Hướng sáng tạo (chủ kênh duyệt 24/11):** video về sau phải động, nhiều hiệu ứng, sáng tạo theo nội dung từng tập, không theo khuôn. Làm theo `SANG-TAO.md`. Thân bài của `d03-kaidan`, `hd02-pekopeko` và mọi tập cũ vẫn là kiểu thẻ.
* Hai tập ngày 25/11 đã làm lại hook theo số liệu 2 giây đầu. `d03-kaidan` dài 46,8 giây, `hd02-pekopeko` dài 56,5 giây. MP4, ảnh bìa và nội dung đăng ở `out/`, đạt Verify và QA. Đã tải lên `gdrive:Langoo-TikTok-Videos/d03-kaidan/` và `hd02-pekopeko/` ngày 24/11 (`rclone check` khớp 3/3 file mỗi tập). Bản trước khi sửa (mp4, kịch bản, ảnh bìa) ở `out/ban-truoc-sua-hook/`. Còn chờ chủ kênh nghe ba tiếng động mới và duyệt lời.
* Tập mới mở bằng cảnh `hook` (PLAYBOOK §3d, AGENTS §2). Các tập `d04`–`d28` vẫn mở bằng thẻ `statement` cũ.
* Đã dọn `out/` theo yêu cầu của chủ kênh. Hai video mới nằm ở `out/hd02-pekopeko/` và `out/d03-kaidan/`. Các bản render tập chính và tư liệu đăng bài còn ở đường dẫn cũ.
* Đã dựng hai video cho ngày 25/11. Giải Mã Hán Tự #3 `d03-kaidan` và Hỏi Đáp Cùng Pô #2 `hd02-pekopeko` đều đạt Verify và QA, có MP4, ảnh bìa và nội dung đăng bài trong `out/`. Dự kiến quiz lúc 11:30 và Hán tự lúc 19:30, giờ Việt Nam.
* Chủ kênh yêu cầu mỗi video có lựa chọn sáng tạo phù hợp với tập. PLAYBOOK §3c và AGENTS §1 hướng dẫn cách chọn, triển khai và xem lại chi tiết đó khi dựng.
* Nhánh: `night-work`, đã commit và đẩy lên `origin/night-work` ngày 24/11 và gộp vào `main` (fast-forward) theo yêu cầu của chủ kênh. File `ElevenLabs_…mp3` ở gốc repo cố ý chưa đưa lên git.
* Đã có kịch bản + build cho `d01`–`d28` (2 tập/ngày), cùng ba tập v3 cũ `ep01`–`ep03`.
* Giọng Pô mặc định: VieNeu-TTS **Clone mẫu B** (`voice-refs/po-duong-B.wav`), chủ kênh chọn 23/11.
* Giọng văn mới (PLAYBOOK §5, mẫu `giong-van/giong-van-cua-chu-kenh.md`, tập chuẩn `d19-muri`). Hầu hết các tập `d02`–`d28` được viết theo giọng văn cũ, **chưa viết lại** theo giọng mới và chưa tạo lại bằng giọng Clone mẫu B.
* Đã viết lại/tạo lại theo giọng văn mới: `d01-benkyou` (render 23/11 12:34), `d19-muri` (render 23/11 01:06). `d05-ooya`, `d06-teinei`, `d07-kufuu` có sửa kịch bản/timeline nhưng mp4 trong `out/` vẫn là bản 22/11, **chưa render lại**.
* `d02-daijoubu` (Giải Mã Hán Tự #2) đã **dựng lại phần mở đầu** ngày 24/11 11:39 để tăng giữ chân 2 giây đầu (xem Lịch sử). MP4 mới 58,0 giây ở `out/d02-daijoubu/`, Verify và QA đạt. Đã ghi đè lên `gdrive:Langoo-TikTok-Videos/d02-daijoubu/` lúc 11:42 theo yêu cầu (`rclone check` khớp 3/3 file). Bản trong Buffer (12:00) phải do chủ kênh tự thay.
* `d03-kaidan` (Giải Mã Hán Tự #3) đã dựng lại theo giọng văn mới, nối lời nhá hàng của `d02-daijoubu`. Verify và QA đạt. Đã xem bảng khung hình và ảnh bìa.
* `d03-mikkabouzu` (Gói Gọn Một Từ) đã dựng lại theo góp ý của chủ kênh. Ảnh thật nằm trong khung minh họa, Pô lớn hơn, chuyển động có tăng giảm tốc. MP4 dài 43,9 giây, QA đạt. Bản MP4, ảnh bìa và nội dung đăng tại `out/d03-mikkabouzu/`. Đã tải đủ ba file lên `gdrive:Langoo-TikTok-Videos/d03-mikkabouzu/` theo yêu cầu.
* Đã đăng: video Giải Mã Hán Tự đầu tiên (chủ kênh báo 23/11; nhiều khả năng là `d01-benkyou`, chưa rõ giờ đăng, `metrics.csv` chưa điền).
* Series mới **Hỏi Đáp Cùng Pô** (`hoi-dap-cung-po`, series đăng thêm, chưa có giờ cố định): đã có stage `quiz`. Tập `hd01-otona` **đã render** (59.6s) và **đã up Drive** (`gdrive:Langoo-TikTok-Videos/hd01-otona/`), chờ chủ kênh đăng. Kiểu câu hỏi: `briefs/hoi-dap-cung-po-01.md`.
* PLAYBOOK §5: không làm hàng loạt trước khi chủ kênh đọc duyệt 2–3 kịch bản đầu.

## Lịch sử

### 2026-11-24 — tải `d03-kaidan`, `hd02-pekopeko` lên Drive và đẩy repo lên git

* Theo yêu cầu của chủ kênh: tải mp4, ảnh bìa, nội dung đăng của hai tập lên Drive, `rclone check` khớp 3/3 file mỗi tập. Commit toàn bộ việc từ phiên 22–24/11 lên nhánh `night-work` rồi đẩy lên `origin/night-work`. Sau đó gộp vào `main` (fast-forward) theo yêu cầu của chủ kênh.

### 2026-11-24 — lưu hướng sáng tạo thành `SANG-TAO.md`

* Chủ kênh khen hai tập mới và muốn các video sau động, nhiều hiệu ứng, đặc sắc như vậy, agent nào cũng làm được, nhưng không theo một khuôn mẫu. Viết `SANG-TAO.md` (prompt giao việc, cách tìm ý tưởng, điều phải giữ, tự chấm, Sổ sáng tạo) và trỏ tới nó từ `AGENTS.md`, `CLAUDE.md`, `.windsurfrules`, `.cursorrules`, `.clinerules`, `.github/copilot-instructions.md`, skill, `PLAYBOOK.md`, `README.md`, `briefs/review-checklist.md`.
* Code: tách `src/v4/kit.tsx` và `src/v4/sets/`; stage `hook` đã thử chạy ở giữa tập. Lint nhắc khi thiếu khối `creative`. Không render lại: khung thử của hai tập sau khi tách vẫn như cũ.

### 2026-11-24 — làm lại hook `d03-kaidan` và `hd02-pekopeko`

* Chủ kênh đưa số liệu: `d01` trên TikTok xem trung bình 8,5/53 giây, xem hết 2,66%, phần lớn dừng ở 0:02; trên YouTube 20,6% ở lại (ai ở lại thì xem 83%). `hd01` trên YouTube 36,6% ở lại và có 2 người đăng ký đầu tiên. Yêu cầu cải thiện hai tập, nhất là hook. Mới có 2 video nên xem là hướng để thử.
* Đo hai bản cũ: `d03` tới khoảng giây 5,5 mới nghe “giai đoạn”; `hd02` không có xung đột và 2 giây đầu tĩnh hơn cả `d01` (3,0% so với 5,4% điểm ảnh đổi mỗi 0,1 giây).
* `d03`: mở “Tớ lỡ tàu chỉ vì hai chữ này.”, cảnh ga có tàu chạy mất và biển 階段; nhãn “tầng”, “bậc” vẽ lên ảnh theo lời; sửa câu `duan` và `cta`. `hd02`: mở “Nghe câu này ở quán Nhật là tớ đứng hình”, Pô đóng băng; câu 1 đổi lời vì tiếng Nhật đã đọc ở hook; chữ đáp án và hai hóa đơn to hơn. Cả hai: chữ đáp án bật đúng lúc Pô đọc. Các lời này **khác bản duyệt** `briefs/hai-kich-ban-25-11-ban-duyet.md`.
* Code: stage `hook` (lúc đó ở `src/v4/hooks.tsx`, set `station`, `izakaya`), `cues` bám lời, `photo.marks`, quiz `roomy`/`kanaOnReveal`/`receipts`, lint và QA cho hook (`studio.config.json → hook`, chỉ cảnh báo). SFX `impact`, `train`, `freeze` tự tổng hợp bằng `scripts/make_hook_sfx.py`.
* Tạo lại 4 clip nghe chưa rõ (hook, `doan`, `cta` của d03; hook của hd02), chọn lượt Whisper nghe khớp 100%. Verify còn lệch nhẹ: “từng bậc”→“bật”, “cầu thang bộ”→“bổ”, “trên biển”→“tránh”, “tráng miệng”→“trắng”.
* Bài học: sửa clip mà giữ tên file thì phải xóa mục tương ứng trong `voice/heard.json`. Whisper treo hơn 2 giờ khi máy bận việc khác, nên chạy với `timeout` và `HF_HUB_OFFLINE=1`.
* Việc còn lại: đăng rồi so tỉ lệ ở lại với mốc 20,6% và 36,6% trước khi áp dụng cho các tập khác.

### 2026-11-24 — số liệu 24h đầu và dựng lại mở đầu `d02-daijoubu`

* Chủ kênh tải `Bao-cao-so-lieu-3-nen-tang-2026-11-24.pdf` lên Drive. d01 TikTok: xem TB 8,5s/53s, xem hết 2,66%, TikTok báo hầu hết người xem dừng ở 0:02. d01 YouTube: ở lại xem 20,6% nhưng người ở lại xem 83% video. hd01 YouTube: ở lại 36,6%, +2 sub. `metrics.csv` chưa điền.
* Phân tích 3 giây đầu của 6 tập: mọi tập mở bằng cùng một slide navy tĩnh (chỉ Pô nhún), hình đổi lần đầu ở giây 3,6–6,7; frame 0 có ~25 chữ (kicker + thẻ + hộp thoại mờ) và không có chữ Hán; câu nói 2 giây đầu chỉ là câu dẫn ("Hôm nay Pô mở sách…"). hd01 nói xung đột ngay trong 2 giây và thẻ trùng lời → ở lại gần gấp đôi d01 dù hình giống hệt. Kết luận: lời mở đầu và hình tĩnh/giống nhau đều kéo giữ chân xuống (mới 2 video, là giả thuyết để thử).
* Theo yêu cầu của chủ kênh, dựng lại cảnh mở `d02-daijoubu` trước suất 12:00: nền peach thay navy, bỏ kicker, thẻ `大丈夫 / “ĐẠI TRƯỢNG PHU” / làm tớ mất cơm?!`, câu đầu "Đại trượng phu làm tớ mất cơm!", con dấu MẤT CƠM ở 1,9s, nhịp cận mặt "Chuyện bắt đầu từ hôm tớ té giữa đường ở Nhật." ở 3,1s. Phần thân giữ nguyên. Lint, Verify, QA đạt; đã xem frame 0 và chuỗi khung 0–4s.
* ⚠ Whisper nghe câu đầu thành "Đại *trưởng* phu" (86%) và "Chuyến… tới té" (82%) — chủ kênh cần nghe lại trước khi đăng.
* Ghi đè MP4, ảnh bìa, `post.md` lên Drive theo yêu cầu của chủ kênh; `rclone check` khớp 3/3.
* Việc còn lại: áp mở đầu kiểu mới cho các tập sau (chưa sửa code: thẻ hook vẫn bị giữ tối thiểu ~3s ở nhịp đầu, con dấu đến sớm nhất ~1,9s; chip `langoo.org` vẫn hiện từ frame 0). So giữ chân 2s của d02 với d01/hd01.

### 2026-11-24 — dựng lại hai tập theo góp ý

* Chuyển lời thoại bản duyệt vào hai kịch bản. Tập 階段 cho hai chữ đổi chỗ theo giọng Nhật và giữ Local Forecast – Elevator. Quiz chuyển sang Lobby Time, hiện mức JLPT ở nhãn câu và minh họa hai hóa đơn khi lật đáp án cuối.
* Đã xem ảnh bìa, bảng khung hình và cảnh đổi chỗ trước, trong và sau chuyển động. Đã tăng cỡ số tiền, tách dòng bìa quiz và thu lại câu kết. Bản quiz đo được 56,0 giây sau khi lint ước lượng quá giới hạn. Verify cuối nhận đúng cả sáu đoạn tiếng Nhật và qua kiểm tra tên miền. Bản chép của máy còn lệch “từng bậc”, “cầu thang bộ” và “phần nấy”. Phần lời và nhạc cần đối chiếu bằng tai khi duyệt.

### 2026-11-24 — thêm nhãn JLPT vào bản duyệt quiz

* Theo yêu cầu của chủ kênh, đặt N4–N3, N3 và N4 cạnh số câu trên thẻ quiz. Nhãn chỉ hiển thị bằng chữ trên màn hình.

### 2026-11-24 — viết lại hai kịch bản để chủ kênh duyệt

* Chủ kênh góp ý đoạn tiếc hai hộp bánh lạc khỏi chuyện cầu thang. Thay bằng nhịp đảo 階段 thành 段階 và ví dụ về giai đoạn của một dự án.
* Chủ kênh giữ câu 2 của quiz và muốn câu 1, câu 3 khó hơn. Bản duyệt dùng câu hỏi của nhân viên lúc gọi món và câu xin tính riêng ở quầy. Lưu lời thoại và đáp án trong `briefs/hai-kich-ban-25-11-ban-duyet.md`.

### 2026-11-24 — dọn thư mục đầu ra

* Xóa 45 thư mục rỗng. Chuyển 7 thư mục thử nghiệm, log và một clip giọng trung gian vào Thùng rác hệ thống.
* Đối chiếu SHA-256 của MP4, ảnh bìa và `post.md` của hai tập mới trước và sau khi dọn. Cả sáu tệp đều khớp.

### 2026-11-24 — tải `d02-daijoubu` lên Drive

* Tải bản đã sửa chữ “tưởng”, ảnh bìa và nội dung đăng bài theo yêu cầu của chủ kênh. `rclone check` xác nhận cả ba file trên Drive khớp với bản trên máy.

### 2026-11-24 — dựng cặp Giải Mã Hán Tự và quiz cho ngày 25/11

* Chọn `d03-kaidan` để nối đoạn nhá hàng cuối tập 大丈夫. Giữ cảnh biển chỉ đường, lật nghĩa rồi chuyển sang ảnh bậc thang.
* Bản `d03-kaidan` dài 40,6 giây, đạt Verify và QA. Đã kiểm ảnh bìa và cảnh lật nghĩa trên bảng khung hình. Whisper nhận đúng cả hai câu tiếng Nhật. Bản chép tiếng Việt có lệch “Hán”, “bậc” và “bộ”, cần chủ kênh đối chiếu khi nghe.
* Viết `hd02-pekopeko` theo một bữa ăn của Pô. Ba câu hỏi là お腹ぺこぺこ, 売り切れ và おかわり. Tấm thẻ thực đơn tối màu nhấn lúc Pô gặp món bán hết, rồi con dấu “THÊM CƠM!” chốt câu cuối.
* Bản `hd02-pekopeko` dài 49,5 giây, đạt Verify và QA. Đã xem ảnh bìa, bảng khung hình và khung hiện con dấu. Whisper nhận đúng cả ba cụm tiếng Nhật, còn bản chép câu đầu lệch “đói meo, no căng” và câu kết lệch “tớ lưu”. Chủ kênh cần nghe đối chiếu trước khi đăng.

### 2026-11-24 — tải bản đã sửa của `d03-mikkabouzu` lên Drive

* Tải MP4, ảnh bìa và nội dung đăng bài lên `gdrive:Langoo-TikTok-Videos/d03-mikkabouzu/` theo yêu cầu của chủ kênh. `rclone check` xác nhận cả ba file khớp với bản trên máy.

### 2026-11-24 — đưa ảnh vào khung và tăng kích thước Pô trong `d03-mikkabouzu`

* Chủ kênh muốn ảnh làm thành phần minh họa, Pô lớn hơn và hiệu ứng mượt hơn. Dùng nền đồ họa, ảnh có khung với hòa mờ tại mốc thoại, Pô hiện rõ xuyên suốt. Hai cú slash kéo dài hơn và có tăng giảm tốc, chữ và dấu tích hiện dần.
* Lint, typecheck, Verify và QA đạt. Đã xem ảnh bìa, bảng khung hình cùng các mốc giữa hai cú slash trên MP4. Đoạn đứng hình dài nhất 2,8 giây. Bản chép Whisper vẫn lệch “mai học bù” ở câu chốt.

### 2026-11-24 — thử bố cục ảnh thật và meme cho `d03-mikkabouzu`

* Chủ kênh chọn thử bố cục mới cho tập 三日坊主. Dùng ba ảnh CC0 có nguồn trong `media.json`, meme từ biểu cảm của Pô, phụ đề trên ảnh và thẻ chữ trên nền giấy. Hai cú slash bám mốc lời thoại, nhạc Study and Relax ngắt ở cú chốt “HẸN MAI”.
* Tập bật bố cục qua `photoMeme`; các mốc hình và âm thanh lấy từ `edits` của nhịp. Lint, typecheck, Verify và QA đạt. MP4 1080 × 1920, 30 fps, −14,1 LUFS. Đã xem ảnh bìa, bảng khung hình cuối và khung giữa mỗi cú slash. Whisper chép “mai học bù” thành “mai học buồn” trong nhịp chốt, nên câu này cần đối chiếu bằng tai khi duyệt.

### 2026-11-24 — bổ sung nghĩa gốc của 三日坊主

* Theo góp ý của chủ kênh, Pô giải thích “nhà sư ba ngày” ở nhịp tách chữ, rồi bật “cả thèm chóng chán” ở nhịp kế. Đồng bộ thẻ ôn, caption và bình luận ghim. Lint đạt.

### 2026-11-23 — viết lại `d03-mikkabouzu` cho Gói Gọn Một Từ

* Chủ kênh muốn giữ kịch bản Kaidan đã lưu và lên thêm một tập thuộc series khác. Chọn suất xen kẽ Gói Gọn Một Từ, dùng chuyện Pô mua sổ học tiếng Nhật rồi bỏ dở để giải nghĩa 三日坊主.
* Dùng bảng kế hoạch bật từng mục để chốt trò đùa “chọn sổ, chọn bút đều xong, học tiếp thì hẹn mai”. Lint đạt, bản chữ chưa dựng lại.

### 2026-11-23 — viết lại kịch bản `d03-kaidan`

* Pô gặp biển 階段 ở ga khi thang máy hỏng, học nghĩa “cầu thang” rồi chỉ cách dùng câu 階段で行こう。. Cắt từ tấm biển có mũi tên sang ảnh minh họa bậc thang đúng lúc lật nghĩa. Tập sau nối sang chuyện hát khuya và mảnh giấy của hàng xóm.
* `studio lint d03-kaidan` đạt. Bàn giao kịch bản để đọc duyệt.

### 2026-11-23 — sửa phát âm “tưởng” ở đầu `d02-daijoubu`

* Theo góp ý của chủ kênh, thu lại đoạn chứa “tưởng” bằng VieNeu Clone B và ghép ở hai chỗ ngắt tự nhiên trong câu mở. Giữ kịch bản, cụm “Tớ té giữa đường” và câu “Tối đó…” từ bản gốc.
* Whisper chép khớp 100% câu mở. MP4 dài 58,7 giây, QA đạt, đã xem ảnh bìa và bảng khung hình.

### 2026-11-23 — dựng Giải Mã Hán Tự #2 `d02-daijoubu`

* Dựng lời thoại đã chốt bằng VieNeu Clone B và VOICEVOX, tách câu xin thêm cơm thành thẻ ví dụ riêng, chèn minh họa chén cơm trống và hộp bánh tạo bằng ImageGen. Pô nhắc Langoo rồi nhá hàng tấm biển “giai đoạn” của tập 階段.
* Tạo lại hai clip tiếng Việt ở nhịp giải âm Hán–Việt và nhịp dịch câu xin thêm cơm. Verify cuối đạt, cả ba câu tiếng Nhật khớp. Whisper vẫn chép “đại trưởng phu” ở câu giải âm dù câu mở được nhận đúng “đại trượng phu”.
* MP4 cuối 58,7 giây, 1080 × 1920, 30 fps, −14,1 LUFS. QA đạt, đã xem `sheet.jpg` và `frame0.jpg`. Có `post.md`, video đang ở máy local.

### 2026-11-23 — mở cách thể hiện cho từng video

* Chủ kênh yêu cầu mỗi video có thêm lựa chọn sáng tạo, có thể là nền, hiệu ứng, nhạc, chuyển cảnh, meme hoặc ảnh minh họa. Đổi PLAYBOOK §3 thành khung gợi ý và thêm §3c; cập nhật AGENTS và skill trong repo để đưa lựa chọn sáng tạo vào bước lên kịch bản và kiểm bản dựng.

### 2026-11-23 — viết rõ lời nhá hàng 階段

* Chủ kênh thấy câu “đi bằng giai đoạn” khó hiểu. Đổi sang tình huống nhìn thấy hai chữ Hán trên biển chỉ đường ở Nhật và đồng bộ chữ nhá hàng. `studio lint d02-daijoubu` đạt.

### 2026-11-23 — thêm lời nhá hàng cuối `d02-daijoubu`

* Theo góp ý của chủ kênh, Pô nhắc Langoo rồi gợi chuyện thang máy hỏng và cách đi bằng “giai đoạn” trong `d03-kaidan`. `studio lint d02-daijoubu` đạt.

### 2026-11-23 — sửa câu mở và cảnh mời cơm của `d02-daijoubu`

* Chủ kênh góp ý cảnh mở thiếu thông tin để giữ người xem và cảnh ăn cơm chưa cho biết vì sao Pô đáp 大丈夫です. Đã đưa chuyện hụt cơm vào câu mở và nối nghĩa “ổn, không sao” Pô vừa học với suy nghĩ “thêm một chén cũng ổn”.
* `studio lint d02-daijoubu` đạt. Bàn giao bản chữ để đọc lại.

### 2026-11-23 — viết lại kịch bản Giải Mã Hán Tự `d02-daijoubu`

* Theo lời nhá hàng cuối `d01-benkyou`, viết lại `episodes/d02-daijoubu/script.json`: Pô té giữa đường, tra chữ 大丈夫, rồi lỡ từ chối thêm cơm. Chốt cách nhận lời bằng はい、お願いします。
* `studio lint d02-daijoubu` đạt. Trạng thái bàn giao: kịch bản để đọc duyệt.

### 2026-11-23 — dựng hd01-otona (Hỏi Đáp Cùng Pô #01) + stage quiz

* Đã up Drive theo yêu cầu: `gdrive:Langoo-TikTok-Videos/hd01-otona/` (mp4, `-post.md`, `-cover.jpg`, cùng cách đặt tên với `d01-benkyou/`). Up bằng `rclone`; remote `gdrive` đang dùng client_id chung của rclone, Google sẽ ngừng hỗ trợ trong 2026 → cần tạo client_id riêng.
* Chủ kênh duyệt kịch bản → dựng `hd01-otona`: 3 câu 大人 · いらっしゃいませ · ゴロゴロ, 59.6s, -14.0 LUFS, QA đạt. File: `out/hd01-otona/hd01-otona.mp4`, `post.md`.
* Code mới: stage `quiz` (`src/v4/stages.tsx`: thẻ câu hỏi, đáp án A/B/C trượt vào, đồng hồ đếm ngược, đáp án đúng sáng xanh + pháo giấy, sai mờ + dấu ✗); trường `countdown` của nhịp (`scripts/studio.py → plan`, tick mỗi giây, tiếng `correct` khi lật); `langoo.props.words` để thẻ cuối hiện nhiều từ; `schedule.extra` cho series không có suất cố định; `series.<id>.maxDurationSec` (quiz ≤ 60s). Lint giờ chỉ **cảnh báo** khi thời lượng ước lượng lố (ước lượng dài hơn thật ~10%), build mới chặn bằng giọng thật.
* Lint mới cho quiz: phải có `countdown`, có nhịp `show: ["answer"]`, và Pô phải đọc nguyên văn đáp án đúng.
* Bài học: muốn dưới 60s với 3 câu + 3×3s đếm ngược thì phần nói chỉ còn ~150 tiếng; phải cắt câu vài lần (bản cuối ngắn hơn bản duyệt chữ, ý giữ nguyên). Câu hỏi để đáp án đầu “nằm ườn” ngắn, câu lật mới đọc đủ.
* Giọng clone đọc “Pô” thành “cô/bố” ở a1, a2, a3 → đổi sang “tớ”. ⚠ Whisper nghe “nằm ườn” thành “nằm ương/Nam Ương” (q3-2, a3) — cần người nghe lại.
* Bố cục: bản đầu đáp án C đè lên mũ Pô, chữ いらっしゃいませ！ tràn thẻ, cận mặt ở a3 che đáp án → thu gọn khoảng cách, cỡ chữ theo độ dài, bỏ `zoom` ở nhịp lật đáp án.

### 2026-11-23 — Hỏi Đáp Cùng Pô: mở rộng kiểu câu hỏi

* Chủ kênh lo hết từ cho Giải Mã Hán Tự → quyết định quiz **mở rộng kiểu câu hỏi**, không chỉ đố bẫy Hán Việt. Bẫy Hán Việt trong quiz chỉ dùng lại từ của tập đã đăng (ôn tập).
* Lưu ý: trong 28 tập Giải Mã Hán Tự đã viết có vài từ bẫy yếu (家族, 学生, 写真, 試験, 情報), dấu hiệu kho từ bẫy mạnh không lớn. Chưa lập danh sách đã tra.
* Viết lại kịch bản #01: bỏ 怪我/床/愛人 (trả về kho Giải Mã Hán Tự), thay bằng 大人 (chữ ngoài đời) · いらっしゃいませ (tình huống) · ゴロゴロ (tượng thanh, cú lật mèo kêu gừ gừ). Thêm bảng 9 kiểu câu hỏi trong cùng file.

### 2026-11-23 — kịch bản Hỏi Đáp Cùng Pô #01

* Chủ kênh đã đăng video Giải Mã Hán Tự đầu tiên. Muốn làm series mới “Hỏi Đáp Cùng Pô”: trắc nghiệm 2–3 câu, có giải thích, dưới 60 giây; hiệu ứng/chuyển cảnh mượt và **tự do, không gò vào khung cố định**.
* Viết kịch bản chữ #01 “Đọc Hán Việt là sai cả 3 câu” (怪我 · 床 · 愛人, thêm 恋人 ở đáp án cuối) → `briefs/hoi-dap-cung-po-01.md`. Ước lượng 55–60 giây.
* Việc còn lại: chủ kênh duyệt chữ → làm stage `quiz` (thẻ hỏi, 3 đáp án, đếm ngược, lật đáp án) + series mới trong `studio.config.json` → `script.json` → `studio all`.

### 2026-11-23 — tạo file nhật ký này

* Chủ kênh yêu cầu: từ giờ làm xong một video hay thay đổi gì thì ghi vào md cho các phiên khác biết. Đã tạo `NHAT-KY.md` và thêm luật này vào `AGENTS.md` §1, `CLAUDE.md`, `.windsurfrules`, `.agents/skills/langoo-tiktok-studio/SKILL.md`.
* Hai mục dưới được dựng lại từ `git log` và `git diff` lúc tạo file, không phải ghi tại thời điểm làm, nên có thể thiếu chi tiết.

### 2026-11-22 → 23 — giọng văn mới, giọng clone, thoại chen tiếng Nhật (chưa commit)

* Chủ kênh chê bản cũ “cụt ngủn, khó hiểu” và tự viết lại 30 câu mẫu → `giong-van/giong-van-cua-chu-kenh.md`; PLAYBOOK §2, §3, §5 viết lại theo giọng đó (câu đầy đủ, nhắm mắt nghe vẫn hiểu, Pô dạy thật kiểu bạn bè, tập 45–60 giây).
* Thêm cú pháp `{ja}` trong `say`: giọng Nhật chen giữa câu (AGENTS §2). Hộp thoại chỉ hiện cụm đang đọc (`studio.config.json → dialog`). Code: `scripts/studio.py`, `src/v4/PoDiary.tsx`, `stages.tsx`, `types.ts`.
* Đổi giọng mặc định từ Đoan Trang sang Clone mẫu B (chủ kênh chọn 23/11 khi nghe `d01-benkyou`). ⚠ Giọng này hay đọc “Pô” thành “cô” → dùng “tớ” ở câu có “cô giáo” và câu CTA (AGENTS §4).
* Tập bị ảnh hưởng: `d01-benkyou`, `d19-muri` (đã render lại), `d05-ooya`, `d06-teinei`, `d07-kufuu` (sửa nhưng chưa render lại); `d19-muri-clone` là bản thử giọng clone.
* File lạ chưa xử lý ở gốc repo: `ElevenLabs_2026-11-22T16_45_11_Duong_gen_s50_sim75_v4.mp3` (chưa track).

### 2026-11-22 — chạy đêm d08–d28 (đã commit, PR #1)

* Viết kịch bản, cross-review 3 vòng, build voice/timeline/audio cho `d08`–`d28` (`briefs/review-checklist.md`).
* Bỏ bộ đếm “Ngày N” trên video, giãn nhịp thoại, thêm stage `photo`.
* Sửa CTA ở các tập Whisper nghe dính “ôn langoo.org”; thử tạo lại giọng cho các câu verify lỗi.
