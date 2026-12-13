"""Sinh script.json cho ng03-nakya và ng04-tte (dùng set chung ng_series)."""
import json


def beat(id, po, say, tts=None, ja=None, cues=None, **kw):
    b = {"id": id, "po": po, "pan": -0.1, "speed": 1.05, "gap": 0.12, "say": say}
    if tts:
        b["tts"] = tts
    if ja:
        b["ja"] = ja
    b["cues"] = cues or []
    b.update(kw)
    return b


def ja(text, kanji, spk=13, tempo=None):
    d = {"text": text, "kanji": kanji, "speakers": [spk], "pan": 0.0}
    if tempo:
        d["tempo"] = tempo
    return d


def scene(phase, beats, tint="sage", **props):
    p = {"set": "ng_series", "phase": phase, "noEndHold": True}
    if phase != "hook":
        p["noSceneSfx"] = True
    p.update(props)
    return {"stage": "langoo" if phase == "outro" else "hook", "tint": tint, "props": p, "start": [], "beats": beats}


CTA_CUES = [{"do": "sum", "atSec": 0.0, "sfx": "page_turn", "vol": 0.7}, {"do": "langoo_ping", "on": "langoo.org", "sfx": "jingle_langoo", "vol": 0.75}]
CREAM = "#FBF6EA"

