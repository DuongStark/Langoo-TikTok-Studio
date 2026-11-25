# Langoo × Mèo Pô — Studio v4 “Nhật ký Pô” (`AGENTS.md`)

Quy trình kỹ thuật cho mọi AI agent làm video TikTok/Reels cho **langoo.org**.
Phần sáng tạo (Pô là ai, viết thoại thế nào, đăng và đọc số liệu ra sao) nằm ở **`PLAYBOOK.md`** — đọc cả hai trước khi viết tập mới. Cách tìm ý tưởng, prompt giao việc và Sổ sáng tạo chống lặp nằm ở **`SANG-TAO.md`**, bắt buộc đọc trước khi lên ý tưởng.

**Ba nguyên tắc của v4**

1. **Một kịch bản → một video.** `episodes/<id>/script.json` là nguồn cho kịch bản và chỉ dẫn dựng của tập. Có thể thêm tư liệu hoặc mở rộng renderer khi tập cần cách thể hiện mới. Mọi mốc thời gian, audio, phụ đề do máy sinh ra. Không bao giờ gõ tay một con số giây nào.
2. **Một nguồn số duy nhất.** Mọi giới hạn (thời lượng, độ dài CTA, loudness, nhịp đổi hình…) nằm trong `studio.config.json`. Tài liệu không lặp lại con số; lint và QA đọc thẳng file đó và **chặn** khi vi phạm.
3. **Máy kiểm cái máy kiểm được, người kiểm phần còn lại.** Sau khi dựng, Whisper nghe lại từng clip giọng; QA đo video đã render; phần chỉ tai/mắt người đánh giá được thì ghi thành checklist trong `out/<id>/post.md`.

---

## 1. Làm một tập mới

```bash
./scripts/setup.sh                       # chỉ 1 lần trên máy mới
# 1. tìm ý tưởng riêng theo SANG-TAO.md, viết episodes/<id>/script.json (có khối "creative")
./scripts/studio all <id>                # lint → voice → build → verify → render → qa → post
# 2. MỞ out/<id>/sheet.jpg và out/<id>/frame0.jpg ra xem bằng mắt trước khi báo xong
```

`<id>` đặt theo mẫu `dNN-<từ khóa>` (NN = số ngày trong nhật ký của Pô). **Mỗi ngày có 2 tập thuộc 2 series khác nhau** — chạy `./scripts/studio plan` trước để biết ngày nào còn thiếu series nào. Tập Hỏi Đáp Cùng Pô (series đăng thêm) đặt `hdNN-<từ khóa>`.

**Chọn cách thể hiện cho từng tập.** Dùng các tập đã có để tra schema. Khi lên kịch bản, tìm ý tưởng riêng của tập theo `SANG-TAO.md`: một trò lớn ở hook, ít nhất một cú nữa trong thân bài, chi tiết nối ở kết. Có thể đổi nền hoặc bố cục, dùng hiệu ứng hay chuyển cảnh khác, chọn nhạc nền, hoặc chèn meme, ảnh, clip minh họa. Tận dụng `tint`, `bgm`, các stage và tư liệu có sẵn khi chúng phù hợp. Khi cần khả năng studio chưa có, triển khai theo tùy chọn của tập để các tập cũ vẫn render theo thiết lập của chúng. Nhạc thêm vào studio dùng mục `bgm` trong `studio.config.json` và ghi credit theo giấy phép.

Khi xem bản render, kiểm tra chi tiết đã chọn ở cảnh thực tế. Với nhạc hoặc âm thanh, nghe đoạn đó trên video. Thực hiện các bước lint và QA tiêu chuẩn.

