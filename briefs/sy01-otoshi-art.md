# sy01-otoshi — tranh đã tạo (Codex image generation, 29/11/2026)

Tạo bằng `episodes/sy01-otoshi/gen_art.sh <tên> "<mô tả>"` (Codex CLI, mỗi ảnh một lệnh), ảnh gốc ở `public/episodes/sy01-otoshi/art/raw/`.
Tách nền + cắt lề: `~/.venvs/langoo-f5/Scripts/python.exe episodes/sy01-otoshi/key_art.py` → `art/t/*.png` (vật) và `art/bg-table.jpg` (nền, phóng 2400² + làm nét).
Xem nhanh: `episodes/sy01-otoshi/preview_art.py`.

Không vẽ Pô, không vẽ mặt người, không vẽ chữ. Chữ (お通し, ¥400, 100 trên đồng xu, thực đơn, hóa đơn) do Remotion vẽ.

## Câu style gắn vào mọi prompt

```
Style: hand-drawn indie gouache illustration, warm muted palette, visible brush and paper texture, slightly wobbly dark-brown ink outlines, soft cozy lighting, Japanese setting. Match the style of the reference images <repo>/out/carousel-01-tu-choi-kheo/art/art-01.jpg and <repo>/public/episodes/hd03-dango/art/bg-yatai.png (look at them first). Absolutely no cat, no animals, no faces, no text, no letters, no numbers, no kanji, no logos anywhere.
```

Vật tách lớp dùng thêm: `Single isolated object seen from directly above (flat top-down view): … Flat solid pure #00FF00 green (hoặc #FF00FF magenta cho vật màu xanh) background with no shadow, no floor and no gradient, object centred with margin, nothing else.`

## Danh sách

| File | Nền khóa | Mô tả gửi Codex |
|---|---|---|
| `bg-table` | (nền) | Square 1:1. A Japanese izakaya pub wooden table top seen EXACTLY from directly above (orthographic, no perspective), fills the whole image. Wide planks with BOLD contrast: alternating lighter honey and darker walnut planks, strong dark seams, big dark knots, grain strokes, water-ring stains, warm pools of lantern light with darker corners. Around the outer edges only (central 55% empty wood): chopsticks on a ceramic rest, small soy sauce bottle, rolled white oshibori towel on a tray, small dish of pickles, toothpick holder, red paper napkin. |
| `plate-empty` | xanh lá | one small round empty Japanese ceramic appetizer dish, cream glaze with an indigo blue brushed rim, perfectly circular |
| `edamame-pile` | hồng | a small round heap of boiled edamame pods sprinkled with salt, about fifteen fuzzy green pods, no dish under them |
| `pod` | hồng | one single empty boiled edamame pod shell, split open and flattened |
| `wallet-open` | xanh lá | an open brown leather bifold wallet lying flat, worn stitched edges, empty banknote slot, small open coin pocket with snap flap, no cards |
| `bill-1000` | hồng | one old paper banknote, pale blue-grey and cream, abstract guilloche swirls, empty oval where a portrait would be, NO numbers, NO writing, NO portrait |
| `coin-100` | xanh lá | one round silver-grey nickel coin with engraved cherry blossom design and plain raised rim, NO numbers, NO writing (front view) |
| `receipt` | xanh lá | one long narrow blank white thermal paper receipt strip, about four times taller than wide, zigzag torn edge top and bottom (vertical 2:3 image) |
| `hand-waiter` | xanh lá | a waiter's right forearm and hand reaching in from the top edge downward, rolled dark indigo sleeve, fingers gently open as if just letting go of a small dish, only the arm |
| `menu` | xanh lá | an open Japanese pub menu booklet lying flat, two blank cream pages, dark red cloth cover border, thin cord bookmark |
| `coaster` | xanh lá | one round thick cream paper drink coaster, blank, faint stain ring |
| `zabuton` | xanh lá | one square zabuton floor cushion, deep red-brown fabric with subtle woven pattern, tuft button, four corner tassels |
| `glass` | hồng | one glass beer mug full of beer with thick foam, seen straight from above, handle to the right |
| `tag` | xanh lá | one blank kraft-paper price tag with punched hole and short red string loop, landscape |

## Chưa tạo được

* `bg-seat` (sàn tatami nhìn từ trên, có mép bàn ở 1/4 trên): Codex báo `Your workspace is out of credits` giữa chừng. Bản dựng hiện dùng chính `bg-table` xoay 90°, làm tối và nguội màu làm sàn gỗ dưới bàn. Khi có credit, chạy lại lệnh cuối trong `episodes/sy01-otoshi/gen_batch2.sh` rồi đổi lớp sàn trong `Room` (`src/v4/sets/sy01_otoshi.tsx`).
* Tay Pô / đỉnh đầu Pô nhìn từ trên (brief gốc): không vẽ vì quy định không đưa nhân vật mèo vào tranh; Pô dùng sprite động có sẵn, ngồi trên đệm ở mép bàn.
