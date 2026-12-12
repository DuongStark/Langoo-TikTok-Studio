"""Sinh script.json cho 8 tập cuối của lịch 14/12 → 2/1 (mỗi tập một set riêng, xem `creative`)."""
import json
import os

from mk_ng import CTA_CUES, beat, ja  # noqa: E402  (cùng thư mục)


def sc(setname, phase, beats, tint="cream", **props):
    p = {"set": setname, "phase": phase, "noEndHold": True}
    if phase != "hook":
        p["noSceneSfx"] = True
    p.update(props)
    return {"stage": "langoo" if phase == "outro" else "hook", "tint": tint, "props": p, "start": [], "beats": beats}


def c(do, on=None, sfx="pop", vol=0.7, **kw):
    d = {"do": do, "sfx": sfx, "vol": vol}
    if on is None:
        d["atSec"] = 0.0
    else:
        d["on"] = on
    d.update(kw)
    return d


def ep(id, day, title, fmt, bgm, word, creative, scenes, post):
    return {"id": id, "day": day, "title": title, "format": fmt, "voice": "po-f5", "audioV5": True, "bgm": bgm, "word": word,
            "creative": creative, "scenes": scenes, "post": post}


TAGS = ["#hoctiengnhat", "#meopo", "#langoo"]
EPS = []

# ───────────── 12 · ph02-kusa (25/12) ─────────────
S = "ph02_keyboard"
EPS.append(ep(
    "ph02-kusa", 12, "Chuyện Của Pô — 草: gõ www cho bạn Nhật, cỏ mọc kín màn hình", "chuyen-cua-po", "po_comedy_bounce",
    {"jp": "草・草生える", "kana": "くさ・くさはえる", "romaji": "kusa · kusa haeru", "meaning": "cười (tiếng lóng mạng)"},
    {"idea": "Một bàn phím laptop khổng lồ nhìn từ trên xuống: Pô gõ www thì cỏ mọc lên giữa các phím, cười càng nhiều cỏ càng dày, tới lúc phải đẩy máy cắt cỏ đi dọn.",
     "moments": ["hook: Pô dập phím, chữ w bật lên và hóa thành những túm cỏ mọc kín bàn phím", "giữa: wwww xếp hàng thành bãi cỏ, chữ 草 hiện ra; 草生える làm cỏ mọc vọt lên cao", "kết: Pô đẩy máy cắt cỏ, cỏ bay lả tả; thẻ tổng kết + langoo.org"],
     "different": "Tiếng lóng mạng Nhật được diễn bằng đúng hình dạng chữ: www thành bãi cỏ. Lần đầu dùng bàn phím làm cả sân khấu."},
    [
        sc(S, "hook", [beat("hook", "sing", "Pô gõ www cho bạn Nhật, *cả màn hình mọc đầy cỏ*!", tts="Mình gõ ba chữ đắp bờ liu cho bạn Nhật, cả màn hình mọc đầy cỏ!",
                            cues=[c("typing", sfx="type_key"), c("sprout", "mọc đầy cỏ", "sparkle", 0.8)], speed=1.06)],
           tint="sage", lines=[{"t": "GÕ WWW,"}, {"t": "CỎ MỌC ĐẦY!", "accent": True}]),
        sc(S, "story", [
            beat("w", "point", "Ở Nhật, chữ w là viết tắt của {ja}, nghĩa là *cười*.", tts="Ở Nhật, chữ đắp bờ liu là viết tắt của {ja}, nghĩa là cười.",
                 ja=ja("わらう", "笑う", 2), cues=[c("w_card", "viết tắt", "flip")]),
            beat("grass", "eureka", "Gõ nhiều chữ w liền nhau trông như *một bãi cỏ*, nên dân mạng gọi luôn là {ja}, tức là cỏ.",
                 tts="Gõ nhiều chữ đắp bờ liu liền nhau trông như một bãi cỏ, nên dân mạng gọi luôn là {ja}, tức là cỏ.",
                 ja=ja("くさ", "草", 2), cues=[c("lawn", "một bãi cỏ", "sparkle"), c("kusa_card", "dân mạng", "flip")]),
            beat("haeru", "smug", "Buồn cười quá thì gõ {ja}, nghĩa là *cỏ mọc rồi*, ý là cười muốn xỉu.",
                 ja=ja("くさはえる", "草生える", 13), cues=[c("grow", "cỏ mọc rồi", "boing", 0.8)]),
            beat("mower", "panic", "Pô cười nhiều quá, cỏ mọc kín bàn phím, phải *đẩy máy cắt cỏ* đi dọn.",
                 tts="Mình cười nhiều quá, cỏ mọc kín bàn phím, phải đẩy máy cắt cỏ đi dọn.", cues=[c("mow", "máy cắt cỏ", "v5_calc_burst", 0.6)]),
            beat("polite", "bow", "Nhớ nha, đây là tiếng lóng trên mạng, *không dùng* khi nhắn với sếp.", cues=[c("warn", "không dùng", "tick_wood")]),
        ], tint="sage"),
        sc(S, "outro", [beat("cta", "proud", "Pô lưu chữ 草 trên *langoo.org* rồi, cậu tra thử xem nghĩa gốc của nó nha!",
                             tts="Mình lưu chữ cỏ trên langoo.org rồi, cậu tra thử xem nghĩa gốc của nó nha!", speed=1.06, cues=CTA_CUES)]),
    ],
    {"coverText": "GÕ WWW, CỎ MỌC ĐẦY! 草",
     "caption": "Dân mạng Nhật cười kiểu gì?\n\n• w = viết tắt của 笑う (わらう · cười)\n• www trông như bãi cỏ → 草 (くさ · cỏ) = cười\n• 草生える (くさはえる) = cỏ mọc rồi = buồn cười quá\n\nTiếng lóng trên mạng thôi nha, đừng nhắn cho sếp! Tra chữ 草 trên langoo.org xem nghĩa gốc.",
     "hashtags": ["#chuyencuapo", "#tulongtiengnhat", "#草"] + TAGS,
     "pinnedComment": "Cậu hay cười bằng gì: haha, kkk hay www? Comment cho Pô biết nha!\n(Nói đủ hơn: w đến từ chữ cái đầu của 笑 (warai). Gõ 草 hay 草生える là kiểu nói đùa của giới trẻ trên mạng, nói chuyện trực tiếp ít dùng. Với người lớn, sếp hay khách thì không dùng.)"}))

