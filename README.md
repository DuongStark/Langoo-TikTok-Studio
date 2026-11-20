# Langoo × Mèo Pô — TikTok Production Studio

Hệ thống dựng video TikTok/Reels tự động chuẩn **Anti-AI-Slop** (`1080×1920`, `30fps`, `H.264 + AAC`) cho **langoo.org** với đại sứ **Mèo Pô**, kết hợp **Remotion 4 + SaydiVoice MCP + FFmpeg**.

## Tài liệu hướng dẫn cho AI Agent & Developer
* **[AGENTS.md](./AGENTS.md)** — Quy trình kỹ thuật 4 bước, danh sách voice ID SaydiVoice, cấu hình 3 template (`LangooEpisode`, `LangooQuiz`, `LangooCompare`) và quy tắc chống chớp đen. *(Mọi AI Agent mở repo này cần đọc `AGENTS.md` đầu tiên).*
* **[PLAYBOOK.md](./PLAYBOOK.md)** — Tư duy kịch bản giữ chân người xem (Retention), 4 định dạng nội dung và Checklist nghiệm thu 10 điểm.

## Lệnh nhanh
```bash
# 1. Mở giao diện Remotion Studio xem trước trên trình duyệt
npm run studio

# 2. Trộn audio chuẩn broadcast (-14 LUFS, lặp 2x tiếng Nhật, BGM ducking + SFX)
python3 scripts/build-episode-audio.py episodes/ep01-kuchisabishii

# 3. Kiểm duyệt kịch bản Anti-AI-Slop & Render MP4 ra thư mục out/
./scripts/render-episode.sh episodes/ep01-kuchisabishii/episode.json
./scripts/render-episode.sh episodes/ep02-quiz-tegami/episode.json
./scripts/render-episode.sh episodes/ep03-compare-sayonara/episode.json
```
