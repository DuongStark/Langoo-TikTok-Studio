"""Tạo tranh cho sy06-ogori bằng Codex CLI (image generation). usage: python gen_art.py [name ...]
Ảnh thô lưu ở public/episodes/sy06-ogori/art/raw/<name>.png; chạy key_art.py sau đó."""
import subprocess, sys, os, concurrent.futures as cf
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
RAW = os.path.join(ROOT, "public", "episodes", "sy06-ogori", "art", "raw")
CX = r"C:\Program Files\WindowsApps\OpenAI.Codex_26.1120.6357.0_x64__2p2nqsd0c76g0\app\resources\codex.exe"
REF1 = os.path.join(ROOT, "out", "carousel-01-tu-choi-kheo", "art", "art-01.jpg")
REF2 = os.path.join(ROOT, "public", "episodes", "hd03-dango", "art", "bg-yatai.png")
STYLE = ("Style: hand-drawn indie gouache illustration, warm muted palette, visible brush and paper texture, slightly wobbly dark-brown ink outlines, "
         "soft cozy lighting, Japanese setting. First look at these two reference images and match their style, line weight and palette: "
         f"{REF1} and {REF2}. Never draw any cat, animal, character or human face. Never draw any text, letters, numbers, kanji or logos.")
GREEN = "Background must be one flat solid pure green #00FF00 colour everywhere (chroma key), no shadows on the background, no gradient, no floor."
P = {
 "bg-room": "Vertical portrait 9:16 background (1024x1536). Interior of a cozy Japanese yakiniku charcoal-barbecue restaurant booth in the evening, seen from table height looking across a wooden table toward the opposite empty bench seat. Dark wooden slatted wall panels with strong wood grain, a row of small glowing paper lanterns near the top, several blank hanging wooden menu plaques with nothing written on them, a shelf with bottles and bowls, a short indigo noren curtain at the left edge. The empty wooden table top with strong visible grain fills the lower 32 percent of the frame, its far edge at about 68 percent height. Lots of contrasting texture and detail everywhere (wood grain, slats, tiles, lantern glow), but keep the centre (middle half of the width, from 30 to 68 percent height) a little plainer because a character will be placed there. Warm orange firelight coming from below. No people, no animals, no text, no grill, no food.",
 "bg-coals": "Vertical portrait 9:16 full-frame image (1024x1536). Straight top-down close view onto a charcoal barbecue grill: glowing red-orange charcoal embers with dark cracks and grey ash, covered by a metal wire grid mesh that crosses the whole frame, a few small flames licking between the bars. Strong contrast between dark charcoal, bright embers and grey metal bars. The texture fills the entire frame edge to edge, no rim, no table. No food, no text.",
 "grill": "Square image. Single isolated object: a round Japanese tabletop charcoal grill (shichirin) seen from the front, slightly from above, so the round wire mesh top and the glowing orange-red charcoal under the mesh are clearly visible; dark brown clay body. Nothing on the grill. The grill is wide and fills most of the frame width. " + GREEN,
 "smoke-a": "Square image. Four separate soft billowing smoke puffs arranged in a 2x2 grid, each puff clearly separated from the others by black space and not touching the image edges, each a different shape. Painted in white and light warm grey gouache with visible soft brush texture, NO dark outlines. Background must be flat pure black #000000 everywhere.",
 "smoke-b": "Square image. Four separate long wispy curling smoke plumes arranged in a 2x2 grid, each clearly separated by black space and not touching the image edges, each a different shape (one S-curve, one swirl, one wide cloud, one thin ribbon). Painted in white and light warm grey gouache with visible soft brush texture, NO dark outlines. Background must be flat pure black #000000 everywhere.",
 "flame": "Square image. One big burst of campfire flames rising upward, bright yellow core, orange and red tongues, a few sparks, painted in gouache with visible brush strokes, NO dark outlines. Background must be flat pure black #000000 everywhere.",
 "meat-raw": "Landscape image (1536x1024). Single isolated object: one big thin slice of raw marbled beef for yakiniku (kalbi), red-pink with white fat marbling, seen from straight above, irregular rounded rectangular shape filling most of the frame. " + GREEN,
 "meat-cooked": "Landscape image (1536x1024). Single isolated object: one big thin slice of grilled beef for yakiniku, browned and juicy with dark criss-cross grill marks and glistening fat, seen from straight above, irregular rounded rectangular shape filling most of the frame. " + GREEN,
 "sheet-food": "Landscape image (1536x1024). Three separate objects side by side in one row, clearly separated with wide green gaps between them, none touching the image edges: (1) a round dark ceramic plate with several raw marbled beef slices neatly arranged, three-quarter top view; (2) a blue-and-white Japanese bowl heaped with steamed white rice, front three-quarter view; (3) a vanilla soft-serve ice cream in a waffle cone, front view. " + GREEN,
 "sheet-wallet": "Landscape image (1536x1024). Three separate objects side by side in one row, clearly separated with wide green gaps, none touching the image edges: (1) a brown leather bifold wallet opened wide and held upside down so its empty inside faces us, clearly completely empty; (2) the same brown leather wallet closed, front view, with a small snap button; (3) one plain shiny silver coin with no markings, slightly tilted. " + GREEN,
 "sheet-table": "Landscape image (1536x1024). Two separate objects side by side, clearly separated with a wide green gap, none touching the image edges: (1) a tall drinking glass full of iced water, painted in opaque pale blue-white gouache with two ice cubes and a highlight, front view; (2) a pair of dark wooden chopsticks lying horizontally, their tips resting on a small white ceramic chopstick rest, side view. " + GREEN,
 "sheet-paper": "Landscape image (1536x1024). Two separate objects side by side, clearly separated with a wide green gap, none touching the image edges: (1) a blank cream washi paper menu card in portrait shape with slightly worn edges and a thin dark-red border line, completely empty; (2) a long narrow blank white receipt paper strip hanging vertically, with a zigzag torn top edge and the bottom end slightly curled, completely empty. " + GREEN,
 "hand-pat": "Landscape image (1536x1024). Single isolated object: a friendly cartoon human forearm reaching in horizontally from the right edge of the image, wearing a mustard-yellow knit sweater sleeve, the open hand with palm facing down at the left end as if patting someone on the shoulder. Simple warm hand, no face, no body. The sleeve is cut off by the right image edge. " + GREEN,
 "hand-sticks": "Square image. Single isolated object: a cartoon human hand in a mustard-yellow knit sweater sleeve entering from the top right corner, holding a pair of dark wooden chopsticks that point down to the lower left, as if about to flip meat on a grill. No face, no body. " + GREEN,
}
def run(name):
    out = os.path.join(RAW, name + ".png")
    if os.path.exists(out):
        return name, "exists"
    prompt = f"Use your image generation tool to create one image: {P[name]} {STYLE} Save it as {name}.png in the current directory. Then reply with only the saved file path."
    r = subprocess.run([CX, "exec", "--skip-git-repo-check", "--sandbox", "workspace-write", prompt], cwd=RAW, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return name, ("ok" if os.path.exists(out) else "FAIL " + (r.stdout + r.stderr)[-400:])
if __name__ == "__main__":
    names = sys.argv[1:] or list(P)
    with cf.ThreadPoolExecutor(3) as ex:
        for n, s in ex.map(run, names):
            print(n, s, flush=True)
