# sy06-ogori — tranh đã tạo và prompt

Tạo bằng Codex CLI (image generation) qua `episodes/sy06-ogori/gen_art.py`, ảnh thô ở `public/episodes/sy06-ogori/art/raw/`, tách nền + cắt lề bằng `episodes/sy06-ogori/key_art.py` (nền xanh #00FF00 → alpha; khói và lửa vẽ trên nền đen → alpha theo độ sáng; ảnh nhiều vật tách theo mảng liền).

Câu khóa style gắn vào mọi prompt:

```
Style: hand-drawn indie gouache illustration, warm muted palette, visible brush and paper texture, slightly wobbly dark-brown ink outlines, soft cozy lighting, Japanese setting. First look at these two reference images and match their style, line weight and palette: C:\Users\PC\Desktop\code\Langoo-TikTok-Studio\out\carousel-01-tu-choi-kheo\art\art-01.jpg and C:\Users\PC\Desktop\code\Langoo-TikTok-Studio\public\episodes\hd03-dango\art\bg-yatai.png. Never draw any cat, animal, character or human face. Never draw any text, letters, numbers, kanji or logos.
```

Câu nền xanh (vật tách lớp): `Background must be one flat solid pure green #00FF00 colour everywhere (chroma key), no shadows on the background, no gradient, no floor.`

## Đã tạo (29/11)

### `bg-room.png`
```
Vertical portrait 9:16 background (1024x1536). Interior of a cozy Japanese yakiniku charcoal-barbecue restaurant booth in the evening, seen from table height looking across a wooden table toward the opposite empty bench seat. Dark wooden slatted wall panels with strong wood grain, a row of small glowing paper lanterns near the top, several blank hanging wooden menu plaques with nothing written on them, a shelf with bottles and bowls, a short indigo noren curtain at the left edge. The empty wooden table top with strong visible grain fills the lower 32 percent of the frame, its far edge at about 68 percent height. Lots of contrasting texture and detail everywhere (wood grain, slats, tiles, lantern glow), but keep the centre (middle half of the width, from 30 to 68 percent height) a little plainer because a character will be placed there. Warm orange firelight coming from below. No people, no animals, no text, no grill, no food.
```

### `bg-coals.png`
```
Vertical portrait 9:16 full-frame image (1024x1536). Straight top-down close view onto a charcoal barbecue grill: glowing red-orange charcoal embers with dark cracks and grey ash, covered by a metal wire grid mesh that crosses the whole frame, a few small flames licking between the bars. Strong contrast between dark charcoal, bright embers and grey metal bars. The texture fills the entire frame edge to edge, no rim, no table. No food, no text.
```

### `grill.png`
```
Square image. Single isolated object: a round Japanese tabletop charcoal grill (shichirin) seen from the front, slightly from above, so the round wire mesh top and the glowing orange-red charcoal under the mesh are clearly visible; dark brown clay body. Nothing on the grill. The grill is wide and fills most of the frame width. Background must be one flat solid pure green #00FF00 colour everywhere (chroma key), no shadows on the background, no gradient, no floor.
```

### `smoke-a.png`
```
Square image. Four separate soft billowing smoke puffs arranged in a 2x2 grid, each puff clearly separated from the others by black space and not touching the image edges, each a different shape. Painted in white and light warm grey gouache with visible soft brush texture, NO dark outlines. Background must be flat pure black #000000 everywhere.
```

### `smoke-b.png`
```
Square image. Four separate long wispy curling smoke plumes arranged in a 2x2 grid, each clearly separated by black space and not touching the image edges, each a different shape (one S-curve, one swirl, one wide cloud, one thin ribbon). Painted in white and light warm grey gouache with visible soft brush texture, NO dark outlines. Background must be flat pure black #000000 everywhere.
```

### `flame.png`
```
Square image. One big burst of campfire flames rising upward, bright yellow core, orange and red tongues, a few sparks, painted in gouache with visible brush strokes, NO dark outlines. Background must be flat pure black #000000 everywhere.
```

### `meat-raw.png`
```
Landscape image (1536x1024). Single isolated object: one big thin slice of raw marbled beef for yakiniku (kalbi), red-pink with white fat marbling, seen from straight above, irregular rounded rectangular shape filling most of the frame. Background must be one flat solid pure green #00FF00 colour everywhere (chroma key), no shadows on the background, no gradient, no floor.
```

### `meat-cooked.png`
```
Landscape image (1536x1024). Single isolated object: one big thin slice of grilled beef for yakiniku, browned and juicy with dark criss-cross grill marks and glistening fat, seen from straight above, irregular rounded rectangular shape filling most of the frame. Background must be one flat solid pure green #00FF00 colour everywhere (chroma key), no shadows on the background, no gradient, no floor.
```

### `sheet-food.png`
```
Landscape image (1536x1024). Three separate objects side by side in one row, clearly separated with wide green gaps between them, none touching the image edges: (1) a round dark ceramic plate with several raw marbled beef slices neatly arranged, three-quarter top view; (2) a blue-and-white Japanese bowl heaped with steamed white rice, front three-quarter view; (3) a vanilla soft-serve ice cream in a waffle cone, front view. Background must be one flat solid pure green #00FF00 colour everywhere (chroma key), no shadows on the background, no gradient, no floor.
```

`sheet-food` tách thành `t/plate.png`, `t/rice.png`, `t/icecream.png`; `smoke-a/b` tách thành `t/smoke-0..7.png`.

## CHƯA tạo được: Codex báo `Your workspace is out of credits` (29/11, ~14:45)

Năm prompt dưới đây đã viết sẵn trong `gen_art.py`, chạy lại `python episodes/sy06-ogori/gen_art.py sheet-wallet sheet-table sheet-paper hand-pat hand-sticks` khi có credit, rồi `key_art.py`.

### `sheet-wallet.png` (chưa có)
```
Landscape image (1536x1024). Three separate objects side by side in one row, clearly separated with wide green gaps, none touching the image edges: (1) a brown leather bifold wallet opened wide and held upside down so its empty inside faces us, clearly completely empty; (2) the same brown leather wallet closed, front view, with a small snap button; (3) one plain shiny silver coin with no markings, slightly tilted. Background must be one flat solid pure green #00FF00 colour everywhere (chroma key), no shadows on the background, no gradient, no floor.
```

### `sheet-table.png` (chưa có)
```
Landscape image (1536x1024). Two separate objects side by side, clearly separated with a wide green gap, none touching the image edges: (1) a tall drinking glass full of iced water, painted in opaque pale blue-white gouache with two ice cubes and a highlight, front view; (2) a pair of dark wooden chopsticks lying horizontally, their tips resting on a small white ceramic chopstick rest, side view. Background must be one flat solid pure green #00FF00 colour everywhere (chroma key), no shadows on the background, no gradient, no floor.
```

### `sheet-paper.png` (chưa có)
```
Landscape image (1536x1024). Two separate objects side by side, clearly separated with a wide green gap, none touching the image edges: (1) a blank cream washi paper menu card in portrait shape with slightly worn edges and a thin dark-red border line, completely empty; (2) a long narrow blank white receipt paper strip hanging vertically, with a zigzag torn top edge and the bottom end slightly curled, completely empty. Background must be one flat solid pure green #00FF00 colour everywhere (chroma key), no shadows on the background, no gradient, no floor.
```

### `hand-pat.png` (chưa có)
```
Landscape image (1536x1024). Single isolated object: a friendly cartoon human forearm reaching in horizontally from the right edge of the image, wearing a mustard-yellow knit sweater sleeve, the open hand with palm facing down at the left end as if patting someone on the shoulder. Simple warm hand, no face, no body. The sleeve is cut off by the right image edge. Background must be one flat solid pure green #00FF00 colour everywhere (chroma key), no shadows on the background, no gradient, no floor.
```

### `hand-sticks.png` (chưa có)
```
Square image. Single isolated object: a cartoon human hand in a mustard-yellow knit sweater sleeve entering from the top right corner, holding a pair of dark wooden chopsticks that point down to the lower left, as if about to flip meat on a grill. No face, no body. Background must be one flat solid pure green #00FF00 colour everywhere (chroma key), no shadows on the background, no gradient, no floor.
```

## Dùng tạm tranh cùng loạt (chép sang `art/t/`, không sửa file gốc)

| File trong tập này | Chép từ | Dùng ở |
|---|---|---|
| `t/wallet-open.png` | `sy01-otoshi/art/t/wallet-open.png` (ví của Pô, giữ cùng một cái ví cả loạt) | hook (ví dốc ngược), cảnh おごり (ví khép lại bằng cách co ngang) |
| `t/coin.png` | `sy01-otoshi/art/t/coin-100.png` | hook (đồng xu rơi lên vỉ) |
| `t/menu.png` | `sy01-otoshi/art/t/menu.png` | cảnh thực đơn gạch giá |
| `t/receipt.png` | `sy01-otoshi/art/t/receipt.png` | hóa đơn bay, hóa đơn dài |
| `t/hand-pat.png` | `sy05-gaman/art/t/hand-slap.png` | bàn tay vỗ vai |
| `t/plate-empty.png` | `sy01-otoshi/art/t/plate-empty.png` | đĩa trống cảnh cảm ơn |

Thiếu so với bản duyệt: **ly nước** (không có tranh, cảnh 2 chỉ còn thực đơn khoanh お水 ¥0 + nhãn MIỄN PHÍ), **ví đóng**, **gác đũa**, **bàn tay cầm đũa**. Đôi đũa hiện là hai dải cắt từ vân gỗ của chính tranh nền (`Sticks` trong `sy06_ogori.tsx`), nên thay bằng tranh khi tạo được.
