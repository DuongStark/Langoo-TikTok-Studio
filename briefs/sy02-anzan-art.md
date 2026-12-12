# sy02-anzan — tranh đã tạo bằng Codex (29/11/2026)

Tạo bằng `episodes/sy02-anzan/gen_art.sh <tên> "<mô tả>"` (một lần gọi Codex image gen cho một tranh, lưu vào `public/episodes/sy02-anzan/art/raw/`).
Tách nền và cắt lề: `~/.venvs/langoo-vieneu/Scripts/python.exe episodes/sy02-anzan/key_art.py` (venv whisper không có Pillow) → vật thể ra `art/t/*.png`, nền chép sang `art/bg-*.png`.
Xem nhanh mép tách nền: `episodes/sy02-anzan/sheet_art.py` → `out/sy02-anzan/art-sheet.jpg`.

Mọi prompt đều được ghép thêm:

```
Style: hand-drawn indie gouache illustration, warm muted palette, visible brush and paper texture, slightly wobbly dark-brown ink outlines, soft cozy lighting, Japanese setting. Absolutely no text, letters, numbers, kanji or logos anywhere; no people's faces; no cats or other animal characters. To match the style you may look at the reference images <repo>/out/carousel-01-tu-choi-kheo/art/art-01.jpg and <repo>/public/episodes/hd03-dango/art/bg-yatai.png.
```

Vật thể mở đầu bằng: `Single isolated object on a perfectly flat solid pure green #00FF00 background with no shadow on the background and no gradient, object centred with margin, square image:` (hai tranh ghi “hồng” thì dùng `#FF00FF`).

## Nền (dọc 1024×1536)

| File | Dùng ở | Prompt |
|---|---|---|
| `bg-wall.png` | hook, cảnh đèn pin, cảnh lật nghĩa, cảnh kết (lát ngang, tấm chẵn lật gương để nối liền) | A straight-on flat view of an old wooden community noticeboard wall in a Japanese shopping street (shotengai), completely covered edge to edge with dozens of overlapping BLANK paper flyers, posters and notes in many sizes and warm colours (cream, faded red, mustard, teal, pink, kraft brown), pinned with thumbtacks and pieces of tape, some torn corners, some with simple abstract painted shapes, stripes, stars or dot patterns but no writing. High contrast between neighbouring papers, lots of detail everywhere, evenly lit, no empty areas, no perspective. |
| `bg-fish.png` | bác bán cá | A Japanese market fish stall at dusk seen from the customer side: in the lower third a slanted display of crushed ice with fish and shellfish in styrofoam boxes, blank price cards on sticks; in the upper two thirds the wooden back wall of the stall with a big EMPTY plain cream noticeboard area in the centre (nothing on it), a hanging bare light bulb at the top left, a striped awning edge at the very top. Warm lamp light against blue evening shadows. No people. |
| `bg-led.png` | bảng đèn | Inside a small Japanese neighbourhood community hall set up for a contest: in the upper half a very large wide rectangular scoreboard panel with a thick dark metal frame and a completely EMPTY matte black screen, hanging from the ceiling by two chains; red-and-white striped festival curtain (kouhaku maku) along the wall behind it; paper chains garlands; in the lower half a plain wooden floor with a long folding table covered by a white cloth at the very bottom. Warm indoor light, the middle lower area uncluttered. No people. |
| `bg-podium.png` | bục trao giải | The stage of a small Japanese neighbourhood community hall after a contest: a three-step winners podium made of painted wooden boxes (tallest step in the middle, blank fronts, no numbers) standing on the right half of the wooden stage floor, the left half of the floor left empty, a red-and-white striped festival curtain behind, gold paper garlands, a few pieces of confetti on the floor, a warm spotlight on the podium. No people, podium is empty. |

## Vật thể (nền xanh, tách bằng `key_art.py`)

| File | Prompt |
|---|---|
| `poster.png` | one blank portrait festival poster made of cream paper with a bold red and gold decorative border, small painted confetti dots and two little gold stars in the corners, a large empty cream area in the middle with nothing written on it, four pieces of masking tape on the corners, slightly wrinkled paper. Flat front view. |
| `shuriken.png` | one four-pointed ninja throwing star (shuriken) of dark grey-blue steel with a small hole in the centre, flat top view, soft gouache highlights. |
| `fish-hand.png` (hồng, khổ ngang) | a fishmonger's forearm coming in from the right edge, wearing a thick orange rubber glove and a dark navy sleeve, the hand holding one whole silver-blue mackerel fish by the tail like a pointer so the fish's head points to the left. Side view, only the arm and fish, no body, no face. |
| `abacus.png` | one Japanese soroban abacus with a dark wooden frame and rows of small warm-brown wooden beads on thin rods, flat front view, landscape orientation. |
| `coin.png` | one large round pale-gold Japanese-style coin seen flat from the front, with a simple engraved paulownia flower and leaves design in the centre and a ridged rim, no numbers, no writing. |
| `feebox.png` | one small wooden donation / entry-fee box with a coin slot on its top, a brass padlock on the front, and a blank cream paper label glued on the front, three-quarter front view from slightly above. |
| `tissue.png` | one pocket tissue pack in a soft plastic wrapper, pastel blue and white with a simple flower pattern, one white tissue sticking out of the top opening, three-quarter view. |
| `tissue-sheet.png` | one small crumpled white paper tissue sheet floating, soft folds, gouache shading. |
| `placard.png` | one blank rectangular piece of brown corrugated cardboard used as a hand-held sign, landscape shape, slightly rough torn edges, a wooden stick handle taped to the back sticking out at the bottom, completely empty with nothing written on it. Flat front view. |
| `ninja.png` | the flat solid black silhouette shadow of a crouching ninja seen from the side holding a short sword behind the back, pure silhouette only with slightly rough brushy painted edges, no face, no details inside. |
| `cloud.png` (hồng, khổ ngang) | one big blank comic thought bubble cloud shape painted in cream-white gouache with a dark-brown wobbly ink outline and three small trailing bubble circles at the bottom left, completely empty inside. |
| `pawprint.png` | one cat paw print stamped in dark brown ink on nothing: one big pad and four round toe pads, slightly uneven ink texture like a rubber stamp. |

Chữ trên áp phích (暗算大会, 賞金 5,000円), số trên bảng đèn, chữ trên tấm bìa đều do Remotion vẽ (`src/v4/sets/sy02_anzan.tsx`).

Ghi chú: `ninja.png` Codex trả về là bóng đen nét cứng (không có vân cọ); trong tập nó chỉ làm bóng đổ mờ trên tường nên chấp nhận được.