# ───────────── 13 · da03-au (26/12) ─────────────
S = "da_prism"
ITEMS_AU = [
    {"key": "r1", "img": "episodes/da03-au/art/t/icon_meet.png", "kanji": "会う", "rad": "会", "rest": "hội", "color": "#F2A23A", "vi": "GẶP NGƯỜI", "ex": "友だちに会う", "exKana": "ともだちに あう", "mean": "GẶP BẠN"},
    {"key": "r2", "img": "episodes/da03-au/art/t/icon_fit.png", "kanji": "合う", "rad": "合", "rest": "hợp", "color": "#3FB2A8", "vi": "VỪA, HỢP", "ex": "サイズが合う", "exKana": "サイズが あう", "mean": "VỪA SIZE"},
    {"key": "r3", "img": "episodes/da03-au/art/t/icon_storm.png", "kanji": "遭う", "rad": "遭", "rest": "tao", "color": "#8C7BD6", "vi": "GẶP CHUYỆN XUI", "ex": "事故に遭う", "exKana": "じこに あう", "mean": "GẶP TAI NẠN"},
]
EPS.append(ep(
    "da03-au", 13, "Một Âm Nhiều Chữ #2 — あう: 会う, 合う hay 遭う?", "mot-am-nhieu-chu", "po_sakura_cafe",
    {"jp": "会う・合う・遭う", "kana": "あう", "romaji": "au", "meaning": "gặp người · vừa, hợp · gặp chuyện xui"},
    {"idea": "Lăng kính của series tách tiếng あう thành ba tia: hai tách cà phê gặp nhau, hai mảnh ghép khớp nhau, và một đám mây giông trút xuống cây dù. Mỗi chữ được nhớ bằng âm Hán Việt quen tai: hội, hợp, tao (tao ngộ).",
     "moments": ["hook: tia sáng rọi nhầm, hai tách cà phê đang gặp nhau bị đám mây giông chụp lên khi Pô nói gặp bạn thành gặp nạn", "giữa: ba nhãn chữ xáo trộn đếm ngược; mỗi lần lật, chữ Hán hiện kèm âm Hán Việt hội / hợp / tao", "kết: ba tia gom lại thành thẻ tổng kết, langoo.org"],
     "different": "Một Âm Nhiều Chữ #2 dùng lại lăng kính của series nhưng dạy bằng âm Hán Việt (hội, hợp, tao) thay cho bộ thủ."},
    [
        sc(S, "hook", [beat("hook", "shock", "Viết sai một chữ, *gặp bạn thành gặp nạn* luôn!", cues=[c("beam_in", sfx="whoosh"), c("swap", "gặp nạn", "glitch_zap")], speed=1.06)],
           tint="midnight", lines=[{"t": "GẶP BẠN THÀNH"}, {"t": "GẶP NẠN?!", "accent": True}], items=ITEMS_AU, swapFrom=0, swapTo=2),
        sc(S, "ask", [beat("ask", "think", "Cả ba đều đọc là {ja}: gặp bạn, vừa size, gặp tai nạn, cậu đoán chữ nào đi với cái nào?", ja=ja("あう", "あう", 2), countdown=3,
                           cues=[c("chips_in", "gặp bạn")])], tint="midnight", items=ITEMS_AU),
        sc(S, "reveal", [
            beat("r1", "point", "Gặp người là chữ 会, Hán Việt là *hội* như hội họp: {ja}, nghĩa là gặp bạn.", tts="Gặp người là chữ hội như hội họp: {ja}, nghĩa là gặp bạn.",
                 ja=ja("ともだちにあう", "友だちに会う", 2), cues=[c("r1", sfx="jingle_reveal", vol=0.6), c("r1_rad", "hội", "sparkle", 0.6), c("r1_mean", "gặp bạn", "pop", 0.6)]),
            beat("r2", "cheer", "Vừa vặn là chữ 合, Hán Việt là *hợp*: {ja}, nghĩa là vừa size.", tts="Vừa vặn là chữ hợp: {ja}, nghĩa là vừa size.",
                 ja=ja("サイズがあう", "サイズが合う", 13), cues=[c("r2", sfx="correct", vol=0.6), c("r2_rad", "hợp", "sparkle", 0.6), c("r2_mean", "vừa size", "pop", 0.6)]),
            beat("r3", "panic", "Gặp chuyện xui là chữ 遭, Hán Việt là *tao* trong tao ngộ: {ja}, nghĩa là gặp tai nạn.",
                 tts="Gặp chuyện xui là chữ tao trong tao ngộ: {ja}, nghĩa là gặp tai nạn.",
                 ja=ja("じこにあう", "事故に遭う", 2), cues=[c("r3", sfx="v5_sub_boom", vol=0.55), c("r3_rad", "tao", "sparkle", 0.6), c("r3_mean", "gặp tai nạn", "pop", 0.6)]),
            beat("recap", "eureka", "Tóm lại nè: *hội* là gặp người, hợp là vừa vặn, tao là gặp chuyện xui.",
                 cues=[c("recap_all", sfx="ding_idea"), c("rc1", "hội là", "pop", 0.55), c("rc2", "hợp là", "pop", 0.55), c("rc3", "tao là", "pop", 0.55)]),
        ], tint="midnight", items=ITEMS_AU),
        sc(S, "outro", [beat("cta", "proud", "Cậu gõ {ja} vào ô tra trên *langoo.org* là ra đủ ba chữ, có cả âm Hán Việt luôn nha!", ja=ja("あう", "あう", 2), speed=1.06, cues=CTA_CUES)],
           tint="midnight", items=ITEMS_AU, title="あう = 3 CHỮ", teaser="TẬP SAU ▸ きく: 聞く, 聴く hay 効く?"),
    ],
    {"coverText": "GẶP BẠN THÀNH GẶP NẠN?! あう = 会う・合う・遭う",
     "caption": "Một Âm Nhiều Chữ #2: cùng đọc あう mà 3 chữ!\n\n• 会う (Hán Việt: hội) = gặp người → 友だちに会う = gặp bạn\n• 合う (Hán Việt: hợp) = vừa, hợp → サイズが合う = vừa size\n• 遭う (Hán Việt: tao, như tao ngộ) = gặp chuyện xui → 事故に遭う = gặp tai nạn\n\nGõ あう vào ô tra trên langoo.org là ra đủ 3 chữ kèm âm Hán Việt.",
     "hashtags": ["#motamnhieuchu", "#kanji", "#hanviet"] + TAGS,
     "pinnedComment": "Cậu đoán đúng mấy/3? Comment cho Pô nha!\n(Nói đủ hơn: 遭う là chữ nâng cao, hay viết bằng hiragana あう trong văn thường; dùng cho chuyện không mong muốn như 事故に遭う, 雨に遭う. Âm Hán Việt chỉ là mẹo nhớ nghĩa, không phải cách đọc tiếng Nhật.)"}))