| Lệnh | Làm gì | Dừng khi |
|---|---|---|
| `studio lint` | Kiểm kịch bản với thời lượng ước lượng | sai cấu trúc, quá dài/ngắn, CTA dài, có cụm từ cấm, thiếu caption đăng bài… |
| `studio voice` | Tạo clip giọng cho mọi câu thoại còn thiếu (xem §4) | còn thiếu clip |
| `studio build` | Tải giọng Nhật VOICEVOX, ghép giọng Pô, khớp chữ theo giọng, trộn nhạc + SFX, sinh `timeline.json` | vi phạm giới hạn với thời lượng thật |
| `studio verify` | Whisper nghe lại **mọi** clip: câu tiếng Việt so với kịch bản, tên miền có bị đọc thành “chấm óc” không, tiếng Nhật so với kana; đo LUFS / true peak | giọng đọc chứa cụm cấm, tên miền đọc sai, loudness lệch chuẩn |
| `studio render` | Remotion `PoDiary` → `out/<id>/<id>.mp4` | render lỗi |
| `studio qa` | Đo video thật: định dạng, khung đen, đoạn đứng hình dài nhất, tỉ lệ màn hình trống; xuất `sheet.jpg` + `frame0.jpg` | có khung đen, đứng hình quá lâu, sai định dạng |
| `studio post` | Sinh `out/<id>/post.md`: caption, hashtag, comment ghim, credit bắt buộc, series/playlist, ngày giờ đăng, checklist cho người | — |
| `studio plan` | In lịch đăng: mỗi ngày cần 2 tập nào, đã có gì, thiếu gì | — |

Cảnh báo `⚠` không chặn pipeline nhưng **phải** được nhắc lại cho người dùng (ví dụ: clip tiếng Nhật máy nghe không khớp → cần người nghe lại).

**Không tự đăng, không tự upload.** Video và `post.md` nằm trong `out/` (không commit). Chỉ đưa lên Drive/TikTok khi người dùng yêu cầu.

**Ghi nhật ký.** Làm xong một video hoặc thay đổi bất cứ thứ gì trong studio (code, config, giọng, kịch bản, tài liệu, quy trình) thì cập nhật **`NHAT-KY.md`** trước khi báo xong: sửa mục *Trạng thái hiện tại* và thêm một mục có ngày vào đầu *Lịch sử*. Đầu mỗi phiên, đọc `NHAT-KY.md` để biết việc đang dở.

---

## 2. `script.json`

```jsonc
{
  "id": "d01-benkyou",
  "day": 1,                               // suất trong lịch đăng (ngày thứ mấy) — KHÔNG hiện trên video, không nhắc trong thoại
  "title": "…", "format": "giai-ma-han-tu", // series: giai-ma-han-tu | noi-nhu-nguoi-nhat | goi-gon-mot-tu (PLAYBOOK §4)
  "bgm": "lobby_time",                    // khóa trong studio.config.json → bgm
  "word": { "jp": "勉強", "kana": "べんきょう", "romaji": "benkyō", "meaning": "học" }, // hiện trên thẻ ở cảnh cuối
  "scenes": [
    { "stage": "statement", "tint": "midnight", "props": { … }, "start": [],
      "beats": [ { "id": "hook", "po": "shock", "say": "Tớ mở sách ra và *sốc ngang*." } ] }
  ],
  "post": { "coverText": "…", "caption": "…", "hashtags": ["…"], "pinnedComment": "…" }
}
```

### Nhịp (`beat`) — đơn vị nhỏ nhất, mỗi nhịp là một lần màn hình thay đổi

