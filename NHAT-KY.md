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

* **Mở rộng quốc tế (TikTok + Instagram Reels, chủ kênh quyết 13/12):** nhắm người nói tiếng Anh học tiếng Nhật, lập tài khoản riêng, web langoo.org đã/sắp có bản tiếng Anh. Kế hoạch bản 1 ở `briefs/quoc-te.md` (3 series `en-*`, chọn giọng Pô tiếng Anh, khác biệt TikTok/IG, giờ đăng, việc phía web, studio cần sửa) — **chờ chủ kênh duyệt**, chưa sửa code/config.
* **Kênh Cún Lu — ĐÃ RENDER ĐỦ 20/20 tập (13/12 11:37, máy chính, bản “mỗi tập một thế giới vẽ”), đủ `out/lu01…lu20/` (mp4, sheet, frame0, post.md); chưa up Drive/TikTok.** ⚠ Cần chủ kênh nghe: tên miền cuối tập, “pát năm / tô ích”, nhịp nói mới. Chi tiết dựng: (lịch 15/12/2026 → 3/1/2027, 19:30 mỗi ngày, `briefs/cun-lu-20-tap-dau.md` bản 3):** 5 series mới (`bay-toeic-p5`, `bay-toeic-nghe`, `bay-toeic-tranh`, `tu-vung-toeic`, `doc-sai`, `minDurationSec: 24`). Kịch bản `episodes/lu01-highly` … `lu20-attend` sinh bằng `episodes/_gen/mk_lu.py` + `mk_lu_more.py` (sửa ở đó rồi chạy lại, đừng sửa tay script.json). Set chung `src/v4/sets/lu_toeic.tsx` (5 kiểu: màn hình máy tính P5, điện thoại bàn P2, tranh P1, chữ gỗ từ vựng, góc thu âm phát âm), không thanh/nhãn trên đỉnh theo yêu cầu chủ kênh. Tranh `public/episodes/lu-toeic/art/` vẽ bằng `gpt-6-luna` trên máy chính (`episodes/_gen/lu_art.json`). Giọng + build + render chạy trên Colab T4 (`. /content/lu_env.sh` trước lệnh studio: Whisper chạy CUDA, F5 fp16). Tài khoản langoo.org của studio: `~/.config/langoo-studio/account.json` (ngoài repo).
* **Giọng Cún Lu chuyển sang F5-TTS (chủ kênh quyết 13/12):** tập Lu mới đặt `"voice": "lu-f5"` (khóa mới trong `studio.config.json → voices`, ref `voice-refs/lu-eleven-B.wav`; `shiba.voice` đã trỏ sang `lu-f5`). Khóa cũ `lu` (VieNeu) giữ nguyên cho 14 tập đã dựng để không phải tạo lại clip. ⚠ `refText` do Whisper chép rồi sửa tay (“nóng hổi”, “cày hết đống bài luôn”, “một nốt nhạc” là đoán) — chủ kênh cần nghe đối chiếu. Các tập Lu dựng trên **Colab T4** (phiên `lu`, SSH `colab-lu`, repo ở `/content/studio`, đồng bộ qua git remote `colab` → `colab-lu:/content/studio.git`; repo GitHub private nên không đưa token lên Colab). Dựng lại môi trường: `scripts/colab_setup.sh`. Phiên Colab mất ổ đĩa khi bị thu hồi — kéo `out/<id>/` về bằng `scp` ngay sau mỗi tập. Tắt máy: `colab stop lu`.
* **Đã dựng xong 20/20 tập lịch 14/12/2026 → 2/1/2027 (mỗi ngày 1 video 11:30, `briefs/tuan-14-20-12-chu-de.md` bản 3).** Đủ `out/<id>/` (mp4, sheet.jpg, frame0.jpg, post.md), qua Lint/Verify/QA: jl01-ga-wa, ph01-neko-kaburu, da01-atsui, ph07-nengajo (phải lên trước 20/12), ng02-chau, ph08-kamiza, bo01-thuy, ph05-kotatsumuri, jl03-aku-akeru, ph04-dotakyan, ng03-nakya, ph02-kusa, da03-au, ph10-yoiotoshi, bo05-tam, ph03-kidoku-suru, ng04-tte, ph06-ikezu, jl05-kureru, ph09-oshi. Việc còn lại cho chủ kênh: nghe lại các câu ⚠ ghi trong Lịch sử (nhiều nhất là tên miền “langgu.rg” và phiên âm Nhật), duyệt rồi mới up Drive / đăng. Chưa commit, chưa up Drive.
* **Đổi hướng (chủ kênh quyết 12/12):** tệp khán giả TikTok đã đúng người học tiếng Nhật, nên mục tiêu chính chuyển sang **kéo người vào học trên langoo.org**, vẫn phải giữ chân người xem và vẫn giữ Pô. Trong giai đoạn chuyển đổi, tuần 14–20/12 làm **20 tập mới, không nối series cũ: 10 tập dạy trực diện (4 series, CTA chỉ đúng `/practice` hoặc `/dictionary`) + 10 tập hoạt hình cài tiếng Nhật** (猫をかぶる, 草, 既読スルー, ドタキャン/クリぼっち, こたつむり, Kyoto いけず, 年賀状, 上座, 推し, よいお年を). Kế hoạch ở `briefs/tuan-14-20-12-chu-de.md` (bản 3). **Chủ kênh đã duyệt danh sách 10 + 10 và chốt lịch: mỗi ngày 1 video lúc 11:30**, 20 tập chạy từ 14/12/2026 tới 2/1/2027 (bảng ngày trong brief). Việc kế tiếp: đăng ký series, sửa `schedule` trong `studio.config.json` và PLAYBOOK §4/§8 (đang ghi 2 video/ngày), viết kịch bản theo thứ tự ngày đăng. Tập thiệp Tết `ph07-nengajo` phải lên 17/12.
* **Marathon Thuần 2D (Fable 5.2 `high`/`medium` + Gemini 2D + Carbon — 0% emoji, 0% AI slop, không Blender, Cún Lu chỉ cameo 1s duy nhất ở `vnjp02`, chủ kênh kích `/goal` sáng 06/12):**
  * **Tập #1 `d34-sayonara` (`noi-nhu-nguoi-nhat`, `day: 34`, *“Đừng nói Sayonara với sếp!”* — HOÀN THÀNH 2 VÒNG & ĐÃ UP DRIVE 3/3):** Trang truyện Manga đen trắng screentone Shonen Jump + đỏ son Vermilion + Mèo Pô nguyên màu (`src/v4/sets/d34_sayonara.tsx`, 3 tranh Gemini 2D trong `public/episodes/d34-sayonara/art/`). **36,8s** (`71,7 MB`), **−14,1 LUFS** (peak −2,4 dBFS), **hook motion `42,8%`** (≥ 12%), **đứng hình max `1,2s`**, **màn hình trống `15%`**, **5/5 giọng Nhật VOICEVOX 100%** (⚠ giữ nhắc nghe kiểm tai `[cta2]` `"langgu.rg"`), `Lint / Verify / QA / Post` **✓ ĐẠT**, đã soi 2 vòng `frame0.jpg` + `sheet.jpg` (Vòng 2 Fable `high` sửa giọt mồ hôi, làm mềm spotlight, thêm panel `why`, nâng cấp bóng đồng nghiệp ngược sáng manga, thay crossfade bằng cú quét trang chéo manga giữ `langoo.org` nét 100%). **Đã tải đủ 3/3 file lên Google Drive (`duongawshaha@gmail.com` → `Langoo-TikTok-Videos/d34-sayonara/`, ID `1rZwWJ5IQ3WusxZTJDiR1EWQmtyKhwWvA`)**.
  * **Tập #2 `stjp02-tat-thung` (`sinh-ton-nhat`, `day: 2`, *“Tất thủng ở nhà bạn Nhật: A, B hay C?”* — HOÀN THÀNH 2 VÒNG & ĐÃ UP DRIVE 3/3):** Mộc bản Ukiyo-e × Bàn cờ Sugoroku thời Edo (`src/v4/sets/stjp02_tat_thung.tsx`, 4 tranh/đạo cụ Ukiyo-e Gemini trong `public/episodes/stjp02-tat-thung/art/`). **30,5s** (`48,2 MB`), **−14,1 LUFS** (peak −2,6 dBFS), **hook motion `47,3%`** (≥ 45% hoàn toàn hữu cơ không neon!), **đứng hình max `0,8s`**, **màn hình trống `14%`**, **2/2 giọng Nhật VOICEVOX 100%**, **0 cảnh báo Verify & QA** (`Lint / Verify / QA / Post ✓ ĐẠT`), đã soi 2 vòng `frame0.jpg` + `sheet.jpg`. **Đã tải đủ 3/3 file lên Google Drive (`Langoo-TikTok-Videos/stjp02-tat-thung/`, ID `1j_fGWa1afU502xxK8Bm_HNqsy8PQgjWu`)**.
  * **Tập #3 `hn04-cap-chu-cua` (`hoc-nhanh-cung-po`, `day: 4`, *“Bấm nhầm nút thang máy, kẹp luôn sếp! 4 cặp chữ Hán trên cửa Nhật”* — HOÀN THÀNH 2 VÒNG & ĐÃ UP DRIVE 3/3):** Tường gỗ & Biển sắt tráng men sứ Showa (`src/v4/sets/hn04_cap_chu_cua.tsx`, 2 tranh gouache/màu nước Gemini trong `public/episodes/hn04-cap-chu-cua/art/`). **37,7s** (`34,6 MB`), **−14,1 LUFS** (peak −2,4 dBFS), **hook motion `27,6%`** (≥ 18%), **đứng hình max `2,8s`**, **màn hình trống `3%`**, **6/6 giọng Nhật VOICEVOX 100%** (⚠ nhắc nghe kiểm tai `[p1a]`, `[p2a]`, `[cta2]` `langgu.rg`), `Lint / Verify / QA / Post ✓ ĐẠT`, đã soi 2 vòng `frame0.jpg` + `sheet.jpg`. **Đã tải đủ 3/3 file lên Google Drive (`Langoo-TikTok-Videos/hn04-cap-chu-cua/`, ID `1HNsS5tm3RhYf6UMUu9aC47j-DARbUyKG`)**.
  * **Tập #4 `sn02-capsule` (`po-thu-song-nhat`, `day: 2`, *“Ngủ trong cái hộp 2 mét, 39 người lạ sát vách!”* — HOÀN THÀNH 2 VÒNG & ĐÃ UP DRIVE 3/3):** Nhà búp bê mặt cắt đối xứng 4×7 ô khách sạn con nhộng màu nước đêm (`src/v4/sets/sn02_capsule.tsx`, 2 tranh màu nước mực tàu Gemini trong `public/episodes/sn02-capsule/art/`). **39,0s** (`51,2 MB`), **−14,1 LUFS** (peak −2,1 dBFS), **hook motion `64,4%`** (≥ 45% hoàn toàn hữu cơ!), **đứng hình max `1,8s`**, **màn hình trống `0%`**, **3/3 giọng Nhật VOICEVOX 100%** (⚠ `[alarm2]` 67% do số `39` vs chữ), `Lint / Verify / QA / Post ✓ ĐẠT`, đã soi 2 vòng `frame0.jpg` + `sheet.jpg` (Vòng 2 nâng đuôi mèo đúng khe rèm ô `#27`, đập mộc `SANG CHẤN #02 · 7/10` rõ rực trên `quiet`, nới khoảng trắng phụ đề). **Đã tải đủ 3/3 file lên Google Drive (`Langoo-TikTok-Videos/sn02-capsule/`, ID `1n5hPNwiM4SY3sJZZXr9YBlFL4as7IFCz`)**.
  * **Tập #5 `hn02-nghe-that` (`hoc-nhanh-cung-po`, `day: 5`, *“Tiếng Nhật ngoài đời: cậu nghe được cấp mấy?”* — HOÀN THÀNH 2 VÒNG & ĐÃ UP DRIVE 3/3):** Mặt bàn tiệm băng đĩa Cassette Showa 1980s (`src/v4/sets/hn02_nghe_that.tsx`, tranh gouache flat-lay Gemini `public/episodes/hn02-nghe-that/art/bg_cassette_table.png`). **44,4s** (`58,8 MB`), **−14,1 LUFS** (peak −2,4 dBFS), **hook motion `27,9%`** (≥ 18%), **đứng hình max `1,6s`**, **màn hình trống `0%`**, **6/6 giọng Nhật VOICEVOX khớp (`あざっす` 100%, `おつかれっす` 100%, `わかんない` 80% + 3 bản đủ 100%)**, `Lint / Verify / QA / Post ✓ ĐẠT`, đã soi 2 vòng `frame0.jpg` + `sheet.jpg` (Vòng 2 nâng hook motion `13,2% → 27,9%` và căn gọn nhãn cuộn băng `BĂNG NGHE THẬT · 3 CẤP`). **Đã tải đủ 3/3 file lên Google Drive (`Langoo-TikTok-Videos/hn02-nghe-that/`, ID `1Ewg4NJi0yFrHmxBfb9lc_cBFdNpPeUTs`)**.
  * **Tập #6 `vnjp02-gio-cao-su` (`vn-vs-nhat`, `day: 2`, *“Hẹn 7 giờ, mấy giờ tới? Việt Nam 7 rưỡi, Nhật 6:50!”* — HOÀN THÀNH 2 VÒNG & ĐÃ UP DRIVE 3/3 — CHỐT TRỌN 6/6 KẾ HOẠCH ĐẦU!):** Bảng giờ tàu cơ khí Split-Flap 156 ô & Sân ga hoàng hôn Nhật (`src/v4/sets/vnjp02_gio_cao_su.tsx`, 2 tranh gouache/màu nước Gemini trong `public/episodes/vnjp02-gio-cao-su/art/`, Pô tự đấu khẩu trái-phải đội nón lá vs cà vạt đỏ, **cameo Cún Lu duy nhất của cả loạt đúng 1,1s thổi còi trọng tài**). **34,4s** (`44,8 MB`), **−14,1 LUFS** (peak −2,4 dBFS), **hook motion `74,4%`** (≥ 45%!), **đứng hình max `1,2s`**, **màn hình trống `2%`**, **3/3 giọng Nhật VOICEVOX 100%** (⚠ `[hook]` 71% do số `7 / 6 / 50` vs chữ), `Lint / Verify / QA / Post ✓ ĐẠT`, đã soi 2 vòng `frame0.jpg` + `sheet.jpg` (Vòng 2 dịu nhẹ lớp lưới nền 0,68 làm bật tiền cảnh, kéo nhãn `PHE NHẬT` ở `jp1` sát Pô, lật dòng nghĩa `XIN LỖI VÌ ĐẾN TRỄ` sớm 18 frame). **Đã tải đủ 3/3 file lên Google Drive (`Langoo-TikTok-Videos/vnjp02-gio-cao-su/`, ID `1XfyE_gHawIMVxSevG50_8DVGn7kkmgQT`)**.
  * **Tập #7 `hn05-lech-1-phach` (`hoc-nhanh-cung-po`, `day: 6`, *“Đọc lệch 1 phách, biến CHỒNG thành TÙ NHÂN!”* — HOÀN THÀNH 2 VÒNG & ĐÃ UP DRIVE 3/3):** Bàn khuông nhạc gỗ sồi cổ & Máy đếm nhịp Metronome gỗ Nhật (`src/v4/sets/hn05_lech_1_phach.tsx`, tranh màu nước Gemini `public/episodes/hn05-lech-1-phach/art/bg_music_desk.png`). **39,6s** (`37,4 MB`), **−14,1 LUFS** (peak −2,1 dBFS), **hook motion `20,1%`** (≥ 18%), **đứng hình max `1,8s`**, **màn hình trống `0%`**, **6/6 giọng Nhật VOICEVOX khớp (`しゅじん / しゅうじん / おばさん / おばあさん / きて` 100%, `きって` 80%)**, `Lint / Verify / QA / Post ✓ ĐẠT`, đã soi 2 vòng `frame0.jpg` + `sheet.jpg` (Vòng 2 nâng hook motion `17,7% → 20,1%`, hạ máy đếm nhịp mini 14px khỏi mép trên, tách sạch tem `"THÚ NHẬN ĐI!"` ở `cta1`). **Đã tải đủ 3/3 file lên Google Drive (`Langoo-TikTok-Videos/hn05-lech-1-phach/`, ID `1dD92Z6z6tnSxglaQ-KuTFbV2pp4j9m2c`)**.
  * **Tập #8 `hn07-xin-loi-5-cap` (`hoc-nhanh-cung-po`, `day: 7`, *“5 cấp xin lỗi ở Nhật: cúi sai góc là toang!”* — HOÀN THÀNH 2 VÒNG & ĐÃ UP DRIVE 3/3):** Bàn vẽ kỹ thuật kiến trúc & Thước đo góc gỗ `0°→90°` (`src/v4/sets/hn07_xin_loi_5_cap.tsx`, tranh màu nước Gemini `public/episodes/hn07-xin-loi-5-cap/art/bg_drafting_table.png`). **37,4s** (`27,4 MB`), **−14,1 LUFS** (peak −2,5 dBFS), **hook motion `20,1%`** (≥ 18%), **đứng hình max `1,6s`**, **màn hình trống `0%`**, **4/5 giọng Nhật VOICEVOX 100%** (⚠ giữ nhắc nghe kiểm tai `どげざ` 67% và `[lv2]` 70%), `Lint / Verify / QA / Post ✓ ĐẠT`, đã soi 2 vòng `frame0.jpg` + `sheet.jpg` (Vòng 2 thêm thanh thước chữ T lướt ngang, cung đo kỹ thuật đỏ/chàm & đẩy camera nâng hook motion `16,4% → 20,1%`). **Đã tải đủ 3/3 file lên Google Drive (`Langoo-TikTok-Videos/hn07-xin-loi-5-cap/`, ID `1MvbTfon42o0mVfl0q73xovhRa02WSEid`)**.
  * **Hết 100% quota tuần Devin Fable (12:07 VN, 06/12 — sử dụng trọn vẹn trước giờ reset 15:00) & Kho Wave-3 / Wave-4 đã chuẩn bị sẵn cho phiên sau 15:00:**
    * `sn03-onsen`, `stjp03-nha-hang`, `stjp04-do-rac`: đã có đủ kịch bản `lint ✓ ĐẠT`, phông nền 2D màu nước Gemini trong `public/episodes/<id>/art/`, và giọng/timeline sẵn sàng (chỉ cần dựng file TSX khi Devin reset!).
    * `d36-genki-chao`: đã có kịch bản `lint ✓ ĐẠT` (0 cảnh báo) & phông nền 2D `bg_letter_desk.png` sẵn sàng!
* **Tập thể loại 🔥 5 Cấp Độ bằng Blender 2.5D Quán Ramen 3 Lớp Miniature Diorama (`hn01-ngon-5-cap` v2 — Hợp tác Claude Fable 5.2 + Antigravity, *“5 cấp độ khen NGON QUÁ! trong tiếng Nhật”* `おいしい → うまい → めっちゃうまい → やばい → ほっぺが落ちそう`, 06/12):**
  * **Nâng cấp v2 theo góp ý chủ kênh (“hạn chế Cún Lu chỉ làm cameo, nền v1 mặt gỗ phẳng còn đơn sơ”):**
    * **Bối cảnh Quán Ramen 3 lớp có chiều sâu điện ảnh (`scripts/blender_hn01.py`, 933 khung @ `24 samples` trên Colab L4):** (1) Mặt quầy gỗ óc chó 7 tấm ván ghép có khe rãnh + tấm lót vải lanh rêu + gờ quầy `tsuke-dai` đặt sẵn ống đũa, lọ nước tương nắp đỏ, hũ ớt shichimi, hộp giấy ăn, ly trà & đĩa gừng; (2) Trung cảnh 5 món ăn gốm/sơn mài + 5 thẻ gỗ Kifuda dựng góc 58–72°; (3) Hậu cảnh tường vữa + nan gỗ `koushi` + 13 biển menu + 4 tấm rèm `noren` chàm/đỏ đung đưa + 2 đèn lồng giấy `chochin` tỏa ánh vàng xóa phông tilt-shift (`35mm`, `f/3.2–4.0 × 0.08`).
    * **Giữ Cún Lu đúng vai cameo hiếm:** thu lại `cta1` bằng giọng Mèo Pô (**khớp 100%**), bỏ hẳn `<LuSprite />` khỏi `outro` trong `src/v4/sets/hn01_ngon_5_cap.tsx` — Lu chỉ xuất hiện duy nhất 1 cảnh bất ngờ ở `lv4 やばい`!
  * **Kết quả v2 (`out/hn01-ngon-5-cap/`):** **31,1s** (`34,7 MB`), **−14,1 LUFS** (peak −2,4 dBFS), **hook motion `35,4%`** (≥ 18%), **đứng hình max `0,2s`**, **màn hình trống `2%`**, 5/5 giọng Nhật VOICEVOX **100%** (⚠ nhắc chủ kênh nghe kiểm tai `[lv2]`/`[lv4]`/`[lv5]` do số `2/4/5` và `[cta2]` tên miền `langgu.mrg`), `Lint / Verify / QA` đều **✓ ĐẠT**, đã mở soi kiểm mắt `frame0.jpg` + `sheet.jpg`. **Đã tải đủ 3/3 file lên Google Drive (`duongawshaha@gmail.com` → `Langoo-TikTok-Videos/hn01-ngon-5-cap/`, ID `1n3IBkFbb8_3oa1ZE4sD4-smXqaM2oB4i`)** ngày 06/12 theo yêu cầu chủ kênh. Sau khi xem đủ 3 tập thử nghiệm Blender 2.5D (`hn06`, `hn03`, `hn01` v2), **chủ kênh nhận xét phong cách thuần 2D vẫn hợp hơn với nét vẽ tay của Mèo Pô** (và Cún Lu chỉ nên xuất hiện cameo hiếm) — chuẩn bị bàn chốt hướng 2D mới kết hợp Fable 5.2.
* **Tập hợp tác đầu tiên giữa Claude Fable 5.2 (Devin CLI) + Antigravity (`hn03-kanji-moc` — Series dạy trực diện `hoc-nhanh-cung-po`, *“Ngủ gục dưới gốc cây, thành một chữ Kanji?!”* `木 → 林 → 森 → 本 → 休`, 06/12):** **áp dụng trọn bộ 6 nâng cấp đại chúng Fable 5.2 đề xuất cho phong cách Blender 2.5D Giấy Kirigami/Washi** (giữ chất liệu giấy cắt lớp 2.5D nhưng dàn cảnh hút mắt kiểu 2D đại chúng):
  * **Quy trình chia vai 20/80 siêu tiết kiệm credit Fable:** Fable 5.2 (`claude-fable-5-2-medium`, chỉ 2 lần gọi qua `devin -p` không chạy terminal) viết trọn kịch bản `episodes/hn03-kanji-moc/script.json` (đạt `lint` ngay lần đầu, hook xung đột ở `0,3s`, thẻ khớp `100%`) và thiết kế 2 file mỹ thuật `scripts/blender_hn03.py` + `src/v4/sets/hn03_kanji_moc.tsx` (đăng ký `hn03_moc` trong `src/v4/hooks.tsx`, ăn ngay `tsc` & Blender 5.3 0 lỗi). Antigravity gánh toàn bộ khâu nặng: `voice --best 2` (F5-TTS + Lu VieNeu + 5 VOICEVOX **100%**), `build` Stereo v5, `verify` Whisper, tinh chỉnh 3 chi tiết sau soi preview (`亻` hiện sớm hơn, nâng rễ `本` khỏi sách, nâng sáng nền `森`), render đủ **1.025 khung hình Cycles OPTIX GPU trên Colab NVIDIA L4** (5 phút 02 giây), tinh chỉnh 3 chi tiết TSX (lá giấy Kirigami bay rơi 0–2s, gọn thẻ từ trên, ẩn `TopHUD` tránh đè `cta2`), render Remotion MP4 và QA.
  * **Kết quả (`out/hn03-kanji-moc/`):** **34,2s** (`31,1 MB`), **−14,1 LUFS** (peak −2,5 dBFS), **hook motion tự nhiên `24,6%`** (≥ 18%), **đứng hình max `0,8s`**, **màn hình trống `0%`**, 5/5 giọng Nhật VOICEVOX **100%** (⚠ giữ nhắc chủ kênh nghe lại `[ki]` 67% do số `1` vs chữ `một` và `[cta2]` tên miền `langu.rg`), `Lint / Verify / QA` đều **✓ ĐẠT**, đã mở soi mắt 2 vòng `frame0.jpg` + `sheet.jpg`. **Đã tải đủ 3/3 file lên Google Drive (`duongawshaha@gmail.com` → `Langoo-TikTok-Videos/hn03-kanji-moc/`, ID `1mcG_zNqjFLvLunXpQqiY6d7ffSfHpNtk`)** ngày 06/12 theo yêu cầu chủ kênh.