# ───────────── 14 · ph10-yoiotoshi (27/12) ─────────────
S = "ph10_hourglass"
EPS.append(ep(
    "ph10-yoiotoshi", 14, "Chuyện Của Pô — よいお年を: chúc Tết sớm, cả phòng bật cười", "chuyen-cua-po", "po_ramen_lofi",
    {"jp": "良いお年を", "kana": "よいおとしを", "romaji": "yoi otoshi o", "meaning": "chúc năm mới tốt lành (nói trước Tết)"},
    {"idea": "Văn phòng Nhật ngày làm việc cuối năm, giữa phòng là một đồng hồ cát khổng lồ: cát còn chảy là năm cũ, chảy hết là sang năm mới. Câu chúc nào đúng hay sai tùy hạt cát đang ở nửa nào.",
     "moments": ["hook: Pô hô to あけましておめでとう, đồng hồ cát còn đầy nửa trên, cả phòng bật cười, đèn văn phòng nháy", "giữa: đồng hồ cát lật ngược để chỉ ranh giới mùng một; câu よいお年を hiện ở nửa trên, あけまして ở nửa dưới", "kết: hạt cát cuối cùng rơi xuống, Pô cúi chào; thẻ tổng kết + langoo.org"],
     "different": "Lần đầu dùng đồng hồ cát làm trục thời gian để dạy câu chúc theo mốc ngày."},
    [
        sc(S, "hook", [beat("hook", "shock", "Pô chúc Tết sớm, *cả phòng bật cười*!", tts="Mình chúc Tết sớm, cả phòng bật cười!", cues=[c("cheer", sfx="v5_pop_vote"), c("laugh", "cả phòng bật cười", "boing", 0.8)], speed=1.06)],
           tint="peach", lines=[{"t": "CHÚC TẾT SỚM,"}, {"t": "CẢ PHÒNG CƯỜI!", "accent": True}]),
        sc(S, "story", [
            beat("setup", "cheer", "Ngày làm việc cuối năm, lúc chào đồng nghiệp ra về, Pô hô thật to: {ja}",
                 tts="Ngày làm việc cuối năm, lúc chào đồng nghiệp ra về, mình hô thật to: {ja}", ja=ja("あけましておめでとうございます", "あけましておめでとうございます", 13), cues=[c("shout", "hô thật to", "v5_pop_vote")]),
            beat("wrong", "cry", "Ai dè câu này chỉ nói *từ mùng một Tết* trở đi, khi năm mới đã tới rồi.", cues=[c("flip_glass", "từ mùng một", "flip")]),
            beat("right", "point", "Trước Tết, lần cuối gặp nhau thì chúc {ja}, nghĩa là *chúc năm mới tốt lành*.", ja=ja("よいおとしを", "良いお年を", 2), cues=[c("right_card", "lần cuối gặp", "correct")]),
            beat("full", "bow", "Dạng đầy đủ là {ja}, nghĩa là *chúc cậu đón năm mới thật tốt lành*.", ja=ja("よいおとしをおむかえください", "良いお年をお迎えください", 13), cues=[c("full_card", "Dạng đầy đủ", "flip")]),
            beat("tip", "eureka", "Mẹo nè: cát *còn chảy* là năm cũ thì chúc よいお年を, chảy hết sang năm mới mới nói あけまして.",
                 tts="Mẹo nè: cát còn chảy là năm cũ thì chúc yo i o to shi o, chảy hết sang năm mới mới nói a ke ma shi te.", cues=[c("sand", "còn chảy", "sparkle"), c("newyear", "sang năm mới", "jingle_reveal", 0.6)]),
        ], tint="peach"),
        sc(S, "outro", [beat("cta", "proud", "Pô lưu hai câu chúc này trên *langoo.org* rồi, cậu lưu theo để chúc cho đúng lúc nha!",
                             tts="Mình lưu hai câu chúc này trên langoo.org rồi, cậu lưu theo để chúc cho đúng lúc nha!", speed=1.06, cues=CTA_CUES)]),
    ],
    {"coverText": "CHÚC TẾT SỚM, CẢ PHÒNG CƯỜI! 良いお年を",
     "caption": "Chào đồng nghiệp ngày cuối năm, Pô hô あけましておめでとう… và cả phòng bật cười.\n\n• Trước Tết, lần cuối gặp nhau: 良いお年を (よいおとしを) = Chúc năm mới tốt lành\n• Đầy đủ, lịch sự: 良いお年をお迎えください\n• Từ mùng 1 trở đi: あけましておめでとうございます\n\nTuần này nhớ chúc 良いお年を nha! Lưu hai câu này trên langoo.org.",
     "hashtags": ["#chuyencuapo", "#tetonhat", "#yoiotoshio"] + TAGS,
     "pinnedComment": "Cậu chúc Tết bạn Nhật bằng câu nào? Kể Pô nghe!\n(Nói đủ hơn: 良いお年を là dạng rút gọn của 良いお年をお迎えください, dùng khi chia tay ai đó trước năm mới, thường từ giữa tháng 12. あけましておめでとうございます chỉ nói khi năm mới đã sang, thường trong mấy ngày đầu tháng 1. Nhà có tang thì người Nhật tránh câu chúc mừng năm mới.)"}))