| Trường | Ý nghĩa |
|---|---|
| `po` | tâm trạng của Pô: `sleepy` `wave` `shock` `stare` `point` `think` `eureka` `cheer` `proud` · **mới (24/11):** `eat` `cry` `panic` `bow` `phone` `blanket` `smug` `sing` `nervous` `study` `angry` `dizzy` (định nghĩa ở `studio.config.json → po.moods`) |
| `say` | câu Pô nói: hộp thoại chỉ hiện **cụm đang đọc** (câu dài tự chia thành cụm ~2 dòng, ngắt ở dấu câu/từ nối — `studio.config.json → dialog`), chữ đã đọc đậm, chữ sắp đọc mờ. `*chữ*` = tô cam. **Bắt buộc ở mọi nhịp.** |
| `{ja}` trong `say` | chỗ giọng Nhật chen vào **giữa câu**: “…câu này: {ja}, nghĩa là …”. Hộp thoại hiện chữ Nhật (`ja.kanji`, hoặc `ja.show`) ngay tại chỗ đó; giọng Việt đọc phần trước, giọng Nhật đọc, rồi giọng Việt đọc tiếp phần sau (hai clip `vi_<nhịp>_…` và `vi_<nhịp>-2_…`). Không có `{ja}` thì giọng Nhật phát sau cả câu như cũ. Nếu dùng `tts` thì giữ nguyên dấu `{ja}` trong đó. |
| `tts` | chữ gửi cho giọng đọc khi khác với `say`. **Bắt buộc khi `say` có chữ Nhật** (phiên âm kiểu Việt: `a na ta`, `xan`, `su mi ma xen`), nên dùng cho số (`Ngày một`) và từ mượn (`gim`, `ra men`). `langoo.org` tự được đổi thành cách đọc trong `studio.config.json → brand.urlSpoken`. |
| `show` | tên các phần tử của stage bật lên ở nhịp này (xem bảng dưới) |
| `ja` | `{ "text": "<CHỈ KANA>", "kanji": "<dạng viết, để verify>", "speakers": [2] }` — giọng bản xứ phát ngay sau khi Pô nói xong câu. `2` = 四国めたん (nữ), `13` = 青山龍星 (nam). Câu dài chỉ dùng 1 giọng. |
| `stamp` | `{ "text": "LÀ TỚ", "tone": "red" }` — con dấu đập xuống khi Pô nói gần xong câu, chỉ tồn tại trong nhịp đó |
| `zoom` | `true` = cận mặt Pô (tùy chọn, dùng khi giúp đọc rõ phản ứng) |
| `hold` | cộng thêm giây cho nhịp (hiếm khi cần) |
| `cues` | `[{ "do": "tên", "on": "cụm trong câu", "sfx": "impact", "vol": 0.8, "musicBreak": true }]` — mốc dựng bám lời: xảy ra khi Pô bắt đầu đọc cụm `on` (bỏ `on` = đầu nhịp). Cảnh `hook` và `photo.marks` đọc theo tên. Đặt `do` trùng tên phần tử trong `show` (`meaning`, `kana`, `vi`) thì phần tử đó chờ tới lúc Pô đọc mới bật |
| `countdown` | (stage `quiz`) số giây đồng hồ đếm ngược sau khi Pô đọc xong câu hỏi; mỗi giây có tiếng tick, nhịp kế tiếp `show: ["answer"]` lật đáp án kèm tiếng `correct` |

### Stage — khu vực nội dung phía trên Pô

| `stage` | `props` | phần tử cho `show` |
|---|---|---|
| `hook` | `set` (mỗi set một file ở `src/v4/sets/`, đăng ký trong `src/v4/hooks.tsx`; dùng được ở mở đầu và giữa tập), `lines: [{t, accent?}]` (chữ bìa, chính là câu đầu), và props riêng của set (`sign`, `gloss`; `bubble`). Vẽ kín khung hình, không có tag và hộp thoại; từ nhịp hai trở đi lời hiện thành phụ đề lớn. Tập mới vẽ set mới cho câu chuyện của nó (SANG-TAO.md, PLAYBOOK §3d) | — |
| `statement` | `kicker`, `lines: [{t, accent?}]`, `sub?` — mở đầu kiểu cũ, giữ cho các tập đã dựng | `sub` |
| `word` | `label`, `chars: [{c, gloss}]`, `kana`, `romaji`, `meaning`, `note?` | `gloss` `kana` `meaning` `note` `strike` |
| `versus` | `top: {label, jp, romaji, vi}`, `bottom: {label, rows: [{jp, vi}]}` | `strike` `bottom` `row1` |
| `example` | `label`, `jp`, `kana`, `romaji`, `vi` | `vi` |
| `list` | `label`, `rows: [{l, r}]` — mỗi dòng bật lên ở một nhịp | `row0` `row1` `row2` `row3` |
| `quiz` | `label` (“CÂU 1/3”), `kind?`, `q: {jp, kana?, hint?}`, `options: [2–4 chữ]`, `answer` (chỉ số, 0 = A) — series Hỏi Đáp Cùng Pô; `roomy` (chữ đáp án to hơn), `kanaOnReveal` (cách đọc hiện khi lật), `receipts` (hai hóa đơn thay chỗ đáp án sai); mỗi câu 2 nhịp: hỏi (`show: ["options"]`, `countdown`) rồi lật (`show: ["answer"]`, câu thoại phải đọc nguyên văn đáp án). Mẫu: `hd01-otona` | `options` `answer` |
| `photo` | `label`, `src` (ảnh hoặc clip ngắn trong `public/`), `caption` — khung polaroid dán vào sổ; `marks?: [{do, kind: floors/steps/climb, t?}]` vẽ nhãn lên ảnh theo `cues`; cần `media.json` ghi nguồn (xem §4b) | — |
| `langoo` | `teaser: "TẬP SAU ▸ …"` — tập kế tiếp **cùng series** (dùng `word` của tập); `words?: [{jp, kana, meaning}]` để hiện nhiều từ (tập quiz) | — |

