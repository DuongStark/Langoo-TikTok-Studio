"""Tập 2–20 của kênh Cún Lu (nạp bởi mk_lu.py). Kế hoạch: briefs/cun-lu-20-tap-dau.md."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from mk_lu import ART, EPS, TAGS, beat, cta, en, ep, scene  # noqa: E402

VOC_TAGS = ["#tuvungtoeic", "#toeic", "#hoctienganh", "#tienganh", "#cunlu", "#langoo"]
PRON_TAGS = ["#phatamtienganh", "#hoctienganh", "#tienganh", "#toeic", "#cunlu", "#langoo"]
CUE_REVEAL = {"do": "reveal", "atSec": 0.0, "sfx": "correct", "vol": 0.75, "musicBreak": True}
LETTER_TTS = {"A": "câu a", "B": "câu bê", "C": "câu xê", "D": "câu đê"}


def cue(do, on, sfx="pop", vol=0.65):
    return {"do": do, "on": on, "sfx": sfx, "vol": vol}


def p5(id, day, title, word, creative, q, lines, hook, why, summary, post, ask="Chỗ trống điền gì mới đúng? Cho cậu ba giây, dừng video lại mà chọn nha!"):
    L = "ABCD"[q["answer"]]
    ans = q["choices"][q["answer"]]
    full = q["sentence"].replace("____", ans)
    full = full[0].upper() + full[1:]
    read_mean = q.pop("readMean")
    hsay, htts, hen, trap_on = hook
    scenes = [
        scene("hook", [beat("hook", "shock", hsay, tts=htts, en_=en(*hen), speed=1.07, gap=0.1,
                            cues=[{"do": "trap", "on": trap_on, "sfx": "buzzer_wrong", "vol": 0.7}])]),
        scene("ask", [beat("ask", "think", ask, countdown=3)]),
        scene("reveal", [
            beat("reveal", "point", f"Rồi, đáp án đúng của câu này là *{L}*: {{en}}", tts=f"Rồi, đáp án đúng của câu này là {LETTER_TTS[L]}: {{en}}", en_=en(ans), cues=[CUE_REVEAL]),
            beat("read", "cheer", "Đọc nguyên cả câu cho cậu nghe nè: {en}" + read_mean, en_=en(full)),
        ]),
        scene("why", why[0], **why[1]),
        cta("Cậu chọn đúng không? Part 5 có ba trăm câu như vậy trên *langoo.org*, mục Luyện thi, chọn TOEIC Part 5 nha!",
            "Cậu chọn đúng không? Pát năm có ba trăm câu như vậy trên langoo.org, mục Luyện thi, chọn tô ích pát năm nha!",
            summary, "Luyện thi › TOEIC › Part 5"),
    ]
    return ep(id, day, "bay-toeic-p5", title, word, creative, q, lines, scenes, post)


def listen_ep(id, day, fmt, title, word, creative, q, lines, hook, why, summary, post, part):
    """Part 2 / Part 1. hook = (say, tts, question_or_None, mood). Choices are read by native voices after one short line."""
    L = "ABC"[q["answer"]]
    ans = q["choices"][q["answer"]]
    hsay, htts, hq, hpo = hook
    v_ans = q.pop("ansVoice", "en-US-JennyNeural")
    opts = [{"text": f"{'ABC'[i]}. {c}", "voice": v_ans} for i, c in enumerate(q["choices"])]
    hook_beat = beat("hook", hpo, hsay, tts=htts, en_=([{"text": hq, "voice": "en-US-GuyNeural"}] if hq else None), speed=1.07, gap=0.1,
                     cues=[{"do": "hook_hit", "atSec": 0.0, "sfx": "whoosh", "vol": 0.6}])
    one = part == "1"
    n_txt = "năm mươi tư tranh" if one else "hai trăm hai mươi lăm câu"
    pname = "Part 1" if one else "Part 2"
    pspoken = "pát một" if one else "pát hai"
    scenes = [
        scene("hook", [hook_beat], enChoice=[-1]),
        scene("listen", [beat("listen", "think", "Giờ tới ba đáp án nè, cậu nghe thật kỹ nha.", en_=opts)], enChoice=[0, 1, 2]),
        scene("ask", [beat("ask", "point", "Câu nào đúng? Cho cậu ba giây, dừng video lại mà chọn nha!", countdown=3)]),
        scene("reveal", [beat("reveal", "cheer", f"Rồi, đáp án đúng của câu này là *{L}*: {{en}}", tts=f"Rồi, đáp án đúng của câu này là {LETTER_TTS[L]}: {{en}}", en_=en({"text": ans, "voice": v_ans}), cues=[CUE_REVEAL])]),
        scene("why", why[0], **why[1]),
        cta(f"Cậu chọn đúng không? {pname} có {n_txt} như vậy trên *langoo.org*, mục Luyện thi, chọn TOEIC {pname} nha!",
            f"Cậu chọn đúng không? {pspoken.capitalize()} có {n_txt} như vậy trên langoo.org, mục Luyện thi, chọn tô ích {pspoken} nha!",
            summary, f"Luyện thi › TOEIC › {pname}"),
    ]
    return ep(id, day, fmt, title, word, creative, q, lines, scenes, post)


def vocab(id, day, title, word, creative, q, lines, hook, reveal, why, summary, post):
    scenes = [
        scene("hook", [beat("hook", "shock", hook[0], tts=hook[1], en_=en(*hook[2]), speed=1.07, gap=0.1,
                            cues=[{"do": "tiles", "atSec": 0.0, "sfx": "tick_wood", "vol": 0.6}])]),
        scene("ask", [beat("ask", "think", "Câu này điền từ nào? Cho cậu ba giây, dừng video lại mà chọn nha!", countdown=3)]),
        scene("reveal", [beat("reveal", "point", reveal[0], tts=reveal[1], en_=en(*reveal[2]), cues=[CUE_REVEAL] + reveal[3])]),
        scene("why", why[0], **why[1]),
        cta("Gặp từ nào hay nhầm, cậu tra trên *langoo.org*, bấm lưu vào sổ tay để được nhắc ôn nha!",
            "Gặp từ nào hay nhầm, cậu tra trên langoo.org, bấm lưu vào sổ tay để được nhắc ôn nha!",
            summary, "Từ điển › Lưu vào sổ tay"),
    ]
    return ep(id, day, "tu-vung-toeic", title, word, creative, q, lines, scenes, post)


def pron(id, day, title, word, creative, q, lines, hook, ask, words, summary, post):
    """words = [(say, tts, en_word, cues)]: one scene per word; the Vietnamese way of saying it is crossed out at cue 'trap'."""
    scenes = [
        scene("hook", [beat("hook", "shock", hook[0], tts=hook[1], speed=1.07, gap=0.1,
                            cues=[{"do": "hook_hit", "on": hook[2], "sfx": "boing", "vol": 0.6}])], list=True),
        scene("listen", [beat("listen", "think", "Cậu nghe người bản xứ đọc ba từ này nè.", en_=en(*[w["w"] for w in q["pron"]]))],
              list=True, enChoice=list(range(len(q["pron"])))),
        scene("ask", [beat("ask", "point", ask, countdown=3)], list=True),
    ]
    for i, (say, tts, ew, cues) in enumerate(words):
        scenes.append(scene("why", [beat(f"w{i}", ["eureka", "point", "cheer"][i % 3], say, tts=tts, en_=en(ew),
                                         cues=([CUE_REVEAL] if i == 0 else []) + cues)], word=i))
    scenes.append(scene("listen", [beat("repeat", "cheer", "Giờ cậu đọc theo người bản xứ một lượt nha, đọc to lên.", en_=en(*[w["w"] for w in q["pron"]]))],
                        list=True, enChoice=list(range(len(q["pron"])))))
    scenes.append(cta("Từ nào không chắc cách đọc, cậu tra trên *langoo.org*, bấm loa nghe và xem phiên âm nha!",
                      "Từ nào không chắc cách đọc, cậu tra trên langoo.org, bấm loa nghe và xem phiên âm nha!",
                      summary, "Từ điển › bấm loa · xem IPA"))
    return ep(id, day, "doc-sai", title, word, creative, q, lines, scenes, post, bgm="po_ramen_lofi")


# ───────────── 2 · Part 2 · âm giống câu hỏi là bẫy ─────────────
EPS["lu02-copy-trap"] = listen_ep(
    "lu02-copy-trap", 2, "bay-toeic-nghe", "Bẫy TOEIC Nghe #1 — Where's the copy machine? Đáp án có chữ copies là bẫy",
    {"jp": "Where's the copy machine?", "kana": "Part 2", "meaning": "máy photo ở đâu?"},
    {"idea": "Câu hỏi phát ra từ chiếc điện thoại bàn, ba đáp án hiện thành ba thẻ khi giọng bản xứ đọc; đáp án nghe giống câu hỏi (copies) bị gạch, chữ copy trong câu hỏi gạch chân đỏ.",
     "moments": ["hook: điện thoại bàn phát sóng âm, câu hỏi hiện đúng lúc được đọc", "giữa: ba thẻ đáp án bật lên theo giọng đọc, đếm ngược, lật B, A mờ đi và bị gạch",
                 "kết: copy gạch chân đỏ, mẹo: âm giống câu hỏi thường là bẫy"],
     "different": "Tập nghe đầu tiên của kênh: chữ chỉ hiện khi giọng bản xứ đọc tới."},
    {"mode": "p2", "question": "Where's the copy machine?", "choices": ["We need more copies.", "It's next to the elevator.", "Yes, I'll call him."], "answer": 1, "trap": 0, "trapWords": ["copy"]},
    [{"t": "NGHE KỸ NHA,"}, {"t": "BẪY Ở ĐÂU?", "accent": True}],
    ("Nghe kỹ nha, câu TOEIC này *bẫy ở đâu*?", "Nghe kỹ nha, câu tô ích này bẫy ở đâu?", "Where's the copy machine?", "think"),
    ([beat("trap", "laugh", "Đáp án A nghe có âm rất giống câu hỏi: {en}, nên nhiều bạn chọn theo tai là dính bẫy.", tts="Đáp án a nghe có âm rất giống câu hỏi: {en}, nên nhiều bạn chọn theo tai là dính bẫy.",
           en_=en("copies"), cues=[cue("note", "Đáp án A", "tick_wood"), cue("mark", "rất giống", "pop"), cue("trap", "dính bẫy", "buzzer_wrong", 0.6)]),
      beat("rule", "eureka", "Nhưng câu hỏi bắt đầu bằng {en}, tức là hỏi *ở đâu*, nên phải trả lời một nơi chốn.", en_=en("Where"), cues=[cue("note2", "ở đâu", "sparkle")])],
     {"note": "ÂM GIỐNG CÂU HỎI = BẪY", "note2": "Where → NƠI CHỐN"}),
    {"title": "Part 2: đừng chọn theo âm giống", "rows": ["Where…? → trả lời nơi chốn", "It's next to the elevator. = Nó ở cạnh thang máy."]},
    {"coverText": "NGHE KỸ: BẪY Ở ĐÂU? Where's the copy machine?",
     "caption": "Bẫy TOEIC Nghe #1 (Part 2): Where's the copy machine?\n(A) We need more copies.\n(B) It's next to the elevator.\n(C) Yes, I'll call him.\n\nĐáp án: (B). Câu hỏi Where → trả lời nơi chốn.\nĐáp án lặp lại âm giống câu hỏi (copy → copies) thường là bẫy.\n\nLuyện riêng Part 2 ở mục Luyện thi › TOEIC trên langoo.org.",
     "hashtags": TAGS, "pinnedComment": "Cậu chọn câu nào? Comment cho Lu nha!\n(Nói đủ hơn: Part 2 hay đặt bẫy bằng từ giống âm hoặc cùng chủ đề với câu hỏi. Câu C sai vì câu hỏi Wh- không trả lời bằng Yes/No.)"},
    "2",
)

# ───────────── 3 · Part 1 · wearing / putting on ─────────────
EPS["lu03-wearing"] = listen_ep(
    "lu03-wearing", 3, "bay-toeic-tranh", "Bẫy TOEIC Tranh #1 — wearing hay putting on: bẫy nằm ở một chữ",
    {"jp": "He's wearing glasses.", "kana": "Part 1", "meaning": "anh ấy đang đeo kính"},
    {"idea": "Một bức tranh đề Part 1 vẽ tay: người đàn ông đã đeo kính sẵn. Câu putting on nghe rất đúng nhưng tranh không có động tác đeo vào; khoanh đỏ cặp kính và phóng to vào đó.",
     "moments": ["hook: tranh hiện ngay frame 0 trong khung ảnh", "giữa: ba câu mô tả hiện theo giọng đọc, lật B, khoanh và phóng to cặp kính", "kết: wearing = đang đeo sẵn, putting on = đang đeo vào"],
     "different": "Tập tranh đầu tiên: máy quay phóng thẳng vào chi tiết làm câu sai bị loại."},
    {"mode": "p1", "photo": ART + "photo_glasses.png", "choices": ["He's putting on glasses.", "He's wearing glasses.", "He's drinking coffee."], "answer": 1, "trap": 0,
     "marks": [{"x": 0.48, "y": 0.25, "r": 0.11}]},
    [{"t": "BẪY NẰM Ở"}, {"t": "MỘT CHỮ!", "accent": True}],
    ("Nhìn tranh nè, *bẫy* nằm ở đúng một chữ!", None, None, "point"),
    ([beat("rule", "eureka", "{en} là *đang đeo sẵn* trên mặt, còn {en} là đang làm động tác đeo vào.", en_=en("wearing", "putting on"),
           cues=[cue("mark", "đeo sẵn", "pop"), cue("note", "đeo sẵn", "tick_wood"), cue("note2", "động tác", "pop")]),
      beat("trap", "laugh", "Tay anh ấy đang cầm tờ giấy, đâu có chạm vào kính, nên câu A sai.", tts="Tay anh ấy đang cầm tờ giấy, đâu có chạm vào kính, nên câu a sai.",
           cues=[cue("trap", "câu A sai", "buzzer_wrong", 0.6)]),
      beat("cup", "point", "Còn câu C, ly cà phê có trên bàn nhưng anh ấy *không uống*.", tts="Còn câu xê, ly cà phê có trên bàn nhưng anh ấy không uống.")],
     {"zoomMark": 0, "note": "wearing = ĐEO SẴN", "note2": "putting on = ĐANG ĐEO VÀO"}),
    {"title": "wearing ≠ putting on", "rows": ["wearing = đang đeo sẵn", "putting on = đang đeo vào"]},
    {"coverText": "BẪY NẰM Ở MỘT CHỮ! wearing hay putting on?",
     "caption": "Bẫy TOEIC Tranh #1 (Part 1)\n(A) He's putting on glasses.\n(B) He's wearing glasses.\n(C) He's drinking coffee.\n\nĐáp án: (B).\nwearing = đang đeo sẵn (trạng thái) · putting on = đang làm động tác đeo vào.\nCó ly cà phê trong tranh nhưng anh ấy không uống → (C) sai.\n\nLuyện riêng Part 1 ở mục Luyện thi › TOEIC trên langoo.org.",
     "hashtags": TAGS, "pinnedComment": "Cậu chọn câu nào? Comment cho Lu nha!\n(Nói đủ hơn: cặp này áp dụng cho cả quần áo, mũ: He's wearing a hat (đang đội sẵn) / He's putting on a hat (đang đội vào). Cởi ra là taking off.)"},
    "1",
)

# ───────────── 4 · Từ vựng · affect / effect ─────────────
EPS["lu04-affect"] = vocab(
    "lu04-affect", 4, "Từ Vựng TOEIC Hay Nhầm #1 — affect hay effect: khác một chữ cái",
    {"jp": "affect / effect", "kana": "/əˈfekt/ · /ɪˈfekt/", "meaning": "ảnh hưởng (động từ) / tác động (danh từ)"},
    {"idea": "Hai hàng chữ gỗ affect và effect nằm trên giá; chỉ chữ đầu khác nhau. Chữ A và E nhô lên khi Lu giải thích A = Action, E = End result.",
     "moments": ["hook: chữ gỗ rơi xuống giá ngay giây đầu", "giữa: đếm ngược, lật affect, chữ A và E nhô lên đổi màu", "kết: will affect / a big effect"],
     "different": "Mẹo nhớ nằm ngay trong chữ cái bị lệch, không cần bảng."},
    {"mode": "vocab", "sentence": "The new rule will ____ our sales.", "words": ["affect", "effect"], "answer": 0, "diff": [0], "clue": "will"},
    [{"t": "affect HAY effect?"}, {"t": "KHÁC MỘT CHỮ!", "accent": True}],
    ("{en} *Khác một chữ* thôi mà sai là mất điểm!", None, [{"text": "affect, or effect?", "show": "affect hay effect?"}]),
    ("Trước chỗ trống là trợ động từ, nên phải điền một *động từ*. Đáp án là {en}", None, ["affect"], [cue("mark", "trợ động từ", "pop")]),
    ([beat("a", "eureka", "Mẹo nhớ nè, chữ A đứng đầu là chữ đầu của {en}, nghĩa là *hành động*, nên từ này là động từ.", tts="Mẹo nhớ nè, chữ a đứng đầu là chữ đầu của {en}, nghĩa là hành động, nên từ này là động từ.",
           en_=en("Action"), cues=[cue("flip", "chữ A", "boing", 0.6), cue("note", "hành động", "tick_wood")]),
      beat("e", "point", "Còn chữ E đứng đầu là chữ đầu của {en}, nghĩa là *kết quả*, nên từ này là danh từ.", tts="Còn chữ e đứng đầu là chữ đầu của {en}, nghĩa là kết quả, nên từ này là danh từ.",
           en_=en("End result"), cues=[cue("note2", "kết quả", "pop")])],
     {"note": "A = Action → ĐỘNG TỪ", "note2": "E = End result → DANH TỪ"}),
    {"title": "affect = động từ · effect = danh từ", "rows": ["will affect our sales", "a big effect on sales"]},
    {"coverText": "affect HAY effect? KHÁC MỘT CHỮ!",
     "caption": "Từ Vựng TOEIC Hay Nhầm #1: The new rule will ____ our sales.\n\nĐáp án: affect (sau will cần động từ).\nMẹo: A = Action → affect là động từ (ảnh hưởng đến). E = End result → effect là danh từ (tác động).\n• The new rule will affect our sales.\n• It had a big effect on sales.\n\nTra từ, bấm lưu vào sổ tay để ôn lại trên langoo.org.",
     "hashtags": VOC_TAGS, "pinnedComment": "Cậu từng nhầm cặp này chưa? Comment cho Lu nha!\n(Nói đủ hơn: effect cũng có dạng động từ hiếm gặp, nghĩa là tạo ra/thực hiện (effect change). Trong TOEIC gần như luôn là affect (v) và effect (n).)"},
)

# ───────────── 5 · Part 5 · Despite / Although ─────────────
EPS["lu05-despite"] = p5(
    "lu05-despite", 5, "Bẫy TOEIC Part 5 #2 — Although hay Despite: nhìn phía sau chỗ trống",
    {"jp": "Despite the heavy rain", "kana": "/dɪˈspaɪt/", "meaning": "mặc dù mưa to"},
    {"idea": "Màn hình máy tính của Lu hiện câu đề; Although bị gạch X, rồi chữ rain phía sau chỗ trống được khoanh để thấy đó chỉ là cụm danh từ.",
     "moments": ["hook: X đỏ lên Although khi Lu nói bẫy", "giữa: lật Despite, khoanh rain", "kết: Despite + cụm danh từ, Although + cả câu"],
     "different": "Mẹo nằm ở phía sau chỗ trống chứ không ở nghĩa: hai từ cùng nghĩa mặc dù."},
    {"mode": "p5", "sentence": "____ the heavy rain, the event went on.", "choices": ["Although", "Despite", "Because", "Unless"], "answer": 1, "clue": "rain", "trap": 0,
     "readMean": ", nghĩa là mặc dù mưa to, sự kiện *vẫn diễn ra*."},
    [{"t": "Although?"}, {"t": "BẪY KINH ĐIỂN!", "accent": True}],
    ("{en}? *Bẫy kinh điển* đó!", None, ["Although"], "Bẫy kinh điển"),
    ([beat("rule", "eureka", "Hai từ đều nghĩa là mặc dù, nhưng nhìn phía sau: {en} chỉ là *cụm danh từ*, không có động từ.", en_=en("the heavy rain"),
           cues=[cue("mark", "nhìn phía sau", "pop"), cue("note", "cụm danh từ", "tick_wood")]),
      beat("al", "point", "Còn muốn dùng từ kia thì phía sau phải là *cả một câu*, ví dụ: {en}", en_=en("Although it rained, the event went on."),
           cues=[cue("note2", "cả một câu", "pop")])],
     {"note": "Despite + CỤM DANH TỪ", "note2": "Although + CẢ CÂU"}),
    {"title": "Cùng nghĩa “mặc dù”", "rows": ["Despite + the heavy rain", "Although + it rained"]},
    {"coverText": "Although? BẪY KINH ĐIỂN!",
     "caption": "Bẫy TOEIC Part 5 #2: ____ the heavy rain, the event went on.\n(A) Although (B) Despite (C) Because (D) Unless\n\nĐáp án: (B) Despite.\nCả hai đều là “mặc dù”, nhưng:\n• Despite + cụm danh từ (the heavy rain)\n• Although + mệnh đề có chủ ngữ, động từ (it rained)\n\nLuyện riêng Part 5 (300 câu) ở mục Luyện thi › TOEIC trên langoo.org.",
     "hashtags": TAGS, "pinnedComment": "Cậu chọn câu nào? Comment cho Lu nha!\n(Nói đủ hơn: In spite of dùng giống Despite. Despite of là SAI. Because/Unless sai nghĩa: vì/trừ khi.)"},
)

# ───────────── 6 · Đọc sai · âm cuối ─────────────
EPS["lu06-am-cuoi"] = pron(
    "lu06-am-cuoi", 6, "Người Việt Hay Đọc Sai #1 — rice, rise, right: nuốt âm cuối là ba từ thành một",
    {"jp": "rice · rise · right", "kana": "/raɪs/ · /raɪz/ · /raɪt/", "meaning": "gạo · tăng lên · đúng"},
    {"idea": "Ba từ rice, rise, right hiện trên tường cách âm của góc thu âm; người Việt hay đọc cả ba thành rai. Từng từ phóng to kèm phiên âm, cách đọc rai bị gạch.",
     "moments": ["hook: ba từ xếp hàng trên tường mút xốp", "giữa: giọng bản xứ đọc từng từ, micro phát sóng âm; từng từ phóng to với IPA, rai bị gạch", "kết: đừng nuốt âm cuối"],
     "different": "Series phát âm đầu tiên: góc thu âm, chữ to, không đề trắc nghiệm."},
    {"mode": "pron", "pron": [{"w": "rice", "ipa": "/raɪs/", "vi": "rai"}, {"w": "rise", "ipa": "/raɪz/", "vi": "rai"}, {"w": "right", "ipa": "/raɪt/", "vi": "rai"}]},
    [{"t": "BA TỪ NÀY"}, {"t": "ĐỌC Y HỆT?", "accent": True}],
    ("Ba từ này mà *đọc y hệt nhau* là người nghe hiểu sai đó!", None, "đọc y hệt"),
    "Ba từ này khác nhau ở chỗ nào? Cho cậu ba giây nha!",
    [("Khác nhau ở *âm cuối*. Từ đầu là {en}, nghĩa là gạo, cuối từ có hơi gió xì nhẹ.", None, "rice", [cue("trap", "âm cuối", "buzzer_wrong", 0.5)]),
     ("Từ thứ hai mình vừa nghe là {en}, nghĩa là *tăng lên*, cuối từ rung nhẹ như tiếng con ong.", None, "rise", [cue("trap", "Từ thứ hai", "pop")]),
     ("Còn từ cuối cùng là {en}, nghĩa là *đúng*, cuối từ chặn hơi lại, nghe gọn như chữ tờ.", None, "right", [cue("trap", "Còn từ", "pop")])],
    {"title": "Đừng nuốt âm cuối!", "rows": ["rice /raɪs/ = gạo", "rise /raɪz/ = tăng lên", "right /raɪt/ = đúng"]},
    {"coverText": "BA TỪ NÀY ĐỌC Y HỆT? rice · rise · right",
     "caption": "Người Việt Hay Đọc Sai #1: rice · rise · right\n\nNhiều bạn đọc cả ba thành “rai”, người nghe không biết bạn nói gì.\n• rice /raɪs/ = gạo — cuối có hơi /s/\n• rise /raɪz/ = tăng lên — cuối rung /z/\n• right /raɪt/ = đúng — cuối chặn /t/\n\nTra từ trên langoo.org, bấm loa nghe và xem phiên âm IPA.",
     "hashtags": PRON_TAGS, "pinnedComment": "Đọc theo thử rồi comment xem cậu có phân biệt được không nha!\n(Nói đủ hơn: trong phần nghe TOEIC, nhiều câu bẫy dựa vào âm cuối, nên luyện âm cuối giúp nghe đúng hơn.)"},
)

# ───────────── 7 · Part 2 · When / Where ─────────────
EPS["lu07-where-when"] = listen_ep(
    "lu07-where-when", 7, "bay-toeic-nghe", "Bẫy TOEIC Nghe #2 — When is the meeting? Nghe nhầm chữ đầu là mất điểm",
    {"jp": "When is the meeting?", "kana": "Part 2", "meaning": "cuộc họp lúc mấy giờ?"},
    {"idea": "Chữ đầu tiên của câu hỏi quyết định tất cả: When bị nghe thành Where, nên đáp án nơi chốn In Room 3 thành bẫy. Chữ When được gạch chân đỏ.",
     "moments": ["hook: điện thoại phát câu hỏi", "giữa: ba thẻ đáp án, lật B, gạch chân When", "kết: When → giờ, Where → nơi"],
     "different": "Bẫy nằm ở chữ đầu tiên của câu hỏi, không nằm ở đáp án."},
    {"mode": "p2", "question": "When is the meeting?", "choices": ["In Room 3.", "At 2 p.m.", "Yes, it was."], "answer": 1, "trap": 0, "trapWords": ["When"], "ansVoice": "en-GB-SoniaNeural"},
    [{"t": "NGHE NHẦM MỘT CHỮ"}, {"t": "LÀ MẤT ĐIỂM!", "accent": True}],
    ("Nghe nhầm một chữ đầu tiên là *mất điểm* luôn!", None, "When is the meeting?", "shock"),
    ([beat("rule", "eureka", "Chữ đầu tiên của câu hỏi là {en}, hỏi *khi nào*, nên phải trả lời thời gian.", en_=en("When"),
           cues=[cue("mark", "Chữ đầu tiên", "pop"), cue("note", "khi nào", "tick_wood")]),
      beat("trap", "laugh", "Bạn nào lỡ nghe nhầm thành {en}, hỏi ở đâu, là chọn ngay câu A, phòng số ba.", tts="Bạn nào lỡ nghe nhầm thành {en}, hỏi ở đâu, là chọn ngay câu a, phòng số ba.",
           en_=en("Where"), cues=[cue("trap", "chọn ngay", "buzzer_wrong", 0.6), cue("note2", "hỏi ở đâu", "pop")])],
     {"note": "When = KHI NÀO → GIỜ", "note2": "Where = Ở ĐÂU → NƠI"}),
    {"title": "Nghe kỹ chữ đầu tiên", "rows": ["When…? → At 2 p.m.", "Where…? → In Room 3."]},
    {"coverText": "NGHE NHẦM MỘT CHỮ LÀ MẤT ĐIỂM! When is the meeting?",
     "caption": "Bẫy TOEIC Nghe #2 (Part 2): When is the meeting?\n(A) In Room 3.\n(B) At 2 p.m.\n(C) Yes, it was.\n\nĐáp án: (B). When hỏi thời gian. Nghe nhầm thành Where là chọn (A).\n\nLuyện riêng Part 2 ở mục Luyện thi › TOEIC trên langoo.org.",
     "hashtags": TAGS, "pinnedComment": "Cậu nghe ra When hay Where? Comment cho Lu nha!\n(Nói đủ hơn: trong Part 2, nghe chắc từ để hỏi ở đầu câu (Who, When, Where, Why, How) là điều quan trọng nhất.)"},
    "2",
)

# ───────────── 8 · Part 1 · are being / have been stacked ─────────────
EPS["lu08-stacked"] = listen_ep(
    "lu08-stacked", 8, "bay-toeic-tranh", "Bẫy TOEIC Tranh #2 — are being stacked hay have been stacked: phòng không có ai",
    {"jp": "Some chairs have been stacked.", "kana": "Part 1", "meaning": "ghế đã được xếp chồng lên"},
    {"idea": "Phòng họp trống không một bóng người, ghế đã xếp chồng sát tường. Câu are being stacked cần có người đang xếp, nên bị loại; khoanh đống ghế và phóng to.",
     "moments": ["hook: tranh phòng họp trống", "giữa: ba câu theo giọng đọc, lật B, khoanh ghế", "kết: being = đang có người làm, have been = đã xong"],
     "different": "Bẫy bị động hai thì: nhìn xem trong tranh có người hay không."},
    {"mode": "p1", "photo": ART + "photo_chairs.png", "choices": ["Some chairs are being stacked.", "Some chairs have been stacked.", "Some people are sitting at a table."], "answer": 1, "trap": 0,
     "marks": [{"x": 0.85, "y": 0.55, "r": 0.11}]},
    [{"t": "PHÒNG KHÔNG CÓ AI,"}, {"t": "CHỌN CÂU NÀO?", "accent": True}],
    ("Phòng này không có ai cả, vậy *chọn câu nào*?", None, None, "think"),
    ([beat("rule", "eureka", "{en} nghĩa là *đang có người xếp*, mà trong tranh không có ai hết.", en_=en("are being stacked"),
           cues=[cue("mark", "đang có người", "pop"), cue("note", "đang có người", "tick_wood"), cue("trap", "không có ai", "buzzer_wrong", 0.6)]),
      beat("done", "point", "Còn đáp án đúng là câu B: {en}, nghĩa là *đã xếp xong* rồi, đúng y như tranh.", tts="Còn đáp án đúng là câu bê: {en}, nghĩa là đã xếp xong rồi, đúng y như tranh.", en_=en("have been stacked"), cues=[cue("note2", "đã xếp xong", "pop")]),
      beat("c", "laugh", "Câu C cũng sai luôn, phòng trống thì lấy đâu ra người ngồi.", tts="Câu xê cũng sai luôn, phòng trống thì lấy đâu ra người ngồi.")],
     {"zoomMark": 0, "note": "being + V3 = ĐANG CÓ NGƯỜI LÀM", "note2": "have been + V3 = ĐÃ XONG"}),
    {"title": "Tranh không có người?", "rows": ["have been stacked = đã xếp xong", "are being stacked = đang có người xếp"]},
    {"coverText": "PHÒNG KHÔNG CÓ AI, CHỌN CÂU NÀO?",
     "caption": "Bẫy TOEIC Tranh #2 (Part 1)\n(A) Some chairs are being stacked.\n(B) Some chairs have been stacked.\n(C) Some people are sitting at a table.\n\nĐáp án: (B).\nare being + V3 = đang có người làm (trong tranh phải thấy người) · have been + V3 = đã xong.\n\nLuyện riêng Part 1 ở mục Luyện thi › TOEIC trên langoo.org.",
     "hashtags": TAGS, "pinnedComment": "Cậu chọn câu nào? Comment cho Lu nha!\n(Nói đủ hơn: mẹo này đúng với hầu hết tranh Part 1. Ngoại lệ hiếm: vài cụm như be displayed có thể dùng dạng being khi không có người.)"},
    "1",
)

# ───────────── 9 · Part 5 · by / until ─────────────
EPS["lu09-by-until"] = p5(
    "lu09-by-until", 9, "Bẫy TOEIC Part 5 #3 — by hay until: hạn chót hay kéo dài",
    {"jp": "by Friday", "kana": "/baɪ/", "meaning": "trước hoặc đúng thứ Sáu"},
    {"idea": "Câu đề nộp báo cáo trên màn hình của Lu; until bị gạch, chữ submit được khoanh vì nộp là việc xảy ra một lần, cần hạn chót.",
     "moments": ["hook: X đỏ lên until", "giữa: lật by, khoanh submit", "kết: by = hạn chót, until = kéo dài tới"],
     "different": "Phân biệt bằng loại động từ: làm một lần hay kéo dài."},
    {"mode": "p5", "sentence": "Please submit the report ____ Friday.", "choices": ["by", "until", "since", "during"], "answer": 0, "clue": "submit", "trap": 1,
     "readMean": ", nghĩa là vui lòng nộp báo cáo *trước thứ Sáu*."},
    [{"t": "TRỄ HẠN"}, {"t": "VÌ CHỌN until!", "accent": True}],
    ("*Trễ hạn* chỉ vì lỡ chọn đáp án {en}", None, ["until"], "lỡ chọn"),
    ([beat("rule", "eureka", "{en} là nộp, làm *một lần* là xong, nên cần {en}, nghĩa là phải nộp trước *hạn chót*.", en_=en("submit", "by"),
           cues=[cue("mark", "là nộp", "pop"), cue("note", "hạn chót", "tick_wood")]),
      beat("un", "point", "Còn chữ đáp án bẫy là {en}, dùng cho việc *kéo dài liên tục* tới lúc đó, ví dụ: {en}", en_=en("until", "The office is open until 6 p.m."),
           cues=[cue("note2", "kéo dài", "pop")])],
     {"note": "by = HẠN CHÓT", "note2": "until = KÉO DÀI TỚI"}),
    {"title": "by ≠ until", "rows": ["submit by Friday = nộp trước thứ Sáu", "open until 6 p.m. = mở tới 6 giờ"]},
    {"coverText": "TRỄ HẠN VÌ CHỌN until!",
     "caption": "Bẫy TOEIC Part 5 #3: Please submit the report ____ Friday.\n(A) by (B) until (C) since (D) during\n\nĐáp án: (A) by.\n• by + mốc = hạn chót, việc làm một lần (submit, finish, arrive)\n• until + mốc = kéo dài liên tục tới lúc đó (stay, wait, be open)\n\nLuyện riêng Part 5 (300 câu) ở mục Luyện thi › TOEIC trên langoo.org.",
     "hashtags": TAGS, "pinnedComment": "Cậu chọn câu nào? Comment cho Lu nha!\n(Nói đủ hơn: Please wait until Friday (chờ liên tục tới thứ Sáu) / Please reply by Friday (trả lời trước thứ Sáu).)"},
)

# ───────────── 10 · Từ vựng · personal / personnel ─────────────
EPS["lu10-personnel"] = vocab(
    "lu10-personnel", 10, "Từ Vựng TOEIC Hay Nhầm #2 — personal hay personnel: thêm một chữ n là phòng nhân sự",
    {"jp": "personal / personnel", "kana": "/ˈpɜːrsənəl/ · /ˌpɜːrsəˈnel/", "meaning": "cá nhân / nhân sự"},
    {"idea": "Hai hàng chữ gỗ personal và personnel; phần đuôi khác nhau nhô lên. Chữ n thêm vào được ví như thêm nhân viên.",
     "moments": ["hook: chữ gỗ rơi xuống giá", "giữa: lật personnel, đuôi nhô lên", "kết: personnel department = phòng nhân sự"],
     "different": "Mẹo nhớ bằng chính chữ cái thừa ra và trọng âm khác nhau."},
    {"mode": "vocab", "sentence": "Please send your CV to the ____ department.", "words": ["personal", "personnel"], "answer": 1, "diff": [6, 7, 8], "clue": "department"},
    [{"t": "personal HAY personnel?"}, {"t": "THÊM MỘT CHỮ N!", "accent": True}],
    ("*Thêm một chữ n* là khác hẳn nghĩa: {en}", "Thêm một chữ en nờ là khác hẳn nghĩa: {en}", [{"text": "personal, or personnel?", "show": "personal hay personnel?"}]),
    ("Đáp án đúng là phòng *nhân sự*, tức là {en}", None, ["personnel"], [cue("mark", "nhân sự", "pop")]),
    ([beat("n", "eureka", "Mẹo nhớ nè, từ đúng có thêm một chữ n, như thêm *nhiều nhân viên*, nên là nhân sự.", tts="Mẹo nhớ nè, từ đúng có thêm một chữ en nờ, như thêm nhiều nhân viên, nên là nhân sự.", cues=[cue("flip", "thêm một chữ", "boing", 0.6), cue("note", "nhiều nhân viên", "tick_wood")]),
      beat("p", "point", "Còn từ còn lại nghĩa là *cá nhân*, ví dụ như: {en}", en_=en("personal items"), cues=[cue("note2", "cá nhân", "pop")]),
      beat("stress", "cheer", "Hai từ này đọc cũng khác nhau nha, nghe nè: {en} {en}", en_=en("personnel", "personal"))],
     {"note": "personnel = NHÂN SỰ", "note2": "personal = CÁ NHÂN"}),
    {"title": "personnel = nhân sự", "rows": ["personnel department = phòng nhân sự", "personal items = đồ dùng cá nhân"]},
    {"coverText": "personal HAY personnel? THÊM MỘT CHỮ N!",
     "caption": "Từ Vựng TOEIC Hay Nhầm #2: Please send your CV to the ____ department.\n\nĐáp án: personnel (phòng nhân sự).\n• personnel /ˌpɜːrsəˈnel/ = nhân sự, nhấn âm cuối\n• personal /ˈpɜːrsənəl/ = cá nhân, nhấn âm đầu\nMẹo: thêm chữ n như thêm nhiều nhân viên.\n\nTra từ, bấm lưu vào sổ tay để ôn lại trên langoo.org.",
     "hashtags": VOC_TAGS, "pinnedComment": "Cậu từng viết nhầm cặp này chưa? Comment cho Lu nha!\n(Nói đủ hơn: nhiều công ty giờ gọi phòng nhân sự là Human Resources (HR), nhưng personnel vẫn xuất hiện trong đề TOEIC.)"},
)

# ───────────── 11 · Part 2 · trả lời gián tiếp ─────────────
EPS["lu11-ask-tom"] = listen_ep(
    "lu11-ask-tom", 11, "bay-toeic-nghe", "Bẫy TOEIC Nghe #3 — Who's in charge of the budget? Câu trả lời vòng vo mới đúng",
    {"jp": "Who's in charge of the budget?", "kana": "Part 2", "meaning": "ai phụ trách ngân sách?"},
    {"idea": "Câu hỏi Who không được trả lời bằng một cái tên thẳng mà bằng Ask Tom in Finance; đáp án nhắc tới tiền (vì nghe budget) là bẫy cùng chủ đề.",
     "moments": ["hook: điện thoại phát câu hỏi", "giữa: ba thẻ đáp án, lật B, gạch chân budget", "kết: trả lời gián tiếp vẫn đúng"],
     "different": "Đáp án đúng lại là câu nghe vòng vo nhất."},
    {"mode": "p2", "question": "Who's in charge of the budget?", "choices": ["It's in my office.", "Ask Tom in Finance.", "About ten thousand dollars."], "answer": 1, "trap": 2, "trapWords": ["budget"]},
    [{"t": "CÂU VÒNG VO"}, {"t": "MỚI LÀ ĐÁP ÁN?", "accent": True}],
    ("Câu này đáp án lại là *câu vòng vo* nhất!", None, "Who's in charge of the budget?", "laugh"),
    ([beat("rule", "eureka", "Hỏi ai phụ trách, trả lời *hỏi Tom bên tài chính*, vẫn là chỉ ra một người.", cues=[cue("note", "hỏi Tom", "tick_wood")]),
      beat("trap", "laugh", "Câu C nhắc tới tiền vì nghe chữ {en}, nhưng câu hỏi đâu có hỏi *bao nhiêu*.", tts="Câu xê nhắc tới tiền vì nghe chữ {en}, nhưng câu hỏi đâu có hỏi bao nhiêu.",
           en_=en("budget"), cues=[cue("mark", "nghe chữ", "pop"), cue("trap", "bao nhiêu", "buzzer_wrong", 0.6), cue("note2", "bao nhiêu", "pop")])],
     {"note": "TRẢ LỜI GIÁN TIẾP VẪN ĐÚNG", "note2": "CÙNG CHỦ ĐỀ ≠ ĐÚNG"}),
    {"title": "Part 2: câu vòng vo vẫn đúng", "rows": ["Who…? → Ask Tom in Finance.", "budget ≠ hỏi số tiền"]},
    {"coverText": "CÂU VÒNG VO MỚI LÀ ĐÁP ÁN? Who's in charge of the budget?",
     "caption": "Bẫy TOEIC Nghe #3 (Part 2): Who's in charge of the budget?\n(A) It's in my office.\n(B) Ask Tom in Finance.\n(C) About ten thousand dollars.\n\nĐáp án: (B). Trả lời gián tiếp (“hỏi Tom bên Tài chính”) vẫn chỉ ra người phụ trách.\n(C) cùng chủ đề tiền nhưng không trả lời câu hỏi Who.\n\nLuyện riêng Part 2 ở mục Luyện thi › TOEIC trên langoo.org.",
     "hashtags": TAGS, "pinnedComment": "Cậu chọn câu nào? Comment cho Lu nha!\n(Nói đủ hơn: các câu trả lời gián tiếp hay gặp: I'm not sure, Let me check, Ask…, It hasn't been decided yet.)"},
    "2",
)

# ───────────── 12 · Đọc sai · trọng âm ─────────────
EPS["lu12-trong-am"] = pron(
    "lu12-trong-am", 12, "Người Việt Hay Đọc Sai #2 — hotel, event, develop: nhấn sai chỗ là khó nghe",
    {"jp": "hotel · event · develop", "kana": "/hoʊˈtel/ · /ɪˈvent/ · /dɪˈveləp/", "meaning": "khách sạn · sự kiện · phát triển"},
    {"idea": "Ba từ quen trên tường cách âm; mỗi từ tách âm tiết, âm được nhấn nhảy lên to và đổi màu đúng lúc Lu nói nhấn ở đâu.",
     "moments": ["hook: ba từ quen xếp hàng", "giữa: âm tiết được nhấn nhảy lên, cách đọc kiểu Việt bị gạch", "kết: ho-TEL, e-VENT, de-VEL-op"],
     "different": "Trọng âm hiện thành âm tiết nhảy lên, nhìn là biết nhấn đâu."},
    {"mode": "pron", "pron": [{"w": "hotel", "ipa": "/hoʊˈtel/", "vi": "HÔ-tồ", "syl": ["ho", "tel"], "stress": 1},
                              {"w": "event", "ipa": "/ɪˈvent/", "vi": "I-ven", "syl": ["e", "vent"], "stress": 1},
                              {"w": "develop", "ipa": "/dɪˈveləp/", "vi": "ĐI-vơ-lốp", "syl": ["de", "vel", "op"], "stress": 1}]},
    [{"t": "BA TỪ QUEN"}, {"t": "MÀ NHẤN SAI!", "accent": True}],
    ("Ba từ quen thế này mà rất nhiều bạn *nhấn sai* đó!", None, "nhấn sai"),
    "Cậu nghĩ mỗi từ nhấn vào âm nào? Cho cậu ba giây nha!",
    [("{en} nhấn vào *âm sau*, đừng đọc nặng ở đầu thành hô tồ.", None, "hotel", [cue("mark", "âm sau", "pop"), cue("trap", "đừng đọc", "buzzer_wrong", 0.5)]),
     ("{en} cũng nhấn *âm sau*, âm đầu đọc nhẹ thôi.", None, "event", [cue("mark", "âm sau", "pop"), cue("trap", "âm đầu", "pop")]),
     ("Còn từ cuối cùng là {en}, nhấn vào *âm giữa*, ba âm mà nhấn âm thứ hai.", None, "develop", [cue("mark", "âm giữa", "pop"), cue("trap", "ba âm", "pop")])],
    {"title": "Nhấn đúng chỗ", "rows": ["ho-TEL", "e-VENT", "de-VEL-op"]},
    {"coverText": "BA TỪ QUEN MÀ NHẤN SAI! hotel · event · develop",
     "caption": "Người Việt Hay Đọc Sai #2: trọng âm\n• hotel /hoʊˈtel/ → ho-TEL\n• event /ɪˈvent/ → e-VENT\n• develop /dɪˈveləp/ → de-VEL-op\n\nNhấn sai chỗ thì người bản xứ khó nghe ra, và cậu cũng khó nghe ra họ trong phần nghe TOEIC.\nTra từ trên langoo.org, bấm loa nghe và xem phiên âm IPA (dấu ˈ đứng trước âm được nhấn).",
     "hashtags": PRON_TAGS, "pinnedComment": "Đọc theo thử rồi comment từ nào cậu từng nhấn sai nha!\n(Nói đủ hơn: trong IPA, dấu ˈ đặt ngay trước âm tiết được nhấn: /hoʊˈtel/.)"},
)

# ───────────── 13 · Part 5 · rose / raised ─────────────
EPS["lu13-rose"] = p5(
    "lu13-rose", 13, "Bẫy TOEIC Part 5 #4 — rose hay raised: doanh số tự tăng",
    {"jp": "Sales rose by 10%.", "kana": "/roʊz/", "meaning": "doanh số tăng 10%"},
    {"idea": "Câu đề doanh số trên màn hình của Lu; raised bị gạch vì phía sau chỗ trống không có tân ngữ, chữ by được khoanh.",
     "moments": ["hook: X đỏ lên raised", "giữa: lật rose, khoanh by", "kết: rise tự tăng, raise phải nâng cái gì"],
     "different": "Nhìn chỗ trống không có tân ngữ đi theo."},
    {"mode": "p5", "sentence": "Sales ____ by 10% last quarter.", "choices": ["rose", "raised", "risen", "raising"], "answer": 0, "clue": "by", "trap": 1,
     "readMean": ", nghĩa là doanh số *tăng mười phần trăm* quý trước."},
    [{"t": "CHỌN raised"}, {"t": "LÀ SAI!", "accent": True}],
    ("*Sai* liền nếu cậu chọn đáp án {en}", None, ["raised"], "Sai"),
    ([beat("rule", "eureka", "{en} nghĩa là *tự tăng*, phía sau không cần tân ngữ. Mà ở đây sau chỗ trống không có tân ngữ nào cả.", en_=en("rise"),
           cues=[cue("note", "tự tăng", "tick_wood"), cue("mark", "sau chỗ trống", "pop")]),
      beat("ra", "point", "Còn từ bẫy kia là {en}, nghĩa là *nâng một cái gì đó lên*, ví dụ: {en}", en_=en("raise", "The company raised prices."), cues=[cue("note2", "nâng một", "pop")])],
     {"note": "rise = TỰ TĂNG", "note2": "raise + CÁI GÌ ĐÓ"}),
    {"title": "rise ≠ raise", "rows": ["Sales rose. = Doanh số tăng.", "They raised prices. = Họ tăng giá."]},
    {"coverText": "CHỌN raised LÀ SAI!",
     "caption": "Bẫy TOEIC Part 5 #4: Sales ____ by 10% last quarter.\n(A) rose (B) raised (C) risen (D) raising\n\nĐáp án: (A) rose.\n• rise – rose – risen: tự tăng, không có tân ngữ\n• raise – raised – raised: nâng/tăng cái gì đó (raise prices)\n\nLuyện riêng Part 5 (300 câu) ở mục Luyện thi › TOEIC trên langoo.org.",
     "hashtags": TAGS, "pinnedComment": "Cậu chọn câu nào? Comment cho Lu nha!\n(Nói đủ hơn: risen sai vì thiếu has/have, raising sai vì thiếu was/were. Cặp tương tự: fall (tự giảm) / lower (giảm cái gì).)"},
)

# ───────────── 14 · Part 1 · laptop gập ─────────────
EPS["lu14-laptop"] = listen_ep(
    "lu14-laptop", 14, "bay-toeic-tranh", "Bẫy TOEIC Tranh #3 — có laptop trong tranh chưa chắc đúng",
    {"jp": "She's holding a cup.", "kana": "Part 1", "meaning": "cô ấy đang cầm cốc"},
    {"idea": "Tranh cô nhân viên ôm cốc, laptop gập trên bàn. Hai câu sai đều nhắc laptop nhưng sai hành động; khoanh laptop gập và phóng to.",
     "moments": ["hook: tranh hiện ngay", "giữa: lật B, khoanh laptop đang gập", "kết: có đồ vật không có nghĩa đúng hành động"],
     "different": "Hai đáp án sai cùng dùng một đồ vật có thật trong tranh."},
    {"mode": "p1", "photo": ART + "photo_laptop.png", "choices": ["She's typing on a laptop.", "She's holding a cup.", "She's closing a laptop."], "answer": 1, "trap": 0,
     "marks": [{"x": 0.48, "y": 0.82, "r": 0.13}]},
    [{"t": "CÓ LAPTOP"}, {"t": "MÀ VẪN SAI?", "accent": True}],
    ("Tranh có laptop hẳn hoi mà chọn câu laptop vẫn *sai*?", "Tranh có láp tóp hẳn hoi mà chọn câu láp tóp vẫn sai?", None, "think"),
    ([beat("rule", "eureka", "Laptop đang *gập lại*, tay cô ấy ôm cốc, nên câu A gõ phím là sai.", tts="Láp tóp đang gập lại, tay cô ấy ôm cốc, nên câu a gõ phím là sai.",
           cues=[cue("mark", "gập lại", "pop"), cue("trap", "là sai", "buzzer_wrong", 0.6)]),
      beat("c", "laugh", "Câu C nói cô ấy *đang gập* laptop, mà laptop gập sẵn rồi, có ai đang gập đâu.", tts="Câu xê nói cô ấy đang gập láp tóp, mà láp tóp gập sẵn rồi, có ai đang gập đâu.",
           cues=[cue("note", "đang gập", "tick_wood")]),
      beat("rule2", "point", "Nhớ nha: có đồ vật trong tranh *chưa chắc* đúng hành động.", cues=[cue("note2", "chưa chắc", "pop")])],
     {"zoomMark": 0, "note": "closing = ĐANG GẬP", "note2": "CÓ ĐỒ VẬT ≠ ĐÚNG HÀNH ĐỘNG"}),
    {"title": "Nhìn hành động, không chỉ đồ vật", "rows": ["She's holding a cup. ✓", "typing / closing a laptop ✗"]},
    {"coverText": "CÓ LAPTOP MÀ VẪN SAI?",
     "caption": "Bẫy TOEIC Tranh #3 (Part 1)\n(A) She's typing on a laptop.\n(B) She's holding a cup.\n(C) She's closing a laptop.\n\nĐáp án: (B).\nLaptop có trong tranh nhưng đang gập sẵn và không ai chạm vào → (A), (C) sai hành động.\n\nLuyện riêng Part 1 ở mục Luyện thi › TOEIC trên langoo.org.",
     "hashtags": TAGS, "pinnedComment": "Cậu chọn câu nào? Comment cho Lu nha!\n(Nói đủ hơn: Part 1 rất hay nhắc đúng đồ vật trong tranh nhưng gắn sai động từ. Nghe kỹ động từ đi kèm.)"},
    "1",
)

# ───────────── 15 · Part 2 · Why don't you ─────────────
EPS["lu15-why-dont-you"] = listen_ep(
    "lu15-why-dont-you", 15, "bay-toeic-nghe", "Bẫy TOEIC Nghe #4 — Why don't you…? là lời mời, đừng trả lời Because",
    {"jp": "Why don't you join us for lunch?", "kana": "Part 2", "meaning": "đi ăn trưa với tụi mình nhé?"},
    {"idea": "Câu hỏi bắt đầu bằng Why nên tai bắt Because ngay; nhưng Why don't you là lời mời. Chữ Why gạch chân đỏ, câu Because bị gạch.",
     "moments": ["hook: điện thoại phát lời mời", "giữa: lật B, gạch chân Why", "kết: Why don't you = lời mời"],
     "different": "Câu hỏi Why không hỏi lý do."},
    {"mode": "p2", "question": "Why don't you join us for lunch?", "choices": ["Because I was busy.", "Sure, I'd love to.", "At the new cafe."], "answer": 1, "trap": 0, "trapWords": ["Why"], "ansVoice": "en-AU-NatashaNeural"},
    [{"t": "HỎI WHY"}, {"t": "ĐỪNG TRẢ LỜI BECAUSE!", "accent": True}],
    ("Hỏi why mà *đừng trả lời because*!", "Hỏi quai mà đừng trả lời bi cốt!", "Why don't you join us for lunch?", "shock"),
    ([beat("rule", "eureka", "{en} là *lời mời*, nghĩa là sao cậu không đi cùng tụi mình nhỉ.", en_=en("Why don't you"),
           cues=[cue("mark", "lời mời", "pop"), cue("note", "lời mời", "tick_wood")]),
      beat("trap", "laugh", "Nên ai chọn câu A có chữ {en} là dính bẫy, mời đi ăn chứ đâu có hỏi lý do.", tts="Nên ai chọn câu a có chữ {en} là dính bẫy, mời đi ăn chứ đâu có hỏi lý do.",
           en_=en("Because"), cues=[cue("trap", "dính bẫy", "buzzer_wrong", 0.6), cue("note2", "dính bẫy", "pop")])],
     {"note": "Why don't you…? = LỜI MỜI", "note2": "Because… = BẪY"}),
    {"title": "Why don't you…? = lời mời", "rows": ["Sure, I'd love to. = Được chứ, mình rất muốn.", "Because… ✗"]},
    {"coverText": "HỎI WHY ĐỪNG TRẢ LỜI BECAUSE!",
     "caption": "Bẫy TOEIC Nghe #4 (Part 2): Why don't you join us for lunch?\n(A) Because I was busy.\n(B) Sure, I'd love to.\n(C) At the new cafe.\n\nĐáp án: (B). Why don't you…? là lời mời/gợi ý, không hỏi lý do → đừng chọn Because.\n\nLuyện riêng Part 2 ở mục Luyện thi › TOEIC trên langoo.org.",
     "hashtags": TAGS, "pinnedComment": "Cậu chọn câu nào? Comment cho Lu nha!\n(Nói đủ hơn: Why don't we…? cũng là lời rủ. Trả lời hay gặp: Sure / That's a good idea / Sorry, I can't.)"},
    "2",
)

# ───────────── 16 · Part 5 · for / since ─────────────
EPS["lu16-since"] = p5(
    "lu16-since", 16, "Bẫy TOEIC Part 5 #5 — for hay since: mốc hay khoảng",
    {"jp": "since 2019", "kana": "/sɪns/", "meaning": "từ năm 2019"},
    {"idea": "Câu đề trên màn hình của Lu; for bị gạch, con số 2019 được khoanh để thấy đó là một mốc.",
     "moments": ["hook: X đỏ lên for", "giữa: lật since, khoanh 2019", "kết: since + mốc, for + khoảng"],
     "different": "Phân biệt bằng con số đứng sau: năm hay số năm."},
    {"mode": "p5", "sentence": "She has worked here ____ 2019.", "choices": ["for", "since", "from", "in"], "answer": 1, "clue": "2019", "trap": 0,
     "readMean": ", nghĩa là cô ấy làm ở đây *từ năm hai không mười chín*."},
    [{"t": "for HAY since?"}, {"t": "NHÌN CON SỐ!", "accent": True}],
    ("{en} *Nhìn con số* phía sau là biết liền!", None, [{"text": "for, or since?", "show": "for hay since?"}], "Nhìn con số"),
    ([beat("rule", "eureka", "{en} là *một mốc*, một năm cụ thể, nên đáp án phải là {en}", en_=en("twenty nineteen", "since"),
           cues=[cue("mark", "một mốc", "pop"), cue("note", "một mốc", "tick_wood")]),
      beat("fo", "point", "Còn đáp án bẫy là {en}, chỉ đi với *một khoảng* thời gian, ví dụ: {en}", en_=en("for", "She has worked here for five years."), cues=[cue("note2", "một khoảng", "pop")])],
     {"note": "since + MỐC THỜI GIAN", "note2": "for + KHOẢNG THỜI GIAN"}),
    {"title": "since ≠ for", "rows": ["since 2019 = từ năm 2019", "for five years = được 5 năm"]},
    {"coverText": "for HAY since? NHÌN CON SỐ!",
     "caption": "Bẫy TOEIC Part 5 #5: She has worked here ____ 2019.\n(A) for (B) since (C) from (D) in\n\nĐáp án: (B) since.\n• since + mốc thời gian (2019, Monday, last year)\n• for + khoảng thời gian (five years, two months)\nCả hai hay đi với thì hiện tại hoàn thành (has worked).\n\nLuyện riêng Part 5 (300 câu) ở mục Luyện thi › TOEIC trên langoo.org.",
     "hashtags": TAGS, "pinnedComment": "Cậu chọn câu nào? Comment cho Lu nha!\n(Nói đủ hơn: from 2019 cần đi kèm to/until hoặc dùng với thì khác: She worked here from 2019 to 2022.)"},
)

# ───────────── 17 · Từ vựng · advice / advise ─────────────
EPS["lu17-advice"] = vocab(
    "lu17-advice", 17, "Từ Vựng TOEIC Hay Nhầm #3 — advice hay advise: chữ c hay chữ s",
    {"jp": "advice / advise", "kana": "/ədˈvaɪs/ · /ədˈvaɪz/", "meaning": "lời khuyên (danh từ) / khuyên (động từ)"},
    {"idea": "Hai hàng chữ gỗ advice và advise chỉ khác chữ thứ năm; chữ c và s nhô lên, giọng bản xứ đọc để nghe âm cuối khác nhau.",
     "moments": ["hook: chữ gỗ rơi", "giữa: lật advice, chữ c và s nhô lên", "kết: some advice / I advise you"],
     "different": "Khác một chữ cái và khác cả âm cuối."},
    {"mode": "vocab", "sentence": "Can you give me some ____?", "words": ["advice", "advise"], "answer": 0, "diff": [4], "clue": "some"},
    [{"t": "C HAY S?"}, {"t": "advice HAY advise?", "accent": True}],
    ("*C hay S*, cậu chọn đúng không: {en}", "Xê hay ét, cậu chọn đúng không: {en}", [{"text": "advice, or advise?", "show": "advice hay advise?"}]),
    ("Trước chỗ trống là từ chỉ số lượng, nên phải điền một *danh từ*. Đáp án là {en}", None, ["advice"], [cue("mark", "chỉ số lượng", "pop")]),
    ([beat("c", "eureka", "{en} với chữ C là *lời khuyên*, danh từ, đọc cuối gió nhẹ.", tts="{en} với chữ xê là lời khuyên, danh từ, đọc cuối gió nhẹ.",
           en_=en("advice"), cues=[cue("flip", "chữ C", "boing", 0.6), cue("note", "lời khuyên", "tick_wood")]),
      beat("s", "point", "Còn từ viết bằng chữ S là {en}, nghĩa là *khuyên*, là động từ, đọc cuối rung, ví dụ: {en}", tts="Còn từ viết bằng chữ ét là {en}, nghĩa là khuyên, là động từ, đọc cuối rung, ví dụ: {en}",
           en_=en("advise", "I advise you to rest."), cues=[cue("note2", "khuyên", "pop")])],
     {"note": "advice = LỜI KHUYÊN (danh từ)", "note2": "advise = KHUYÊN (động từ)"}),
    {"title": "advice (n) · advise (v)", "rows": ["some advice = vài lời khuyên", "I advise you to rest. = Tôi khuyên bạn nghỉ ngơi."]},
    {"coverText": "C HAY S? advice HAY advise?",
     "caption": "Từ Vựng TOEIC Hay Nhầm #3: Can you give me some ____?\n\nĐáp án: advice (sau some cần danh từ).\n• advice /ədˈvaɪs/ = lời khuyên (danh từ, không đếm được: some advice, KHÔNG nói an advice)\n• advise /ədˈvaɪz/ = khuyên (động từ): I advise you to rest.\n\nTra từ, bấm lưu vào sổ tay để ôn lại trên langoo.org.",
     "hashtags": VOC_TAGS, "pinnedComment": "Cậu từng viết advices chưa? Comment cho Lu nha!\n(Nói đủ hơn: advice không đếm được nên không có advices; muốn đếm thì nói a piece of advice.)"},
)

# ───────────── 18 · Part 1 · next to / in front of ─────────────
EPS["lu18-next-to"] = listen_ep(
    "lu18-next-to", 18, "bay-toeic-tranh", "Bẫy TOEIC Tranh #4 — next to hay in front of: đứng cạnh cửa sổ",
    {"jp": "She's standing next to a window.", "kana": "Part 1", "meaning": "cô ấy đang đứng cạnh cửa sổ"},
    {"idea": "Cô nhân viên đứng cạnh cửa sổ, không chắn nó. Câu in front of nghe rất giống tranh nhưng sai vị trí; khoanh vùng giữa người và cửa sổ.",
     "moments": ["hook: tranh hiện ngay", "giữa: lật B, khoanh cửa sổ và người", "kết: next to = bên cạnh, in front of = phía trước"],
     "different": "Bẫy nằm ở giới từ chỉ vị trí."},
    {"mode": "p1", "photo": ART + "photo_window.png", "choices": ["She's standing in front of a window.", "She's standing next to a window.", "She's watering a plant."], "answer": 1, "trap": 0,
     "marks": [{"x": 0.74, "y": 0.45, "r": 0.2}]},
    [{"t": "SAI MỘT GIỚI TỪ"}, {"t": "LÀ MẤT ĐIỂM!", "accent": True}],
    ("Câu này sai đúng *một giới từ* là mất điểm!", None, None, "point"),
    ([beat("rule", "eureka", "Cô ấy đứng *bên cạnh* cửa sổ, nên là {en}.", en_=en("next to"), cues=[cue("mark", "bên cạnh", "pop"), cue("note", "bên cạnh", "tick_wood")]),
      beat("trap", "laugh", "{en} là đứng *phía trước*, chắn luôn cửa sổ, tranh đâu có vậy.", en_=en("In front of"),
           cues=[cue("trap", "phía trước", "buzzer_wrong", 0.6), cue("note2", "phía trước", "pop")]),
      beat("c", "point", "Có chậu cây nhưng cô ấy *không tưới*, nên câu C cũng sai.", tts="Có chậu cây nhưng cô ấy không tưới, nên câu xê cũng sai.")],
     {"zoomMark": 0, "note": "next to = BÊN CẠNH", "note2": "in front of = PHÍA TRƯỚC"}),
    {"title": "next to ≠ in front of", "rows": ["next to a window = cạnh cửa sổ", "in front of a window = trước cửa sổ"]},
    {"coverText": "SAI MỘT GIỚI TỪ LÀ MẤT ĐIỂM!",
     "caption": "Bẫy TOEIC Tranh #4 (Part 1)\n(A) She's standing in front of a window.\n(B) She's standing next to a window.\n(C) She's watering a plant.\n\nĐáp án: (B).\nnext to = bên cạnh · in front of = phía trước (chắn trước).\nCó chậu cây nhưng cô ấy không tưới → (C) sai.\n\nLuyện riêng Part 1 ở mục Luyện thi › TOEIC trên langoo.org.",
     "hashtags": TAGS, "pinnedComment": "Cậu chọn câu nào? Comment cho Lu nha!\n(Nói đủ hơn: các giới từ vị trí hay gặp trong Part 1: next to / beside, in front of, behind, across from, along.)"},
    "1",
)

# ───────────── 19 · Đọc sai · đuôi -ed ─────────────
EPS["lu19-ed"] = pron(
    "lu19-ed", 19, "Người Việt Hay Đọc Sai #3 — worked, played, wanted: đuôi -ed có ba cách đọc",
    {"jp": "worked · played · wanted", "kana": "/wɜːrkt/ · /pleɪd/ · /ˈwɑːntɪd/", "meaning": "đã làm · đã chơi · đã muốn"},
    {"idea": "Ba động từ quá khứ trên tường cách âm; người Việt hay đọc mọi đuôi -ed thành ét. Từng từ phóng to, âm cuối đúng hiện trong IPA, cách đọc ét bị gạch.",
     "moments": ["hook: ba từ quen xếp hàng", "giữa: worked /t/, played /d/, wanted /ɪd/, cách đọc ét bị gạch", "kết: ba cách đọc -ed"],
     "different": "Một đuôi chữ, ba âm khác nhau."},
    {"mode": "pron", "pron": [{"w": "worked", "ipa": "/wɜːrkt/", "vi": "uốc-két"}, {"w": "played", "ipa": "/pleɪd/", "vi": "pờ-lây-ét"},
                              {"w": "wanted", "ipa": "/ˈwɑːntɪd/", "vi": "quan-tét", "syl": ["want", "ed"], "stress": 1}]},
    [{"t": "ĐUÔI ED"}, {"t": "ĐỌC THÀNH ÉT?", "accent": True}],
    ("Đuôi ed mà cứ *đọc thành ét* là sai rồi!", "Đuôi e đê mà cứ đọc thành ét là sai rồi!", "đọc thành ét"),
    "Ba từ này đuôi ed đọc giống nhau không? Cho cậu ba giây nha!",
    [("{en} đọc cuối là *tờ* nhẹ, vì trước đó là âm k không rung.", "{en} đọc cuối là tờ nhẹ, vì trước đó là âm ca không rung.", "worked", [cue("trap", "đọc cuối", "buzzer_wrong", 0.5)]),
     ("{en} đọc cuối là *đờ* nhẹ, nối liền luôn, không thêm ét.", None, "played", [cue("trap", "đọc cuối", "pop")]),
     ("Chỉ khi trước đó là t hoặc d, như {en}, mới đọc thêm *một âm ít*.", "Chỉ khi trước đó là tê hoặc đê, như {en}, mới đọc thêm một âm ít.", "wanted", [cue("trap", "Chỉ khi", "pop"), cue("mark", "một âm", "pop")])],
    {"title": "-ed có ba cách đọc", "rows": ["worked → /t/", "played → /d/", "wanted → /ɪd/ (sau t, d)"]},
    {"coverText": "ĐUÔI -ED ĐỌC THÀNH ÉT? worked · played · wanted",
     "caption": "Người Việt Hay Đọc Sai #3: đuôi -ed\n• worked /wɜːrkt/ → /t/ (sau âm không rung: k, p, s, f, ch, sh)\n• played /pleɪd/ → /d/ (sau nguyên âm và âm rung)\n• wanted /ˈwɑːntɪd/ → /ɪd/ (chỉ sau t, d)\nĐừng đọc mọi đuôi -ed thành “ét”.\n\nTra từ trên langoo.org, bấm loa nghe và xem phiên âm IPA.",
     "hashtags": PRON_TAGS, "pinnedComment": "Đọc thử walked, needed, cleaned rồi comment xem mỗi từ đuôi -ed đọc là gì nha!\n(Đáp án: walked /t/, needed /ɪd/, cleaned /d/.)"},
)

# ───────────── 20 · Part 5 · attend ─────────────
EPS["lu20-attend"] = p5(
    "lu20-attend", 20, "Bẫy TOEIC Part 5 #6 — attend có cần giới từ không?",
    {"jp": "attend the training session", "kana": "/əˈtend/", "meaning": "tham dự buổi đào tạo"},
    {"idea": "Câu đề trên màn hình của Lu với bốn lựa chọn attend kèm giới từ; attend at bị gạch vì người Việt hay dịch tham dự tại, chữ session được khoanh.",
     "moments": ["hook: X đỏ lên attend at", "giữa: lật attend, khoanh session", "kết: attend + sự kiện, attend to = xử lý"],
     "different": "Bẫy do dịch từng chữ từ tiếng Việt sang."},
    {"mode": "p5", "sentence": "All staff must ____ the training session.", "choices": ["attend", "attend to", "attend at", "attend in"], "answer": 0, "clue": "session", "trap": 2,
     "readMean": ", nghĩa là toàn bộ nhân viên phải *tham dự buổi đào tạo*."},
    [{"t": "attend at?"}, {"t": "DỊCH TỪNG CHỮ LÀ SAI!", "accent": True}],
    ("{en}? Dịch từng chữ là *sai* đó!", None, ["attend at"], "sai"),
    ([beat("rule", "eureka", "{en} đi thẳng với sự kiện, *không cần giới từ*: {en}", en_=en("attend", "attend the meeting"),
           cues=[cue("mark", "sự kiện", "pop"), cue("note", "không cần giới từ", "tick_wood")]),
      beat("to", "point", "Còn nếu thêm chữ to thành {en}, lại là nghĩa khác hẳn, *xử lý, lo liệu*, ví dụ: {en}", tts="Còn nếu thêm chữ tu thành {en}, lại là nghĩa khác hẳn, xử lý, lo liệu, ví dụ: {en}", en_=en("attend to", "I need to attend to an urgent matter."), cues=[cue("note2", "xử lý", "pop")])],
     {"note": "attend + SỰ KIỆN", "note2": "attend to = XỬ LÝ, LO LIỆU"}),
    {"title": "attend + sự kiện", "rows": ["attend the training session", "attend to a matter = xử lý một việc"]},
    {"coverText": "attend at? DỊCH TỪNG CHỮ LÀ SAI!",
     "caption": "Bẫy TOEIC Part 5 #6: All staff must ____ the training session.\n(A) attend (B) attend to (C) attend at (D) attend in\n\nĐáp án: (A) attend.\nattend + sự kiện, không cần giới từ (attend a meeting/class/conference).\nattend to = xử lý, lo liệu (attend to customers).\n\nLuyện riêng Part 5 (300 câu) ở mục Luyện thi › TOEIC trên langoo.org.",
     "hashtags": TAGS, "pinnedComment": "Cậu chọn câu nào? Comment cho Lu nha!\n(Nói đủ hơn: danh từ attendance (sự có mặt), attendee (người tham dự) cũng hay ra trong Part 5.)"},
)