# ───────────── 15 · bo05-tam (28/12) ─────────────
S = "bo05_pulse"
EPS.append(ep(
    "bo05-tam", 15, "Nhìn Bộ Đoán Chữ #2 — 忄 trái tim: 情・性・快・慣・忙", "nhin-bo-doan-chu", "po_sneaky_cat",
    {"jp": "忄（りっしんべん）", "kana": "りっしんべん", "romaji": "risshinben", "meaning": "bộ tâm đứng (trái tim)"},
    {"idea": "Một màn hình máy đo nhịp tim cũ ánh xanh lục: đường nhịp tim chạy ngang, nhảy vọt lên một cái thành nét sổ của 忄, hai chấm hai bên là hai nhịp đập. Mỗi chữ hiện ra trên màn hình kèm âm Hán Việt; chữ 忙 kết bằng đường nhịp tim chạy thẳng tắp, tim mất tiêu.",
     "moments": ["hook: đường nhịp tim đập thành 忄, ghép với 亡 thành 忙 rồi đường kẻ chạy thẳng tắp bíp dài khi Pô nói tim bị mất", "giữa: năm chữ trên màn hình, đếm ngược 3 giây; mỗi chữ hiện âm Hán Việt tình, tính, khoái, quán, mang", "kết: màn hình tổng kết năm chữ, nhịp tim đập lại đều, langoo.org"],
     "different": "Nhìn Bộ Đoán Chữ #2: lần đầu dạy chữ bằng âm Hán Việt kèm bộ thủ, và dùng màn hình nhịp tim làm bảng chữ."},
    [
        sc(S, "hook", [beat("hook", "shock", "Chữ 忙 nghĩa là bận, mà nhìn kỹ là *tim bị mất*!", tts="Chữ này nghĩa là bận, mà nhìn kỹ là tim bị mất!",
                            cues=[c("beat", sfx="heartbeat", vol=0.7), c("flatline", "tim bị mất", "scan_beep", 0.7)], speed=1.06)],
           tint="midnight", lines=[{"t": "BẬN ="}, {"t": "TIM BỊ MẤT?!", "accent": True}]),
        sc(S, "ask", [
            beat("name", "point", "Bộ này tên là {ja}, trái tim đứng một bên, chữ nào có nó thường dính tới *cảm xúc*.", ja=ja("りっしんべん", "りっしんべん", 2), cues=[c("name_glow", "trái tim", "heartbeat", 0.6)]),
            beat("ask", "think", "Năm chữ này đều có trái tim, cậu đoán nghĩa từng chữ trong ba giây nha!", countdown=3, cues=[c("grid_in", "Năm chữ", "whoosh", 0.6)]),
        ], tint="midnight"),
        sc(S, "reveal", [
            beat("k1", "point", "Chữ đầu là 情, Hán Việt là *tình*, như trong {ja}, nghĩa là cảm xúc.", tts="Chữ đầu là chữ tình, như trong {ja}, nghĩa là cảm xúc.", ja=ja("かんじょう", "感情", 2), cues=[c("w1", "tình", "scan_beep", 0.5)], pace="tight"),
            beat("k2", "point", "Chữ thứ hai là 性, Hán Việt là *tính*, như {ja}, nghĩa là tính cách.", tts="Chữ thứ hai là chữ tính, như {ja}, nghĩa là tính cách.", ja=ja("せいかく", "性格", 13), cues=[c("w2", "tính", "scan_beep", 0.5)], pace="tight"),
            beat("k3", "cheer", "Chữ thứ ba là 快, Hán Việt là *khoái*, như {ja}, nghĩa là dễ chịu.", tts="Chữ thứ ba là chữ khoái, như {ja}, nghĩa là dễ chịu.", ja=ja("かいてき", "快適", 2), cues=[c("w3", "khoái", "scan_beep", 0.5)], pace="tight"),
            beat("k4", "point", "Chữ thứ tư là 慣, Hán Việt là *quán* như tập quán, {ja} nghĩa là quen.", tts="Chữ thứ tư là chữ quán như tập quán, {ja} nghĩa là quen.", ja=ja("なれる", "慣れる", 13), cues=[c("w4", "quán", "scan_beep", 0.5)], pace="tight"),
            beat("k5", "panic", "Còn chữ cuối là 忙, Hán Việt là *mang*, trong {ja}, nghĩa là bận.", tts="Còn chữ cuối là chữ mang, trong {ja}, nghĩa là bận.", ja=ja("いそがしい", "忙しい", 2), cues=[c("w5", "mang", "scan_beep", 0.5)]),
            beat("tip", "eureka", "Mẹo nhớ: trái tim cộng chữ 亡 là mất, bận quá thì *mất cả tâm trí*.", tts="Mẹo nhớ: trái tim cộng chữ vong là mất, bận quá thì mất cả tâm trí.", cues=[c("lose", "mất cả tâm trí", "scan_beep", 0.7)]),
        ], tint="midnight"),
        sc(S, "outro", [beat("cta", "proud", "Gặp chữ lạ, cậu cứ vẽ tay vào ô tra trên *langoo.org*, xem âm Hán Việt và nó ghép từ bộ nào nha!", speed=1.06, cues=CTA_CUES)],
           tint="midnight", teaser="TẬP SAU ▸ 扌 bàn tay: 5 chữ hành động"),
    ],
    {"coverText": "BẬN = TIM BỊ MẤT?! 忄",
     "caption": "Nhìn Bộ Đoán Chữ #2: 忄 (りっしんべん) = trái tim đứng\nChữ có bộ này thường dính tới cảm xúc:\n\n• 情 (tình) → 感情 = cảm xúc\n• 性 (tính) → 性格 = tính cách\n• 快 (khoái) → 快適 = dễ chịu\n• 慣 (quán) → 慣れる = quen\n• 忙 (mang) → 忙しい = bận\n\nMẹo: 忙 = 忄 + 亡 (mất) → bận đến mất cả tâm trí. Vẽ tay chữ lạ vào ô tra trên langoo.org để xem âm Hán Việt và bộ thủ.",
     "hashtags": ["#nhinbodoanchu", "#kanji", "#hanviet"] + TAGS,
     "pinnedComment": "Cậu đoán đúng mấy/5? Comment điểm cho Pô nha!\n(Nói đủ hơn: 忄 là dạng đứng của 心 (tâm). Mẹo 忙 = tim + mất là cách nhớ phổ biến, còn về nguồn gốc thì 亡 ở đây chủ yếu gợi âm đọc. Âm Hán Việt giúp nhớ nghĩa, không phải cách đọc tiếng Nhật.)"}))