Phần tử nào muốn có sẵn từ đầu cảnh thì liệt kê trong `scene.start`. `tint`: `cream` `peach` `sage` `midnight` `blue`.

### Luật cấu trúc (lint chặn)

* Cảnh đầu là `hook` (tập cũ: `statement`) — chữ hook và Pô hiện đủ ngay frame 0 (đó cũng là ảnh bìa). Lint và QA cảnh báo theo `studio.config.json → hook`.
* **Giọng văn:** PLAYBOOK §5 — câu đầy đủ, nhắm mắt nghe vẫn hiểu, tiếng Nhật đặt trong câu bằng `{ja}`. Mẫu chuẩn: `giong-van/giong-van-cua-chu-kenh.md`, tập `d19-muri`.
* Tiếng Nhật phải lên hình sớm; cảnh cuối là `langoo`, ngắn, và câu thoại có `langoo.org`.
* `format` phải là một series trong `studio.config.json → series` và đúng suất của ngày đó (`schedule`).
* **Không nhắc “Ngày N”** ở bất cứ thứ gì người xem thấy/nghe (kicker, thoại, teaser, caption). Thẻ hook tối đa `limits.hookCardMaxWords` chữ.
* Nghĩa tiếng Việt hiện trên stage (`example.vi`, `word.meaning`) phải có **nguyên văn** trong câu thoại của cảnh đó — Pô đọc nghĩa lên, không chỉ hiện chữ. (`allowSilentMeaning` chỉ dành cho d01, d03 làm trước khi có luật này.)
* `ja.text` không được chứa kanji (VOICEVOX hay đọc sai kanji).
* Có đủ `post.caption`, `post.hashtags`, `post.pinnedComment`.

---

## 3. Kiến trúc

```text
studio.config.json            # mọi con số + bảng mood của Pô + nhạc + cụm từ cấm
scripts/studio                # wrapper chọn đúng Python (venv ~/.venvs/langoo-whisper)
scripts/studio.py             # lint · build · verify · render · qa · post · all
scripts/tts_vieneu.py         # tạo giọng Pô bằng VieNeu-TTS (chạy trong venv langoo-vieneu)
scripts/setup.sh              # cài 1 lần
episodes/<id>/script.json     # kịch bản và chỉ dẫn dựng của tập
episodes/<id>/voice/          # vi_<nhịp>_<hash>.wav (giọng Pô) + ja_s<spk>_<hash>.wav (VOICEVOX) — COMMIT vào git
episodes/<id>/timeline.json   # máy sinh — props cho Remotion
public/episodes/<id>/audio.m4a# máy sinh — master audio
SANG-TAO.md                   # prompt giao việc, cách tìm ý tưởng, Sổ sáng tạo
src/v4/hooks.tsx              # danh mục set kín khung (stage hook)
src/v4/sets/<tên>.tsx         # mỗi set vẽ riêng cho một câu chuyện
src/v4/kit.tsx                # mảnh ghép dùng chung cho các set
scripts/make_hook_sfx.py      # tự tổng hợp tiếng impact, train, freeze
src/v4/PoDiary.tsx            # composition: nền → Pô → stage → tag → con dấu → hộp thoại
src/v4/stages.tsx             # 5 stage
src/v4/ui.tsx                 # màu, lưới bố cục (L), font, Card/Pill
public/po_frames/<emotion>/   # chuỗi WebP trong suốt của Pô (520px)
public/fonts/                 # Baloo 2 + Mali (OFL) — đóng gói để máy nào render cũng giống nhau
metrics.csv                   # số liệu sau đăng (PLAYBOOK §9)
out/<id>/                     # mp4, sheet.jpg, frame0.jpg, qa.json, verify.json, post.md (không commit)
legacy/v3-docs/               # tài liệu v3 cũ, chỉ để tra cứu
```

