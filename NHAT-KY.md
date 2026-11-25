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