# ───────────── 16 · ph03-kidoku-suru (29/12) ─────────────
S = "ph03_observatory"
EPS.append(ep(
    "ph03-kidoku-suru", 16, "Chuyện Của Pô — 既読スルー: đã xem rồi im luôn", "chuyen-cua-po", "po_sneaky_cat",
    {"jp": "既読スルー", "kana": "きどくスルー", "romaji": "kidoku surū", "meaning": "đã đọc rồi bơ"},
    {"idea": "Một đài quan sát thiên văn nhỏ ban đêm: Pô ngồi bên kính viễn vọng ngóng tin nhắn như ngóng sao. Mỗi ngôi sao lóe lên là một chữ 既読, rồi tắt ngấm vì không ai trả lời.",
     "moments": ["hook: điện thoại hiện tin nhắn của Pô kèm chữ 既読 nhỏ xíu, rồi lịch đếm ngày lật 1, 2, 3 trong khi Pô ôm kính viễn vọng", "giữa: chữ 既読 bay lên trời thành ngôi sao rồi tắt; 未読スルー là ngôi sao còn chưa kịp sáng", "kết: bình minh, điện thoại rung ごめん、寝てた; thẻ tổng kết + langoo.org"],
     "different": "Lần đầu dùng đài thiên văn: tin nhắn chờ đợi được vẽ thành sao lóe rồi tắt, không phải khung chat quen thuộc."},
    [
        sc(S, "hook", [beat("hook", "phone", "Bạn Nhật *đã xem rồi im luôn*, ba hôm chưa trả lời!", cues=[c("seen", sfx="msg_pop"), c("days", "im luôn", "clock_fast", 0.6)], speed=1.06)],
           tint="midnight", lines=[{"t": "ĐÃ XEM RỒI"}, {"t": "IM LUÔN!", "accent": True}]),
        sc(S, "story", [
            beat("kidoku", "point", "Trên LINE, chữ nhỏ hiện cạnh tin nhắn là {ja}, nghĩa là *đã đọc*.", ja=ja("きどく", "既読", 2), cues=[c("star1", "chữ nhỏ", "sparkle")]),
            beat("suru", "cry", "Đọc rồi mà không trả lời thì gọi là {ja}, nghĩa là *đã đọc rồi bơ*.", ja=ja("きどくスルー", "既読スルー", 13), cues=[c("star_out", "không trả lời", "jingle_que", 0.6)]),
            beat("midoku", "angry", "Tệ hơn nữa là {ja}, *chưa thèm đọc* đã lờ luôn.", ja=ja("みどくスルー", "未読スルー", 2), cues=[c("dark_star", "chưa thèm đọc", "buzzer_wrong", 0.5)]),
            beat("watch", "sleepy", "Pô ngồi canh kính viễn vọng cả đêm, sao nào lóe lên cũng tưởng là *tin nhắn tới*.",
                 tts="Mình ngồi canh kính viễn vọng cả đêm, sao nào lóe lên cũng tưởng là tin nhắn tới.", cues=[c("shoot", "lóe lên", "sparkle")]),
            beat("reply", "cheer", "Sáng ra bạn ấy nhắn: {ja}, nghĩa là *xin lỗi, tớ ngủ quên*.", ja=ja("ごめん、ねてた", "ごめん、寝てた", 2), cues=[c("dawn", "Sáng ra", "msg_pop"), c("reply_mean", "xin lỗi", "pop", 0.6)]),
        ], tint="midnight"),
        sc(S, "outro", [beat("cta", "proud", "Pô lưu ba từ này trên *langoo.org* rồi, cậu vào lưu theo, và đừng bơ tin nhắn ai nha!",
                             tts="Mình lưu ba từ này trên langoo.org rồi, cậu vào lưu theo, và đừng bơ tin nhắn ai nha!", speed=1.06, cues=CTA_CUES)], tint="midnight"),
    ],
    {"coverText": "ĐÃ XEM RỒI IM LUÔN! 既読スルー",
     "caption": "Nhắn bạn Nhật, hiện chữ 既読… rồi im lặng.\n\n• 既読 (きどく) = đã đọc (chữ hiện cạnh tin nhắn LINE)\n• 既読スルー = đã đọc rồi bơ\n• 未読スルー (みどくスルー) = chưa đọc đã lờ\n• ごめん、寝てた = Xin lỗi, tớ ngủ quên\n\nCậu từng bị 既読スルー chưa? Lưu ba từ này trên langoo.org nha.",
     "hashtags": ["#chuyencuapo", "#tulongtiengnhat", "#line"] + TAGS,
     "pinnedComment": "Cậu từng bị 既読スルー bao lâu? Kể Pô nghe!\n(Nói đủ hơn: スルー mượn từ through trong tiếng Anh, nghĩa là lờ đi. Hai từ này là văn nói, hay viết tắt là 既スル. Ở Nhật nhiều người không trả lời ngay cũng là chuyện bình thường, đừng buồn quá nha.)"}))

