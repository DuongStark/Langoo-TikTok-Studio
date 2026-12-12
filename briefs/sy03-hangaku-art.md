# sy03-hangaku — tranh đã tạo (Codex image generation, 29/11/2026)

Thư mục: `public/episodes/sy03-hangaku/art/` (bản gốc) và `art/t/` (vật đã tách nền, cắt lề).
Cách tạo: `episodes/sy03-hangaku/gen_all.sh batch1|batch2|batch3` (gọi `gen_art.sh`, mỗi tranh một lệnh `codex exec`),
tách nền bằng `episodes/sy03-hangaku/key_art.py` (chạy bằng python có Pillow, ví dụ venv `langoo-f5`).

## Câu khóa style (gắn vào mọi prompt)

```
Use your image generation tool to create one image (<khổ>). Style: hand-drawn indie gouache illustration, warm muted palette, visible brush and paper texture, slightly wobbly dark-brown ink outlines, soft cozy lighting, Japanese setting. First look at these two reference images to match their art style, line weight and palette: out/carousel-01-tu-choi-kheo/art/art-01.jpg and public/episodes/hd03-dango/art/bg-yatai.png. Subject: <mô tả>. Strict rules: no cat, no animals, no people's faces, absolutely no text, letters, numbers, kanji or logos anywhere (labels and signs must be blank colour patches). Save it as <tên>.png in the current directory.
```

Vật tách lớp thêm câu: `on a perfectly flat solid pure green #00FF00 background with no shadow, no gradient and no floor; the object itself contains no green; centred with generous margin, nothing else in the image.` (bông tuyết dùng nền hồng `#FF00FF`).

## Nền

| File | Khổ | Mô tả gửi Codex |
|---|---|---|
| `bg-shelves.png` | 1536×1024 | Wide straight-on view of one long Japanese supermarket aisle wall: four rows of shelves running the full width, densely packed with many small colourful packaged groceries in strongly contrasting colours, blank price strips on the shelf edges, fluorescent ceiling lights at the very top, pale tiled floor at the very bottom. Flat frontal elevation, no perspective vanishing point, evenly detailed everywhere, high local contrast. *(Remotion phóng lên cao 1920 và ghép nối bản lật gương để lia ngang.)* |
| `bg-deli.png` | 1024×1536 | Vertical close view of the chilled prepared-food (deli) display case of a Japanese supermarket, seen straight on: three wide shelves with a few packaged side dishes, onigiri, sushi packs and salad cups toward the left and right sides, blank price rails, cool white case lighting at the top, stainless steel frame. The middle of the centre shelf is an EMPTY clean shelf surface where one object will be placed later. |
| `bg-aisle.png` | 1024×1536 | Vertical wide view inside a small Japanese supermarket in the evening near closing time: wide pale tiled floor in the lower 40%, on the left a chilled deli case, on the right grocery shelves receding, warm slightly dim ceiling lights, a hanging blank sale banner, a dark window showing night outside. Centre kept plain for a character. |

## Vật tách lớp (nền xanh lá, tự tách)

| File | Mô tả gửi Codex |
|---|---|
| `bento-closed.png` | One Japanese supermarket bento lunch box, three-quarter top view, black plastic tray with a clear plastic lid closed, white rice with a red pickled plum, karaage, rolled omelette, a slice of salmon. A plain blank white label strip on the lid. |
| `bento-open.png` | Same bento, NO lid, open. No steam. |
| `sticker-yellow.png` | One blank round supermarket discount sticker, bright yellow paper with a thick red ring border, slightly uneven hand-painted edge, completely empty. *(chữ 2割引 / 3割引 do Remotion viết)* |
| `sticker-red.png` | One blank discount sticker in a spiky starburst shape, bright red paper with a thin yellow inner outline, completely empty. *(chữ 半額 do Remotion viết)* |
| `price-tag.png` | One blank rectangular supermarket price card, cream-white paper with a thin red stripe along the top edge, completely empty. |
| `staff-arm.png` | One forearm and hand reaching in horizontally from the right edge, white long-sleeved staff uniform sleeve, the hand pinching a small blank round yellow sticker. Only the arm, no body, no face. |
| `staff-shoes.png` | Lower legs and feet of a supermarket employee walking toward the left, knees down only: dark navy trousers, hem of a dark red apron, white sneakers; beside the legs one hand holding a roll of blank red-and-yellow discount stickers. |
| `basket.png` | One red plastic supermarket hand basket, handles up, half filled with groceries (baguette, milk carton, bag of oranges, box of eggs), nothing green. |
| `fg-noodles.png` | Top part of a low supermarket shelf seen from the front, as wide as the image, lower half only: two rows of colourful instant cup noodles and ramen packets with blank labels, bumpy top silhouette. *(kệ mì tiền cảnh Pô nấp phía sau)* |
| `snowflake.png` | One cute six-armed snowflake, pale icy blue with white highlights, thick simple shape. *(nền hồng #FF00FF)* |

Tất cả 13 tranh dùng ngay bản tạo lần đầu, không phải tạo lại. Mặt nạ ống nhòm, vạch ngắm và đồng hồ REC do Remotion vẽ (không phải tranh).