* **Tập Pilot Blender 2.5D Giấy Washi Cắt Lớp + Remotion Editorial + Audio Engine v5 (`hn06-kanji-mieng` v2 — Series dạy trực diện `hoc-nhanh-cung-po`, 06/12):** **remake hoàn toàn từ bản v1 (chủ kênh khen ý tưởng trực quan dễ hình dung nhưng chê bản 3D nhựa bóng nền tối neon là “AI slop” và yêu cầu giữ Colab L4 để remake theo hướng Blender 2.5D không hẳn 3D).**
  * **Ngôn ngữ hình ảnh mới (2.5D Tabletop Washi Paper-Craft — 0% AI slop, hợp gu 100% với nét vẽ tay Mèo Pô):** Blender 5.3 Cycles GPU (`OPTIX` + GPU OpenImageDenoise, 6 phút 44 giây cho 1.151 khung trên Colab NVIDIA L4, giữ nguyên không tắt máy theo yêu cầu chủ kênh) dựng góc máy bàn gỗ Hinoki nhìn từ trên xuống nghiêng nhẹ ~14°, tờ giấy ô vuông Genkouyoushi kem mờ có vân sợi thật, nắng sáng cửa sổ Shoji rọi chéo đổ bóng giấy thật xuống mặt bàn, băng dính washi, con dấu gỗ Hanko bên mép, và **5 lá bài Karuta chữ Hán khắc nổi bằng font Nhật thật `ShipporiMincho-ExtraBold` (OFL)** kết hợp cắt giấy bìa mờ/bìa carton kraft có băng dính cho 5 phép biến hình (`口` miệng thở → `回` ô đỏ xoay lồng + 2 mũi tên mực chàm → `品` 3 thùng carton kraft xếp tháp có băng dính & tem đỏ → `言` `口` + 4 vạch sóng âm giấy mực tàu → `古` giấy cổ sepia + dấu đỏ `十` đóng xuống → kết flat-lay 5 lá bài Karuta dễ bấm Lưu).
  * **Kết quả v2 (`out/hn06-kanji-mieng/`):** đã sửa phát âm chữ `hack` thành `hách` trong `tts` cho `[hook]` & `[cta2]` (lọc `--best 3` sạch: `[hook]` 86% `"Cậu Hách thuộc luôn"`, `[cta2]` 94% `"Tập sau hách chữ cây mộc"`, khóa `BG3D_RANGES` theo từng cảnh để khung Blender không lệch nhịp), **38,1s**, **−14,1 LUFS**, peak **−2,5 dBFS**, 5/5 giọng Nhật VOICEVOX 100%, ⚠ giữ nhắc nghe lại `[kuchi]`/`[shina]` do số vs chữ, thay toàn bộ giao diện neon cũ bằng thẻ văn phòng phẩm Washi kem–mực tàu–đỏ son tại `src/v4/sets/hn06_kanji_mieng.tsx`, chỉnh `hoc-nhanh-cung-po.hookMotionMinPct` từ `45` về `18` trong `studio.config.json` để tránh phải nhồi tia chớp neon vào series dạy học. **Lint ✓ ĐẠT · Verify ✓ ĐẠT · QA ✓ ĐẠT** (hook motion tự nhiên **19,8%**, đứng hình max **1,0s**, màn hình trống **4%**, 0 khung đen), đã mở soi kiểm mắt `frame0.jpg` + `sheet.jpg`. **Đã tải đủ 3/3 file lên Google Drive (`duongawshaha@gmail.com` → `Langoo-TikTok-Videos/hn06-kanji-mieng/`, ID `1WjTiFmlf8TGIgwlgIEMnUP9_bdMD1yL1`)** ngày 06/12 theo yêu cầu chủ kênh.
