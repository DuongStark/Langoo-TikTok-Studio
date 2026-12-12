# hd03-dango — danh sách tranh cần tạo trên ChatGPT

Làm hết trong **một cuộc trò chuyện ChatGPT** để nét vẽ đồng bộ. Tải ảnh về, đặt đúng tên file, bỏ vào:

```
public/episodes/hd03-dango/art/
```

Không vẽ Pô vào tranh (Pô là ảnh động có sẵn, Remotion đặt vào sau). Không vẽ chữ nào lên tranh (chữ Nhật và phụ đề do Remotion vẽ cho nét).

---

## Bước 0 — khóa style (gửi đầu tiên)

Đính kèm 2 ảnh mẫu: `out/carousel-01-tu-choi-kheo/art/art-01.jpg` và `out/carousel-01-tu-choi-kheo/art/art-05.jpg`, rồi gửi:

```
These two images define the art style for everything I ask next in this chat: hand-drawn indie gouache illustration, warm muted palette, visible brush and paper texture, slightly wobbly dark-brown ink outlines, soft cozy lighting, Japanese setting. Keep exactly this style, line weight and palette for every image. Never draw any characters, animals or people unless I ask. Never draw any text, letters, kanji or logos. Reply "OK" only.
```

---

## Phần A — nền (dọc 9:16, chọn khổ 1024×1536)

Nền phải chừa chỗ trống ở giữa cho Pô đứng và chữ đè lên, nên prompt nào cũng có câu đó.

### `bg-salon.png` — cảnh mở đầu
```
Vertical 9:16 background, same style. Interior of a small cozy Japanese neighbourhood hair salon in the afternoon: a big wall mirror, one vintage barber chair seen from behind on the right, shelves with shampoo bottles, a potted plant, warm sunlight through a window, wooden floor in the lower part. On the upper-middle wall hang one EMPTY rectangular dark signboard with a thin pink border and nothing written on it. Keep the centre of the frame (middle 50% width, from 35% to 85% height) fairly plain and uncluttered, because a character will stand there. No people, no animals, no text.
```

### `bg-yatai.png` — quầy dango đêm (3 câu đố)
```
Vertical 9:16 background, same style. Night street food stall (yatai) selling dango, viewed from the customer side. A thick wooden counter crosses the frame horizontally at about 62–70% height, its front edge facing us. Above, the stall roof and a short plain indigo noren curtain at the very top. Behind the counter: a softly blurred evening street with warm bokeh lights and distant stall roofs. The area above the counter in the middle (from 20% to 60% height) must be mostly empty dark-warm space for floating objects. Do NOT draw lanterns, food or skewers (I'll add them separately). No people, no animals, no text.
```

### `bg-hospital.png` — cảnh hỏi điểm (nối lại mở đầu)
```
Vertical 9:16 background, same style. Entrance of a small friendly Japanese neighbourhood clinic at dusk: glass sliding door with warm light inside, a potted plant, a bench, purple-orange sky. Above the door one EMPTY white rectangular signboard with nothing written on it. Keep the centre (middle 50% width, 30% to 85% height) plain for a character. No people, no animals, no text.
```

---

## Phần B — vật tách lớp

Xin **nền trong suốt (transparent PNG)**. Nếu ChatGPT không cho nền trong suốt, dùng nền màu ghi bên cạnh (đặc, phẳng, không bóng đổ lên nền), mình sẽ tự tách.
Vật nằm gọn giữa khung, chừa lề, khổ vuông 1024×1024.

| File | Nền nếu không trong suốt | Prompt |
|---|---|---|
| `dango-pink.png` | xanh lá `#00FF00` | `Single isolated object, same style: one round pastel pink dango rice ball, front view, soft gouache shading and a small highlight, plain surface with nothing written on it. Transparent background, centred, nothing else.` |
| `dango-white.png` | xanh lá `#00FF00` | như trên, đổi `pastel pink` thành `creamy white` |
| `dango-green.png` | **hồng `#FF00FF`** | như trên, đổi `pastel pink` thành `soft matcha green` |
| `dango-long.png` | xanh lá `#00FF00` | `Single isolated object, same style: one pastel pink dango rice ball stretched horizontally into a long capsule shape (about twice as wide as tall), soft shading, plain surface, nothing written. Transparent background, centred.` |
| `dango-glass.png` | hồng `#FF00FF` | `Single isolated object, same style: one empty round ball made of clear glass, the size of a dango, mostly transparent with soft reflections and a thin outline, hollow inside. Transparent background, centred.` |
| `skewer.png` | xanh lá `#00FF00` | `Single isolated object, same style: one long plain bamboo skewer stick lying perfectly horizontal, pointed tip on the right, nothing on it. Transparent background, centred, wide aspect.` (khổ ngang 1536×1024) |
| `cup.png` | xanh lá `#00FF00` | `Single isolated object, same style: a small round indigo ceramic cup for holding dango skewers, front view, plain with no pattern or writing. Transparent background, centred.` |
| `lantern.png` | xanh lá `#00FF00` | `Single isolated object, same style: one hanging Japanese paper lantern (chochin), plain off-white paper with soft warm glow from inside, short string on top, no writing or symbols. Transparent background, centred.` |
| `tag-card.png` | xanh lá `#00FF00` | `Single isolated object, same style: a blank rectangular washi paper price tag card, cream colour, slightly torn edges, a small hole with string on top, completely empty, nothing written. Transparent background, centred, landscape shape.` (khổ ngang 1536×1024) |
| `scissors-open.png` | xanh lá `#00FF00` | `Single isolated object, same style: one big pair of hairdresser scissors, wide open, silver blades with red handles, side view, pointing to the right. Transparent background, centred.` |
| `scissors-closed.png` | xanh lá `#00FF00` | như trên, đổi `wide open` thành `fully closed` |
| `fur-tufts.png` | xanh lá `#00FF00` | `Isolated objects, same style: five small separate fluffy tufts of cream-white cat fur, scattered with space between them, each a different curly shape. Transparent background.` |
| `sign-wood.png` | xanh lá `#00FF00` | `Single isolated object, same style: one empty rectangular wooden signboard with a dark frame, front view, completely blank, nothing written. Transparent background, centred, landscape shape.` (khổ ngang 1536×1024) |

Tổng: 3 nền + 13 vật = 16 ảnh. Tấm nào nét vẽ lệch so với tranh carousel thì bảo ChatGPT vẽ lại, đừng giữ.

---

## Xong thì

Báo mình. Mình sẽ kiểm từng tấm (đúng style, không có chữ, tách nền sạch), tách nền xanh hoặc hồng nếu cần, rồi dựng lại cảnh `salon_mixup`, `dango_quiz`, `dango_score` bằng tranh thật. Kịch bản, giọng và audio giữ nguyên.
