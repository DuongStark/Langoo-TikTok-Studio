"""Sinh script.json cho 20 tập đầu kênh Cún Lu (set chung lu_toeic). Kế hoạch: briefs/cun-lu-20-tap-dau.md.

    python episodes/_gen/mk_lu.py [id ...]
"""
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ART = "episodes/lu-toeic/art/"
TAGS = ["#toeic", "#luyenthitoeic", "#hoctienganh", "#tienganh", "#cunlu", "#langoo"]


def en(*items):
    out = []
    for it in items:
        out.append({"text": it} if isinstance(it, str) else it)
    return out


def beat(id, po, say, tts=None, en_=None, cues=None, **kw):
    b = {"id": id, "po": po, "pan": -0.1, "speed": 0.98, "gap": 0.32, "say": say}
    if tts:
        b["tts"] = tts
    if en_:
        b["en"] = en_
    b["cues"] = cues or []
    b.update(kw)
    return b


def scene(phase, beats, **props):
    p = {"set": "lu_toeic", "phase": phase, "noEndHold": True}
    if phase != "hook":
        p["noSceneSfx"] = True
    tr = {"reveal": "zoom", "why": "slash", "outro": "iris"}.get(phase)
    if tr:
        p["transition"] = tr
        p["transitionColor"] = "#F2B53A"
    p.update(props)
    return {"stage": "langoo" if phase == "outro" else "hook", "tint": "cream", "props": p, "start": [], "beats": beats}


def cta(say, tts, summary, path):
    return scene("outro", [beat("cta", "cheer", say, tts=tts, speed=1.0, gap=0.3,
                                cues=[{"do": "langoo_ping", "on": "langoo.org", "sfx": "jingle_langoo", "vol": 0.75}])],
                 summary=summary, path=path)


def ep(id, day, fmt, title, word, creative, q, lines, scenes, post, bgm="po_quiz_tick"):
    sys.path.insert(0, os.path.dirname(__file__))
    from lu_scene import SCENE
    q = {**q, **SCENE.get(id, {})}
    scenes[0]["props"]["q"] = q
    scenes[0]["props"]["lines"] = lines
    for sc in scenes:
        for b in sc["beats"]:
            if b["id"] == "hook":
                b["speed"], b["gap"] = 1.0, 0.25
    return {"id": id, "day": day, "title": title, "format": fmt, "lang": "en", "host": "lu", "voice": "lu-f5",
            "audioV5": True, "maxPauseSec": 0.42, "bgm": bgm, "word": word, "creative": creative, "scenes": scenes, "post": post}


EPS = {}