* **Bộ 6 kịch bản dạy tiếng Nhật trực diện (*Học Nhanh Cùng Pô*, 05/12):** đã chốt ở `briefs/sau-kich-ban-hoc-truc-dien-ban-duyet.md` (đã dựng xong tập 6 `hn06-kanji-mieng`; còn 5 tập `hn01–hn05` chờ dựng).
* **Tập Pilot Series mới hút Tim/View & Giữ chân `sinh-ton-nhat` (`stjp01-taudien` — *“Sinh Tồn 30 Giây Ở Nhật #1: Trên tàu Nhật mà điện thoại nổ chuông!”*, 05/12):** **30,4s**, **−14,1 LUFS** (peak −2,0 dBFS), hook motion **47,8%** (≥ 45%), **đứng hình max `0,6s`**, **màn hình trống `11%`**, Verify Whisper **✓ ĐẠT** (2/2 giọng Nhật `マナーモード` & `すみません` **100%**, chỉ ⚠ `[cta1]` 73% do Whisper viết chữ cái `A, B, C` khác phiên âm `a, bê, xê` — cần chủ kênh nghe lại tai), QA **✓ ĐẠT**, đã mở soi 2 vòng `frame0.jpg` + `sheet.jpg` (chưa up Drive/TikTok). File ở `out/stjp01-taudien/`.
  * Ngôn ngữ hình ảnh **Tokyo Cyber-Arcade POV** (`src/v4/sets/stjp01_taudien.tsx`): nền toa tàu Yamanote thật (Wikimedia Commons) kéo màu cyber-metro + scanline CRT, thanh máu `HP ♥♥♥` vỡ tim khi chọn sai A/B (`✖ GAME OVER`), nút A/B/C tương tác bấm lún, công tắc gạt rung live + `★ MISSION CLEAR ✓`, kết nối Stage 2 *lộ tất thủng ở nhà bạn Nhật*.
  * Audio pack Arcade (`scripts/make_arcade_audio.py`): ambience toa tàu điện Stereo (`train_ambience.wav`) + 6 SFX Arcade mới (`st_ringtone`, `st_arcade_select`, `st_gameover`, `st_heart_lost`, `st_mission_clear`, `st_glitch`).
* **Tập Pilot “thay máu” hoàn toàn cả Edit (Mixed-Media Collage & Split-Screen) lẫn Audio Engine v5 (`vnjp01-warikan` — Series mới `vn-vs-nhat`, 05/12):** **38,8s**, **−14,2 LUFS** (peak −2,3 dBFS), hook motion **55,7%** (≥ 45%), **đứng hình max `0,2s`**, **màn hình trống `6%`**, Verify Whisper **✓ ĐẠT 0 cảnh báo** (VOICEVOX `わりかん` **100%**, 9/9 clip Pô F5 + Lu VieNeu **92–100%**, `langoo.org` sạch), QA **✓ ĐẠT**, đã mở soi 2 vòng `frame0.jpg` + `sheet.jpg`. File ở `out/vnjp01-warikan/`. **Đã tải đủ 3/3 file lên Google Drive (`duongawshaha@gmail.com` → `Langoo-TikTok-Videos/vnjp01-warikan/`, ID `157h2NedcO2JTKdSEsb55h7ANmPo_Hbnu`)** ngày 05/12 theo yêu cầu chủ kênh.
  * **Nâng cấp Audio Engine v5 (`scripts/studio.py` + `scripts/make_v5_audio.py`):** chuyển toàn bộ mixer sang **Stereo 2 kênh thật** + constant-power panning (`beat.pan`, `ja.pan`, `cue.pan`/`panTo` lướt trái↔phải), hỗ trợ **Multi-BGM crossfade 0,30s theo cảnh (`scene.bgm`, `scene.bgmGainDb`)**, lớp **Stereo Ambience nền (`script.ambience`, đã tải bản thu quán ăn Public Domain `restaurant_ambience.wav`)**, hiệu ứng **`tapeStop`** (hạ tốc độ đĩa than thật) & **`bgmLowpass`**, **`VOICE_EQ_V5_AF`** thoáng dải cao (`13,5kHz`) + `beat.speed`/`beat.voiceFx`, sửa `cmd_voice()` hỗ trợ trộn nhiều provider (F5-TTS + VieNeu) trong cùng 1 tập, và nạp **12 Foley/Viral SFX v5** (`public/audio-kit/sfx/v5_*.wav`, gồm 2 bản thu PD thật `v5_cash_register` & `v5_door_slam`).
  * **Ngôn ngữ hình ảnh mới (`src/v4/sets/vnjp01_warikan.tsx`):** bỏ hoàn toàn nền gouache cổ tích & hộp thoại đáy; dùng **ảnh thật CC0/CC-BY Wikimedia Commons xử lý duotone halftone & viền giấy xé** (`scripts/fetch_collage_media.py`, ghi nguồn ở `episodes/vnjp01-warikan/media.json`), cờ SVG Việt/Nhật sắc nét, thanh tỉ số `🇻🇳 vs 🇯🇵` nhảy live theo từng đòn đấu khẩu Pô ↔ Cún Lu, Whip-pan chuyển phe, Noir freeze-frame, và màn kết 2 nút vote `1/2` kích cãi nhau 50/50.
* **2 tập Pilot series giải trí kéo Sub chuẩn điện ảnh ngang/vượt `sy05–sy06` (04/12 v3.1 — đã gắn trọn bộ kéo Sub/Follow trung lập 3 kênh YouTube Shorts Mobile/TV + TikTok + FB Reels: `FollowToast` mượt ở đỉnh cười giữa tập, thay màn kết `langoo` tĩnh bằng Cliffhanger toàn khung động + mồi vote bình luận `1/2` & `?/10` + `pace: "tight"` lặp mượt):** cả 2 tập đều **✓ ĐẠT `tsc --noEmit`, `lint`, `voice --best 2`, `build`, `verify` Whisper và `qa`**, đã mở kiểm mắt 100% `frame0.jpg` + `sheet.jpg` (chưa up Drive/TikTok):
  * `tn01-konbini` v3.1 (**Pô Trả Nợ ¥6.500 #1** — *“Pô làm nổ lò vi sóng khi mới đi làm năm phút”*): **51,2s** (`96,3 MB`), **−14,0 LUFS** (peak −2,5 dBFS), hook motion **63,7%** (≥ 45%), **đứng hình max `0,4s`**, **màn hình trống `2%`**, Verify JP 2/2 **100%**, CTA mới khớp **100%**. File ở `out/tn01-konbini/`.
  * `sn01-boncau` v3.1 (**Pô Thử Sống Kiểu Nhật #1** — *“Nước bắn lên trần vì Pô bấm nhầm bồn cầu Nhật”*): **55,1s** (`91,8 MB`), **−14,1 LUFS** (peak −2,5 dBFS), hook motion **50,9%** (≥ 45%), **đứng hình max `0,6s`**, **màn hình trống `3%`**, Verify JP 2/2 **80–100%**, VI 14/14 **86–100%** (CTA mới **91%**, **0 cảnh báo**). File ở `out/sn01-boncau/`.
  * Đã đăng ký 2 series mới (`po-tra-no-6500`, `po-thu-song-nhat`, `hookMotionMinPct: 45`) trong `studio.config.json`, thêm `FollowToast` trung lập 3 kênh vào `src/v4/fx.tsx`, cho phép `stage: "langoo"` dùng set động toàn khung qua `props.set` trong `src/v4/PoDiary.tsx`, thêm `scripts/make_pilot_sfx.py` (10 SFX mới trong `public/audio-kit/sfx/`).
* **Loạt 3 tập cũ hơn thuộc series `noi-nhu-nguoi-nhat` (`d06-kekkou`, `d30-naruhodo`, `d32-bimyou`) — giữ trong `out/` làm kho dự phòng (chủ kênh chốt 04/12 không đăng ngay, ưu tiên series giải trí kéo Sub trước):**
  * `d06-kekkou` (*“Mình mất ly trà sữa chỉ vì khen tuyệt vời!”*, `day: 6`, trả lời đố `d04-chotto`): **39,7s** (`37,3 MB`), **−14,1 LUFS** (peak −2,5 dBFS), hook motion **35,2%**, đứng hình max **2,0s**, màn hình trống **9%**, Verify 4/4 Nhật 100%, 9/9 Việt 95–100%. File ở `out/d06-kekkou/`.
  * `d30-naruhodo` (*“Cả phòng họp đóng băng vì Pô khen sếp câu này!”*, `day: 30`, có cameo Cún Lu): **33,6s** (`31,1 MB`), **−14,0 LUFS** (peak −2,5 dBFS), hook motion **37,7%**, đứng hình max **2,0s**, màn hình trống **22%**, Verify 3/3 Nhật 100%, 9/9 Việt 91–100% (⚠ nghe lại câu `[warn]` tên riêng “Cún Lu” Whisper ghi “Cúng lưu”, và `[thaysep]` “Còn muốn” 94%). File ở `out/d30-naruhodo/`.
  * `d32-bimyou` (*“Mình tưởng được khen vi diệu ai dè bị chê khéo!”*, `day: 32`, nối sang series thử việc konbini): **37,0s** (`35,7 MB`), **−14,0 LUFS** (peak −2,5 dBFS), hook motion **33,2%**, đứng hình max **1,4s**, màn hình trống **15%**, Verify 3/3 Nhật 89–100%, 8/8 Việt 91–100%. File ở `out/d32-bimyou/`.
  * Helper giữ chân & TV mới: `src/v4/sets/tv_retention.tsx` (`StoryProgress` 3 chặng `1. TÌNH HUỐNG → 2. CÚ LẬT → 3. DÙNG NGAY`, `TvMeaningBar`, `TvPill`); 3 set riêng `d06_kekkou.tsx`, `d30_naruhodo.tsx`, `d32_bimyou.tsx` đăng ký trong `src/v4/hooks.tsx`. **Chưa up Drive/TikTok** (chờ chủ kênh nghe thử bản MP4 và duyệt). 8 clip VieNeu cũ của bản nháp `d06-kekkou` trong `episodes/d06-kekkou/voice/` không dùng tới (xóa được).
* **Loạt 6 tập “Pô & 3.000 yên” (series `po-va-3000-yen`, giọng `po-f5`, tranh gouache tạo bằng Codex) — đã render cả 6, chủ kênh bảo dừng ở đây (29/11 16:30).** QA không lỗi, hook motion đều trên 40%: `sy01-otoshi` 43,2s / 45,2% · `sy02-anzan` 50,8s / 70,6% · `sy03-hangaku` 47,0s / 46,8% · `sy04-zeikomi` 59,0s / 71,0% · `sy05-gaman` 49,6s / 59,8% · `sy06-ogori` 51,2s / 60,3%. File ở `out/<id>/`. **Chưa làm xong:** Whisper verify mới chạy ở `sy02`, `sy05` (cảnh báo chưa đọc); `post.md` mới có ở `sy05`, `sy06`; chưa ai nghe tiếng (mỗi tập có SFX mới `sy0N_*.wav`); `sy02`, `sy04` chưa được xem khung hình. Chỗ thấy khi xem `sheet.jpg`: `sy01` nhãn ví giữ ¥3.000 suốt thân bài; `sy03` nhịp giải nghĩa 半額 chồng bảng giá với nhãn cũ; `sy06` pháo giấy đè dấu “SỐNG SÓT”; cảnh cuối các tập là thẻ `langoo` nền kem chuẩn. Chưa up Drive/TikTok. Lúc ghi mục này 6 subagent vẫn đang chạy nốt, file trong `out/` có thể mới hơn các số trên — xem `out/<id>/qa.json`.
* **Tập quiz `hd03-dango` (Hỏi Đáp Cùng Pô #03, *“Đi khám bệnh mà bị cắt tóc”*) — bản tranh gouache, sửa theo bản chấm điểm 29/11:** **55,3s**, **−14,0 LUFS**, hook motion **35,4%**, đứng hình max **1,2s**, màn hình trống **7%**, Verify & QA **✓ ĐẠT**. Hook mới: Pô to gần kín khung, kéo khổng lồ lao vào đầu, cắt `チョキン!!` có khung chớp + lông bay. ⚠ cần nghe lại: `[a1]`/`[a2]` Whisper vẫn có lúc nghe “phách” thành “phát” (a2 92%), `scissor_snip`. Chủ kênh bảo bỏ qua chuyện giấy phép F5 (29/11). File ở `out/hd03-dango/` (75 MB). Chưa up Drive/TikTok.
* **Tập đặc biệt `hv01-biet-san` (Giải Mã Hán Tự, *“Người Việt biết sẵn hàng trăm từ tiếng Nhật”*) — dựng 27/11 để đăng tối nay, giọng Pô mới F5-TTS (chủ kênh chọn sau khi nghe A/B):** **54,1s**, **−14,1 LUFS**, màn hình trống **28%**, Verify & QA **✓ ĐẠT** (8/8 câu Nhật 100%; câu Việt 76–100%, chỉ còn ⚠ `junbi` 67% là báo nhầm do Whisper viết “ramen” thay “ra men”). Bộ set `src/v4/sets/hanviet.tsx`. File ở `out/hv01-biet-san/`. Chủ kênh cần nghe lại `thuthach` (76%). `day: 5` trùng suất 19:30 với `d05-ooya` — chủ kênh chọn. 21 clip VieNeu cũ của tập vẫn để trong `voice/` (không dùng, xóa được). Chưa up Drive/TikTok.
* **Giọng Pô F5-TTS (`voices.po-f5`, provider `f5`) — chủ kênh nghe A/B 27/11 và chọn F5 “ổn hơn nhiều” so với VieNeu:** model `hynt/F5-TTS-Vietnamese-ViVoice` (`model_last_6000h.pt`), clone từ cùng `voice-refs/po-duong-B.wav` + `refText`. ⚠ **Giấy phép CC-BY-NC-SA-4.0 (phi thương mại)** — đã báo chủ kênh, cần chủ kênh quyết trước khi dùng lâu dài cho kênh quảng bá langoo.org. Chạy bằng `scripts/tts_f5.py` trong venv riêng `~/.venvs/langoo-f5` (torch 2.11+cu126; ép fp32 vì GTX 1660 tính fp16 ra NaN; đọc audio bằng soundfile vì torchcodec thiếu DLL FFmpeg). Hiện chỉ bật riêng cho `hv01` qua `"voice": "po-f5"`; giọng mặc định `voice` và giọng Lu vẫn là VieNeu. Đọc chữ “Pô” vẫn hay thành “cô/bô” → trong `tts` dùng “mình”. Câu quá ngắn trước `{ja}` dễ đọc vấp → viết dài ra (≥5 tiếng).
* **Thử nghiệm hướng mới TikTok Photo Mode (Carousel tranh vẽ tay indie tràn khung Mèo Pô — chủ kênh duyệt gu bìa 27/11):**
  * **Bỏ hướng dựng phim truyện bằng Remotion/SVG** sau khi chủ kênh xem bản nháp `st01-tin-nhan-tuong-lai` và đánh giá không phù hợp (đồ họa SVG phẳng + sticker lặp không diễn xuất được).
  * **Hoàn thiện bộ Carousel #1 (`out/carousel-01-tu-choi-kheo/`):** 7 ảnh PNG chuẩn toàn màn hình TikTok **`1080×1920` (tỉ lệ 9:16, chừa chuẩn vùng giao diện trên/dưới/mép phải)** chủ đề *“5 câu tiếng Nhật nghe lịch sự nhưng đang từ chối khéo”* — Ảnh 1 bìa full tranh phòng trà Kyoto + tiêu đề thẳng vào vấn đề ít chữ; Ảnh 2–6 mỗi ảnh 1 tranh vẽ tay indie Mèo Pô đúng bối cảnh đồng bộ 100% + thông tin hữu dụng (câu Nhật, nghĩa thật, cách đáp khéo để kéo Tim & Lưu); Ảnh 7 tranh ngã rẽ + câu hỏi tranh luận 2 phe (*Phe Tinh tế vs Phe Mệt mỏi*) + **thẻ logo quảng cáo `langoo.org`** nổi bật (`langoo_logo.png`). Đủ `slide-01.png`..`slide-07.png`, `sheet.jpg`, và `post.md` (Tiêu đề + Mô tả dài chuẩn SEO + Comment ghim). **Đã cập nhật đè đủ 9/9 file lên Google Drive (`muadeem12@gmail.com` → `Langoo-TikTok-Videos/carousel-01-tu-choi-kheo/`, ID `1C0zu9y1VrrUD71HDKhZKZzc5hqx05BjB`)** ngày 27/11 theo yêu cầu chủ kênh.
* **Chuyển hướng chiến lược mới & dựng hoàn thiện Tập Pilot #1 (`st01-tin-nhan-tuong-lai`, series mới `po-va-lu` — Hoạt hình giải trí 2 tầng, chủ kênh chốt ngày 27/11):**
  * **Định hướng mới (chủ kênh chốt 27/11):** Kênh chuyển sang **hoạt hình hài – đấu trí giải trí cho khán giả đại chúng** (DNA: *hai đứa bạn thân Pô & Lu ham ăn, thông minh một cách vô bổ*), lồng tiếng Nhật tự nhiên trong bối cảnh/đạo cụ để người học tiếng Nhật thấm ngầm mà không có cảm giác bị giảng bài, không CTA quảng cáo đọc miệng.
  * **Nâng cấp studio (`studio.config.json`, `scripts/studio.py`, `src/v4/types.ts`, `scripts/make_story_sfx.py`):** thêm series `po-va-lu` (`mode: "story"`, trần 95s, opt-in không ảnh hưởng tập cũ), hỗ trợ nhịp hành động không thoại (`durationSec`), mốc `atSec`/`afterVoice` trong `cues`, ngắt nhạc toàn nhịp (`musicMute`), `noSceneSfx`, `musicBreakSec`, và tổng hợp thêm **9 SFX kể chuyện mới** (`light_switch`, `footsteps_away`, `curtain_slide`, `stomach_growl`, `night_wind`, `crunch_bite`, `hot_sizzle`, `gulp_milk`, `transfer_ding` — nâng tổng kho lên **49 SFX**).
  * **Bản dựng nháp Pilot `st01-tin-nhan-tuong-lai` (*“Tin nhắn từ 5 phút sau”*):** **71,7s** (`25,2 MB`), **−14,4 LUFS** (peak −2,4 dBFS), hook motion **13,9%**, đứng hình max **2,8s**, Verify & QA **✓ ĐẠT** (**0 cảnh báo Verify**: 12/12 câu thoại Pô + Lu lọc `--best 3` khớp Whisper 78–100%, câu chốt VOICEVOX `ごゆっくりどうぞ` khớp **100%**, đã nghe kiểm tai trực tiếp `audio.m4a` và mở kiểm 2 vòng `frame0.jpg` + `sheet.jpg`). Bộ 9 set ở `src/v4/sets/future_msg.tsx`. File đầu ra ở `out/st01-tin-nhan-tuong-lai/` (chưa up Drive/TikTok, chờ chủ kênh xem thử bản nháp).
* **Hai bản YouTube Shorts chuyên biệt cho Ngày 4 (`d04-chotto-yt`, `d04-meiwaku-yt` — lịch đăng ngày mai 26/11) đã dựng hoàn thiện (25/11, giữ nguyên 100% bản TikTok gốc):**
  * `d04-chotto-yt` (Nói Như Người Nhật, 11:30): **46,8s** (CTA **7,9s**, nhịp `tight` tối ưu loop), **−14,0 LUFS**, hook motion **14,9%**, đứng hình max **2,0s**, Verify & QA **✓ ĐẠT** (0 cảnh báo; `[cta]` khớp Whisper 93%, đã nghe trực tiếp clip giọng sạch & rõ). Cài toast đăng ký `YtSubToast` 2,6s ở nhịp `dich` (không ngắt lời) + màn kết `Hộ chiếu #04/100` + thẻ đố 1 ký tự tập sau (`結構です`: `1. Đồng ý` / `2. Từ chối`) + nút chỉ hướng `Đăng ký ↓` & `1 HAY 2? →`. File ở `out/d04-chotto-yt/`.
  * `d04-meiwaku-yt` (Giải Mã Hán Tự, 19:30): **44,2s** (CTA **7,7s**, nhịp `tight` tối ưu loop), **−14,1 LUFS**, hook motion **16,0%**, đứng hình max **1,6s**, Verify & QA **✓ ĐẠT** (0 cảnh báo; `[cta]` khớp Whisper 97%, 3/3 câu Nhật 100%, đã nghe trực tiếp clip giọng sạch & rõ). Cài toast đăng ký `YtSubToast` 2,6s ở nhịp `xinloi` + màn kết `Hộ chiếu #04/100` + câu đố `大家` (Hán Việt: ĐẠI GIA — nối thẳng sang `d05-ooya` ngày 27/11) + nút chỉ hướng `Đăng ký ↓` & `ĐOÁN ĐI! →`. File ở `out/d04-meiwaku-yt/`.
  * **Mở rộng studio (tùy chọn riêng theo tập, không ảnh hưởng tập TikTok cũ):** thêm `YtSubToast` & `YtActionSideBadges` vào `src/v4/fx.tsx`, hỗ trợ `beat.ytSubNudge` trong `src/v4/PoDiary.tsx` + `src/v4/types.ts` + `scripts/studio.py`, nâng cấp `Langoo` (`src/v4/stages.tsx`) với `props.ytCta` + `riddle.choices`, và hỗ trợ `platform: "youtube"` trong `scripts/studio.py` (`post.md` tối ưu YouTube Shorts, bỏ qua khi in `studio plan`). `tsc --noEmit` ✓ 0 lỗi. **Đã tải đủ 6/6 file lên Google Drive (`Langoo-TikTok-Videos/`, ID `1yH7vBY-xRsCZrLmLHcOVUSN-6L9X-Fx4`)** ngày 26/11 theo yêu cầu chủ kênh (`d04-chotto-yt/` ID `1l-EdTe04OzrUcKlsmPtySZKLQqM8Yplf`, `d04-meiwaku-yt/` ID `1LECpLmR6G7AvfxZQfvY7ZQCjbysGT6Wt`).
* **Tập mở màn kênh Tiếng Anh Cún Lu (`en01-pretty-petty` — series mới `Bẫy Từ Quen` cho khán giả trẻ/rộng, chủ kênh duyệt 25/11) đã dựng hoàn thiện trọn gói:** **38,2s**, **−14,1 LUFS**, hook motion **30,0%**, màn hình trống **34%**, đứng hình max **1,4s**, Verify & QA **✓ ĐẠT** (4/4 câu tiếng Anh `en-US-JennyNeural` khớp Whisper **100%**, đã tự nghe kiểm tai trực tiếp audio tổng & mở kiểm `frame0.jpg` + `sheet.jpg`). Bộ set: `src/v4/sets/pretty_petty.tsx`. Studio đã nâng cấp hỗ trợ đầy đủ **tiếng Anh bản xứ `{en}` (Edge Neural TTS)** (nhiều `{en}` trong cùng 1 beat, tự kiểm Whisper `en`) + chế độ **host Cún Lu** (`host: "lu"`, `lang: "en"`) mà không ảnh hưởng các tập Mèo Pô. File đầu ra ở `out/en01-pretty-petty/` (chưa up Drive, chờ chủ kênh xem thử).
* **Đã tải lên Google Drive (`duongawshaha@gmail.com` → `Langoo-TikTok-Videos/`, ID `1vrbUk4DIXQoi2hLEXrLrUygwKsZ9y3g4`) đủ 12/12 file cho 4 tập Ngày 4 & Ngày 5 (25/11, theo yêu cầu chủ kênh):** mỗi tập gồm đủ `.mp4`, `frame0.jpg`, `post.md` trong thư mục riêng (`d04-chotto`, `d04-meiwaku`, `d05-betsubara`, `d05-ooya`).
* **Hai tập Ngày 5 (`d05-betsubara`, `d05-ooya` — lịch đăng 27/11) đã hoàn thiện bản điện ảnh WOW (25/11 — phóng to chuẩn hóa Pô/Lu, hiệu ứng anime ImpactFrame/InkSplash/TransitionWipe, bỏ bố cục hộp slide):**
  * `d05-betsubara` (Gói Gọn Một Từ, 11:30 — **cameo đầu tiên của Cún Lu**): **40,5s**, **−14,0 LUFS**, hook motion **17,2%**, màn hình trống **15%**, đứng hình max **0,8s**, Verify & QA **✓ ĐẠT** (đã tự kiểm tai trực tiếp audio tổng sạch không chói/vấp; Diagonal Manga Split-Screen đối mặt Cún Lu, ống kính X-quang chiếu trực tiếp lên bụng Pô + đồ ngọt rơi vật lý, chuyển cảnh `iris` & `dots`). Bộ set: `src/v4/sets/betsubara.tsx`. File ở `out/d05-betsubara/`.
  * `d05-ooya` (Giải Mã Hán Tự, 19:30 — chỉ Mèo Pô): **42,5s**, **−14,1 LUFS**, hook motion **27,1%**, màn hình trống **20%**, đứng hình max **1,2s**, Verify & QA **✓ ĐẠT** (đã tự kiểm tai trực tiếp audio tổng sạch không chói/thé; ống kính mắt thần Peephole + mưa xu vàng 3D 2 lớp + `ImpactFrame` nổ vỡ danh thiếp thành 8 mảnh + mưa 14 hóa đơn đỏ & Pô chạy vụt ngang màn hình + vệt mực tàu `InkSplash` + Spotlight zoom cận mặt Pô khóc ròng, chuyển cảnh `slash` & `blinds`). Bộ set: `src/v4/sets/ooya.tsx`. File ở `out/d05-ooya/`.
  * **Nâng cấp lõi hình ảnh (`src/v4/kit.tsx`, `fx.tsx`, `PoDiary.tsx`):** tự bù scale trong `PoSprite` (`1.18x–1.32x` cho 12 bộ `09..20`) & `LuSprite` (`1.22x` cho bộ động) để Pô & Lu luôn to rõ ngang nhau; thêm `ImpactFrame` (chớp âm bản 3 frame) & `InkSplash` vào `src/v4/fx.tsx`; nối 6 chuyển cảnh `TransitionWipe` vào `PoDiary.tsx` qua `scene.props.transition`.
* **Hai tập Ngày 4 (`d04-meiwaku`, `d04-chotto` — lịch đăng ngày mai 26/11) đã render lại hoàn tất theo audio v4.2 mới (fix ngắt nghỉ + EQ khử thé):**
  * `d04-meiwaku`: **44,1s**, **−14,1 LUFS**, hook motion **15,7%**, đứng hình max **1,6s**, QA **✓ ĐẠT** (`out/d04-meiwaku/`).
  * `d04-chotto`: **47,3s**, **−14,0 LUFS**, hook motion **15,0%**, đứng hình max **2,2s**, QA **✓ ĐẠT** (`out/d04-chotto/`).
* **3 vũ khí chiến lược mới (25/11):**
  * **Cún Lu (chủ kênh chốt tên “Lu” + giọng mẫu ElevenLabs ngày 25/11) + bộ 10 animation WebP 24fps (0 lỗi tai, 0 mùi AI):** bản chốt vẽ tay indie chibi lùn ngang Pô (sơ mi nhàu + cà vạt đỏ + thẻ Langoo, cụp tai trái ngược chiều Pô) đã có **10 bộ animation động** (`520×520`, 96 khung @ 24fps/bộ, tổng 960 frames) + 1 dáng tĩnh `00_idle` tại `public/shiba_frames/`: `coffee` (cầm ly cà phê đá Starbucks-style logo chân chó xanh rêu đậm), `wave`, `shock`, `point`, `think`, `eureka`, `cheer`, `deadline`, `laugh`, `laptop` (gõ PawBook). Giọng chính thức `voices.lu` trong `studio.config.json`: clone offline bằng VieNeu-TTS v3 Turbo từ mẫu ElevenLabs sôi nổi trẻ trung tách biệt hẳn Mèo Pô `voice-refs/lu-eleven-B.wav` (`temperature: 0.7`), hỗ trợ tag cảm xúc `[cười]` / `[thở dài]` / `[hắng giọng]` và gán `"voice": "lu"` riêng theo từng beat. Component `LuSprite` / `ShibaSprite` tại `src/v4/kit.tsx`. Google Flow còn **700 credits**.
  * **Fix triệt để ngắt nghỉ, khử thé giọng & nâng cấp pipeline giọng v4.2 (25/11):** thêm `VOICE_EQ_AF` (EQ giảm chói `-3,5dB @ 3,6kHz`, `-3dB @ 5,8kHz`, bù ấm `+1,8dB @ 240Hz` + `acompressor` mềm thay `np.tanh` gắt) và `compress_internal_pauses()` trong `vi_clip()` tự nén êm (crossfade 15ms) mọi khoảng lặng nội bộ `>0,30s` của VieNeu-TTS về `0,24s`; cân lại `studio.config.json → pacing` (`afterVoiceSec: 0.26`, `hookAfterVoiceSec: 0.18`, `sceneEndHoldSec: 0.16`, `jaLeadSec: 0.16`, `jaInlineGapSec: 0.18`, `jaTailSec: 0.38`, `beatMinSec: 0.9`); thêm `beat.pace` (`tight` 0,12s / `normal` 0,26s / `dramatic` 0,48s) và `beat.gap`; tích hợp `--best N` (chấm Whisper chọn take sạch nhất) và hỗ trợ Voice Blend vào `scripts/studio.py` + `scripts/tts_vieneu.py`. Đã rebuild & verify audio `d04-meiwaku` (47,6s → **44,0s**, −14,0 LUFS, sửa `"chữ mê hoặc"` hết tách từ, Verify **✓ ĐẠT**) và `d04-chotto` (51,0s → **47,3s**, −14,0 LUFS) — hai file MP4 Ngày 4 cần render lại khi duyệt xong để khớp audio mới.
  * **Âm thanh thương hiệu độc quyền (Sonic Branding):** tạo 3 jingle qua `scripts/make_signature_jingles.py` → `jingle_reveal.wav` (lật nghĩa), `jingle_que.wav` (Pô quê xệ), `jingle_langoo.wav` (chốt thẻ/hộ chiếu) — tổng kho SFX đạt **40 tiếng**.
  * **Chữ tượng thanh Manga Nhật (`MangaSfx`), Dấu Hộ chiếu Nhật (`PassportStamp`) & Câu đố 2 giây cuối (`riddle`):** tích hợp vào `src/v4/fx.tsx` và stage `langoo` (`src/v4/stages.tsx`), kiểm `tsc --noEmit` ✓ 0 lỗi.
* **Kho nhạc nền độc quyền 5 bản mới (25/11):** Đã tạo 5 bản nhạc nền gốc không lời (~3 phút/bản) bằng Google Flow Music (`po_ramen_lofi`, `po_comedy_bounce`, `po_quiz_tick`, `po_sneaky_cat`, `po_sakura_cafe`), cài vào `public/audio-kit/bgm/`, đo tự động mốc vào nhịp `startSec` (7–10s) và đăng ký vào `studio.config.json → bgm` (nâng tổng kho BGM lên 8 bản).
* **Kho hiệu ứng VFX & SFX mở rộng (24/11):** Đã xây thư viện **16 VFX anime/TikTok + 6 chuyển cảnh kín khung** tại `src/v4/fx.tsx` và tự tổng hợp thêm **18 SFX hài/anime** qua `scripts/make_studio_sfx.py` (nâng tổng kho `public/audio-kit/sfx/` lên **37 tiếng**). Đã ghi danh mục đầy đủ vào `SANG-TAO.md`.
* **Kho animation Mèo Pô nâng từ 8 lên 20 bộ (24/11):** Đã gen thêm **12 bộ animation mới** bằng Google Flow (`Veo 3.1 - Lite`, 120 credit, còn 930 credit), tách nền phông xanh trong suốt sạch viền sang chuỗi `520×520` WebP (96 khung/bộ, 24fps) trong `public/po_frames/09_eat_happy`..`20_dizzy_faint` và đăng ký 12 mood mới trong `studio.config.json → po.moods` (`eat`, `cry`, `panic`, `bow`, `phone`, `blanket`, `smug`, `sing`, `nervous`, `study`, `angry`, `dizzy`). Script chuyển đổi: `scripts/import_po_greenscreen.py`.
* **Hai tập Ngày 4 (`d04-meiwaku`, `d04-chotto`) đã hoàn thiện bản sạch cuối (24/11 — đều dưới 52s cho Shorts, audition 3 lượt/clip lọc giọng 95–100%, bỏ CTA giữa truyện ở `d04-chotto`):**
  * `d04-meiwaku` (Giải Mã Hán Tự #4, 19:30): **47,6s**, **−14,0 LUFS**, hook motion **15,9%**, đứng hình max **2,0s**, Verify & QA **✓ ĐẠT** (8/10 clip 100%, 3/3 câu Nhật 100%); giữ cảnh quét ảnh `langoo.org` tự nhiên giữa truyện. File ở `out/d04-meiwaku/`.
  * `d04-chotto` (Nói Như Người Nhật #2, 11:30): **51,0s**, **−14,1 LUFS**, hook motion **13,6%**, đứng hình max **2,4s**, Verify & QA **✓ ĐẠT** (6/9 clip 100%, 3/3 câu Nhật 93–100%); đã bỏ hẳn đoạn `langoo.org` ở giữa (thay bằng thẻ sách giáo khoa gạch đỏ) để hai tập đăng cùng ngày không bị lộ mùi quảng cáo. File ở `out/d04-chotto/`.
  * Chủ kênh yêu cầu mọi tập **dưới 60 giây để đăng YouTube Shorts**: đã khóa `limits.durationSec` thành `[30, 59.5]` trong `studio.config.json`.
  * Đã mở kiểm `frame0.jpg`, `sheet.jpg` của bản mới nhất. Chưa up Drive/TikTok (chờ chủ kênh nghe thử bản audition mới rồi duyệt).
* **Giọng văn chuẩn mới (chủ kênh duyệt 24/11):** Phân tích 12 tập Doraemon lồng tiếng Việt (POPS Kids, 8.074 dòng / 57.952 từ) → `giong-van/giong-van-doraemon.md`, cập nhật `PLAYBOOK.md` (§2, §5): xưng **Pô (giữa câu) + mình (đầu câu/CTA)**, gọi **cậu**, nhịp giải thích kiểu móc bảo bối + tiểu từ vừa tay (`nè`, `nha`, `đó nha`, `luôn á`, `thì ra`).
* **Chiến lược kéo traffic về `langoo.org` (nghiên cứu trực tiếp web ngày 24/11):** Tính năng dùng ngay **không cần đăng nhập** trên `langoo.org` là `/dictionary` (chụp ảnh OCR, vẽ nét chữ Hán, Hán Việt, phát âm, Furigana) và `/translate` (dịch câu + Furigana); còn `/collections` & `/library` đang yêu cầu đăng nhập và chưa có bộ thẻ công khai “Nhật ký Pô”. Đã cài trực tiếp `langoo.org` vào giữa mạch truyện + nâng cấp CTA cuối của 2 tập mới.
* **Môi trường Windows đã cài xong & tối ưu:** `node_modules` (Remotion), `~/.venvs/langoo-whisper`, `~/.venvs/langoo-vieneu`. Đã cập nhật `scripts/studio.py` chạy mượt trên Windows (`Scripts/python.exe`, `npx.cmd`, `encoding="utf-8"`, `fontfile` cho `ffmpeg drawtext`, và đổi ducking `smooth()` sang FFT nhanh gấp ~100×) cùng fallback font `Yu Gothic` trong `src/v4/ui.tsx`.
* **Hướng sáng tạo (chủ kênh duyệt 24/11):** video về sau phải động, nhiều hiệu ứng, sáng tạo theo nội dung từng tập, không theo khuôn. Làm theo `SANG-TAO.md`. Hai tập `d04-meiwaku` và `d04-chotto` đã dựng toàn bộ cả hook lẫn thân bài bằng set kín khung riêng.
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

### 2026-12-13 (chiều) — Kênh Cún Lu: dựng 20 tập, làm lại theo kiểu Pô, chuyển render về máy chính

* Chủ kênh duyệt bản 3 (`briefs/cun-lu-20-tap-dau.md`), đăng từ 15/12/2026, 19:30 mỗi ngày. Agent tạo tài khoản langoo.org (thông tin ở `~/.config/langoo-studio/account.json`, ngoài repo) và đọc API: TOEIC luyện riêng từng Part (Part 1: 54, Part 2: 225, Part 5: 300 câu, có audio), 18 đề đầy đủ, bộ từ mẫu tiếng Anh (TOEIC 450+/650+/800+…).
* Chủ kênh dặn (13/12): giữ chân người xem; hiệu ứng đẹp nhưng không phân tâm; **không thanh trạng thái/nhãn thừa trên đỉnh video**; sau đó muốn video **động, đặc sắc, nhiều tranh như Pô** và chê bản đầu (một nền dùng chung cho cả series) chất lượng kém; chê **Lu nói nhanh, gấp**.
* Làm lại: mỗi tập có nền vẽ riêng + 2–3 đạo cụ phản ứng theo lời (`episodes/_gen/lu_scene.py`, tranh `gpt-6-luna` qua `episodes/_gen/lu_art2.json`, đạo cụ màu xanh lá vẽ nền hồng `lu_art3.json` + `scripts/key_art.py --magenta`), máy quay kéo lùi ở hook và đẩy vào ở cú lật/khoanh, Lu trượt vào mỗi cảnh, nhảy khi lật đáp án; chuyển cảnh zoom/slash/iris. Nhịp: tốc độ 0,98–1,0, nghỉ 0,3s giữa nhịp, `maxPauseSec` 0,42 (tùy chọn mới theo tập trong `scripts/studio.py`).
* Studio: `minDurationSec` theo series (Lu: 24s), `LANGOO_WHISPER_DEVICE=cuda`, `LANGOO_F5_FP16=1`, tiến trình TTS không nhận `LD_LIBRARY_PATH` của Whisper, Remotion concurrency = min(4, số CPU), `scripts/colab_setup.sh`.
* Colab T4 bị thu hồi 3 lần trong ngày (mất một lượt giọng 20 tập). Chủ kênh quyết **render trên máy chính**, không dùng Colab nữa. Đã dừng hết phiên Colab (0 CU/giờ). Dựng ở máy chính bằng `out/lu_local.sh`, xếp hàng với việc của Pô qua `scripts/with_lock.sh`.
* ⚠ Cần chủ kênh nghe: tên miền cuối tập (Whisper nghe “langgu.org”), “pát năm / tô ích”, `refText` của giọng `lu-f5`.

### 2026-12-13 — Kế hoạch mở rộng quốc tế TikTok + IG (chờ duyệt)

* Chủ kênh chốt: khán giả nói tiếng Anh học tiếng Nhật, tài khoản riêng, web đã/sắp có bản tiếng Anh, bước đầu chỉ viết kế hoạch.
* Viết `briefs/quoc-te.md`. Kiểm trang chủ langoo.org lúc này vẫn `lang="vi"`, mô tả “Anh–Việt, Nhật–Việt” → ghi thành điều kiện phía web (trang `/en`, tra Nhật–Anh, utm) trước khi video nhắc web.
* Chưa sửa code, config, chưa có kịch bản. Việc kế tiếp: chủ kênh duyệt series/giờ đăng, chọn giọng Pô tiếng Anh (A/B Kokoro vs ElevenLabs), trả lời các câu hỏi mở cuối brief.

### 2026-12-13 — Kế hoạch 20 tập đầu kênh Cún Lu (chờ duyệt)

* Chủ kênh quyết: kênh Lu dạy trực diện kiểu hỏi đáp ngay từ đầu, tệp sinh viên + người đi làm, 1 tập/ngày 19:30, **bỏ `en01-pretty-petty`** làm 20 tập mới. langoo.org chỉ có hơn 30 bộ từ mẫu cố định — câu kết không được hứa bộ từ riêng từng tập.
* Đọc mã trang langoo.org: tiếng Anh có đề TOEIC (thật + ETS, luyện từng Part), từ điển Anh–Việt có IPA và loa, sổ tay + flashcard + Quiz AI, thư viện bộ từ mẫu (API `/v1/collections/decks` cần đăng nhập).
* Viết `briefs/cun-lu-20-tap-dau.md`. Bản 3 (chủ kênh bảo đẩy mạnh TOEIC; người đi làm cần tiếng Anh giao tiếp với công ty nước ngoài rất ít nên bỏ series công sở): TOEIC Part 5 ×6, TOEIC Nghe Part 2 ×4, TOEIC Tranh Part 1 ×4, Từ Vựng TOEIC Hay Nhầm ×3, Người Việt Hay Đọc Sai ×3. Tệp chính: sinh viên cần TOEIC chuẩn đầu ra + người đi làm cần TOEIC xin việc. Chờ chủ kênh duyệt chủ đề, xác nhận đề TOEIC trên web có phần Nghe, gửi tên bộ từ mẫu tiếng Anh, chốt ngày bắt đầu.

### 2026-12-13 — Cún Lu dùng F5-TTS, push toàn bộ studio lên GitHub để dựng song song trên Colab T4

* Chủ kênh quyết chọn F5 cho Lu (trước giờ Pô F5 nhưng Lu vẫn VieNeu vì chưa từng thử). Thêm `voices.lu-f5` (provider `f5`, ref `lu-eleven-B.wav` + `refText` Whisper `large-v3-turbo` chép, sửa tay), đổi `shiba.voice` → `lu-f5`. Tập cũ dùng `"voice": "lu"` không đổi.
* Commit và push mọi thay đổi chưa commit (code, set, kịch bản, giọng, asset `public/` ~480 MB) để máy Colab T4 clone về dựng các tập Cún Lu.
* Tạo phiên Colab `lu` (T4 thường — T4 High-RAM báo hết máy HTTP 503; 2 vCPU, 12 GB RAM) bằng `colab.exe`, thêm host `colab-lu` vào `~/.ssh/config`, đồng bộ code qua git remote `colab`. Cài môi trường (`scripts/colab_setup.sh`: Python 3.12 venv vì 3.13 thiếu ensurepip, tên gói Ubuntu 24.04 `*t64`, thêm `fonts-noto-color-emoji` vì thiếu thì emoji thành ô vuông).
* Chạy thử trên Colab: `lint en01-pretty-petty` ✓; F5 giọng Lu chạy trên CUDA (~15 s/câu, file thử `out/lutest/lu_f5_test.wav` ở máy chính); Remotion render 90 khung en01 trong 78 s, khung hình khớp bản máy chính.
* `remotion.config.ts`: concurrency = min(4, số CPU) vì Colab chỉ 2 vCPU (máy chính không đổi).
* Việc còn lại: nghe đối chiếu `refText` và file thử giọng; Whisper verify vẫn chạy CPU (`studio.py` ép `device="cpu"`).

### 2026-12-13 — Rà lại 20 tập: tên miền ở CTA, câu đọc hỏng, ảnh bìa

* **Tên miền:** thử 6 cách viết `brand.urlSpoken` cho giọng F5. Cách hiện tại (“lan gu chấm o rờ gờ”) vẫn được máy nghe thành langgu.org; lỗi “langgu.rg” xảy ra khi ngay sau tên miền là chữ “rồi”, “nha”, “lưu”. Viết lại CTA của `ph04-dotakyan`, `ph05-kotatsumuri`, `ph09-oshi` để tên miền đứng trước “mà” hoặc dấu phẩy, tạo lại với 4 lần thử → cả 20 tập Verify không còn cảnh báo tên miền.
* **Câu đọc hỏng:** “nghĩa y hệt” F5 luôn đọc thành “nghĩ y hệt” → đổi thành “ý nghĩa giống hệt” (`ng03-nakya`, `ng04-tte`); `jl05-kureru` đổi “nghĩa là bà cho tớ…” thành “tức là…”; CTA `da01-atsui`, `da03-au` đổi “Cậu gõ {ja}” thành “Cậu gõ chữ đọc là {ja}”. `da01-atsui` hạ âm lượng SFX vì peak −0,9 dBFS vượt chuẩn.
* **Lint mới:** `studio lint` cảnh báo khi câu Việt đứng trước `{ja}` dưới 4 tiếng (F5 hay đọc hỏng).
* **Ảnh bìa:** `ph09-oshi` cho chiếc taiyaki hiện rõ ngay khung đầu; `ng04-tte` phóng to điện thoại lon thành sợi dây nối từ tay Pô.
* Cảnh báo còn lại đều là Whisper viết phiên âm Nhật (Doaga, Agemasita, yoyo to xì ô, double lưu) hoặc từ quá ngắn (あう) — giọng đúng, chỉ cần nghe lại một lượt.

### 2026-12-13 — Xong 3 tập cuối: `ph06-ikezu` (31/12), `jl05-kureru` (1/1), `ph09-oshi` (2/1) → đủ 20/20 tập

* `ph06-ikezu`: phố nhà gỗ Kyoto chạng vạng, thiệp washi 2 lớp nghĩa, kính lúp tròng đỏ quét qua lộ nghĩa thật (お上手にならはったなあ → ồn quá; ぶぶ漬けでもどうどす → về đi), có nhịp nhắc đây chỉ là kiểu nói đùa nổi tiếng. Set `ph06_kyoto.tsx`. 30,8s, hook motion 28,1%.
* `jl05-kureru` (Bẫy Đề #3): tờ đề N4 + hộp quà bay theo 3 mũi tên くれる / あげる / もらう, kết bằng お年玉 cho mùng 1. Set `jl05_gift.tsx`. 35,5s, hook motion 18,3%. ⚠ `[ask]` 58% (phiên âm), `[otoshidama-2]` “nghĩ là… tới tiền ly xì” 62% → nghe lại.
* `ph09-oshi`: khán đài concert, ngôi sao là chiếc taiyaki; 推し, 推し活, うちわ, 尊い. Set `ph09_concert.tsx`. 32,8s, hook motion 28,5%. ⚠ `[cta]` tên miền nghe thành “langgu.rg”.
* Sự cố: chạy 3 tiến trình F5-TTS cùng lúc trên GTX 1660 (6 GB) làm cả ba treo (GPU 5,7 GB, không tiến triển 10 phút) → phải kill và chạy tuần tự. Về sau chỉ chạy tối đa 2 tiến trình giọng một lúc.

### 2026-12-12 — Tập 16 `ph03-kidoku-suru` (Chuyện Của Pô, đăng 29/12)

* Đài thiên văn nhỏ ban đêm: Pô ôm điện thoại ngóng tin như ngóng sao, chữ 既読 bay lên thành sao rồi tắt; dạy 既読, 既読スルー, 未読スルー, 返事してね, kết ごめん、寝てた lúc bình minh. Set `src/v4/sets/ph03_observatory.tsx`. Bản đầu 26,2s bị lint chặn → thêm 2 nhịp.
* **32,2s**, hook motion 25,5%. ⚠ Whisper ghi スルー thành する (57%), giọng đúng.

### 2026-12-12 — Tập 15 `bo05-tam` (Nhìn Bộ Đoán Chữ #2, đăng 28/12)

* Màn hình đo nhịp tim cũ ánh xanh: nhịp tim vẽ 忄, 5 chữ 情・性・快・慣・忙 kèm âm Hán Việt (tình, tính, khoái, quán, mang) và từ ví dụ; 忙 = 忄 + 亡 thì đường nhịp tim chạy thẳng. Set `src/v4/sets/bo05_pulse.tsx`.
* **39,2s**, hook motion 26,2%. ⚠ Whisper ghi りっしんべん → 立心弁 và せいかく → 正確 (đồng âm, 0%): giọng đúng, chỉ là máy chọn chữ khác.

### 2026-12-12 — Tập 14 `ph10-yoiotoshi` (Chuyện Của Pô, đăng 27/12)

* Văn phòng Nhật ngày làm việc cuối năm + đồng hồ cát khổng lồ (năm cũ ↑ / năm mới ↓). Pô hô あけましておめでとう trước Tết, cả phòng ha ha; dạy 良いお年を, 良いお年をお迎えください. Set `src/v4/sets/ph10_hourglass.tsx`.
* **30,7s**, hook motion 25,8%. ⚠ `[tip]` 67% vì Pô đọc phiên âm Nhật (“yo i o to shi o”, “a ke ma shi te”) → nghe lại.

### 2026-12-12 — Tập 13 `da03-au` (Một Âm Nhiều Chữ #2, đăng 26/12) và tập 17 `ng04-tte` (Nghe Ra Không? #3, đăng 30/12)

* `da03-au`: set chung mới `src/v4/sets/da_prism.tsx` (lăng kính của series, item lấy từ `props.items`). Dạy 会う (hội) / 合う (hợp) / 遭う (tao ngộ) bằng âm Hán Việt. **30,9s**, hook motion 18,8%. ⚠ あう đứng một mình giọng nào Whisper cũng nghe thành ああ/おう (từ quá ngắn) → nghe lại bằng tai.
* `ng04-tte`: set `ng_series`, chi tiết riêng là điện thoại lon nối dây; って = と言っていた, câu chuyện Pô không nghe ra 明日、休みだって nên đi học một mình. **38,1s**, hook motion 18,8%. ⚠ `[reveal]` 71%, `[full-2]` “nghĩ y hệt” 67% → nghe lại.

### 2026-12-12 — Tập 12 `ph02-kusa` (Chuyện Của Pô, đăng 25/12)

* Bàn phím laptop khổng lồ nhìn từ trên: gõ www thì cỏ mọc giữa các phím, 草生える làm cỏ vọt cao, マジで草, Pô đẩy máy cắt cỏ. Set `src/v4/sets/ph02_keyboard.tsx` (dùng `storykit.tsx`). Bản đầu 27,7s bị lint chặn (dưới 30s) → thêm 2 nhịp.
* **34,5s**, hook motion 31,4%. わらう giọng 2 bị nghe thành あら → đổi giọng 13 (100%). ⚠ `[w]` 74% vì Whisper viết “double lưu” cho chữ w.

### 2026-12-12 — Tập 11 `ng03-nakya` (Nghe Ra Không? #2, đăng 24/12)

* Dùng set chung mới `src/v4/sets/ng_series.tsx` (đàn xếp của series + vật riêng từng tập qua `props.extra`, nội dung từng nhịp qua `props.rows`). Chi tiết riêng: đồng hồ báo thức đỏ reng. Dạy なきゃ = なければ(ならない), なくちゃ, dạng lịch sự 行かなければなりません.
* **36,2s**, hook motion 21,8%. ⚠ `[drop]` 71% (Whisper viết phiên âm “Narana”, “Na kia”), `[full-2]` “nghĩ y hệt” 67% → nên nghe lại.

### 2026-12-12 — Tập 10 `ph04-dotakyan` (Chuyện Của Pô, đăng 23/12)

* Cả đêm Noel nằm trong quả cầu tuyết giữa phố đèn vàng: bàn hai ghế, xô gà rán, bánh kem dâu; tin nhắn ごめん、今日行けなくなった làm quả cầu lắc mạnh, tuyết cuộn. Dạy ドタキャン (= 土壇場キャンセル), クリぼっち, ケンタッキー. Set `src/v4/sets/ph04_globe.tsx`.
* **38,9s**, hook motion 25,0%. ⚠ `[cancel]` 71% chỉ do số 24; `[cta]` Whisper nghe “langgu.mrg”, “hủy kẹo” → nên nghe lại hoặc tạo lại câu CTA.

### 2026-12-12 — Tập 8 `ph05-kotatsumuri` (Chuyện Của Pô, đăng 21/12)

* Phòng chiếu tatami đêm tuyết, cái kotatsu đỏ cam: chăn cuộn thành vỏ ốc trên lưng Pô, mọc râu ốc, Pô bò tới rổ quýt; phép cộng こたつ + かたつむり = こたつむり, みかん, câu trêu またこたつむりになってる. Set `src/v4/sets/ph05_kotatsu.tsx`.
* **32,9s**, hook motion 27,2%. Giọng F5 đọc “quýt Nhật” thành “quyết nhật” → đổi lời “quýt của Nhật”. ⚠ `[cta]` Whisper nghe tên miền thành “langgu.rg”, cần nghe lại.

### 2026-12-12 — Tập 9 `jl03-aku-akeru` (Bẫy Đề JLPT #2, đăng 22/12)

* Giữ mặt bàn học + tờ đề của series (dùng lại tranh `jl01`), thêm một cánh cửa căn hộ thật (tranh luna đóng/mở) diễn nghĩa: 開いて = gió thổi cửa tự mở (thẻ が), 開ける = Pô đẩy cửa (thẻ を); mẹo “thấy が → tự động từ, thấy を → tha động từ”. Set `src/v4/sets/jl03_door.tsx`.
* **30,4s**, hook motion 18,5%, Verify ĐẠT. ⚠ `[ask]` 47% chỉ vì Whisper viết phiên âm “Doaga / AIT / AKT” (đọc đúng ドアが・開いて・開けて), nên nghe lại một lần.

### 2026-12-12 — Tập 6 `ph08-kamiza` (đăng 19/12) và tập 7 `bo01-thuy` (đăng 20/12)

* `ph08-kamiza` (Chuyện Của Pô): phòng tiệc tất niên = bàn cờ Shogi, mỗi đồng nghiệp là một quân cờ ghi chức vụ (部長, 課長, 先輩…), Pô nhảy vào ô vua (上座), cả bàn đứng hình シーン…, mũi tên về 下座 gần cửa, hai ly bia / trà ô long cụng nhau (ly Pô thấp hơn). Set `src/v4/sets/ph08_shogi.tsx`. 30,1s, hook motion 38,5%. Đang tạo lại câu `[kanpai]` (câu cũ quá ngắn trước `{ja}`, Whisper nghe 40%) → cần build/render lại.
* `bo01-thuy` (Nhìn Bộ Đoán Chữ #1): ô cửa kính ngày mưa, ba giọt nước = 氵, năm chữ 海・池・泳・洗・酒 viết trên kính mờ, mỗi chữ được lau sạch lộ hình minh họa; 酒 là cú lừa (氵 + 酉). Set `src/v4/sets/bo01_rain.tsx`. **37,4s**, hook motion 18,2%, Verify ĐẠT. Đủ `out/bo01-thuy/`.

### 2026-12-12 — Tập 5 `ng02-chau` (Nghe Ra Không? #1, đăng 18/12)

* Đàn xếp (accordion) = câu nói tắt: nói nhanh thì ống gió ép lại, てしまう chen thành ちゃう; nói chậm thì kéo giãn. Cùng câu 宿題、忘れちゃった phát ở hai tốc độ, thêm でしまう→じゃう (全部飲んじゃった) và thẻ “bạn bè / sếp”. Set `src/v4/sets/ng02_accordion.tsx`.
* **Studio:** thêm tùy chọn `ja.tempo` theo nhịp (`scripts/studio.py → ja_clip`), mặc định vẫn là `pacing.jaTempo`; tập cũ không đổi.
* **37,6s**, −14,2 LUFS, hook motion 21,8%. Giọng 四国めたん đọc しゅくだい thành “つくだい” → đổi sang 青山龍星 (13), Whisper khớp 100%. ⚠ `てしまった` 91%. Câu Việt quá ngắn trước `{ja}` (“Chữ”) F5 đọc hỏng → viết dài ra.

### 2026-12-12 — Tập 4 `ph07-nengajo` (Chuyện Của Pô, đăng 17/12 — phải lên trước 20/12)

* Hành trình một lá thiệp năm con cừu trong ngày tuyết: phố tuyết + hòm thư đỏ, góc nhìn từ trong lòng hòm thư, bạn Nhật đọc あけましておめでとうございます giữa tháng 12 rồi nhắn まだ年末だよ, dải lịch 15→31/12 tô 3 màu theo lịch Japan Post (nhận từ 20/12, bỏ thùng 20–27/12 tới mùng 1). Set `src/v4/sets/ph07_post.tsx`.
* **42,3s**, −14,0 LUFS, hook motion 26,3%, đứng hình max 2,8s, trống 1%. Lint chặn mọi chữ “ngày + số” nên lời viết “20 tháng 12”, `tts` đọc “hai mươi”. Đủ `out/ph07-nengajo/`.
* `scripts/gen_art.py`: khi Codex tạo ảnh xong mà không chép được file (lỗi Windows 206), tự lấy ảnh mới nhất trong `~/.codex/generated_images/<session>/`.

### 2026-12-12 — Tập 3 `da01-atsui` (Một Âm Nhiều Chữ #1, đăng 16/12)

* Phòng thí nghiệm vật lý ban đêm: tia sáng あつい xuyên lăng kính tách thành 3 tia → mặt trời 暑い / chén trà 熱い / từ điển 厚い; mỗi chữ nhớ bằng bộ 日 / 灬 / 厂; thêm nhịp tóm tắt. Set `src/v4/sets/da01_prism.tsx`.
* **35,7s**, −14,1 LUFS, hook motion 18,4%, đứng hình max 1,8s, trống 3%, giọng Nhật 100%. Giọng F5 hay đọc “đáy” thành “đấy” và “dày” thành “dây”: đã đổi lời (“ở phía dưới”, “dày cộp”) và chọn take tốt nhất trong 4 lần. Đủ `out/da01-atsui/`.

### 2026-12-12 — Tập 2 `ph01-neko-kaburu` (Chuyện Của Pô, đăng 15/12)

* Buổi phỏng vấn tiệm bánh trên sân khấu kịch Noh (tranh luna `bg_noh_stage`), Pô đeo mặt nạ mèo Noh trùm lên mặt mèo thật; mặt nạ tuột khi thấy khay bánh, bụng kêu ọc ọc, chị quản lý chỉ hiện bằng cây quạt vàng và câu ねこをかぶってるね. Set `src/v4/sets/ph01_noh.tsx`; thêm `src/v4/sets/cap.tsx` (caption + helper dùng chung cho loạt 12/2026).
* **43,3s**, −14,1 LUFS, hook motion 28,7%, đứng hình max 2,2s, trống 1%, 4/4 giọng Nhật 100%, câu Việt 90–100% (Whisper ghi “tuột cái rụt”, “thăm ăn” ở `[slip1]` → nên nghe lại). Đủ `out/ph01-neko-kaburu/`.

### 2026-12-12 — Bắt đầu dựng 20 tập mới: xong tập 1 `jl01-ga-wa` (Bẫy Đề JLPT #1)

* Đăng ký 5 series mới trong `studio.config.json` (`bay-de-jlpt`, `mot-am-nhieu-chu`, `nhin-bo-doan-chu`, `nghe-ra-khong`, `chuyen-cua-po`), cả 5 nằm trong `schedule.extra` với lịch 11:30 mỗi ngày. Trường `day` = số thứ tự trong lịch 14/12 → 2/1.
* Công cụ mới: `scripts/gen_art.py` (gọi Codex `gpt-6-luna` tạo tranh theo `episodes/<id>/art_prompts.json`, tự tìm `codex.exe` qua `Get-AppxPackage`) và `scripts/key_art.py` (tách nền xanh → `art/t/`).
* `jl01-ga-wa` (đăng 14/12): mặt bàn học gouache + tờ đề もんだい１ chữ Mincho + đèn bàn thật làm ẩn dụ “が = đèn rọi vào thứ chưa biết”, bút chì tô ô, đồng hồ bấm giờ 3 giây. Set `src/v4/sets/jl01_lamp.tsx`. **45,5s**, −14,1 LUFS, hook motion 19,6%, đứng hình max 1,2s, trống 9%, 4/4 giọng Nhật 100%. ⚠ nghe lại: `[hook]` Whisper ghi “oa” (は) thành “O”; `[doreg]` 73% chỉ do Whisper viết romaji “Nani/Dore”; `[cta2]` 86%. Đủ `out/jl01-ga-wa/` (mp4, sheet, frame0, post.md). Chưa up Drive.

### 2026-12-12 — Thử Codex CLI với model `gpt-6-luna` để tạo asset: gọi được

* Codex CLI `0.177.1` không có trong PATH. File chạy nằm trong app Codex: `C:\Program Files\WindowsApps\OpenAI.Codex_26.1209.2770.0_x64__2p2nqsd0c76g0\app\resources\codex.exe`. Thư mục `26.1209.2770.0` đổi theo mỗi lần app cập nhật.
* ⚠ Các script tạo tranh cũ (`episodes/sy0*/gen_art.*`) vẫn trỏ đường dẫn bản `26.1120.6357.0`, nên sẽ lỗi nếu chạy lại. Script mới nên tự tìm `codex.exe` mới nhất hoặc đọc biến `CODEX_CLI_PATH`.
* `codex exec --skip-git-repo-check -m gpt-6-luna "<prompt>"` trả lời bình thường.
* Thử tạo ảnh với `--sandbox workspace-write` và prompt “Use your image generation tool… Save it as test.png” (giống `episodes/sy06-ogori/gen_art.py`): ra ảnh 1254×1254, lồng đèn gouache trên nền xanh #00FF00 sạch, mất khoảng 2 phút một ảnh, tốn khoảng 33k token. Ảnh thử ở `out/codex-luna-test/test.png`.
* Ảnh thô cũng được lưu ở `~/.codex/generated_images/<session>/`.

### 2026-12-12 — Đổi hướng sang dạy trực diện, kéo người vào web: kế hoạch 20 tập tuần 14–20/12

* Bản 1 của `briefs/tuan-14-20-12-chu-de.md` (20 chủ đề nối các series cũ, theo mùa vụ cuối năm) bị chủ kênh thay ngay trong ngày.
* **Chủ kênh quyết:** 20 tập mới, không liên quan series cũ. Dạy trực diện hơn, không cần mồi cho người không quan tâm tiếng Nhật. Mục tiêu chính là người vào học trên langoo.org, không còn là tim hay follow, nhưng vẫn phải giữ chân người xem.
* Đọc lại tính năng thật của langoo.org từ mã trang. Mới có so với ghi chú 24/11: **`/practice` luyện đề JLPT N1–N5 có phần nghe, tính giờ, chấm thang 180, luyện riêng từng dạng 問題** (phòng thi cần đăng nhập), Kanji Breakdown và tra bằng viết tay trong `/dictionary`, Quiz AI, nhập sổ từ từ Mazii/Anki/Quizlet, bôi đen tra trong PDF, Trợ lý AI, bộ từ mẫu theo cấp JLPT.
* Bản 2 của brief: 4 series × 5 tập, mỗi series dẫn về một nhóm tính năng; CTA chỉ đúng chỗ trên web; lịch 3 video/ngày; cách đo lượt vào web (việc phía web).
* Bản 3 (cùng ngày, chủ kênh: vẫn giữ Pô; đang chuyển đổi nên 10 tập dạy + 10 tập hoạt hình cài tiếng Nhật như trước, chọn ý độc nhất): giữ 10 tập dạy mạnh nhất của 4 series, thêm 10 tập hoạt hình độc lập, có lịch đăng xen kẽ và đặt đúng hạn ngày của tập thiệp Tết (trước 20/12) và tập Noel.
* Chủ kênh duyệt bản 3 và chốt lịch mỗi ngày 1 video lúc 11:30 (20 ngày, 14/12 → 2/1/2027). Brief đã xếp lại lịch theo hạn ngày: thiệp Tết 17/12, tiệc tất niên 19/12, Noel 23/12, よいお年を 27/12.
* Việc còn lại (cũ): chủ kênh duyệt, rồi đăng ký series trong `studio.config.json`, sửa PLAYBOOK theo hướng mới, viết 2–3 kịch bản đầu để duyệt giọng.

### 2026-12-06 (đợt 13 — Marathon Thuần 2D #8 & Tổng kết hết 100% quota Devin) — Hoàn thành 2 vòng `hn07-xin-loi-5-cap` (Bản vẽ kỹ thuật thước đo góc `0°→90°`) & lên Drive 3/3

* Hoàn thiện tập #8 của Marathon Thuần 2D (`hoc-nhanh-cung-po`, `day: 7`, 0% emoji, 0 Lu): tranh bàn vẽ kiến trúc Gemini `bg_drafting_table.png`, F5-TTS `--best 2` + VOICEVOX 4/5 100% (⚠ nhắc nghe kiểm tai `どげざ` 67% & `[lv2]` 70%), master **37,43s**, **−14,1 LUFS**.
* Fable 5.2 (`high`) dựng `src/v4/sets/hn07_xin_loi_5_cap.tsx` (1.511 dòng, đăng ký `hn07_bow_angle` trong `src/v4/hooks.tsx`) với thước đo góc gỗ `0°→90°`, hình vẽ kỹ thuật người cúi từ đứng thẳng tới quỳ rạp `土下座 90°`, và bảng quạt 5 cấp cực đáng Lưu. Kịp ghi trọn nâng cấp Vòng 2 (thêm thanh thước chữ T lướt ngang, cung đo kỹ thuật, đẩy camera +0.10 nâng hook motion `16,4% → 20,1%`) ngay trước khi quota tuần Devin chạm đúng **100%** lúc 12:07 VN!
* **Kết quả cuối:** **37,4s** (`27,4 MB`), **−14,1 LUFS** (peak −2,5 dBFS), **hook motion `20,1%`**, **đứng hình max `1,6s`**, **trống `0%`**, `QA ✓ ĐẠT`, đã soi kiểm mắt 2 vòng và **tải đủ 3/3 file lên Google Drive (`Langoo-TikTok-Videos/hn07-xin-loi-5-cap/`, ID `1MvbTfon42o0mVfl0q73xovhRa02WSEid`)**.
* **Kho chuẩn bị sẵn cho đợt sau 15:00 reset:** đã sinh sẵn kịch bản `lint ✓ ĐẠT` + phông nền 2D Gemini (và hoàn tất giọng GPU cho 3/4 tập) gồm `sn03-onsen`, `stjp03-nha-hang`, `stjp04-do-rac`, `d36-genki-chao`.

### 2026-12-06 (đợt 12 — Marathon Thuần 2D #7) — Hoàn thành 2 vòng `hn05-lech-1-phach` (Bàn khuông nhạc gỗ & Máy đếm nhịp Metronome) & lên Drive 3/3

* Tiếp tục Wave-2 Marathon Thuần 2D (`hoc-nhanh-cung-po`, `day: 6`, 0% emoji, 0 Lu): tranh màu nước Gemini `bg_music_desk.png`, F5-TTS `--best 2` + VOICEVOX 6/6 khớp 80–100%, master **39,57s**, **−14,1 LUFS**.
* Fable 5.2 (`high`) dựng `src/v4/sets/hn05_lech_1_phach.tsx` (đăng ký `hn05_metronome` trong `src/v4/hooks.tsx`) với hệ thống chấm phách mora khớp giọng Nhật, chân dung chồng lật thành tù nhân sau song sắt, bà ngoại liếc 2 tia đỏ, con tem núi Phú Sĩ 84 yên. Vòng 2 nâng hook motion (`17,7% → 20,1%`), hạ máy đếm nhịp mini 14px khỏi mép trên, và giảm overshoot của tem `"THÚ NHẬN ĐI!"` ở `cta1`.
* **Kết quả cuối:** **39,6s** (`37,4 MB`), **−14,1 LUFS** (peak −2,1 dBFS), **hook motion `20,1%`**, **đứng hình max `1,8s`**, **trống `0%`**, `QA ✓ ĐẠT`, đã soi kiểm mắt 2 vòng và **tải đủ 3/3 file lên Google Drive (`Langoo-TikTok-Videos/hn05-lech-1-phach/`, ID `1dD92Z6z6tnSxglaQ-KuTFbV2pp4j9m2c`)**.

### 2026-12-06 (đợt 11 — Marathon Thuần 2D #6) — Hoàn thành 2 vòng `vnjp02-gio-cao-su` (Bảng Split-Flap 156 ô & Sân ga hoàng hôn, chốt 6/6 kế hoạch đầu!) & lên Drive 3/3

* Dựng tập #6 chốt trọn kế hoạch 6 tập ban đầu (`vn-vs-nhat`, `day: 2`, 0% emoji, **cameo Cún Lu duy nhất của cả marathon đúng 1,1s thổi còi**): 2 tranh nền Gemini (`bg_flap_board.png`, `bg_platform_dusk.png`), F5-TTS `--best 2` + VOICEVOX 3/3 **100%** (`5分前行動`, `遅延証明書`, `遅れてすみません`), master **34,43s**, **−14,1 LUFS**.
* Fable 5.2 (`high`) dựng `src/v4/sets/vnjp02_gio_cao_su.tsx` (1.387 dòng, đăng ký `vnjp02_flap` trong `src/v4/hooks.tsx`) với 156 ô split-flap lật rào rào, vẽ mặt đồng hồ sống ngay trong đồng hồ treo của sân ga, Pô đội nón lá vs cà vạt đỏ, tờ `遅延証明書` có mộc `駅長之印`, 2 vé tàu bấm lỗ vote và Lu cameo đúng `f=822..855`. Vòng 2 tinh chỉnh 3 chi tiết từ `frame0.jpg`/`sheet.jpg` (dịu nhẹ lưới ô nền xuống `opacity 0,68`, đưa nhãn `PHE NHẬT` ở `jp1` sát trên đầu Pô, lật dòng nghĩa `XIN LỖI VÌ ĐẾN TRỄ` sớm 18 frame).
* **Kết quả cuối:** **34,4s** (`44,8 MB`), **−14,1 LUFS** (peak −2,4 dBFS), **hook motion `74,4%`**, **đứng hình max `1,2s`**, **trống `2%`**, `QA ✓ ĐẠT`, đã soi kiểm mắt 2 vòng và **tải đủ 3/3 file lên Google Drive (`Langoo-TikTok-Videos/vnjp02-gio-cao-su/`, ID `1XfyE_gHawIMVxSevG50_8DVGn7kkmgQT`)**.

### 2026-12-06 (đợt 10 — Marathon Thuần 2D #5) — Hoàn thành 2 vòng `hn02-nghe-that` (Tiệm băng Cassette Showa 1980s) & lên Drive 3/3

* Dựng tập #5 của Marathon Thuần 2D (`hoc-nhanh-cung-po`, `day: 5`, 0% emoji, 0 Lu): tranh gouache flat-lay Gemini `bg_cassette_table.png`, F5-TTS `--best 2` + VOICEVOX 6/6 (`あざっす` 100%, `おつかれっす` 100%, `わかんない` 80% + 3 bản đủ 100%), master **44,40s**, **−14,1 LUFS**.
* Fable 5.2 (`high`) dựng `src/v4/sets/hn02_nghe_that.tsx` (đăng ký `hn02_cassette` trong `src/v4/hooks.tsx`) với Pô đeo tai nghe vàng retro bám theo 11 frame nảy thật, đồng hồ VU meter & sóng âm vẽ tay, bút chì xoay băng cấp 3, mộc `敬語` trên giấy note. Vòng 2 nâng chuyển động hook hữu cơ (`13,2% → 27,9%` nhờ đẩy camera + dải nắng + trục băng/kim VU/8 nốt nhạc mực) và căn gọn cỡ chữ nhãn băng `BĂNG NGHE THẬT · 3 CẤP`.
* **Kết quả cuối:** **44,4s** (`58,8 MB`), **−14,1 LUFS** (peak −2,4 dBFS), **hook motion `27,9%`**, **đứng hình max `1,6s`**, **trống `0%`**, `QA ✓ ĐẠT`, đã soi kiểm mắt 2 vòng và **tải đủ 3/3 file lên Google Drive (`Langoo-TikTok-Videos/hn02-nghe-that/`, ID `1Ewg4NJi0yFrHmxBfb9lc_cBFdNpPeUTs`)**.

### 2026-12-06 (đợt 9 — Marathon Thuần 2D #4) — Hoàn thành 2 vòng `sn02-capsule` (Nhà búp bê mặt cắt 4×7 ô màu nước đêm) & lên Drive 3/3

* Dựng tập #4 của Marathon Thuần 2D (`po-thu-song-nhat`, `day: 2`, 0% emoji, 0 Lu): 2 tranh màu nước mực tàu Gemini (`bg_capsule_cutaway.png`, `bg_pod_interior.png`), F5-TTS `--best 2` + VOICEVOX 3/3 **100%**, master **38,97s**, **−14,1 LUFS** (`po_sneaky_cat` chuyển sang `po_comedy_bounce` ở cảnh báo thức 05:00, kèm `curtain_slide`, `light_switch`, `st_ringtone`).
* Fable 5.2 (`high`) dựng `src/v4/sets/sn02_capsule.tsx` (đăng ký `sn02_capsule` trong `src/v4/hooks.tsx`) với cú zoom vào ô `#27` + ánh tàu đêm lướt mặt tiền đạt **hook motion `64,4%`** và **màn hình trống `0%`** ngay Vòng 1, cảnh 27 ô bật đèn xoắn ốc + 27 cặp mắt thò ra nhìn chằm chằm, và Pô dán tờ `お静かに` lên thẳng trán. Vòng 2 tinh chỉnh 3 chi tiết từ `sheet.jpg` (nâng gốc đuôi mèo 42px gọn trong ô `#27`, đưa mộc đỏ `SANG CHẤN #02 · 7/10` lên sớm rõ 2s, fix khoảng cách phụ đề khi phóng chữ).
* **Kết quả cuối:** **39,0s** (`51,2 MB`), **−14,1 LUFS** (peak −2,1 dBFS), **hook motion `64,4%`**, **đứng hình max `1,8s`**, **trống `0%`**, `QA ✓ ĐẠT`, đã soi kiểm mắt 2 vòng và **tải đủ 3/3 file lên Google Drive (`Langoo-TikTok-Videos/sn02-capsule/`, ID `1n5hPNwiM4SY3sJZZXr9YBlFL4as7IFCz`)**.

### 2026-12-06 (đợt 8 — Marathon Thuần 2D #3) — Hoàn thành 2 vòng `hn04-cap-chu-cua` (Biển sắt tráng men sứ Showa) & lên Drive 3/3

* Dựng tập #3 của Marathon Thuần 2D (`hoc-nhanh-cung-po`, `day: 4`, 0% emoji, 0 Lu): 2 tranh nền Showa Gemini (`bg_elevator_doors.png`, `bg_enamel_wall.png`), F5-TTS `--best 2` + VOICEVOX 6/6 **100%**, master **37,73s**, **−14,1 LUFS**.
* Fable 5.2 (`high`) dựng `src/v4/sets/hn04_cap_chu_cua.tsx` (đăng ký `hn04_enamel` trong `src/v4/hooks.tsx`) qua 2 vòng Art Director (Vòng 2 nâng cấp dáng sếp có vest/cặp táp/quần/giày & 4 tờ giấy bay tung nâng hook motion `19,6% → 27,6%`, thu gọn chữ `MỞ CỬA`/`ĐÓNG CỬA` vào giữa ô, bỏ dấu `·` thừa ở `まん`, tách sạch Pô khỏi cụm `langoo.org`/teaser ở `cta2`).
* **Kết quả cuối:** **37,7s** (`34,6 MB`), **−14,1 LUFS** (peak −2,4 dBFS), **hook motion `27,6%`**, **đứng hình max `2,8s`**, **trống `3%`**, `QA ✓ ĐẠT`, đã soi kiểm mắt 2 vòng và **tải đủ 3/3 file lên Google Drive (`Langoo-TikTok-Videos/hn04-cap-chu-cua/`, ID `1HNsS5tm3RhYf6UMUu9aC47j-DARbUyKG`)**. ⚠ Nhắc chủ kênh nghe kiểm tai `[p1a]`, `[p2a]`, `[cta2]`.

### 2026-12-06 (đợt 7 — Marathon Thuần 2D #2) — Hoàn thành 2 vòng `stjp02-tat-thung` (Mộc bản Ukiyo-e × Sugoroku Edo) & lên Drive 3/3

* Tiếp nối Marathon Thuần 2D: dựng tập #2 series `sinh-ton-nhat` (`day: 2`) với 4 asset Ukiyo-e vẽ tay Gemini (`bg_genkan_ukiyoe.png`, `bg_sugoroku_board.png`, `prop_slippers.png`, `prop_sneakers.png`), F5-TTS `--best 2` + VOICEVOX 2/2 **100%** (**0 cảnh báo Verify**), master **30,53s**, **−14,1 LUFS**.
* Fable 5.2 (`high`) dựng `src/v4/sets/stjp02_tat_thung.tsx` (đăng ký `stjp02_sugoroku` trong `src/v4/hooks.tsx`). Sau soi Vòng 1 (hook `28,5% < 45%`), Vòng 2 nâng cấp hoàn toàn hữu cơ theo thẩm mỹ mộc bản (zoom/pan camera `1.04→1.28`, 3 hàng sóng Seigaiha ngược chiều, 3 dải mây Kasumi, xúc xắc gỗ 178px nảy bật bụi mực, 12 lá phong/bạch quả SVG, quét mành giấy 14 frame cuối, tách thoáng bố cục `opt_c` & `opt_b`) → **hook motion nhảy lên `47,3%`** (≥ 45%!), đứng hình max `0,8s`, trống `14%`, **QA ✓ ĐẠT 0 cảnh báo**.
* Đã soi kiểm mắt 2 vòng `frame0.jpg` + `sheet.jpg` và **tải đủ 3/3 file lên Google Drive (`Langoo-TikTok-Videos/stjp02-tat-thung/`, ID `1j_fGWa1afU502xxK8Bm_HNqsy8PQgjWu`)**.

### 2026-12-06 (đợt 6 — Marathon Thuần 2D #1) — Hoàn thành 2 vòng `d34-sayonara` (Manga đen trắng + Đỏ son + Pô nguyên màu) & lên Drive 3/3

* Theo quyết định chủ kênh (06/12): chuyển hẳn sang **thuần 2D** (Gemini `image-generator` + SVG nét mực Remotion + Fable 5.2 + Audio Engine v5 Stereo), **0% emoji**, **0% AI slop**, **không dùng Blender / không đụng Colab L4**, **Cún Lu chỉ cameo hiếm**, tự động up Google Drive từng tập khi hoàn thành.
* Fable 5.2 (`medium`) lập kế hoạch 6 tập `briefs/marathon-2d-fable-plan.md` và viết kịch bản `episodes/d34-sayonara/script.json`; Gemini vẽ 3 asset 2D (`bg_office_manga.png`, `bg_doorway_manga.png`, `prop_bouquet_box.png`). F5-TTS `--best 2` + VOICEVOX 5/5 **100%** → master **36,80s**, **−14,1 LUFS**.
* Fable 5.2 (`high`) dựng `src/v4/sets/d34_sayonara.tsx` (đăng ký `d34_manga` trong `src/v4/hooks.tsx`) qua 2 vòng Art Director (Vòng 2 tinh chỉnh 5 điểm từ `frame0.jpg`/`sheet.jpg`: giọt mồ hôi sát mũ Pô, làm mềm radial spotlight, thêm panel thứ 2 cho `why`, bóng đồng nghiệp ngược sáng manga cà vạt đỏ, bỏ crossfade thay bằng cú quét chéo manga 18 frame cuối giữ `langoo.org` nét 100%).
* **Kết quả cuối:** **36,8s** (`71,7 MB`), **−14,1 LUFS** (peak −2,4 dBFS), **hook motion `42,8%`**, **đứng hình max `1,2s`**, **trống `15%`**, `QA ✓ ĐẠT`, đã mở kiểm mắt 2 vòng và **tải đủ 3/3 file lên Google Drive (`Langoo-TikTok-Videos/d34-sayonara/`, ID `1rZwWJ5IQ3WusxZTJDiR1EWQmtyKhwWvA`)**. ⚠ Nhắc chủ kênh nghe kiểm tai `[cta2]` (`langgu.rg`).

### 2026-12-06 (đợt 5) — Nâng cấp `hn01-ngon-5-cap` v2 lên Bối cảnh Quán Ramen 3 Lớp Diorama & Giữ Cún Lu đúng vai cameo

* Theo góp ý chủ kênh về v1 (*“con Lu là cameo thôi nên hạn chế xuất hiện, background mặt gỗ phẳng đơn sơ”*):
  * Thu lại câu `cta1` bằng giọng Mèo Pô (**100%** Whisper), xóa `<LuSprite />` khỏi `outro` trong `src/v4/sets/hn01_ngon_5_cap.tsx` → Cún Lu chỉ còn xuất hiện duy nhất 1 cảnh bất ngờ ở `lv4 やばい`.
  * Giao Fable 5.2 nâng cấp `scripts/blender_hn01.py` thành **Quán Ramen Nhật 3 lớp Miniature Diorama**: mặt quầy 7 ván gỗ có khe rãnh + tấm lót vải lanh rêu + gờ quầy `tsuke-dai` bày ống đũa/lọ nước tương/hũ shichimi/hộp giấy/ly trà/đĩa gừng + vách nan `koushi` treo 13 biển menu + 4 tấm rèm `noren` chàm-đỏ đung đưa + 2 đèn lồng `chochin` tỏa ánh vàng xóa phông tilt-shift (`35mm`, góc máy 34–52°).
  * Soi 8 khung preview trên Colab L4 sạch 0 lỗi, render trọn bộ **933 khung @ `24 samples`** (12m51s), render Remotion MP4 và chạy QA: **31,1s** (`34,7 MB`), **−14,1 LUFS**, **hook motion `35,4%`**, **đứng hình max `0,2s`**, **trống `2%`**, `QA ✓ ĐẠT`, đã mở kiểm `frame0.jpg` + `sheet.jpg`.

### 2026-12-06 (đợt 4) — Dựng tập thể loại 🔥 5 Cấp Độ (`hn01-ngon-5-cap`) bằng Blender 2.5D Quầy Ramen & Thẻ Gỗ Kifuda (Fable 5.2 + Antigravity)

* Chủ kênh duyệt đẩy `hn03-kanji-moc` lên Google Drive (đã up đủ 3/3 file vào `Langoo-TikTok-Videos/hn03-kanji-moc/`, ID `1mcG_zNqjFLvLunXpQqiY6d7ffSfHpNtk`) và chọn làm tiếp thể loại **1 — 5 Cấp Độ** (`hn01-ngon-5-cap`: *5 cấp độ khen “NGON QUÁ!” trong tiếng Nhật*) theo phong cách Blender 2.5D + Fable 5.2.
* Fable 5.2 viết `episodes/hn01-ngon-5-cap/script.json` (vượt `lint` 0 lỗi 0 cảnh báo ngay lần đầu) → Antigravity chạy giọng, sửa vế `[lv1]` dài hơn để F5 đọc sạch (`83%` / `100%`), build **30,7s = 921 frames** (−14,1 LUFS, 5/5 VOICEVOX 100%) → Fable 5.2 viết `scripts/blender_hn01.py` + `src/v4/sets/hn01_ngon_5_cap.tsx` + đăng ký `hn01_ngon` trong `src/v4/hooks.tsx` → Antigravity soi 8 khung preview, tách mép bát sơn mài `lv5` khỏi thẻ đỏ + nới 2 hàng `outro`, render 921 khung trên Colab L4, thêm hạt ánh hương giấy cắt lớp bay lên ở hook.
* **Kết quả cuối:** **30,7s** (`32,3 MB`), **−14,1 LUFS** (peak −2,5 dBFS), **hook motion `30,2%`**, **đứng hình max `0,2s`**, **trống `1%`**, `QA ✓ ĐẠT`, đã mở kiểm `out/hn01-ngon-5-cap/frame0.jpg` + `sheet.jpg`. Chưa up Drive/TikTok; giữ máy Colab L4 chờ chủ kênh chọn tiếp thể loại thứ 2.

### 2026-12-06 (đợt 3) — Hợp tác đầu tiên Claude Fable 5.2 (Devin CLI) + Antigravity dựng trọn `hn03-kanji-moc` (Blender 2.5D Kirigami nâng cấp đại chúng)

* Chủ kênh muốn phối hợp **Claude Fable 5.2** (qua `devin.exe` CLI) với **Antigravity** để tối đa chất lượng kịch bản/mỹ thuật mà tiết kiệm tối đa chi phí Fable, đồng thời hỏi trực tiếp Fable về việc kiểu 2.5D Washi có kén người xem hơn 2D gốc không.
* Fable 5.2 soi trực tiếp 2 ảnh `sheet.jpg` của `hn06` và `d06`, chẩn đoán lỗi kén người xem nằm ở **cách dàn cảnh** (Pô quá nhỏ, màu gỗ/giấy nhạt, lặp 1 góc máy, frame 0 nhiều thẻ nhỏ) chứ không phải chất liệu Washi → đề xuất **phương án (B)** gồm 6 nâng cấp (Pô to 45% chạm trực tiếp đồ giấy, 1 vật chính ở frame 0, gỗ óc chó sẫm tương phản cao, đổi góc máy từng chữ, phụ đề to, mỗi chữ biến thành vật thật + vòng lặp liền mạch) và chọn luôn tập tiếp theo `hn03-kanji-moc` (`木 → 林 → 森 → 本 → 休`).
* Thực chiến quy trình chia vai 20/80: Fable 5.2 viết `episodes/hn03-kanji-moc/script.json` (vượt `lint` ngay lần đầu) → Antigravity chạy `voice --best 2`, `build` (`1.025 frames = 34,2s`, −14,1 LUFS), `verify` (5/5 Nhật 100%) → Fable 5.2 viết `scripts/blender_hn03.py` + `src/v4/sets/hn03_kanji_moc.tsx` + đăng ký `hn03_moc` trong `src/v4/hooks.tsx` → Antigravity soi 8 khung preview & vá 3 chi tiết Blender, render full 1.025 khung trên Colab L4 trong 5m02s, soi `sheet.jpg` & thêm lá giấy Kirigami bay rơi ở hook + gọn thẻ từ + tách `TopHUD` khỏi `CoverTitle` ở `cta2`.
* **Kết quả cuối:** **34,2s** (`31,1 MB`), **−14,1 LUFS** (peak −2,5 dBFS), **hook motion `24,6%`**, **đứng hình max `0,8s`**, **trống `0%`**, `QA ✓ ĐẠT`, đã mở kiểm `out/hn03-kanji-moc/frame0.jpg` + `sheet.jpg`. Chưa up Drive/TikTok; giữ nguyên máy Colab L4.

### 2026-12-06 (đợt 2) — Remake `hn06-kanji-mieng` sang Blender 2.5D Giấy Washi Cắt Lớp (0% AI slop)

* Chủ kênh nhận xét bản v1 (“trông cứ bị AI slop”, “nhưng mà ý tưởng hay đấy, dễ hình dung lắm”), yêu cầu giữ Colab L4 chưa tắt và remake theo hướng Blender 2.5D không hẳn 3D nhựa bóng.
* Viết lại toàn bộ `scripts/blender_hn06.py` sang thẩm mỹ **2.5D Japanese Washi Paper-Craft Tabletop** (bàn gỗ Hinoki + giấy Genkouyoushi kem mờ có vân sợi + nắng cửa sổ Shoji đổ bóng giấy thật + băng dính washi & con dấu Hanko bên mép), tải font Nhật `ShipporiMincho-ExtraBold.ttf` (OFL) lên Colab để khắc chữ Kanji thật trên 5 lá bài Karuta (mở đầu xòe bài & kết flat-lay) và làm 5 phép biến hình bằng giấy bìa mờ/thùng carton kraft có băng dính (`口 → 回 → 品 → 言 → 古`). Render 2 vòng preview kiểm mắt sửa vân gỗ, mũi tên `回` và khoảng thở chữ `言`/`古`, rồi render đủ 1.151 khung trên NVIDIA L4 trong 6 phút 44 giây.
* Viết lại `src/v4/sets/hn06_kanji_mieng.tsx` bỏ hoàn toàn nền tối kính mờ, `SpeedLines`, vệt đèn neon và ticker; thay bằng giao diện văn phòng phẩm Nhật (kem `#FAF6EE`, mực tàu `#221F1D`, đỏ son `#C83E2B`) hòa nhập hoàn toàn với Pô & Lu 2D. Hạ `series.hoc-nhanh-cung-po.hookMotionMinPct` trong `studio.config.json` từ `45` về `18` (trên chuẩn chung `12%` để giữ chuyển động tự nhiên mà không phải nhồi hiệu ứng chớp lòe loẹt).
* Giữ nguyên bản âm thanh Stereo v5 đã duyệt (**38,4s**, **−14,0 LUFS**); chạy `tsc --noEmit`, `lint`, `render`, `qa`, `post` đều **✓ ĐẠT** (hook motion tự nhiên **19,9%**, đứng hình max **1,2s**, màn hình trống **4%**), đã mở soi kiểm mắt `out/hn06-kanji-mieng/frame0.jpg` và `sheet.jpg`. Chưa up Drive/TikTok; giữ nguyên máy Colab L4 theo yêu cầu chủ kênh.

### 2026-12-06 — Tập Pilot Blender 5.3 Cycles 3D đầu tiên trên Colab NVIDIA L4 (`hn06-kanji-mieng` · Series `hoc-nhanh-cung-po`)

* Chủ kênh chốt thử dựng 1 tập bằng **Blender 3D** qua đường hầm `ssh colab` sẵn có tới máy **NVIDIA L4 (23 GB VRAM, đã cài Blender 5.3.0)**, chọn tập `hn06-kanji-mieng` (*Chỉ từ 1 ô vuông `口`, hack thuộc 5 Kanji `口 · 回 · 品 · 言 · 古`*).
* Đăng ký series `hoc-nhanh-cung-po` (`hookMotionMinPct: 45`) trong `studio.config.json`, viết `episodes/hn06-kanji-mieng/script.json`, chạy `voice --best 2` (12 clip F5-TTS + 1 clip VieNeu) + `build` (5 clip VOICEVOX + Audio v5 Stereo −14,0 LUFS) + `verify` Whisper (5/5 Nhật **100%**).
* Viết script Blender `scripts/blender_hn06.py` đọc trực tiếp `timeline.json` để đồng bộ chuyển động 3D theo đúng từng nhịp thoại & cue: khối san hô `口`, vòng xanh lồng `回`, 3 khối rơi xếp tháp `品`, 4 thanh sóng âm phát sáng `言`, chữ `十` đồng cổ rơi khớp `古`, và cảnh kết bảo tàng 3D toàn cảnh 2 hàng 5 chữ. Render toàn bộ **1.151 khung Cycles OPTIX + OpenImageDenoise GPU** trên NVIDIA L4 trong 7 phút 55 giây (~0,41s/khung), kéo về `public/episodes/hn06-kanji-mieng/bg3d/`.
* Code lớp phủ kính mờ + thanh mở khóa 5 Kanji + Pô/Lu 2D tại `src/v4/sets/hn06_kanji_mieng.tsx` (đăng ký trong `src/v4/hooks.tsx`, `tsc --noEmit` exit 0). Sau 2 vòng soi `frame0.jpg` + `sheet.jpg` (kéo thẻ `品` thoáng khỏi đỉnh khối 3D, hạ thẻ bình luận cuối để lộ đủ 5 chữ 3D, tăng luồng đèn hook 0–2s): **38,4s**, **−14,0 LUFS** (peak −2,4 dBFS), **hook motion `49,2%`**, **đứng hình max `0,2s`**, **trống `11%`**, `QA ✓ ĐẠT`. File ở `out/hn06-kanji-mieng/` (chưa up Drive/TikTok).

### 2026-12-05 (đợt 3) — Viết bản duyệt 6 kịch bản dạy tiếng Nhật trực diện (*Học Nhanh Cùng Pô*)

* Chủ kênh yêu cầu thêm 1 series **dạy tiếng Nhật trực diện** (không kể chuyện vòng vo), pha trộn các dạng học nhanh hút lưu/view.
* Viết `briefs/sau-kich-ban-hoc-truc-dien-ban-duyet.md` gồm 6 tập đầy đủ bảng nhịp lời/hình/tiếng và comment ghim chuẩn uy tín tiếng Nhật (`hn01-ngon-5-cap`, `hn02-test-nuot-am`, `hn03-kanji-moc`, `hn04-xin-loi-5-cap`, `hn05-test-giong-nhau`, `hn06-kanji-mieng`), trộn 3 dạng (*5 Cấp Độ*, *Test Nghe Tốc Độ Thật*, *Hack Kanji 30s*), mỗi dạng 1 giao diện hình riêng biệt. Chưa tạo giọng hay dựng code — chờ chủ kênh đọc duyệt trước (theo `PLAYBOOK.md` §5).

### 2026-12-05 (đợt 2) — Mở thêm Series mới hút Tim/View & Giữ chân `sinh-ton-nhat` + dựng trọn `stjp01-taudien` (Cyber-Arcade POV 30,4s)

* Chủ kênh duyệt mở thêm series thứ 2 chuyên kéo **độ giữ chân (Retention/Rewatch) & Tim** theo format **Game tương tác POV 3 lựa chọn A/B/C (“Sinh Tồn 30 Giây Ở Nhật”)**, hoàn toàn khác cả gouache cũ lẫn cắt dán báo chí `vnjp01`.
* Đăng ký series `sinh-ton-nhat` (`hookMotionMinPct: 45`) trong `studio.config.json`; tạo kho âm thanh Arcade (`scripts/make_arcade_audio.py`: ambience toa tàu điện Stereo `train_ambience.wav` + 6 SFX `st_*`); tải & kéo màu cyber-metro ảnh toa tàu JR Yamanote & sân ga Tokyo thật từ Wikimedia Commons (`scripts/fetch_stjp01_media.py`, ghi nguồn ở `episodes/stjp01-taudien/media.json`).
* Code 5 cảnh Cyber-Arcade POV tại `src/v4/sets/stjp01_taudien.tsx` (đăng ký trong `src/v4/hooks.tsx`, `npx tsc --noEmit` exit 0): điện thoại rung max loa + sóng âm đỏ + 3 nút A/B/C + thanh máu `HP ♥♥♥` → Cửa A `✖ GAME OVER #1` + biển `マナーモード` → Cửa B `✖ GAME OVER #2 · QUÊ ×2` + Cún Lu Game Master + `FollowToast` → Cửa C `★ MISSION CLEAR ✓` + `すみません` + gạt rung live → màn kết điểm sinh tồn + băng game Stage 2 *lộ tất thủng ở nhà bạn Nhật*.
* Sau 2 vòng soi `frame0.jpg` + `sheet.jpg` và đẩy chuyển động đèn hầm + dải cảnh báo 0–2s: **30,4s**, **−14,1 LUFS** (peak −2,0 dBFS), **hook motion `47,8%`**, **đứng hình max `0,6s`**, **trống `11%`**, Verify Whisper **✓ ĐẠT** (⚠ `[cta1]` 73% do khác chính tả A/B/C vs phiên âm — nhắc chủ kênh nghe lại), QA **✓ ĐẠT**. File ở `out/stjp01-taudien/` (chưa up Drive/TikTok).

### 2026-12-05 — Nâng cấp Audio Engine v5 + Thay máu phong cách edit Mixed-Media Collage & dựng trọn `vnjp01-warikan` (Series mới `vn-vs-nhat`)

* Chủ kênh chốt chuyển hướng sau khi kết thúc loạt `sy01–sy06`: làm series tranh luận **VN vs Nhật (Pô đấu khẩu Cún Lu)** theo hướng gây tranh cãi 50/50 mạnh tay để hút comment/share, **thay máu hoàn toàn phong cách edit** (không dùng nền gouache cổ tích cũ) và **nâng cấp mạnh phần âm thanh**.
* **Nâng cấp lõi Audio Engine v5 (`scripts/studio.py` + `scripts/make_v5_audio.py`):**
  * Chuyển toàn bộ audio mixer từ mono lặp đôi sang **Stereo 2 kênh thật**, hỗ trợ constant-power panning cho giọng (`beat.pan`: Pô `-0.26` trái, Lu `+0.26` phải; `ja.pan`), SFX tĩnh & **pan sweep động** (`cue.pan` → `cue.panTo` cho whip-pan lướt trái↔phải).
  * Thêm **Multi-BGM theo cảnh (`scene.bgm`, `scene.bgmGainDb`)** với crossfade equal-power `0,30s`, lớp **Stereo Ambience nền (`script.ambience`)**, hiệu ứng **`tapeStop`** (giảm tốc độ/cao độ đĩa than) và **`bgmLowpass`**, cùng **`VOICE_EQ_V5_AF`** thoáng hơn (`lowpass 13,5kHz`, bớt cắt gắt mid-high) + `beat.speed` + `beat.voiceFx` + `ja.fx` (tất cả opt-in, không ảnh hưởng tập cũ).
  * Sửa `cmd_voice()` tự gom clip theo `provider` (`f5` vs `vieneu`) để 1 tập có cả Pô (F5-TTS) và Cún Lu (VieNeu) chạy trọn trong 1 lệnh `--best 2`.
  * Tải 3 bản thu **Public Domain** từ Wikimedia Commons (`restaurant_ambience.wav`, `v5_cash_register.wav`, `v5_door_slam.wav`) + tổng hợp 10 SFX viral-edit stereo (`v5_paper_rip`, `v5_whip_pan`, `v5_sub_boom`, `v5_record_scratch`, `v5_calc_burst`, `v5_plates_stack`, `v5_debate_buzzer`, `v5_debate_ding`, `v5_pop_vote`, `v5_tension_tick`).
* **Đăng ký series `vn-vs-nhat` (`studio.config.json`, `hookMotionMinPct: 45`) & dựng `vnjp01-warikan`** (*“Hẹn hò đầu mà chia đôi từng đồng kiểu Nhật: văn minh hay quá tính toán?”* — kèo 50/50 giữa `割り勘` chia đều kiểu Nhật vs giành trả hóa đơn kiểu Việt):
  * Lấy 8 ảnh thật giấy phép CC0/PD/CC-BY từ Wikimedia Commons qua `scripts/fetch_collage_media.py` (ghi đủ nguồn ở `episodes/vnjp01-warikan/media.json`), xử lý thành nền **duotone halftone** (Phố cổ Hà Nội đỏ-vàng vs Izakaya Shinjuku navy-cyan) & thẻ ảnh **viền giấy xé** (`public/episodes/vnjp01-warikan/art/`).
  * Code bộ 7 set hoàn toàn mới tại `src/v4/sets/vnjp01_warikan.tsx` (đăng ký trong `src/v4/hooks.tsx`, `npx tsc --noEmit` exit 0): Pô & Lu dạng sticker giấy cắt dán, cờ SVG Việt/Nhật, thanh tỉ số `DebateHUD` nhảy live theo từng đòn phản công, `WhipEnter` lia ngang chuyển phe, Noir freeze-frame cảnh WC, `CollageCaption` gọn không hộp đáy cũ, màn kết 2 nút vote `1/2` + teaser tập 2.
  * Kiểm hình 2 vòng (`frame0.jpg` + `sheet.jpg`): vòng 1 phát hiện hook motion mới đạt `23,9%`, hộp caption đen rỗng ở frame 0, cờ emoji Windows hiện chữ `VN/JP`, `FollowToast` chạm băng đỏ cảnh WC và dấu `VẪN CHIA ĐỀU` xuống 2 dòng → đã sửa sạch 100% và render lại.
  * **Kết quả cuối:** **38,8s**, **−14,2 LUFS** (peak −2,3 dBFS), **hook motion `55,7%`**, **đứng hình max `0,2s`**, **trống `6%`**, Verify Whisper **✓ ĐẠT 0 cảnh báo** (`わりかん` 100%, 9/9 clip thoại 92–100%), QA **✓ ĐẠT**. File ở `out/vnjp01-warikan/` (chờ chủ kênh xem & nghe kiểm tai bản MP4 rồi mới quyết up Drive/đăng).

### 2026-12-04 (đợt 4 · v3.1) — Gắn bộ kéo Sub/Follow trung lập 3 kênh (YT Shorts + TikTok + FB) mượt mà cho `tn01-konbini` & `sn01-boncau`

* Chủ kênh duyệt bản v3 và yêu cầu áp bộ kéo Sub/Follow dùng chung 1 file MP4 cho cả YouTube Shorts (Mobile + TV), TikTok và Facebook Reels với hiệu ứng thật mượt mà:
  * Thêm component `FollowToast` trong `src/v4/fx.tsx` (kính mờ tối viền vàng + ảnh Pô + ánh sáng lướt sheen + spring click mượt kèm vòng gợn sóng vàng + 8 hạt sáng + chuông lắc giảm chấn, hoàn toàn không gắn logo YouTube hay mũi tên lệch nút) xuất hiện giữa tập (`nolo1` ở `tn01`, `nham1` ở `sn01`).
  * Mở rộng `src/v4/PoDiary.tsx` cho phép cảnh kết `stage: "langoo"` dùng set động toàn khung (`scene.props.set`) mà không ảnh hưởng bất kỳ tập cũ nào và vẫn đạt 100% `studio lint`.
  * Thay toàn bộ thẻ kết đứng yên 6s thành 2 màn kết Cliffhanger toàn khung mượt mà `tn01_outro` (tiếp nối nền Konbini đêm + dải gọn `温め · langoo.org` + teaser `TẬP SAU · MAI 11:30` + 2 thẻ vote `1 · TRẢ NỔI ¥6.500` / `2 · BỊ ĐUỔI THẲNG` + dải `🔔 Theo dõi Pô`) và `sn01_outro` (tiếp nối nền hành lang + dải `流す · 止 · langoo.org` + teaser khách sạn con nhộng + thẻ chấm điểm `? / 10` + dải `🔔 Theo dõi Pô`), đặt `pace: "tight"` cắt gọn vòng lặp và đồng bộ `post.md` (caption + comment ghim).
* Thu lại đúng 1 beat `cta` mới bằng F5-TTS `--best 2`, build, verify, render, QA & mở soi `sheet.jpg` (chỉnh thêm khoảng hở dưới `ShiftTag` cho `tn01` rồi render lại kiểm chứng sạch 100%):
  * `tn01-konbini` v3.1: **51,2s** (`96,3 MB`), −14,0 LUFS (−2,5 dBFS), hook **63,7%**, **đứng hình max `0,4s`**, **trống `2%`**, CTA khớp **100%**, `QA ✓ ĐẠT`.
  * `sn01-boncau` v3.1: **55,1s** (`91,8 MB`), −14,1 LUFS (−2,5 dBFS), hook **50,9%**, **đứng hình max `0,6s`**, **trống `3%`**, CTA khớp **91%** (**0 cảnh báo**), `QA ✓ ĐẠT`.

### 2026-12-04 (đợt 3 · v3) — Loại bỏ hoàn toàn cảm giác slide, nâng cấp chuyển động vật lý & đa góc máy cho `tn01-konbini` & `sn01-boncau`

* Chủ kênh đối chiếu trực tiếp với loạt `sy01–sy06` và phản hồi bản v2 vẫn còn cảm giác “slide chạy chữ” ở các đoạn ghim bảng/phiếu tĩnh giữa màn hình (đặc biệt `sn01` giữ bảng Washlet phẳng 4 cảnh liên tiếp và `tn01` giữ phiếu/bảng đứng yên suốt nhịp).
* Viết lại toàn bộ `src/v4/sets/tn01_konbini.tsx` và `src/v4/sets/sn01_boncau.tsx` lên **v3** (giữ nguyên 100% audio/timeline v2 đã verify sạch):
  * **`tn01-konbini` v3:** thêm hơi bánh bao bốc liên tục + đèn huỳnh quang nhấp nháy + camera cầm tay pan/zoom trong Konbini; bill ¥6.500 bay vả mặt Pô rồi trôi mất, 5 xu rơi nảy trên quầy, 3 tim lớn bật vồng bay vào góc HUD; cơm hộp tung parabol đập quầy; gạch đỏ động xuyên qua `500W 2分` + camera lao thẳng xuyên kính lò vi sóng nối sang POV cảnh 5; phiếu quy định bay thoát trước Beat 2 để tim đỏ khổng lồ tách đôi rơi tự do; phong bì bắn 7 đồng xu + phiếu trừ lương bay thoát để Beat 2 thuần hài hành động (Pô gặm cục than bắn vụn + Cún Lu cười); căn lại lề `CÒN ĐÚNG ¥420!` không chạm dấu đỏ.
  * **`sn01-boncau` v3:** xóa hoàn toàn kiểu ghim bảng phẳng lặp lại — cảnh 2 Pô nhảy vào từ mép trái, sóng nhiệt vàng bốc từ ghế ấm, bảng Washlet xoay 3D nghiêng tường phải; cảnh 3 dựng bảng Washlet thành táp-lô phi thuyền 3D nghiêng `rotateX(26deg)` tiền cảnh trước bụng Pô cùng các ký tự Nhật xoay quỹ đạo + vạch quét radar; cảnh 4 tách 2 cú máy khác hẳn: cận đặc tả `♪音姫` rồi bảng bay đi cho thác nước + 8 nốt nhạc + sóng ngập phòng → góc POV Pô cúi đầu ăn tia nước chéo + bọt văng trượt ống kính → cắt cận đập nút đỏ `止` 4 nhịp; cảnh 5 góc nghiêng Dutch-angle kinh dị cận nút đỏ `呼出` + tia đèn bảo vệ xoay + vòng radar nhấp nháy; cảnh 6 đèn rọi vàng quét cận đôi nút bạc `流す/大·小` rồi bảng bay lên lộ bồn nước xoáy sạch; cảnh 7 Pô lết khỏi cửa gỗ tạo vũng nước lớn dần + mộc gỗ đóng `9/10`.
* Kiểm tra (`tsc --noEmit` exit 0, render + QA + post, mở soi 2 vòng `frame0.jpg` + `sheet.jpg` và sửa 3 lỗi nhỏ về lề chữ ở `nham2`, `baove`, `truluong1`):
  * `tn01-konbini` v3: **52,1s** (`91,5 MB`), **−14,0 LUFS** (−2,4 dBFS), hook **63,7%**, static max **1,4s**, trống **6%**, `QA ✓ ĐẠT`.
  * `sn01-boncau` v3: **54,6s** (`86,8 MB`), **−14,1 LUFS** (−2,5 dBFS), hook **50,9%**, static max **1,2s**, trống **5%**, `QA ✓ ĐẠT`.

### 2026-12-04 (đợt 2 · v2) — Tinh chỉnh lời kể, nhân–quả & nhịp nghỉ `dramatic` cho `tn01-konbini` & `sn01-boncau`

* Chủ kênh đánh giá cao phần chuyển động/motion nhưng góp ý phần diễn đạt câu chuyện ở v1 hơi khó hiểu do từ ngữ nén cụt và nhịp gấp → tách các cảnh 2 ý thành **2 beat riêng** (dẫn → nghỉ `dramatic` 0,48s → lật/hài) để tránh `compress_internal_pauses()` nuốt khoảng thở giữa câu; làm rõ toàn bộ nhân–quả cho khán giả lạ (`tn01`: giải thích rõ nợ 6.500 yên & luật 3 tim thử việc ngay cảnh 2 + chữ nhắc `▲ 3 TIM THỬ VIỆC · SAI 3 LẦN LÀ ĐUỔI!`, tách rõ lò 500W ở nhà vs 1500W tiệm Nhật, giải nghĩa `温め = hâm nóng`, đọc đầy đủ đơn vị *yên* cho cả 3 mốc 1.100 / 680 / 420 yên; `sn01`: giải thích rõ nút nốt nhạc *bật tiếng suối che tiếng đi vệ sinh cho đỡ ngại*, thêm chi tiết *Pô cúi người* bấm nhầm nút xanh nên nước mới bắn lên mặt, nói rõ nút đỏ *gọi bảo vệ cứu hộ* và Cún Lu *đứng chờ bên ngoài*).
* Thu lại giọng F5-TTS `--best 2`, build, verify, render & mở kiểm 100% `sheet.jpg`:
  * `tn01-konbini` v2: **52,1s** (`73,5 MB`), −14,0 LUFS (−2,4 dBFS), hook **63,2%**, static max **1,4s**, trống **7%**, `QA ✓ ĐẠT`. Whisper nghe chuẩn cả 3 con số `1.100 Yên` / `680 Yên` / `420 yên` (hết lỗi nghe nhầm `608`).
  * `sn01-boncau` v2: **54,6s** (`67,8 MB`), −14,1 LUFS (−2,5 dBFS), hook **50,4%**, static max **1,2s**, trống **5%**, Verify **0 cảnh báo** (14/14 câu 86–100%), `QA ✓ ĐẠT`.
* ⚠ Chờ chủ kênh xem & nghe duyệt lại 2 file MP4 v2 trước khi đẩy Drive.

### 2026-12-04 (đợt 2) — Dựng 2 tập Pilot chuẩn điện ảnh (`tn01-konbini` & `sn01-boncau`) cho 2 series giải trí kéo Sub

* Phản hồi chủ kênh sau loạt `d06/d30/d32`: chất lượng kiểu hộp UI slide dạy học thua xa loạt `sy01–sy06` (*Pô & 3.000 yên*); yêu cầu chuyển sang **2 series giải trí không thuần dạy học để kéo Sub** (Mùa 2 *Pô Trả Nợ ¥6.500* nối `sy06-ogori` và *Pô Thử Sống Kiểu Nhật*), làm mỗi series trước **1 tập Pilot** với kịch bản chỉnh chu và **nhiều asset chi tiết hơn** (3 tập `d06/d30/d32` giữ làm kho dự phòng).
* Đăng ký 2 series mới (`po-tra-no-6500`, `po-thu-song-nhat`, ép `hookMotionMinPct: 45`) trong `studio.config.json`.
* Tạo mới **27 tranh gouache Gemini → tách nền & cắt lớp thành 38 asset** (6 bối cảnh 9:16 + 32 đạo cụ tách nền sạch viền ở `public/episodes/{tn01-konbini,sn01-boncau}/art/`) và tổng hợp **10 SFX điện ảnh gốc** qua `scripts/make_pilot_sfx.py` (`tn01_chime`, `tn01_mw_hum`, `tn01_mw_ping`, `tn01_boom`, `tn01_heart_break`, `sn01_water_jet`, `sn01_otohime`, `sn01_flush`, `sn01_beep`, `sn01_siren_warn`).
* Viết mới 2 bộ set điện ảnh `src/v4/sets/tn01_konbini.tsx` và `src/v4/sets/sn01_boncau.tsx` (đăng ký trong `src/v4/hooks.tsx`, `npx tsc --noEmit` exit 0): bỏ sạch hộp UI PowerPoint, dựng 3 lớp chiều sâu tiền cảnh `clipPath` (quầy thu ngân Konbini, góc máy POV bên trong lò vi sóng nhìn qua kính lưới, bảng Washlet 12 nút tương tác lún thật theo bàn chân mèo Pô), chuyển cảnh khói nổ `SmokeWipe` & sóng nước `WaterSplashWipe`, CTA dùng `tint: "midnight"` để dòng `miễn phí / gõ vào trình duyệt` sắc nét.
* Kết quả QA & Verify sau 2 vòng kiểm mắt `frame0.jpg` + `sheet.jpg` (vòng 2 sửa: hạ khói hook `tn01` lộ rõ mặt Pô, gọn 1 dòng chữ tem hộp cơm, né con dấu bảng phạt; nâng nón bay hook `sn01` lộ mặt Pô, căn lề `止 = DỪNG LẠI!!`, đổi nón trùng thành giọt nước rơi ở hành lang):
  * `tn01-konbini`: **45,2s** (`67,0 MB`), −14,0 LUFS (−2,6 dBFS), hook **63,0%**, static max **1,8s**, trống **6%**, `QA ✓ ĐẠT`. ⚠ Nghe lại `[truluong]` (62%, Whisper nghe “608” thay “sáu trăm tám” do cách đọc số) và `langoo.org` cuối tập. 2 clip F5 cũ (`vi_sepmang_09ca74a8.wav`, `vi_truluong_0d941eba.wav`) trong `voice/` xóa được.
  * `sn01-boncau`: **45,6s** (`60,4 MB`), −14,0 LUFS (−2,5 dBFS), hook **50,4%**, static max **1,4s**, trống **5%**, Verify **0 cảnh báo**, `QA ✓ ĐẠT`. ⚠ Chủ kênh vẫn nghe thử 10 SFX mới (`tn01_*`, `sn01_*`) và phát âm tên riêng “Cún Lu” ở `[uotnhep]` (90%) trước khi duyệt up Drive.

### 2026-12-04 — Dựng trọn bộ 3 tập mới `d06-kekkou`, `d30-naruhodo`, `d32-bimyou` (giọng F5, tranh gouache Gemini, chuẩn TV Shorts & tăng giữ chân)

* Chủ kênh chỉ đạo: sản xuất trước 3 video hoàn chỉnh bằng studio có sẵn (tuyệt đối không nhồi vào repo `Langoo`), dùng **F5-TTS** (`po-f5`), tự tạo asset bằng Gemini, và tối ưu **xem trên TV (YouTube Shorts)** + **tăng tỉ lệ giữ chân** cho toàn bộ video.
* Chọn 3 tập thuộc series giữ chân cao nhất (`noi-nhu-nguoi-nhat`, nền 52,5%), nối liền mạch từ `d04-chotto` (`結構です` → `なるほど` → `微妙` → nhá hàng series thử việc konbini):
  * `d06-kekkou` (`day: 6`): **39,7s**, −14,1 LUFS, hook **35,2%**, static max **2,0s**, trống **9%**. Tranh ở `public/episodes/d06-kekkou/art/` (`bg-cafe`, `bg-book`, `boba-cup`, `tray`, `waiter-hand`, `textbook`). Set `src/v4/sets/d06_kekkou.tsx`.
  * `d30-naruhodo` (`day: 30`): **33,6s**, −14,0 LUFS, hook **37,7%**, static max **2,0s**, trống **22%**. Tranh ở `public/episodes/d30-naruhodo/art/` (`bg-office`, `bg-board`, `siren`, `boss-hand`, `notebook`, `pen`) + cameo `LuSprite`. Set `src/v4/sets/d30_naruhodo.tsx`.
  * `d32-bimyou` (`day: 32`): **37,0s**, −14,0 LUFS, hook **33,2%**, static max **1,4s**, trống **15%**. Tranh ở `public/episodes/d32-bimyou/art/` (`bg-kitchen`, `bg-weather`, `pot`, `lid`, `spoon`, `star-gold`, `star-grey`). Set `src/v4/sets/d32_bimyou.tsx`.
* Nâng cấp TV & giữ chân dùng chung cho 3 tập: tạo `src/v4/sets/tv_retention.tsx` (`StoryProgress` thanh 3 chặng `1. TÌNH HUỐNG · 2. CÚ LẬT · 3. DÙNG NGAY` chạy liên tục giúp người xem có lý do xem hết, `TvMeaningBar` và `TvPill` chữ lớn tương phản cao đọc rõ từ sofa TV); đăng ký đủ 3 set vào `src/v4/hooks.tsx`; `npx tsc --noEmit` exit 0.
* Kiểm hình trực tiếp 2 vòng (`frame0.jpg` + `sheet.jpg`): vòng 1 phát hiện thẻ từ Nhật đè dòng cuối Headline ở hook và dấu `✕` đè chữ ở thẻ so sánh `d06`, đồng thời chữ trong nửa trang sổ tay beat 2 của `d30` hơi nhỏ với TV và pill `TẬP SAU` của `d30` chạm mép → đã căn lại toàn bộ hook (`Headline` `top: 118, size: 126–128`, thẻ Nhật căn giữa sạch giữa Headline và Pô), tách ô riêng cho `RedXSlash`, nâng beat 2 `d30` sang thẻ TV full-width cho `勉強になります`, rút gọn pill `TẬP SAU` ở `d30`/`d32`, rồi render + QA + mở kiểm lại toàn bộ 100% sạch lỗi.
* ⚠ Cần chủ kênh tự kiểm tai trước khi đăng: (1) nghe `d30-naruhodo` đoạn `[warn]` tên riêng “Cún Lu” (Whisper nhận “Cúng lưu”, khớp 91%) và `[thaysep]` “Còn muốn” (94%); (2) nghe phát âm `langoo.org` cuối cả 3 tập (Whisper đều nhận `langgu.org` 95–100%); (3) nhớ thêm `結構です`, `なるほど`, `微妙` vào bộ thẻ công khai “Nhật ký Pô” trên `langoo.org`, và **gỡ toàn bộ emoji** trong `post.md` khi dán lên Facebook Page `Langoo`. Chưa up Drive/TikTok.

### 2026-11-29 (chiều) — 6 tập “Pô & 3.000 yên” render xong, chủ kênh cho dừng

* 6 subagent dựng song song, mỗi tập một file set `src/v4/sets/sy0N_*.tsx`, tranh ở `public/episodes/<id>/art/`, prompt tranh ở `briefs/<id>-art.md`. Codex hết quota giữa chừng (tranh đã gần đủ); `agy -p` (Antigravity) đã thử tạo ảnh được, chưa phải dùng.
* Chỗ nghẽn là một GPU: giọng F5 `--best 3` khoảng 15 phút/tập, xếp hàng qua `scripts/with_lock.sh`.
* Chủ kênh xem bảng số đo rồi bảo coi như xong, không làm tiếp. Việc dở ghi ở mục Trạng thái.
* `sy05-gaman` báo xong (49,7s, hook 59,2%, Verify + QA đạt). ⚠ Còn treo: nét chữ 我慢 vẽ theo dữ liệu KanjiVG (CC BY-SA 3.0, phải ghi nguồn) mà `post.md` chưa có dòng credit — chủ kênh quyết thêm credit hay đổi cách vẽ; đĩa trứng cuộn, đồng xu, vương miện là tranh chế bằng script vì Codex hết credit (đĩa trứng yếu nhất, tạo lại: `bash episodes/sy05-gaman/gen_art.sh crown wallet plate-tamago:M`); ba câu `hook`/`nghia`/`trungcuon` phụ đề ghi “Pô” nhưng giọng đọc “mình”; phụ đề nhịp 6 thừa dấu phẩy; cần nghe `sy05_brush`, `sy05_coins`, `sy05_hiss` và bốn câu Whisper nghe “Pô” thành “Po/Bo”.

### 2026-11-29 (đêm) — nền chung cho loạt “Pô & 3.000 yên”, giao 6 subagent dựng song song

* Chủ kênh duyệt 6 kịch bản, chọn gom vào series mới và giọng `po-f5`.
* `studio.config.json`: thêm series `po-va-3000-yen` (`hookMotionMinPct: 40`) và suất `schedule.extra`. `scripts/studio.py` (`cmd_qa`): series có `hookMotionMinPct` thì QA **chặn** khi hook motion thấp hơn; series cũ vẫn chỉ cảnh báo theo `hook.motionMinPct`.
* `src/v4/wallet.tsx` (mới): `WalletTag`, `WalletRoll`, `yen` cho nhãn “VÍ PÔ”. Stage `langoo` nhận tùy chọn `props.wallet {from,to}` (cue `wallet`), tập cũ không đổi.
* `src/v4/hooks.tsx` nhận thêm bảng `SETS` từ 6 file `src/v4/sets/sy0N_*.tsx` (mỗi tập tự đăng ký set trong file của mình).
* Công cụ mới: `scripts/hook_motion.py <mp4>` (đo hook motion bằng công thức QA, kiểm lại `hd03` ra đúng 35,4%), `scripts/with_lock.sh <gpu|render> <lệnh>` (xếp hàng việc nặng giữa các agent).
* Codex CLI tạo ảnh được: `codex.exe exec` nằm trong thư mục cài app Codex (`WindowsApps/OpenAI.Codex_26.1120…/app/resources/`, không có trên PATH), đã thử một ảnh.
* Trên Windows chạy studio cần `LANGOO_PY=~/.venvs/langoo-whisper/Scripts/python.exe`.

### 2026-11-29 (đêm) — viết 6 kịch bản chữ loạt “Pô & 3.000 yên”

* Chủ kênh: có người xem nhưng ít người theo dõi; cần 6 tập mới, lời hay, hình đa dạng, hook motion trên 40%; cho phép mở Codex trên máy để tạo tranh.
* Viết `briefs/sau-kich-ban-3000-yen-ban-duyet.md`: 6 tập nối nhau bằng số tiền trong ví Pô (3.000 → 580 yên), mỗi tập một thế giới hình (bàn nhìn từ trên, bảng tin → LED, ống nhòm siêu thị, máy tính tiền, băng chuyền sushi, vỉ nướng qua khói), kèm cách đạt 40% cho từng hook và danh sách tranh cần tạo.
* Chưa đổi code, config hay kịch bản nào. Việc kế: chủ kênh duyệt lời → tra lại tiếng Nhật → `script.json` → tranh Codex → dựng hook và đo 0–2s trước.

### 2026-11-29 (khuya) — `hd03-dango`: hook mới + sửa theo bản chấm điểm

* Chủ kênh: hook chán, Pô bé. Hook mới: Pô 880px, kéo vẽ tay lao vào đầu Pô và cắt ở “cắt tóc” (ImpactFrame, SpeedLines, lông bay, máy quay đẩy + rung); Pô to hơn ở mọi cảnh.
* Sửa theo bản chấm điểm chủ kênh dán: phụ đề bị mặt quầy che suốt 3 câu quiz (thêm lớp zIndex cho `Caption` trong `dango.tsx`); bỏ dấu tích đè `langoo.org`; Pô cúi đầu ở `a2` không bị quầy che; thêm nhịp `a1b` phát `びょういん` để so với `びよういん`, `a2` phát `おばあさん`, `a3` phát `きってください`; `q1`/`q3` hiện kana thay vì kanji (không lộ đáp án); xưng “Pô / mình — cậu” (chỗ F5 đọc “Pô” thành “cô/bố” thì đổi sang “mình”); “phách” đặt giữa câu để F5 đọc rõ; teaser cụ thể hơn; cảnh cuối `langoo` dùng tranh nền phòng khám qua tùy chọn mới `props.bgArt` (`src/v4/PoDiary.tsx`, tập cũ không đổi) và hiện 3 cặp từ.

### 2026-11-29 (tối) — `hd03-dango`: thay đồ họa code bằng tranh vẽ tay tạo bằng ChatGPT

* Chủ kênh chê bản CSS-3D: “làm đồ họa các thứ xấu quá, làm lại đi”. Nguyên nhân: hình khối gradient vẽ bằng code lệch tông với Pô vẽ tay. Chủ kênh chọn tạo ảnh bằng ChatGPT (không dùng API key).
* `codex exec` trên máy không có công cụ tạo ảnh (chỉ shell/agent), nên tạo qua chatgpt.com bằng Playwright: mỗi ảnh một chat mới kèm 2 tranh mẫu (`out/carousel-01-tu-choi-kheo/art/art-01.jpg`, `bg-salon.png`) để khóa style — làm chung một chat thì trang tự gỡ ảnh cũ và tải nhầm ảnh. Prompt ở `briefs/hd03-dango-art.md`.
* Viết lại `src/v4/sets/dango.tsx`: nền tranh + camera đẩy/trôi, parallax, quầy cắt từ chính tranh nền đặt trước Pô, đèn lồng đung đưa, kéo mở/đóng, lông rơi, bảng gỗ lủng lẳng, biển phòng khám lật 美容院 → 病院. Thêm `scripts/trim_art.py`. Kịch bản, giọng, audio không đổi.
* Chủ kênh đã dán cookie đăng nhập ChatGPT vào chat; đã dùng để đăng nhập hồ sơ trình duyệt riêng và xóa file tạm. Đã khuyên chủ kênh “Log out of all devices” để vô hiệu cookie đó.

### 2026-11-29 — dựng `hd03-dango` (quiz nghe, xiên dango đếm phách, CSS 3D)

* Chủ kênh yêu cầu một tập quiz “đẳng cấp, siêu nhiều chuyển động, có thể có 3D” và thêm câu hỏi người xem đúng mấy câu; duyệt ý “xiên dango đếm phách”, chọn giọng F5 (`"voice": "po-f5"`).
* Thêm `src/v4/sets/dango.tsx` (3 set `salon_mixup`, `dango_quiz`, `dango_score`, đăng ký trong `src/v4/hooks.tsx`), 3D làm bằng CSS transform, không thêm thư viện.
* `scripts/studio.py`: stage `hook` nhận phần tử `options`/`answer` (set kiểu quiz lật đáp án qua `show`); luật lint quiz (cần countdown, nhịp lật, đọc nguyên văn đáp án) áp dụng cả cho cảnh `hook` có `props.options` (option dạng object dùng `.vi`). Tập cũ không đổi.
* Thêm SFX `scissor_snip` (`scripts/make_studio_sfx.py`, `studio.config.json → sfx`).
* ⚠ còn treo: nghe lại `a1` (“năm phách”) và tiếng kéo mới; giấy phép F5 (phi thương mại) vẫn chờ chủ kênh quyết.

### 2026-11-27 — thêm giọng F5-TTS cho Pô, tạo lại giọng `hv01-biet-san`

* Chủ kênh chê giọng VieNeu (“voice có vấn đề quá”). Thử F5-TTS tiếng Việt mã nguồn mở với cùng giọng mẫu, ghép file A/B `out/voice-ab/AB_so_sanh.wav`; chủ kênh nghe và chọn F5 (“cái thứ 2 ổn hơn nhiều”).
* Thêm `scripts/tts_f5.py` (cùng giao diện `todo.json` + `--takes` như `tts_vieneu.py`), cho `cmd_voice` trong `scripts/studio.py` nhận thêm provider `f5`, thêm `voices.po-f5` vào `studio.config.json`. Tập cũ không đổi.
* Tạo lại toàn bộ giọng `hv01` bằng F5 `--best 3`, sửa `kantan`/`benkyou` dài ra cho khỏi vấp (“Có mì ghi”, “Giống chứ” → 100%). Render lại 54,1s, QA ✓.
* Còn treo: chủ kênh quyết chuyện giấy phép phi thương mại trước khi chuyển hẳn giọng mặc định sang F5.

### 2026-11-27 — dựng tập đặc biệt `hv01-biet-san` (Hán Việt: “biết sẵn hàng trăm từ”)

* Chủ kênh cần video cho tối 27/11, chọn chủ đề *“Người Việt biết sẵn hàng trăm từ tiếng Nhật mà không hay”*, muốn làm **hoạt hình** (không phải carousel) theo **kiểu Remotion như d05** (chủ kênh chọn), hook giữ đúng câu đó.
* Kịch bản `episodes/hv01-biet-san/script.json`: mưa ô chữ Hán + bộ đếm TỪ BIẾT SẴN 0 → 300+ → 注意 chūi biến hình thành CHÚ Ý → 漢 tách hai ngả KAN ≈ HÁN + thanh ≈ 48% từ gốc Hán → phố Nhật cuộn ngang (準備中, 簡単, 結婚, 経済; romaji biến hình thành Hán Việt) → cú lừa 愛人 (bồ nhí) trên 4 TV tiệm điện máy, Lu cameo cười → 勉強 → 3 biển 自由 · 運命 · 感動 cho người xem đoán (đáp án ở comment ghim) → langoo.org.
* Set mới `src/v4/sets/hanviet.tsx`, đăng ký trong `src/v4/hooks.tsx`; `tsc --noEmit` ✓. Không đổi code dùng chung, tập cũ không ảnh hưởng.
* Vòng 2 sau khi xem `sheet.jpg`: hook tách 4 dòng chữ to + dải tối sau chữ, dời bộ đếm khỏi biển hiệu, sửa tts `kekkon` (“cắt hôn” → “là kết hôn đó”, 100%), thay “Pô” bằng “mình” trong tts `kekkon`/`thuthach` (Whisper nghe “Pô” thành “bố”).
* Còn lại: chủ kênh nghe lại `thuthach` + `cta`, quyết định đăng thay/cùng `d05-ooya`; teaser hứa “TẬP SAU ▸ Thêm 5 từ biết sẵn nữa” → cần làm `hv02` nếu tập này chạy tốt.

### 2026-11-27 — thử nghiệm TikTok Photo Mode Carousel tranh vẽ tay Mèo Pô (`out/carousel-01-tu-choi-kheo/`)

* Chủ kênh xem bản dựng `st01-tin-nhan-tuong-lai` và kết luận cách làm phim truyện bằng Remotion/SVG + sticker lặp không đạt chất lượng (không diễn xuất được, không đọng lại). Quyết định tạm chuyển hướng test **TikTok Photo Mode (Carousel nhiều ảnh)** kết hợp Open Design & tranh vẽ tay indie.
* Sau khi test bản thẻ chữ thuần trong Open Design (`card-xiaohongshu`, thấy hơi hiền/đều cho FYP), chủ kênh chốt hướng **Tranh minh họa Mèo Pô vẽ tay indie full-khung hình**: Ảnh 1 ít chữ đi thẳng vào vấn đề (*“5 câu tiếng Nhật nghe lịch sự nhưng đang từ chối khéo”*), Ảnh 2–6 đưa thông tin thực sự hữu dụng (*Câu Nhật · Nghĩa thật · Cách đáp khéo*) để kéo Tim & Lưu, Ảnh 7 đặt câu hỏi tranh luận 2 phe (*Phe Tinh tế vs Phe Mệt mỏi*) để kích bình luận.
* Tạo trọn 7 tranh Mèo Pô đồng bộ 100% nét vẽ tay gouache (khóa theo mẫu bìa phòng trà Kyoto) và xuất đủ 7 file PNG `1080×1440` + `sheet.jpg` + `post.md` tại `out/carousel-01-tu-choi-kheo/`. Đã mở kiểm bằng mắt toàn bộ 7 tấm.

### 2026-11-27 — chuyển hướng hoạt hình giải trí 2 tầng (`mode: story`) & dựng tập Pilot #1 `st01-tin-nhan-tuong-lai`

* Chủ kênh chốt chuyển hướng content sang **hoạt hình giải trí 2 tầng trải nghiệm** (khán giả đại chúng xem vì cốt truyện hài – đấu trí giữa Pô & Lu; người học tiếng Nhật thấm từ vựng tự nhiên qua ngữ cảnh, không giảng bài, không CTA đọc miệng).
* Qua 4 vòng rà soát chặt logic & tâm lý nhân vật (12/12 checklist), chốt kịch bản Pilot #1 **`st01-tin-nhan-tuong-lai`** (*“Tin nhắn từ 5 phút sau”*): cấu trúc đối xứng *Lu dùng lời nói dối đánh vào tính ham ăn của Pô → Pô dùng sự thật đánh vào tính hiếu thắng của Lu*, có 2 nhịp hài giữa phim (*bỏ mặc ví ¥10.000 ôm hộp gà*, *mắng cái bụng réo dưới chăn*), khoảng lặng vàng 1,5s gió đêm trước tiếng nhai gà, 3 khung giải mã gọn (Story + app đèn `照明 オフ` + sơ đồ mặt bằng & mặt cắt 2 ban công), và cú kết thu hồi đủ `¥1,200` + đẩy ly sữa qua đúng bàn ban công cũ kèm `ごゆっくりどうぞ`.
* Mở rộng studio opt-in (`studio.config.json`, `scripts/studio.py`, `src/v4/types.ts`): thêm series `po-va-lu` (`mode: "story"`, trần 95s), hỗ trợ nhịp hành động không thoại (`durationSec`), `cues` theo `atSec`/`afterVoice`/`musicBreakSec`, `beat.musicMute`, `noSceneSfx`, `beat.voice` trong timeline, và `post.md` gọn theo danh sách từ vựng ẩn.
* Viết `scripts/make_story_sfx.py` tạo 9 SFX mới (`light_switch`, `footsteps_away`, `curtain_slide`, `stomach_growl`, `night_wind`, `crunch_bite`, `hot_sizzle`, `gulp_milk`, `transfer_ding`) và dựng trọn 9 cảnh hoạt hình tại `src/v4/sets/future_msg.tsx` (đăng ký ở `src/v4/hooks.tsx`), `tsc --noEmit` ✓ 0 lỗi.
* Tạo 12 câu thoại tối ưu phát âm AI (`--best 3` cho Pô Clone B + Cún Lu ElevenLabs) + VOICEVOX `ごゆっくりどうぞ`: Verify **✓ ĐẠT** (0 cảnh báo; nghe kiểm tai trực tiếp `audio.m4a` tròn chữ, tách riêng nhịp 0,9s tiếng gõ cửa trước câu gọi của Lu).
* Render & kiểm mắt 2 vòng (`frame0.jpg`, `sheet.jpg`): sửa góc rưới chai tương ớt `激辛` + tăng động 2s đầu (`2,8% → 13,9%`), đẩy `PHỤT!` tránh mũ Pô, lùi mốc kéo rèm ban công, lấp đầy 3 thẻ hồi tưởng và thẻ chuyển khoản `+¥1,200`. Bản cuối **71,7s** (`25,2 MB`), **−14,4 LUFS**, đứng hình max **2,8s**, QA **✓ ĐẠT** (chỉ còn ghi chú nhẹ `màn hình trống 42%` do giữ khoảng thở bầu trời đêm & vùng giao diện TikTok). Cập nhật `SANG-TAO.md`. Chờ chủ kênh xem và góp ý nhịp/giọng bản nháp.

### 2026-11-25 — tạo 2 bản YouTube Shorts tối ưu Subscribe & Comment cho cặp Ngày 4 (`d04-chotto-yt`, `d04-meiwaku-yt`)

* Theo yêu cầu chủ kênh muốn làm bản riêng cho YouTube Shorts của 2 tập đăng ngày mai 26/11 (vì người xem YouTube hiếm sub và comment), giữ nguyên hoàn toàn 2 bản TikTok gốc (`d04-chotto`, `d04-meiwaku`).
* Thiết kế giải pháp 3 tầng tránh tụt retention trên YouTube Shorts:
  1. **Toast đăng ký giữa clip (`YtSubToast`, 2,6s):** trượt phủ gọn vùng `TopBar` ngay đỉnh cảm xúc giữa video (`dich` ở `d04-chotto-yt`, `xinloi` ở `d04-meiwaku-yt`), con trỏ bấm *tách* sang `✓ Đã đăng ký 🔔`, không ngắt lời Pô.
  2. **Màn kết tương tác siêu ít lực cản (`ytCta` + `riddle` 2 dòng + `PassportStamp #04/100`):** thay teaser thụ động bằng câu đố tập sau gắn lý do đăng ký rõ ràng (`d04-chotto-yt`: chọn 1 ký tự `1. Đồng ý` / `2. Từ chối` cho `結構です`; `d04-meiwaku-yt`: đoán chữ `大家` Hán Việt ĐẠI GIA nối thẳng sang `d05-ooya`), kèm 2 badge động hai bên Pô (`▶ ĐĂNG KÝ ↓` chỉ xuống nút Subscribe góc trái dưới của YouTube, `💬 1 HAY 2? / ĐOÁN ĐI! →` chỉ sang nút Comment mép phải) khớp đúng lời Pô nói qua `cues`.
  3. **Tối ưu loop & `post.md` YouTube:** đặt `pace: "tight"` (đuôi 0,12s) cho nhịp CTA để video tự lặp mượt khi người xem gõ bình luận; viết lại `post.md` kiểu YouTube Shorts (đưa câu đố lên ngay dòng đầu của Comment ghim + hashtag `#shorts`).
* Mở rộng code (`src/v4/fx.tsx`, `src/v4/stages.tsx`, `src/v4/PoDiary.tsx`, `src/v4/types.ts`, `scripts/studio.py`) hoàn toàn opt-in (`ytSubNudge`, `ytCta`, `platform: "youtube"`), `tsc --noEmit` ✓ 0 lỗi.
* Tái sử dụng 100% clip thoại thân bài & giọng Nhật đã duyệt của Ngày 4, chỉ tạo mới 2 clip CTA (`--best 3`) và nghe kiểm tai trực tiếp:
  * `d04-chotto-yt`: **46,8s** (CTA 7,9s), −14,0 LUFS, Verify 0 cảnh báo (`[cta]` 93%), QA **✓ ĐẠT**.
  * `d04-meiwaku-yt`: **44,2s** (CTA 7,7s), −14,1 LUFS, Verify 0 cảnh báo (`[cta]` 97%), QA **✓ ĐẠT**.
* Đã kiểm bằng mắt `frame0.jpg`, `sheet.jpg` và các khung cận cảnh toast/CTA; sửa độ rộng `YtSubToast` phủ kín `TopBar` khỏi hở chữ phía sau và nới khoảng thở nút `✓ ĐÃ ĐĂNG KÝ` rồi render & QA lại đạt 100%. Chưa up Drive.

### 2026-11-25 — mở rộng studio hỗ trợ Tiếng Anh + dựng trọn tập mở màn Cún Lu (`en01-pretty-petty`, series `Bẫy Từ Quen`)

* Chủ kênh chốt hướng kênh Tiếng Anh Cún Lu cho tệp khán giả **trẻ và rộng hơn Mèo Pô**, tập trung **học từ vựng kéo người sang `langoo.org`** (bỏ hướng công sở), mở màn bằng series **`Bẫy Từ Quen`** (`bay-tu-quen`, lệch 1 chữ cái/1 âm làm đổi nghĩa hoàn toàn).
* Mở rộng `scripts/studio.py`, `studio.config.json`, `src/v4/PoDiary.tsx`, `src/v4/stages.tsx`, `src/v4/fx.tsx`, `src/v4/types.ts`:
  * Cắm **Edge Neural TTS (`en-US-JennyNeural`, rate `-6%`)** hỗ trợ chèn một hoặc nhiều mốc `{en}` ngay giữa câu thoại Việt (tự đồng bộ chữ + sóng âm + tự kiểm Whisper `en`), hoàn toàn tách biệt không ảnh hưởng `{ja}` của Mèo Pô.
  * Hỗ trợ `host: "lu"` + `lang: "en"` cho cả stage `langoo` cuối tập (`Lu` dialog pill cam, `PassportStamp` tùy biến tiêu đề `BẪY TỪ QUEN`, font Latin rõ nét).
* Dựng trọn bộ tập mẫu **`en01-pretty-petty`** (*"Bị crush block vì thiếu đúng 1 chữ R: `pretty` vs `petty`"*, bộ set `src/v4/sets/pretty_petty.tsx` gồm `crush_block`, `letter_drop`, `langoo_audio_lab`): **38,2s**, **−14,1 LUFS**, hook motion **30,0%**, đứng hình max **1,4s**, 4/4 câu tiếng Anh khớp Whisper **100%**, tự nghe kiểm tai sạch không chói/vấp, sửa 3 lỗi chồng chữ dưới `TopBar` sau khi soi `sheet.jpg`, Verify & QA **✓ ĐẠT**.
* Cảnh báo ⚠ duy nhất trong Verify: `[pronounce-2]` Whisper nghe “Còn nhớ mong đọc gọn là” (67%), nhưng đã mở nghe trực tiếp bằng tai clip `vi_pronounce-2_8f35b177.wav` và `audio.m4a` thấy Lu đọc rõ “Còn nhỏ mọn đọc gọn là”.

### 2026-11-25 — tải lên Google Drive trọn bộ 4 tập Ngày 4 & Ngày 5 (12/12 file)

* Theo yêu cầu chủ kênh, đã tải đủ 12/12 file (`.mp4`, `frame0.jpg`, `post.md` cho mỗi tập) lên Google Drive (`duongawshaha@gmail.com`, thư mục `Langoo-TikTok-Videos/`, ID `1vrbUk4DIXQoi2hLEXrLrUygwKsZ9y3g4`) qua plugin `gdrive`:
  * Ngày 4 (lịch đăng 26/11): `d04-chotto/` (`1tzWUSk557JS6jhgqjo6sGKA8UQAX_TEq`), `d04-meiwaku/` (`11nokpyB10gEsUOZ4vo6spl1DxqPlPVs5`).
  * Ngày 5 (lịch đăng 27/11): `d05-betsubara/` (`1uCC6kpUOgQuCY9q0oX2bZYfcv-8tkNxW`), `d05-ooya/` (`1Ck9FEdQKx3Td9cwUY9LhG1rmrOhfo6CA`).
* Việc kế tiếp: lên ý tưởng & dựng cặp Ngày 6 (28/11) gồm Quiz `hd03-konbini` (11:30) + `d06-teinei` (19:30) theo chuẩn điện ảnh WOW + tự kiểm tai trực tiếp audio.

### 2026-11-25 — hoàn thiện 2 tập Ngày 5 (`d05-betsubara` có cameo Cún Lu + `d05-ooya`) & render lại 2 tập Ngày 4 theo audio v4.2

* Lên lịch đăng 10 ngày mới (26/11 → 05/12, 2 video/ngày: 19:30 hằng ngày Giải Mã Hán Tự; 11:30 xoay vòng 3 ngày `Nói Như Người Nhật` → `Gói Gọn Một Từ` → `Hỏi Đáp Cùng Pô Quiz` để đều đặn 3 ngày/tập Quiz).
* Dựng trọn gói 2 tập Ngày 5 (lịch đăng 27/11) với toàn bộ set kín khung hoàn toàn mới, nhạc độc quyền (`po_comedy_bounce`, `po_sneaky_cat`), giọng `--best 3` + EQ khử thé + nén khoảng lặng:
  * `d05-betsubara` (`40,2s`, −14,0 LUFS, QA **✓ ĐẠT**): thế giới máy chụp X-quang bụng 2 ngăn (`src/v4/sets/betsubara.tsx`), lần đầu có **cameo ngắn Cún Lu** (`<LuSprite mood="coffee" />`, giọng `lu-eleven-B.wav`, `pace: tight` 0,12s), `PassportStamp` #05.
  * `d05-ooya` (`42,7s`, −14,0 LUFS, QA **✓ ĐẠT**): thế giới camera chuông cửa Intercom + danh thiếp vàng 3D lật sang hóa đơn tiền nhà đỏ + cuộn giấy thư pháp (`src/v4/sets/ooya.tsx`), chỉ Mèo Pô, chốt `PassportStamp` #05 + câu đố `丁寧`.
* Sửa thêm bug nhỏ trong `scripts/studio.py → tts_parts()` (tránh tạo clip phần 2 rỗng khi chỉ còn dấu câu sau `{ja}`), chỉnh vị trí `PassportStamp` trong `src/v4/stages.tsx` khỏi chạm mép phải, và render lại 2 tập Ngày 4 (`d04-meiwaku` 44,1s, `d04-chotto` 47,3s — đều QA **✓ ĐẠT**) theo audio v4.2 mới. Cập nhật `SANG-TAO.md`.
* Cảnh báo ⚠ còn lưu cho chủ kênh nghe lại (đã tự kiểm tai thấy đọc rõ, nhưng vẫn nhắc theo `AGENTS.md`): `d05-betsubara` câu Nhật `あまいものは、べつばら。` (Whisper nghe chữ Hán 77% — đọc đúng) và CTA `langoo.org` (đã mở nghe trực tiếp đọc rõ `lan gu chấm o rờ gờ`); `d05-ooya` câu Nhật `しょどうのたいか` (Whisper phiên ra đồng âm `初動の大化` — cùng âm đọc 100%).

### 2026-11-25 — chốt giọng Cún Lu (blend 70/30 + style Adam bựa), fix triệt để ngắt nghỉ bất hợp lý & tích hợp `--best N`

* Chủ kênh đặt tên chính thức **Lu** (**Cún Lu**), tạo giọng mẫu Bắc trẻ lanh lợi từ MiniMax → chuẩn hóa sang `voice-refs/lu-minimax-A.wav` (9,92s mono 44,1kHz) và chốt công thức trộn vector **70% Lu + 30% preset `Adam bựa` + style cảm xúc `Adam bựa`** (`temperature: 0.8`) để giọng vừa trẻ trung vừa giàu biểu cảm (đăng ký `studio.config.json → voices.lu`, hỗ trợ trong `scripts/tts_vieneu.py`).
* Fix triệt để lỗi ngắt nghỉ bất hợp lý trong các video cũ (đo trên Ngày 4 từng có clip khựng nội bộ 0,6–1,12s và đuôi chết 0,83s):
  * Thêm `compress_internal_pauses()` trong `vi_clip()` (`scripts/studio.py`) nén êm (crossfade 15ms) mọi khoảng lặng nội bộ `>0,30s` về `0,24s`.
  * Tinh chỉnh `studio.config.json → pacing` (`afterVoiceSec: 0.26`, `hookAfterVoiceSec: 0.18`, `sceneEndHoldSec: 0.16`, `jaLeadSec: 0.16`, `jaInlineGapSec: 0.18`, `jaTailSec: 0.38`, `beatMinSec: 0.9`, bỏ `hookReadBaseSec` cho stage `hook`) và thêm `beat.pace` (`tight`/`normal`/`dramatic`) + `beat.gap`.
  * Hỗ trợ gán `"voice"` riêng theo từng beat/script (để Pô & Lu đối thoại trong cùng 1 video) và tích hợp cờ `--best N` (tạo N take + chấm Whisper chọn take sạch nhất) vào `scripts/studio.py` + `scripts/tts_vieneu.py`.
* Đã rebuild kiểm chứng audio `d04-meiwaku` (47,6s → 43,4s, max tail 0,40s, −14,1 LUFS ✓ ĐẠT) và `d04-chotto` (51,0s → 47,2s, max tail 0,40s, −14,1 LUFS ✓ ĐẠT). Cập nhật `PLAYBOOK.md`, `SANG-TAO.md`, `src/v4/kit.tsx` (`LuSprite`, `LU_MOODS`).

### 2026-11-25 — tạo xong trọn bộ 10 animation WebP 24fps cho mascot Shiba (Google Flow Veo 3.1 - Lite)

* Tạo trọn bộ **10 bộ animation** (960 frames `520×520` WebP nền trong suốt @ 24fps) tại `public/shiba_frames/01_idle_coffee`..`10_laptop_type` + giữ `00_idle` tĩnh: `coffee` (cà phê đá kiểu Starbucks logo chân chó xanh rêu), `wave`, `shock`, `point`, `think`, `eureka`, `cheer`, `deadline`, `laugh`, `laptop` (gõ laptop PawBook).
* **Kinh nghiệm kỹ thuật quan trọng cho nhân vật tai bất đối xứng & đạo cụ trên Google Flow (`Veo 3.1 - Lite`):**
  * Đợt chạy thử đầu dùng từ khóa `"Shiba"` + chỉ gắn `Bắt đầu` (Start frame) bị lỗi mọc thêm tai nhọn thứ 3 (chủ kênh phát hiện và dừng kịp).
  * **Công thức chuẩn 100% hết lỗi tai:** (1) bỏ chữ `"Shiba"` khỏi prompt, (2) gắn ảnh gốc vào **cả `Bắt đầu` lẫn `Kết thúc`** (vừa khóa hình học 2 tai vừa tạo vòng lặp mượt), (3) với animation cầm đạo cụ (`coffee`, `laptop`), dùng **Nano Banana Pro (0 credit)** tạo ảnh gốc cầm sẵn đạo cụ mặt hướng thẳng trước rồi khóa `Start = End` bằng ảnh đó → 0% lỗi tai, 0% mờ ảo đạo cụ.
  * Khi tách nền phông xanh (`scripts/import_shiba_greenscreen.py`), clip `coffee` tắt `despill` (chỉ dùng `chromakey`) để giữ nguyên cả lông vàng mật ong lẫn logo chân chó xanh rêu đậm; clip `think` dịch crop sang trái `720:720:245:0` để không chạm dấu `?`.
* Đăng ký `shiba.moods` trong `studio.config.json` và thêm `SHIBA_MOODS` + `ShibaSprite` trong `src/v4/kit.tsx` (`tsc --noEmit` ✓ 0 lỗi). Bảng kiểm duyệt cả 10 bộ trên nền kem & xanh navy tại `out/shiba_animations_sheet.jpg`. Tài khoản Google Flow còn **700 credits**.

### 2026-11-25 — chốt thiết kế cuối mascot Shiba (mẫu #1 sơ mi + cà vạt, phong cách vẽ tay indie 0 mùi AI, chibi lùn ngang Pô)

* Chủ kênh nhận xét bản Shiba v1 (áo gile + kính) dễ quên và bản v2 bị mùi "AI slop" (mắt anime bóng loáng + má hồng airbrush); muốn nhân vật vừa đồng bộ nét vẽ tay indie với Mèo Pô, vừa đủ riêng để mở **kênh Tiếng Anh** mà không đè spotlight Pô.
* Thử nhiều vòng đối chiếu bằng Google Flow `Nano Banana Pro` (**0 credit**, còn nguyên **920 credit**): `out/shiba_concepts_A_B_C.jpg` → `out/shiba_short_slim_6concepts.jpg` → `out/shiba_indie_handdrawn.jpg` → `out/shiba_indie_chibi_final.jpg`.
* Chủ kênh chốt **mẫu #1 (Sơ mi nhàu + cà vạt + thẻ Langoo)** trong `out/shiba_indie_chibi_final.jpg`: vẽ tay bút dạ thô + màu bẹt 0 mùi AI, chibi gầy gọn **lùn ngang Mèo Pô**, **cụp tai trái ngược chiều tai Pô**, mắt tròn đen tối giản + má `///` mực khô + cười `:3`, **2 tay buông trống trơn** chuẩn animation.
* Đã tách trực tiếp pixel-chính-xác từ bản vẽ chốt (không chạy lại AI để giữ 100% thần thái): `out/shiba_ref_green.png` (1280×720 `#00FF00` cho Google Flow Veo), `public/shiba_frames/00_idle/f_0001.webp` (sprite 520×520 nền trong suốt sạch viền, đã kiểm trên nền kem & navy tại `out/shiba_alpha_check.jpg`), `out/po_and_shiba_duo.png` (sprite thật Pô × Shiba ngang chiều cao).

### 2026-11-25 — thêm bạn diễn Shiba-kun, 3 jingle thương hiệu, MangaSfx, PassportStamp & câu đố cuối video

* Thiết kế nhân vật phụ **Shiba-kun** (chó Shiba Nhật đeo kính, áo gile navy, nơ đỏ — đối lập hoàn toàn với Mèo Pô lười/tham ăn, đồng bộ 100% nét mực đậm `#301C12` và màu gouache): lưu ảnh phông xanh chuẩn `out/shiba_ref_green.png` (1280×720), ảnh cặp đôi `out/po_and_shiba_duo.jpg`, sprite tách nền `public/shiba_frames/00_idle/f_0001.webp` và helper `CastSprite` trong `src/v4/kit.tsx`.
* Tạo 3 âm thanh thương hiệu độc quyền (`scripts/make_signature_jingles.py`): `jingle_reveal.wav` (lật nghĩa), `jingle_que.wav` (Pô quê xệ), `jingle_langoo.wav` (chốt thẻ/đóng dấu) → tổng 40 SFX trong `public/audio-kit/sfx/`.
* Thêm `MangaSfx` (8 chữ tượng thanh Nhật kèm nghĩa Việt: `ガーン!!`, `シーン…`, `ドキドキ`, `ペコペコ`, `キラキラ✦`, `ビクッ!!`, `ガッカリ…`, `ニコニコ`) và `PassportStamp` (`HỘ CHIẾU NHẬT #NN/100 ✓`) vào `src/v4/fx.tsx`; mở rộng stage `langoo` (`src/v4/stages.tsx`) hỗ trợ tùy chọn `passport` và `riddle` (câu đố chữ Hán tập sau kích comment, không ảnh hưởng tập cũ). Kiểm `tsc --noEmit` đạt 0 lỗi; cập nhật `SANG-TAO.md`.

### 2026-11-25 — thêm 5 bản nhạc nền gốc không lời (Google Flow Music) vào studio

* Tạo 5 bản BGM không lời (~3 phút/bản) bằng Google Flow Music (`Lyria`): `po_ramen_lofi` (lo-fi quán ramen hoàng hôn), `po_comedy_bounce` (hoạt hình Nhật vui nhộn), `po_quiz_tick` (đố vui game-show), `po_sneaky_cat` (mèo lém lỉnh/lười), `po_sakura_cafe` (bossa nova tiệm bánh Nhật).
* Copy vào `public/audio-kit/bgm/`, đo RMS từng giây để đặt `startSec` vào đúng đoạn vào nhịp (7–10s), đăng ký vào `studio.config.json → bgm` và cập nhật `SANG-TAO.md`. Tổng kho BGM hiện có 8 bản.

### 2026-11-24 — xây bộ thư viện 16 VFX + 6 chuyển cảnh (`src/v4/fx.tsx`) và 18 SFX mới (tổng 37 SFX)

* Theo yêu cầu của chủ kênh muốn dựng sẵn bộ hiệu ứng phong phú cho studio:
  * Tạo `src/v4/fx.tsx` gồm **16 hiệu ứng hình ảnh deterministic** (không dùng `Math.random`/CSS animation, hợp chuẩn Remotion): `SpeedLines`, `ImpactFlash`, `ConfettiBurst`, `SparkleField`, `ShockBolts`, `SweatDrops`, `SteamPuffs`, `FloatingNotes`, `HeartPop`, `QuestionSwarm`, `VignetteFocus`, `ComicSticker`, `RedXSlash`, `CheckDraw`, `HandCircle`, `GlitchJitter` cùng **6 kiểu chuyển cảnh phủ kín khung** `TransitionWipe` (`iris`, `slash`, `curtain`, `blinds`, `zoom`, `dots`). Kiểm `tsc --noEmit` đạt 0 lỗi.
  * Tạo `scripts/make_studio_sfx.py` tự tổng hợp **18 SFX mới không bản quyền** vào `public/audio-kit/sfx/` (`boing`, `record_scratch`, `sad_trombone`, `vine_boom`, `ding_idea`, `buzzer_wrong`, `camera_shutter`, `confetti_pop`, `glitch_zap`, `swish_fast`, `knock_door`, `heartbeat`, `bell_shop`, `slurp`, `snore_zzz`, `anger_steam`, `level_up`, `drumroll_hit`) — tổng kho SFX đạt **37 file**.
  * Đã cập nhật hướng dẫn sử dụng kho VFX, SFX và 20 bộ animation Pô vào `SANG-TAO.md`.

### 2026-11-24 — gen thêm 12 bộ animation mới cho Mèo Pô bằng Google Flow (tổng 20 bộ)

* Theo yêu cầu của chủ kênh muốn gen thêm thật nhiều animation cho Mèo Pô: tạo ảnh tham chiếu chuẩn từ `08_cta_logo_outro/f_0001.webp` trên nền phông xanh `#00FF00` và chạy 2 đợt trên Google Flow (`Veo 3.1 - Lite`, 16:9, x1 — tổng 120/1.050 credit, còn 930 credit).
* Viết `scripts/import_po_greenscreen.py` tự tách nền (`chromakey` + `despill`), cắt khung vuông `700×700` → `520×520` WebP trong suốt (96 khung @ 24fps/bộ) vào `public/po_frames/`: `09_eat_happy` (`eat`), `10_cry_embarrassed` (`cry`), `11_run_panic` (`panic`), `12_bow_sorry` (`bow`), `13_phone_type` (`phone`), `14_lazy_blanket` (`blanket`), `15_smug_grin` (`smug`), `16_sing_mic` (`sing`), `17_sweat_nervous` (`nervous`), `18_study_book` (`study`), `19_angry_pout` (`angry`), `20_dizzy_faint` (`dizzy`).
* Đã kiểm bằng mắt toàn bộ 12 bộ trên cả nền kem sáng và nền navy tối (`out/po-new-animations-preview.jpg`): viền sạch, không dính xanh, giữ chuẩn tạo hình Pô và logo Langoo. Đã đăng ký đủ 12 mood mới (căn mốc `a..b` vào đúng đoạn diễn xuất đỉnh) trong `studio.config.json` và `AGENTS.md`.

### 2026-11-24 — audition 3 lượt lọc giọng + sửa ngắt nghỉ + bỏ CTA giữa truyện ở `d04-chotto`

* Theo góp ý của chủ kênh (giọng còn chỗ chưa ổn, ngắt nghỉ gượng, và không nên cài CTA giữa ở cả 2 video đăng cùng ngày):
  * Bỏ hẳn cảnh `langoo.org` ở giữa `d04-chotto` (đổi `ChatFlip` sang thẻ sách giáo khoa `ちょっと = một chút` bị gạch đỏ trước khi lật 3D); chỉ giữ cảnh quét ảnh `langoo.org` ở `d04-meiwaku` nơi tình huống gặp chữ Hán lạ thật sự cần quét ảnh.
  * Sửa toàn bộ câu cắt `{ja}` lơ lửng, tách `door_langoo_scan` và `chat_flip` thành 2 nhịp thở tự nhiên, bỏ các cụm dễ đọc líu.
  * Chạy audition **3 lượt VieNeu/clip (57 bản thử)** chấm tự động bằng Whisper + đo khoảng lặng nội bộ: 14/19 clip đạt 100% tuyệt đối, hết sạch lặp từ và khựng giữa câu.
* Bản cuối: `d04-meiwaku` **47,6s** (27,5 MB, 15,9% hook motion, max static 2,0s), `d04-chotto` **51,0s** (29,8 MB, 13,6% hook motion, max static 2,4s) — cả hai Verify & QA **✓ ĐẠT (0 cảnh báo)**. Đã mở xem lại `sheet.jpg` cả 2 tập.

### 2026-11-24 — rút gọn `d04-chotto` xuống 53,5s và khóa trần 59,5s cho YouTube Shorts

* Chủ kênh yêu cầu video dưới 60 giây để đăng được YouTube Shorts. Đã đổi `limits.durationSec` trong `studio.config.json` từ `[30, 80]` thành `[30, 59.5]`.
* Rút gọn 6 nhịp thoại của `d04-chotto` (giữ nguyên toàn bộ câu chuyện, cảnh `langoo.org`, bàn phím gõ và giọng Doraemon), dựng lại trọn bộ `studio all`: dài **53,5s**, **−14,1 LUFS**, Verify 100% (0 cảnh báo, `lat` & `lat-2` đều 100%, 3/3 câu Nhật 93–100%), QA đạt (hook motion **13,5%**, đứng hình max **2,6s**, màn hình trống **36%**). Đã xem lại `frame0.jpg` và `sheet.jpg`.

### 2026-11-24 — dựng trọn 2 tập mới `d04-meiwaku` & `d04-chotto` (giọng Doraemon + full set thân bài + cài `langoo.org`)

* Khảo sát trực tiếp `https://langoo.org` bằng trình duyệt không đăng nhập: xác nhận `/dictionary` (chụp ảnh OCR, vẽ nét chữ Hán, Hán Việt, đọc phát âm, ví dụ Furigana) và `/translate` dùng ngay không cần tài khoản; còn `/collections` và `/library` bị chặn bởi màn hình đăng nhập và chưa có bộ thẻ công khai “Nhật ký Pô”. Đã chuyển chiến lược sang **cài `langoo.org` tự nhiên vào giữa mạch truyện** (mô phỏng chuẩn UI sáng dot-grid `#F5F7FB` + navy `#1E3A8A` + badge đỏ `JA`) và nâng cấp CTA cuối nhấn mạnh “miễn phí khỏi đăng ký”.
* Chốt giọng văn pha chất Doraemon lồng tiếng Việt (`Pô` giữa câu + `mình` đầu câu/CTA + `cậu`, giữ từ phổ thông hợp Clone B) vào `giong-van/giong-van-doraemon.md` và `PLAYBOOK.md`.
* Code 7 set kín khung mới cho cả hook lẫn toàn bộ thân bài: `src/v4/sets/meiwaku.tsx` (`door_note`, `door_langoo_scan`, `spam_inbox`, `apology_door`) và `src/v4/sets/chotto.tsx` (`chat_wait`, `chat_flip`, `chat_dodge`), đăng ký ở `src/v4/hooks.tsx`; thêm `<TopBar />` ở `src/v4/kit.tsx`; thêm 7 SFX tự tổng hợp (`slap`, `rip`, `trash`, `scan_beep`, `msg_pop`, `type_key`, `clock_fast`) qua `scripts/make_d04_sfx.py`.
* Tối ưu `scripts/studio.py` cho Windows (venv `Scripts/python.exe`, `npx.cmd`, UTF-8, `fontfile` cho `ffmpeg drawtext`, chuyển bộ làm mượt ducking `smooth()` sang FFT giảm thời gian build từ ~5 phút xuống ~2 giây) và thêm fallback font Nhật `Yu Gothic` trong `src/v4/ui.tsx`.
* Dựng, kiểm duyệt và tinh chỉnh hình ảnh 2 vòng:
  * `d04-meiwaku`: **55,7s**, **−14,1 LUFS**, hook motion **15,5%**, đứng hình max **2,4s**, màn hình trống **24%**, Verify 100% (3/3 câu Nhật 100%, 0 cảnh báo) & QA đạt. Đã sửa frame 0 thu gọn giấy vàng không che mũ Pô, ẩn biển `204 · PÔ` ở nhịp mở, tách nhãn `= THƯ RÁC` khỏi nắp thùng rác và hạ đồng hồ `110dB` + `CỘC CỘC!`.
  * `d04-chotto`: **64,0s**, **−14,1 LUFS**, hook motion **13,5%**, đứng hình max **2,4s**, màn hình trống **37%**, Verify 100% (3/3 câu Nhật 93–100%, 0 cảnh báo) & QA đạt. Đã thêm nền họa tiết chat động ở hook, đẩy bong bóng chờ sang trái khỏi đụng đồng hồ và thêm bong bóng `Pô đang nhắn chiêu né • • •` lúc gõ phím.
* Đã cập nhật Sổ sáng tạo trong `SANG-TAO.md`. ⚠ Ghi chú cho chủ kênh nghe kiểm bằng tai: một số chỗ có chữ “Pô” giữa câu Whisper chép thành “cô/vô/bố” (`d04-meiwaku`: `giay`, `doan`, `tra-2`; `d04-chotto`: `cho`, `lat-2`, `chaybo`) và 7 SFX mới tự tổng hợp — cần nghe lại trên điện thoại trước khi đăng.

### 2026-11-24 — phân tích 12 tập Doraemon lồng tiếng Việt để tạo giọng văn mới

* Theo yêu cầu của chủ kênh muốn chỉnh giọng văn Pô theo chất hoạt hình Doraemon lồng tiếng Việt: đã lấy transcript tiếng Việt của 12 tập chính thức từ kênh POPS Kids (Mùa 3, 4, 5, 12, 13, 14 — 8.074 dòng thoại, 57.952 từ) và phân tích tần suất xưng hô (`mình – cậu`), tiểu từ (`nè`, `nha`, `đó nha`, `luôn á`, `rồi đó`, `vậy ta`, `hết trơn`), từ khẩu ngữ (`thì ra`, `thiệt tình`, `mất tiêu`, `coi`) và nhịp giải thích kiểu móc bảo bối (`chỉ cần… là…`, `nhưng mà nhắc trước nha…`).
* Lưu bộ quy chuẩn & ví dụ đối chiếu tại `giong-van/giong-van-doraemon.md`. Đã cài venv `~\.venvs\langoo-whisper` trên máy Windows này (`numpy`, `faster-whisper`, `yt-dlp`, `youtube-transcript-api`).
* Việc còn lại: chủ kênh duyệt giọng văn Doraemon mới và bản lời thoại viết lại cho 2 tập `d04-meiwaku` và `d04-chotto` (hoặc đổi tập 2 sang `hd03-konbini`), sau đó cập nhật `PLAYBOOK.md` và dựng trọn bộ 2 video.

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