**Âm thanh của một tập** = giọng Pô (tiếng Việt, xem §4) + giọng Nhật VOICEVOX + nhạc nền (tự hạ khi có giọng) + SFX tự gắn theo sự kiện (chuyển cảnh, phần tử bật lên, con dấu, CTA). Cả bản trộn được đưa về mức loudness chuẩn bằng gain tuyến tính.

**Độ dài mỗi nhịp = độ dài clip giọng thật** (+ giọng Nhật nếu có). Chữ trong hộp thoại được rải theo phần *có tiếng* của clip nên chạy cùng lúc với giọng và dừng ở chỗ ngắt hơi. Tên file clip chứa hash của (chữ, giọng, model, tốc độ): sửa một chữ là clip cũ không bao giờ bị dùng lại.

**Bố cục** (hằng số `L` trong `src/v4/ui.tsx`): tag nhật ký trên cùng → stage → Pô ở giữa → hộp thoại → 330px dưới cùng để trống cho giao diện TikTok. Không đặt chữ vào dải dưới cùng và mép phải.

---

## 4. Giọng của Pô

Giọng đang dùng khai báo ở `studio.config.json → voice`. Tên file clip chứa hash của (chữ, giọng, model, tốc độ), nên đổi giọng hay sửa một chữ là clip cũ không bao giờ bị dùng lại.

### Mặc định: VieNeu-TTS chạy ngay trên máy (`provider: "vieneu"`)

* Giọng **Clone mẫu B** (clone từ `voice-refs/po-duong-B.wav`, temperature 0.5) — chủ kênh chọn ngày 23/11 từ tập `d01-benkyou`. Model `VieNeu-TTS v3 Turbo`, giấy phép Apache-2.0, chạy trên CPU, không cần mạng, không tốn credit. Giọng cũ Đoan Trang: `LANGOO_VOICE=doan-trang`.
* Giọng clone này hay đọc chữ **“Pô” ở đầu câu / sau “bắt”, “cùng”** nghe như “cô” (Whisper nghe ra “cô” 3/3 lần tạo lại). Ở câu có “cô giáo” hoặc câu CTA, dùng “tớ” thay cho “Pô” để người nghe không nhầm.
* `./scripts/studio voice <id>` **tự tạo** mọi clip còn thiếu (qua `scripts/tts_vieneu.py`, venv `~/.venvs/langoo-vieneu`). `studio all` đã gồm bước này — agent không phải làm gì thêm.
* Mỗi lần tạo cho ra một cách đọc hơi khác nhau. Không ưng một câu thì xóa file `vi_<nhịp>_<hash>.wav` của câu đó rồi chạy lại `studio voice`.
* Nghe thử giọng khác: 25 giọng dựng sẵn (`Vieneu().list_preset_voices()`), mẫu đã tạo ở `out/voice-audition/vieneu/`.

### Thay thế: SaydiVoice qua MCP (`provider: "saydivoice"`)

Thông số giọng clone cũ giữ ở `voice._alt_saydivoice`. Với provider này studio không tự gọi TTS (cần đăng nhập qua MCP): `studio voice` ghi `episodes/<id>/voice/todo.json`, agent gọi `saydivoice_generate_speech` **lần lượt từng mục** với `text` y nguyên (gọi song song làm hỏng refresh token), rồi tải ngay link trả về (thêm `&download=1`) vào đúng `file` — link hết hạn sau 7 ngày. MCP chưa có: `claude mcp add --transport http saydivoice https://voice.saydi.ai/api/mcp`, người dùng tự `/mcp` → Authenticate; công cụ chỉ hiện ở phiên mở sau khi đăng nhập.

### Thu giọng thật

Thu từng câu, lưu đúng tên file mà `studio voice` báo thiếu — phần còn lại của pipeline không đổi.

### Luật phát âm (mọi provider)

* Tên miền: màn hình ghi `langoo.org`, giọng đọc `brand.urlSpoken`. `studio verify` chặn nếu nghe ra “chấm óc/ốc” và cảnh báo nếu không nghe rõ tên miền — khi đó người phải nghe lại.
* Chữ Nhật không bao giờ đưa cho giọng Việt: phiên âm trong `tts`, phát âm chuẩn để giọng bản xứ (`ja`) đọc ngay sau.
* Không dùng giọng clone của diễn viên lồng tiếng hay nhân vật có bản quyền.