# ───────────── 18 · ph06-ikezu (31/12) ─────────────
S = "ph06_kyoto"
EPS.append(ep(
    "ph06-ikezu", 18, "Chuyện Của Pô — いけず: hàng xóm Kyoto khen hát hay, hóa ra chê ồn", "chuyen-cua-po", "po_sakura_cafe",
    {"jp": "いけず", "kana": "いけず", "romaji": "ikezu", "meaning": "nói khéo mà ý chê (kiểu Kyoto)"},
    {"idea": "Phố nhà gỗ Kyoto lúc chạng vạng. Mỗi câu khen của cô hàng xóm hiện trên một tấm thiệp washi, chữ in màu xanh; Pô đưa chiếc kính lúp tròng đỏ qua là chữ xanh biến mất, lộ ra nghĩa thật in màu đỏ.",
     "moments": ["hook: Pô ôm micro hát, tấm thiệp khen hát hay ghê bay tới, kính đỏ quét qua lộ chữ ỒN QUÁ", "giữa: câu ぶぶ漬けでもどうどす trên thiệp, kính đỏ lộ VỀ ĐI THÔI; một dải băng nhắc đây chỉ là kiểu nói đùa nổi tiếng", "kết: Pô cúi chào そろそろ失礼します, thẻ tổng kết + langoo.org"],
     "different": "Lần đầu dùng hiệu ứng kính giải mã lọc màu: cùng một tấm thiệp, hai lớp nghĩa."},
    [
        sc(S, "hook", [beat("hook", "sing", "Cô hàng xóm Kyoto khen Pô hát hay, *hóa ra là chê ồn*!", tts="Cô hàng xóm Kyoto khen mình hát hay, hóa ra là chê ồn!",
                            cues=[c("song", sfx="v5_pop_vote", vol=0.6), c("decode", "chê ồn", "glitch_zap")], speed=1.06)],
           tint="peach", lines=[{"t": "KHEN HÁT HAY,"}, {"t": "HÓA RA CHÊ ỒN!", "accent": True}]),
        sc(S, "story", [
            beat("praise", "sing", "Pô ở trọ Kyoto, tối nào cũng hát, thì cô hàng xóm cười tươi: {ja}", tts="Mình ở trọ Kyoto, tối nào cũng hát, thì cô hàng xóm cười tươi: {ja}",
                 ja=ja("おじょうずにならはったなあ", "お上手にならはったなあ", 2), cues=[c("card1", "cười tươi", "page_turn")]),
            beat("lens1", "shock", "Dịch sát là *cậu giỏi lên nhiều ghê*, nhưng soi kính đỏ thì nghĩa thật là: ồn quá đó.", cues=[c("lens_go", "soi kính đỏ", "scan_beep"), c("real1", "ồn quá", "slap", 0.8)]),
            beat("bubu", "think", "Nổi tiếng nhất là câu {ja}, mời ăn cơm chan trà, mà ý là *về đi thôi*.", ja=ja("ぶぶづけでもどうどす", "ぶぶ漬けでもどうどす", 2), cues=[c("card2", "Nổi tiếng nhất", "page_turn"), c("real2", "về đi thôi", "slap", 0.8)]),
            beat("caveat", "bow", "Nhưng đây là *kiểu nói đùa nổi tiếng* thôi, không phải người Kyoto nào cũng vậy nha.", cues=[c("ribbon", "kiểu nói đùa", "tick_wood")]),
            beat("answer", "point", "Hiểu ý rồi thì cứ lễ phép đáp {ja}, nghĩa là *tớ xin phép về đây*.", ja=ja("そろそろしつれいします", "そろそろ失礼します", 13), cues=[c("answer_card", "lễ phép", "correct")]),
        ], tint="peach"),
        sc(S, "outro", [beat("cta", "proud", "Pô lưu mấy câu này trên *langoo.org* rồi, cậu lưu theo để đi Kyoto đỡ bị quê nha!",
                             tts="Mình lưu mấy câu này trên langoo.org rồi, cậu lưu theo để đi Kyoto đỡ bị quê nha!", speed=1.06, cues=CTA_CUES)]),
    ],
    {"coverText": "KHEN HÁT HAY, HÓA RA CHÊ ỒN! いけず",
     "caption": "Kiểu khen mà chê nổi tiếng ở Kyoto (いけず):\n\n• お上手にならはったなあ = Cậu giỏi lên nhiều ghê → ý: ồn quá đó\n• ぶぶ漬けでもどうどす = Ăn chút cơm chan trà nhé → ý: về đi thôi\n• Hiểu ý thì đáp: そろそろ失礼します = Tớ xin phép về đây\n\nĐây là kiểu nói đùa nổi tiếng, không phải người Kyoto nào cũng vậy nha! Lưu mấy câu này trên langoo.org.",
     "hashtags": ["#chuyencuapo", "#kyoto", "#ikezu"] + TAGS,
     "pinnedComment": "Quê cậu có kiểu khen mà chê không? Kể Pô nghe!\n(Nói đủ hơn: いけず là khuôn mẫu nổi tiếng hay được đem ra đùa về người Kyoto. Câu ぶぶ漬けでもどうどす nhiều người coi là truyền thuyết, ngoài đời gần như không ai nói. ならはった, どうどす là giọng Kyoto; tiếng Nhật chuẩn là お上手になりましたね, ぶぶ漬けでもいかがですか.)"}))

