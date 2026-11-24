# Langoo × Mèo Pô — “Nhật ký Pô” (studio v4)

Dựng video TikTok/Reels `1080×1920` cho **langoo.org**: nhật ký học tiếng Nhật của mèo Pô, mỗi ngày một tập ngắn.

Viết một file kịch bản, chạy một lệnh, nhận video + bộ đăng bài:

```bash
./scripts/setup.sh                 # 1 lần: 2 Python venv (faster-whisper, VieNeu-TTS) + npm install
./scripts/studio all d01-benkyou   # lint → voice → build → verify → render → qa → post
npm run studio                     # xem trước trong Remotion Studio (composition PoDiary)
```

Kết quả ở `out/<id>/`: `<id>.mp4`, `sheet.jpg` (1 khung mỗi nhịp), `frame0.jpg` (ảnh bìa), `post.md` (caption, hashtag, comment ghim, credit, checklist cho người).

| Tài liệu | Nội dung |
|---|---|
| [AGENTS.md](./AGENTS.md) | Quy trình kỹ thuật, format `script.json`, từng lệnh kiểm gì |
| [SANG-TAO.md](./SANG-TAO.md) | Prompt giao việc, cách tìm ý tưởng riêng cho từng tập, Sổ sáng tạo |
| [PLAYBOOK.md](./PLAYBOOK.md) | Pô là ai, cấu trúc tập, 4 format, luật viết, kéo người xem về web, đọc số liệu |
| [studio.config.json](./studio.config.json) | Mọi con số của studio — nguồn duy nhất |
| [metrics.csv](./metrics.csv) | Số liệu sau khi đăng |

Tập mẫu: `episodes/d01-benkyou`, `d02-anata`, `d03-mikkabouzu`.
Cần: Node 18+, Python 3.10+, ffmpeg, Playwright Chromium (đường dẫn trong `remotion.config.ts`), mạng để gọi VOICEVOX lần đầu.