### Giấy phép giọng Nhật (VOICEVOX)

* Credit bắt buộc, mỗi giọng một lần, đúng mẫu: `VOICEVOX:四国めたん、VOICEVOX:青山龍星` — `studio post` tự ghi vào `post.md`.
* **四国めたん** (`2`): thương mại được, chỉ cần credit. Cấm dùng cho chính trị/tôn giáo, 情報商材, tin giả.
* **青山龍星** (`13`): cá nhân dùng thương mại được với credit; **doanh nghiệp, hộ kinh doanh hoặc người làm cho doanh nghiệp phải đăng ký trước với ななはぴ**, kể cả khi không có doanh thu. Langoo hiện do 2 cá nhân làm nên chỉ cần credit — nếu Langoo đăng ký kinh doanh thì phải xin phép hoặc đổi giọng nam khác trước khi đăng tiếp.
* Nguồn: điều khoản 四国めたん (zunko.jp/con_ongen_kiyaku.html), điều khoản giọng VOICEVOX (github.com/VOICEVOX/voicevox_vvm).

## 4b. Ảnh và clip minh hoạ (stage `photo`)

Một ảnh thật giúp người xem hiểu ngay tình huống (bát phở bốc khói, cầu thang, quán ramen). Dùng khi nó làm rõ nghĩa hoặc làm trò đùa mạnh hơn — không chèn cho có.

```bash
./scripts/studio media <id> <tên> "<từ khoá tiếng Anh>"     # tải ≤8 ứng viên + out/media-candidates/<id>/<tên>/sheet.jpg
# MỞ sheet.jpg ra xem, chọn ảnh đúng nội dung, rõ, không có mặt người nhận ra được
./scripts/studio media <id> <tên> --pick N                   # cài vào public/episodes/<id>/<tên>.jpg + ghi nguồn vào episodes/<id>/media.json
```

* Nguồn: Openverse, chỉ giấy phép **CC0 / public domain / CC BY / CC BY-SA**. Ảnh CC BY / BY-SA bắt buộc ghi nguồn — `studio post` tự thêm dòng “Ảnh: …” vào caption.
* Ảnh/clip tự có (tự chụp, quay màn hình langoo.org, meme tự làm bằng Pô): bỏ file vào `public/episodes/<id>/` và thêm một mục vào `episodes/<id>/media.json` với `"license": "own"`.
* **Meme và tư liệu minh họa:** ưu tiên meme tự làm bằng Pô, ảnh tự chụp hoặc ảnh có giấy phép phù hợp. Với meme, ảnh hay clip lấy từ bên ngoài, dùng khi có quyền sử dụng cho video và quyền chỉnh sửa nếu cần. Ghi nguồn và giấy phép vào `media.json`.
* Clip ngắn (`.mp4`, `.webm`) dùng được như ảnh: thêm `"durationSec"` vào `props` để lặp đúng độ dài; clip luôn tắt tiếng.

## 5. Luật render (giữ từ v3)

* `remotion.config.ts` khóa Playwright Chromium + `concurrency 4`. Không render bằng Chrome hệ thống (rớt tile → chớp đen).
* Pô luôn vẽ bằng chuỗi `<Img>` WebP, không dùng `<Video>` `.webm` trong Remotion.
* Chuyển cảnh mặc định là trang mới trượt đè lên trang cũ. Có thể dùng chuyển cảnh khác theo nhịp kể của tập. Mọi kiểu chuyển cảnh phải phủ kín khung hình và qua kiểm tra khung đen của `studio qa`.

## 6. Legacy v3

`LangooEpisode` / `LangooQuiz` / `LangooCompare`, `scripts/build-episode-audio.py`, `lint-script.mjs`, `render-episode.sh` và `episodes/ep01–ep03` được giữ để render lại ba tập cũ; **không dùng cho tập mới**. Lỗi “giọng cũ” của script audio v3 đã sửa (cache giờ theo hash của URL, clip gốc lưu ở `episodes/<ep>/voice/`), nhưng ba file mp4 cũ trong `out/` vẫn là bản render trước khi sửa.