# ───────────── 1 · Part 5 · highly + adjective ─────────────
EPS["lu01-highly"] = ep(
    "lu01-highly", 1, "bay-toeic-p5", "Bẫy TOEIC Part 5 #1 — highly ____: chọn effectively là mất điểm",
    {"jp": "highly effective", "kana": "/ˈhaɪli ɪˈfektɪv/", "meaning": "rất hiệu quả"},
    {"idea": "Đề Part 5 hiện ngay trên màn hình máy tính của Lu; đáp án bẫy effectively bị gạch X đỏ ngay giây đầu, rồi chữ highly được khoanh và nối sang chỗ trống để thấy trạng từ cần tính từ đứng sau.",
     "moments": ["hook: câu đề + 4 lựa chọn hiện ngay frame 0, X đỏ đập lên effectively khi Lu nói mất điểm",
                 "giữa: đếm ngược 3 giây, 4 ô sáng lần lượt; lật đáp án effective xanh, chỗ trống tự điền; khoanh highly",
                 "kết: thẻ tóm tắt highly + tính từ, langoo.org › Part 5"],
     "different": "Tập mở kênh Lu: một màn hình, một câu đề, một mẹo — không thanh, không nhãn trang trí."},
    {"mode": "p5", "sentence": "The new system is highly ____.", "choices": ["effect", "effective", "effectively", "effectiveness"],
     "answer": 1, "clue": "highly", "trap": 2},
    [{"t": "CHỌN effectively"}, {"t": "LÀ MẤT ĐIỂM!", "accent": True}],
    [
        scene("hook", [beat("hook", "shock", "*Mất điểm* liền nếu cậu chọn đáp án {en}", tts="Mất điểm liền nếu cậu chọn đáp án {en}",
                            en_=en("effectively"), speed=1.07, gap=0.1,
                            cues=[{"do": "trap", "on": "Mất điểm", "sfx": "buzzer_wrong", "vol": 0.7}])]),
        scene("ask", [beat("ask", "think", "Vậy chỗ trống phải điền gì? Cho cậu ba giây, dừng video lại mà chọn nha!", countdown=3)]),
        scene("reveal", [
            beat("reveal", "point", "Rồi, đáp án đúng của câu này là *B*: {en}", tts="Rồi, đáp án đúng của câu này là câu bê: {en}", en_=en("effective"),
                 cues=[{"do": "reveal", "atSec": 0.0, "sfx": "correct", "vol": 0.75, "musicBreak": True}]),
            beat("read", "cheer", "Đọc nguyên cả câu cho cậu nghe nè: {en}, nghĩa là hệ thống mới *rất hiệu quả*.", en_=en("The new system is highly effective.")),
        ]),
        scene("why", [
            beat("rule", "eureka", "Mẹo nằm ở chữ đứng ngay trước chỗ trống: {en}. Nó là trạng từ, mà sau trạng từ chỉ mức độ phải là *tính từ*.", en_=en("highly"),
                 cues=[{"do": "mark", "on": "là trạng từ", "sfx": "pop", "vol": 0.7}, {"do": "note", "on": "tính từ", "sfx": "tick_wood", "vol": 0.7}]),
            beat("trap2", "laugh", "Nhiều bạn thấy chữ đứng trước có đuôi li, rồi chọn luôn đáp án cũng có đuôi li cho giống vần, thế là dính bẫy."),
            beat("more", "point", "Ví dụ khác cũng y như vậy nè: {en}, nghĩa là *cực kỳ quan trọng*.", en_=en("extremely important"),
                 cues=[{"do": "note2", "on": "Ví dụ khác", "sfx": "pop", "vol": 0.6}]),
        ], note="TRẠNG TỪ + TÍNH TỪ", note2="extremely important"),
        cta("Cậu chọn đúng không? Part 5 có ba trăm câu như vậy trên *langoo.org*, mục Luyện thi, chọn TOEIC Part 5 nha!",
            "Cậu chọn đúng không? Pát năm có ba trăm câu như vậy trên langoo.org, mục Luyện thi, chọn tô ích pát năm nha!",
            {"title": "highly + TÍNH TỪ", "rows": ["highly effective = rất hiệu quả", "extremely important = cực kỳ quan trọng"]},
            "Luyện thi › TOEIC › Part 5"),
    ],
    {"coverText": "CHỌN effectively LÀ MẤT ĐIỂM! highly ____",
     "caption": "Bẫy TOEIC Part 5 #1: The new system is highly ____.\n(A) effect (B) effective (C) effectively (D) effectiveness\n\nĐáp án: (B) effective.\nhighly là trạng từ chỉ mức độ → phía sau cần TÍNH TỪ. Đừng chọn effectively chỉ vì nghe giống vần với highly.\n• extremely important = cực kỳ quan trọng\n\nLuyện riêng Part 5 (300 câu) ở mục Luyện thi › TOEIC trên langoo.org.",
     "hashtags": TAGS, "pinnedComment": "Cậu chọn câu nào? Comment đáp án cho Lu nha!\n(Nói đủ hơn: trạng từ như highly, extremely, very bổ nghĩa cho tính từ đứng sau nó: highly effective, extremely important. Sau động từ to be mà không có trạng từ thì cũng cần tính từ: The system is effective.)"},
)


def main():
    sys.path.insert(0, os.path.dirname(__file__))
    import mk_lu_more  # noqa: F401  (adds tập 2–20 to mk_lu.EPS)
    import mk_lu
    eps = mk_lu.EPS
    ids = sys.argv[1:] or list(eps)
    for i in ids:
        d = eps[i]
        os.makedirs(os.path.join(ROOT, "episodes", i), exist_ok=True)
        with open(os.path.join(ROOT, "episodes", i, "script.json"), "w", encoding="utf-8") as fh:
            json.dump(d, fh, ensure_ascii=False, indent=2)
        print("ok", i)


if __name__ == "__main__":
    main()