# ───────────── 19 · jl05-kureru (1/1) ─────────────
S = "jl05_gift"
EPS.append(ep(
    "jl05-kureru", 19, "Bẫy Đề JLPT #3 — 友だちが私にプレゼントを（　）: あげました hay くれました?", "bay-de-jlpt", "po_quiz_tick",
    {"jp": "あげる・くれる・もらう", "kana": "あげる・くれる・もらう", "romaji": "ageru · kureru · morau", "meaning": "cho (người khác) · cho (mình) · nhận"},
    {"idea": "Tờ đề N4 trên bàn học, và một hộp quà đỏ bay qua bay lại giữa Pô và bạn: mũi tên quà bay về phía Pô là くれる, bay ra khỏi Pô là あげる, Pô ôm quà vào lòng là もらう. Kết bằng phong bao lì xì năm mới vì tập này lên sóng đúng mùng một.",
     "moments": ["hook: hộp quà bay vèo về phía Pô, ô あげました bị gạch đỏ và đóng dấu −1 ĐIỂM", "giữa: ba mũi tên quà theo ba hướng; phong bao お年玉 bay tới khi Pô đọc câu おばあちゃんがお年玉をくれた", "kết: thẻ ghi nhớ ba hướng mũi tên + langoo.org"],
     "different": "Bẫy Đề #3: lần đầu dạy ngữ pháp cho/nhận bằng hướng bay của món quà, và gắn với ngày đăng là mùng một Tết."},
    [
        sc(S, "hook", [beat("hook", "shock", "*Chọn あげる là mất điểm*: bạn tặng quà cho mình thì dùng gì?", tts="Chọn a gê rư là mất điểm: bạn tặng quà cho mình thì dùng gì?",
                            cues=[c("gift_fly", sfx="swish_fast"), c("minus_point", "mất điểm", "buzzer_wrong")], speed=1.06)],
           lines=[{"t": "BẠN TẶNG MÌNH:"}, {"t": "DÙNG GÌ?", "accent": True}]),
        sc(S, "ask", [beat("ask", "think", "Đề cho câu: bạn tặng quà cho tôi, chọn あげました hay くれました? Ba giây nha!",
                           tts="Đề cho câu: bạn tặng quà cho tôi, chọn a gê ma shi ta hay cư rê ma shi ta? Ba giây nha!", countdown=3, cues=[c("opts", "chọn")])]),
        sc(S, "reveal", [
            beat("reveal", "point", "Đáp án là {ja}, vì món quà đi *về phía mình*.", ja=ja("ともだちがわたしにプレゼントをくれました", "友だちが私にプレゼントをくれました", 2),
                 cues=[c("fill", sfx="correct", vol=0.75, musicBreak=True), c("toward", "về phía mình", "whoosh", 0.6)]),
            beat("rule", "eureka", "Người khác cho mình thì くれる, còn mình cho người khác thì *あげる*.", tts="Người khác cho mình thì cư rê rư, còn mình cho người khác thì a gê rư.",
                 cues=[c("arrow_in", "cho mình", "whoosh", 0.6), c("arrow_out", "cho người khác", "whoosh", 0.6)]),
            beat("morau", "proud", "Còn mình nhận thì dùng もらう: {ja}, nghĩa là *mình nhận quà từ bạn*.", tts="Còn mình nhận thì dùng mô ra u: {ja}, nghĩa là mình nhận quà từ bạn.",
                 ja=ja("わたしはともだちにプレゼントをもらいました", "私は友だちにプレゼントをもらいました", 13), cues=[c("hug", "mình nhận", "pop")]),
            beat("otoshidama", "cheer", "Hôm nay mùng một, nhớ câu này nha: {ja}, nghĩa là *bà cho tớ tiền lì xì*.", ja=ja("おばあちゃんがおとしだまをくれた", "おばあちゃんがお年玉をくれた", 2),
                 cues=[c("pochi", "mùng một", "sparkle"), c("pochi_mean", "bà cho tớ", "pop", 0.6)]),
        ]),
        sc(S, "outro", [beat("cta", "proud", "Dạng câu này có trong đề N4, cậu vào *langoo.org*, mục Luyện thi, làm thêm vài câu nha!",
                             tts="Dạng câu này có trong đề en bốn, cậu vào langoo.org, mục Luyện thi, làm thêm vài câu nha!", speed=1.06, cues=CTA_CUES)]),
    ],
    {"coverText": "BẠN TẶNG MÌNH: DÙNG GÌ? あげる・くれる",
     "caption": "Bẫy Đề JLPT #3: 友だちが私にプレゼントを（　）。あげました hay くれました?\n\nĐáp án: くれました — quà đi về phía mình.\n\n• くれる = người khác cho mình\n• あげる = mình cho người khác\n• もらう = mình nhận: 私は友だちにプレゼントをもらいました\n\nMùng 1 Tết: おばあちゃんがお年玉をくれた = Bà cho tớ tiền lì xì!\nLàm thêm dạng câu này trong đề N4 ở mục Luyện thi trên langoo.org.",
     "hashtags": ["#baydejlpt", "#jlptn4", "#otoshidama"] + TAGS,
     "pinnedComment": "Năm mới cậu được ai くれる lì xì chưa? Comment cho Pô biết nha!\n(Nói đủ hơn: くれる cũng dùng khi người khác cho người nhà/nhóm của mình (妹にくれた). Với người trên dùng くださる, いただく; với người dưới hay động vật có thể dùng やる. Đề N4 hay bẫy đúng chỗ hướng của món quà này.)"}))