EX3 = {"img": "episodes/ng03-nakya/art/t/prop_alarm.png", "x": 790, "y": 1200, "w": 200, "motion": "ring"}
ng03 = {
    "id": "ng03-nakya", "day": 11, "title": "Nghe Ra Không? #2 — もう行かなきゃ: なきゃ là なければ nói tắt", "format": "nghe-ra-khong",
    "voice": "po-f5", "audioV5": True, "bgm": "po_comedy_bounce",
    "word": {"jp": "〜なきゃ（〜なければ）", "kana": "なきゃ", "romaji": "nakya = nakereba", "meaning": "phải… thôi"},
    "creative": {
        "idea": "Đàn xếp của series ép なければならない thành なきゃ; cạnh đó một cái đồng hồ báo thức đỏ reng liên tục vì Pô sắp trễ.",
        "moments": [
            "hook: câu もう行かなきゃ phát tốc độ thật, đàn xếp bóp mạnh, đồng hồ báo thức đỏ rung bần bật",
            "giữa: lật đáp án thì ならない bị lược khỏi câu, なければ ép thành なきゃ; anh em sinh đôi なくちゃ với câu 勉強しなくちゃ",
            "kết: thẻ ghi nhớ なきゃ / なくちゃ, langoo.org",
        ],
        "different": "Nghe Ra Không? #2 giữ đàn xếp làm dấu hiệu series, thêm đồng hồ báo thức reng theo nghĩa phải đi thôi, và cú lược cả cụm ならない.",
    },
    "scenes": [
        scene("hook", [beat("hook", "panic", "Bạn Nhật nói xong câu này là *chạy mất*: {ja}", ja=ja("もういかなきゃ", "もう行かなきゃ", 2, 1.15),
                            cues=[{"do": "squeeze", "atSec": 0.0, "sfx": "clock_fast", "vol": 0.6}, {"do": "run", "on": "chạy mất", "sfx": "swish_fast", "vol": 0.7}], speed=1.07, gap=0.1)],
              lines=[{"t": "NÓI RỒI"}, {"t": "CHẠY MẤT!", "accent": True}], extra=EX3, rows={"hook": {"t": "もう行かなきゃ", "hl": [4, 7]}}),
        scene("ask", [beat("ask", "think", "Cái đuôi なきゃ ở cuối câu là nói tắt từ cái gì? Cho cậu ba giây nha!",
                           tts="Cái đuôi na kya ở cuối câu là nói tắt từ cái gì? Cho cậu ba giây nha!", countdown=3,
                           cues=[{"do": "ask_mark", "on": "nói tắt", "sfx": "pop", "vol": 0.7}])],
              extra=EX3, rows={"ask": {"t": "なきゃ", "hl": [0, 3], "open": 0.25}}),
        scene("reveal", [
            beat("reveal", "eureka", "Đáp án là {ja}, bị ép lại cho nhanh.", ja=ja("なければ", "なければ", 2, 0.8),
                 cues=[{"do": "stretch", "atSec": 0.0, "sfx": "jingle_reveal", "vol": 0.6, "musicBreak": True}]),
            beat("drop", "point", "Phần ならない phía sau cũng bị lược luôn, nên なきゃ nghĩa là *phải làm*.",
                 tts="Phần na ra na i phía sau cũng bị lược luôn, nên na kya nghĩa là phải làm.",
                 cues=[{"do": "cut", "on": "bị lược", "sfx": "rip", "vol": 0.7}, {"do": "must", "on": "phải làm", "sfx": "pop", "vol": 0.6}]),
            beat("slow", "nervous", "Nghe chậm nè: {ja}, nghĩa là *phải đi thôi*.", ja=ja("もういかなきゃ", "もう行かなきゃ", 2, 0.75),
                 cues=[{"do": "slow_mean", "on": "phải đi thôi", "sfx": "pop", "vol": 0.6}]),
            beat("full", "study", "Dạng đầy đủ, lịch sự là {ja}, nghĩa y hệt.", ja=ja("もういかなければなりません", "もう行かなければなりません", 13, 0.85),
                 cues=[{"do": "full_in", "on": "Dạng đầy đủ", "sfx": "flip", "vol": 0.7}]),
            beat("kucha", "eat", "Anh em sinh đôi của nó là なくちゃ, ví dụ {ja}, nghĩa là *phải học thôi*.",
                 tts="Anh em sinh đôi của nó là na ku cha, ví dụ {ja}, nghĩa là phải học thôi.", ja=ja("べんきょうしなくちゃ", "勉強しなくちゃ", 13, 1.0),
                 cues=[{"do": "twin", "on": "Anh em sinh đôi", "sfx": "boing", "vol": 0.7}, {"do": "study_mean", "on": "phải học thôi", "sfx": "pop", "vol": 0.6}]),
            beat("polite", "bow", "Cách nói này dùng với *bạn bè*, với sếp thì nói dạng đầy đủ nha.",
                 cues=[{"do": "boss", "on": "với sếp", "sfx": "tick_wood", "vol": 0.7}]),
        ], extra=EX3, rows={
            "reveal": {"t": "なければ", "hl": [0, 4], "stretchCue": "stretch", "notes": [{"text": "なきゃ = なければ", "cue": "stretch", "x": 430, "y": 1030, "bg": CREAM, "size": 54}]},
            "drop": {"t": "なければならない", "hl": [4, 8], "open": 1.0, "notes": [{"text": "ならない → (lược)", "cue": "cut", "x": 400, "y": 1010, "bg": CREAM, "size": 50}, {"text": "= PHẢI LÀM", "cue": "must", "x": 520, "y": 1120}]},
            "slow": {"t": "もう行かなきゃ", "hl": [4, 7], "kana": "もう いかなきゃ", "open": 0.95, "notes": [{"text": "PHẢI ĐI THÔI", "cue": "slow_mean", "x": 480, "y": 1030}]},
            "full": {"t": "行かなければなりません", "hl": [2, 6], "open": 1.0, "notes": [{"text": "ĐẦY ĐỦ · LỊCH SỰ", "cue": "full_in", "x": 420, "y": 1030, "bg": CREAM}]},
            "kucha": {"t": "勉強しなくちゃ", "hl": [4, 7], "open": 0.5, "notes": [{"text": "なくちゃ = なきゃ", "cue": "twin", "x": 420, "y": 1010, "bg": CREAM, "size": 50}, {"text": "PHẢI HỌC THÔI", "cue": "study_mean", "x": 520, "y": 1120}]},
            "polite": {"table": [["BẠN BÈ", "行かなきゃ", "#1F6F68"], ["SẾP", "行かなければなりません", "#C8372D"]]},
        }),
        scene("outro", [beat("cta", "proud", "Mấy kiểu nói tắt này hay gặp trong phần nghe đề JLPT, cậu vào *langoo.org*, mục Luyện thi, luyện tai nha!", speed=1.06, cues=CTA_CUES)],
              tint="cream", teaser="TẬP SAU ▸ 明日休みだって: って là gì?",
              summary={"title": "NÓI TẮT = “PHẢI… THÔI”", "rows": [["なければ → なきゃ", "行かなきゃ"], ["なくては → なくちゃ", "勉強しなくちゃ"]], "foot": "Chỉ dùng với bạn bè"}),
    ],
    "post": {
        "coverText": "NÓI RỒI CHẠY MẤT! もう行かなきゃ",
        "caption": "Nghe Ra Không? #2: もう行かなきゃ (もう いかなきゃ) = Phải đi thôi.\n\nなきゃ = なければ(ならない) nói tắt → phải làm\n• Anh em sinh đôi: なくちゃ → 勉強しなくちゃ = Phải học thôi\n• Đầy đủ, lịch sự: 行かなければなりません\n\nChỉ dùng với bạn bè. Luyện tai thêm ở phần nghe đề JLPT, mục Luyện thi trên langoo.org.",
        "hashtags": ["#ngherakhong", "#nghetiengnhat", "#jlpt", "#hoctiengnhat", "#meopo", "#langoo"],
        "pinnedComment": "Lần đầu nghe cậu bắt được なきゃ không? Comment cho Pô biết nha!\n(Nói đủ hơn: なきゃ đến từ なければ(ならない/いけない), なくちゃ đến từ なくては(ならない/いけない). Cả hai đều là văn nói thân mật. Viết bài hay nói với cấp trên thì dùng 〜なければなりません hoặc 〜なくてはいけません.)",
    },
}