# ───────────── 20 · ph09-oshi (2/1) ─────────────
S = "ph09_concert"
EPS.append(ep(
    "ph09-oshi", 20, "Chuyện Của Pô — 推し: Pô đu idol, mà idol là… cái bánh cá", "chuyen-cua-po", "po_comedy_bounce",
    {"jp": "推し・推し活・尊い", "kana": "おし・おしかつ・とうとい", "romaji": "oshi · oshikatsu · tōtoi", "meaning": "người mình mê nhất · đu idol · quá đỉnh"},
    {"idea": "Một khán đài concert rực đèn: hàng nghìn que đèn sáng trong bóng tối, Pô giơ quạt cổ vũ uchiwa. Đèn sân khấu bật lên, và ngôi sao đứng giữa sân khấu là… một cái bánh cá taiyaki vàng ruộm.",
     "moments": ["hook: đèn sân khấu quét chéo, Pô vung quạt cổ vũ, màn mở ra là chiếc taiyaki tỏa sáng giữa sân khấu", "giữa: chữ 推し, 推し活 hiện trên màn hình lớn; mỗi lần Pô cắn bánh là pháo giấy nổ và chữ 尊い đập xuống", "kết: ví tiền rỗng nhưng Pô vẫn giơ quạt; thẻ tổng kết + langoo.org"],
     "different": "Lần đầu dựng sân khấu concert; nhân vật thần tượng là đồ ăn, đúng chất Pô ham ăn."},
    [
        sc(S, "hook", [beat("hook", "cheer", "Pô đu idol hết tiền, mà idol là *cái bánh cá*!", tts="Mình đu idol hết tiền, mà idol là cái bánh cá!",
                            cues=[c("spot", sfx="drumroll_hit", vol=0.6), c("reveal_star", "cái bánh cá", "vine_boom", 0.6)], speed=1.06)],
           tint="midnight", lines=[{"t": "PÔ ĐU IDOL"}, {"t": "LÀ CÁI BÁNH CÁ!", "accent": True}]),
        sc(S, "story", [
            beat("oshi", "point", "Người mình mê nhất, muốn ủng hộ hết mình, tiếng Nhật gọi là {ja}.", ja=ja("おし", "推し", 2), cues=[c("oshi_card", "mê nhất", "sparkle")]),
            beat("katsu", "sing", "Đi xem, mua đồ, cổ vũ cho người đó thì gọi là {ja}, kiểu *đu idol*.", ja=ja("おしかつ", "推し活", 13), cues=[c("wave_fans", "cổ vũ", "v5_pop_vote")]),
            beat("taiyaki", "eat", "Còn 推し của Pô là cái bánh cá nướng {ja} ở tiệm đầu ngõ.", tts="Còn ô shi của mình là cái bánh cá nướng {ja} ở tiệm đầu ngõ.",
                 ja=ja("たいやき", "たい焼き", 2), cues=[c("star_close", "bánh cá nướng", "sparkle")]),
            beat("toutoi", "cry", "Mỗi lần cắn một miếng, Pô lại thốt lên {ja}, nghĩa là *quá đỉnh, xúc động muốn khóc*.",
                 tts="Mỗi lần cắn một miếng, mình lại thốt lên {ja}, nghĩa là quá đỉnh, xúc động muốn khóc.", ja=ja("とうとい", "尊い", 2), cues=[c("bite", "cắn một miếng", "crunch_bite"), c("toutoi_stamp", "quá đỉnh", "confetti_pop")]),
            beat("payoff", "smug", "Hết tiền thì hết tiền, Pô vẫn giơ quạt cổ vũ *bánh cá* tới cùng.", tts="Hết tiền thì hết tiền, mình vẫn giơ quạt cổ vũ bánh cá tới cùng.",
                 cues=[c("wallet", "Hết tiền", "sad_trombone", 0.5), c("fan_up", "giơ quạt", "v5_pop_vote")]),
        ], tint="midnight"),
        sc(S, "outro", [beat("cta", "proud", "Cậu vào *langoo.org* lưu ba từ này, rồi comment 推し của cậu là ai nha!",
                             tts="Cậu vào langoo.org lưu ba từ này, rồi comment ô shi của cậu là ai nha!", speed=1.06, cues=CTA_CUES)], tint="midnight"),
    ],
    {"coverText": "PÔ ĐU IDOL LÀ CÁI BÁNH CÁ! 推し",
     "caption": "Pô cũng có 推し… là một cái bánh cá nướng!\n\n• 推し (おし) = người/thứ mình mê nhất, muốn ủng hộ hết mình\n• 推し活 (おしかつ) = đu idol: đi xem, mua đồ, cổ vũ\n• 尊い (とうとい) = quá đỉnh, xúc động muốn khóc (khi nói về 推し)\n• たい焼き = bánh cá nướng nhân đậu đỏ\n\n推し của cậu là ai? Comment đi! Lưu ba từ này trên langoo.org nha.",
     "hashtags": ["#chuyencuapo", "#oshi", "#tulongtiengnhat"] + TAGS,
     "pinnedComment": "推し của cậu là ai? Comment liền cho Pô biết!\n(Nói đủ hơn: 推し đến từ động từ 推す (đề cử, ủng hộ). 尊い nghĩa gốc là cao quý, đáng kính; giới hâm mộ dùng như tiếng lóng khi quá xúc động vì thần tượng. Trong văn trang trọng 尊い vẫn giữ nghĩa gốc nha.)"}))

for d in EPS:
    os.makedirs(f"episodes/{d['id']}", exist_ok=True)
    json.dump(d, open(f"episodes/{d['id']}/script.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print(len(EPS))