EX4 = {"img": "episodes/ng04-tte/art/t/prop_cup_phone.png", "x": 110, "y": 1240, "w": 900, "motion": "swing"}
ng04 = {
    "id": "ng04-tte", "day": 17, "title": "Nghe Ra Không? #3 — 明日休みだって: って là “nghe nói”", "format": "nghe-ra-khong",
    "voice": "po-f5", "audioV5": True, "bgm": "po_comedy_bounce",
    "word": {"jp": "〜って（〜と言っていた）", "kana": "って", "romaji": "tte = to itte ita", "meaning": "nghe nói"},
    "creative": {
        "idea": "Đàn xếp của series nén と言っていた thành って; chi tiết riêng là cái điện thoại lon nối dây: lời đồn chạy dọc sợi dây, tới đầu bên kia chỉ còn tiếng って.",
        "moments": [
            "hook: câu 明日、休みだって phát nhanh, sợi dây điện thoại lon rung, Pô khóc vì đi học một mình",
            "giữa: と言っていた giãn ra trên đàn xếp rồi co lại thành って; ví dụ 田中さん、風邪だって",
            "kết: thẻ ghi nhớ って = nghe nói, với sếp dùng そうです, langoo.org",
        ],
        "different": "Nghe Ra Không? #3: lần đầu dạy dạng truyền đạt lời người khác, thêm điện thoại lon để thấy lời được chuyền đi rồi bị rút gọn.",
    },
    "scenes": [
        scene("hook", [beat("hook", "cry", "Không nghe ra câu này, Pô *đi học một mình*: {ja}", tts="Không nghe ra câu này, mình đi học một mình: {ja}",
                            ja=ja("あした、やすみだって", "明日、休みだって", 2, 1.15),
                            cues=[{"do": "squeeze", "atSec": 0.0, "sfx": "boing", "vol": 0.6}, {"do": "alone", "on": "đi học một mình", "sfx": "jingle_que", "vol": 0.6}], speed=1.07, gap=0.1)],
              lines=[{"t": "PÔ ĐI HỌC"}, {"t": "MỘT MÌNH!", "accent": True}], extra=EX4, rows={"hook": {"t": "明日、休みだって", "hl": [6, 8]}}),
        scene("ask", [beat("ask", "think", "Chữ って ở cuối câu là nói tắt từ cái gì? Cho cậu ba giây nha!",
                           tts="Chữ tê ở cuối câu là nói tắt từ cái gì? Cho cậu ba giây nha!", countdown=3,
                           cues=[{"do": "ask_mark", "on": "nói tắt", "sfx": "pop", "vol": 0.7}])],
              extra=EX4, rows={"ask": {"t": "って", "hl": [0, 2], "open": 0.25}}),
        scene("reveal", [
            beat("reveal", "eureka", "Đáp án: って là nói tắt của {ja}, nghĩa là *nghe nói*.", tts="Đáp án: tê là nói tắt của {ja}, nghĩa là nghe nói.",
                 ja=ja("といっていた", "と言っていた", 2, 0.8),
                 cues=[{"do": "stretch", "atSec": 0.0, "sfx": "jingle_reveal", "vol": 0.6, "musicBreak": True}, {"do": "hearsay", "on": "nghe nói", "sfx": "pop", "vol": 0.6}]),
            beat("slow", "point", "Nghe chậm nè: {ja}, nghĩa là *nghe nói mai được nghỉ*.", ja=ja("あした、やすみだって", "明日、休みだって", 2, 0.75),
                 cues=[{"do": "slow_mean", "on": "nghe nói mai", "sfx": "pop", "vol": 0.6}]),
            beat("oops", "cry", "Còn Pô thì không nghe ra, nên sáng hôm sau ôm cặp tới trường *một mình*.",
                 tts="Còn mình thì không nghe ra, nên sáng hôm sau ôm cặp tới trường một mình.",
                 cues=[{"do": "empty", "on": "một mình", "sfx": "night_wind", "vol": 0.6}]),
            beat("full", "study", "Dạng đầy đủ là {ja}, nghĩa y hệt.", ja=ja("あしたはやすみだといっていました", "明日は休みだと言っていました", 13, 0.85),
                 cues=[{"do": "full_in", "on": "Dạng đầy đủ", "sfx": "flip", "vol": 0.7}]),
            beat("ex2", "nervous", "Thêm ví dụ nè: {ja}, nghĩa là *nghe nói Tanaka bị cảm*.", ja=ja("たなかさん、かぜだって", "田中さん、風邪だって", 13, 1.0),
                 cues=[{"do": "ex_mean", "on": "nghe nói Tanaka", "sfx": "pop", "vol": 0.6}]),
            beat("polite", "bow", "Với bạn bè thì dùng って, còn với sếp thì nói そうです cho lịch sự.",
                 tts="Với bạn bè thì dùng tê, còn với sếp thì nói xô đề xư cho lịch sự.",
                 cues=[{"do": "boss", "on": "với sếp", "sfx": "tick_wood", "vol": 0.7}]),
        ], extra=EX4, rows={
            "reveal": {"t": "と言っていた", "hl": [0, 6], "stretchCue": "stretch", "notes": [{"text": "って = と言っていた", "cue": "stretch", "x": 360, "y": 1030, "bg": CREAM, "size": 52}, {"text": "= NGHE NÓI", "cue": "hearsay", "x": 520, "y": 1140}]},
            "slow": {"t": "明日、休みだって", "hl": [6, 8], "kana": "あした、やすみだって", "open": 0.95, "notes": [{"text": "NGHE NÓI MAI ĐƯỢC NGHỈ", "cue": "slow_mean", "x": 300, "y": 1030}]},
            "oops": {"t": "明日、休みだって", "hl": [6, 8], "open": 0.6, "notes": [{"text": "TRƯỜNG VẮNG TANH…", "cue": "empty", "x": 360, "y": 1040, "bg": CREAM}]},
            "full": {"t": "休みだと言っていました", "hl": [3, 9], "open": 1.0, "notes": [{"text": "ĐẦY ĐỦ · LỊCH SỰ", "cue": "full_in", "x": 420, "y": 1030, "bg": CREAM}]},
            "ex2": {"t": "田中さん、風邪だって", "hl": [8, 10], "open": 0.5, "notes": [{"text": "NGHE NÓI TANAKA BỊ CẢM", "cue": "ex_mean", "x": 300, "y": 1030}]},
            "polite": {"table": [["BẠN BÈ", "休みだって", "#1F6F68"], ["SẾP", "休みだそうです", "#C8372D"]]},
        }),
        scene("outro", [beat("cta", "proud", "Kiểu って này gặp hoài trong phần nghe đề JLPT, cậu vào *langoo.org*, mục Luyện thi, nghe thử nha!",
                             tts="Kiểu tê này gặp hoài trong phần nghe đề JLPT, cậu vào langoo.org, mục Luyện thi, nghe thử nha!", speed=1.06, cues=CTA_CUES)],
              tint="cream",
              summary={"title": "って = “NGHE NÓI”", "rows": [["と言っていた → って", "休みだって"], ["lịch sự → そうです", "休みだそうです"]], "foot": "って chỉ dùng với bạn bè"}),
    ],
    "post": {
        "coverText": "PÔ ĐI HỌC MỘT MÌNH! 明日、休みだって",
        "caption": "Nghe Ra Không? #3: 明日、休みだって (あした、やすみだって)\n= Nghe nói mai được nghỉ.\n\nって = と言っていた nói tắt → nghe nói\n• 田中さん、風邪だって = Nghe nói Tanaka bị cảm.\n• Đầy đủ: 明日は休みだと言っていました\n• Với sếp: 休みだそうです\n\nPô không nghe ra nên đi học một mình. Luyện tai ở phần nghe đề JLPT, mục Luyện thi trên langoo.org.",
        "hashtags": ["#ngherakhong", "#nghetiengnhat", "#jlpt", "#hoctiengnhat", "#meopo", "#langoo"],
        "pinnedComment": "Cậu từng lỡ mất tin quan trọng vì nghe không ra chưa? Kể Pô nghe!\n(Nói đủ hơn: って còn nhiều cách dùng khác, như trích dẫn hoặc nêu chủ đề (日本語って難しい = tiếng Nhật thì khó). Trong video là cách dùng nghe nói, tương đương 〜そうだ/〜と言っていた. Với cấp trên dùng 〜そうです.)",
    },
}

for d in (ng03, ng04):
    json.dump(d, open(f"episodes/{d['id']}/script.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("ok")
