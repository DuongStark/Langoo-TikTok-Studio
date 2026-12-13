"""Thế giới riêng của từng tập Cún Lu: nền vẽ + đạo cụ phản ứng theo lời (set lu_toeic, q.bg / q.props / q.fx).
Toạ độ px trên khung 1080×1920. when: '@phase' | tên cue | id nhịp. Ảnh đạo cụ ở public/episodes/lu-toeic/art/t/<img>.png.
Vùng an toàn: thẻ câu hỏi P5 / từ vựng ở y 250–900, Lu góc trái dưới, phụ đề y 1400–1590, chừa mép phải dưới cho nút TikTok."""

A = "episodes/lu-toeic/art/"


def P(img, x, y, w, when=None, motion="pop", idle="float", **kw):
    d = {"img": img, "x": x, "y": y, "w": w, "motion": motion, "idle": idle}
    if when:
        d["when"] = when
    d.update(kw)
    return d


SCENE = {
    "lu01-highly": {"bg": A + "bg_lu01.png",
                    "props": [P("mg_gauge", 640, 930, 330, idle="none"), P("prop_report", 560, 1210, 360, "trap", "drop", "shake", rot=-8)],
                    "needle": {"x": 805, "y": 1110, "len": 120, "from": -70, "to": 62, "at": "reveal"}},
    "lu02-copy-trap": {"bg": A + "bg_lu02.png",
                       "props": [P("prop_phone", 770, 190, 270, idle="ring"), P("prop_copies", 520, 1120, 460, "trap", "fly", "float", front=True)]},
    "lu03-wearing": {"bg": A + "bg_test.png",
                     "props": [P("prop_magnifier", 415, 292, 300, "mark", "slideR", "none", front=True), P("prop_glasses", 800, 150, 230, "trap", "pop", "swing", front=True)]},
    "lu04-affect": {"bg": A + "bg_lu04.png",
                    "props": [P("prop_rulebook", 790, 1110, 220, None, "pop", "none", rot=6), P("prop_chart", 560, 1150, 260, "reveal", "rise", "shake")]},
    "lu05-despite": {"bg": A + "bg_lu05.png", "fx": ["rain"],
                     "props": [P("prop_umbrella", 640, 1000, 380, "reveal", "pop", "swing")]},
    "lu06-am-cuoi": {"bg": A + "bg_lu06.png",
                     "props": [P("prop_rice", 640, 960, 330, "w0", "drop", "float", until="w1"), P("mg_arrow_up", 680, 930, 260, "w1", "rise", "float", until="w2"),
                               P("prop_check", 660, 960, 300, "w2", "pop", "swing", until="repeat")]},
    "lu07-where-when": {"bg": A + "bg_lu07.png",
                        "props": [P("prop_phone", 770, 190, 270, idle="ring"), P("prop_clock", 640, 1120, 300, "rule", "pop", "swing"),
                                  P("prop_door", 380, 1080, 230, "trap", "slideR", "none", until="@outro")]},
    "lu08-stacked": {"bg": A + "bg_test.png",
                     "props": [P("prop_magnifier", 760, 492, 300, "mark", "slideR", "none", front=True)]},
    "lu09-by-until": {"bg": A + "bg_lu09.png",
                      "props": [P("prop_alarm", 760, 950, 260, idle="ring"), P("prop_calendar", 520, 1060, 260, "rule", "drop", "shake", label="FRIDAY", labelY=42)]},
    "lu10-personnel": {"bg": A + "bg_lu10.png",
                       "props": [P("prop_cv", 620, 1110, 330, None, "slideR", "float", rot=-6), P("prop_badges", 360, 1180, 300, "note", "pop", "swing")]},
    "lu11-ask-tom": {"bg": A + "bg_lu11.png",
                     "props": [P("prop_phone", 770, 190, 270, idle="ring"), P("mg_coins", 620, 1160, 340, "trap", "drop", "shake"),
                               P("mg_folder", 420, 1150, 220, "rule", "pop", "none")]},
    "lu12-trong-am": {"bg": A + "bg_lu12.png",
                      "props": [P("prop_bell", 660, 980, 300, "w0", "drop", "shake", until="w1"), P("prop_ticket", 600, 1000, 400, "w1", "slideR", "float", until="w2"),
                                P("mg_sprout", 680, 940, 280, "w2", "rise", "swing", until="repeat")]},
    "lu13-rose": {"bg": A + "bg_lu13.png",
                  "props": [P("mg_chart_up", 600, 1020, 400, "reveal", "rise", "float"), P("prop_pricetag", 420, 1180, 240, "ra", "pop", "swing")]},
    "lu14-laptop": {"bg": A + "bg_test.png",
                    "props": [P("prop_magnifier", 415, 672, 300, "mark", "slideR", "none", front=True), P("prop_mug", 830, 150, 200, "rule2", "pop", "float", front=True)]},
    "lu15-why-dont-you": {"bg": A + "bg_lu15.png",
                          "props": [P("prop_phone", 770, 190, 270, idle="ring"), P("mg_lunch", 560, 1130, 420, "reveal", "slideR", "float")]},
    "lu16-since": {"bg": A + "bg_lu16.png",
                   "props": [P("prop_cake", 640, 1060, 340, None, "pop", "float"), P("prop_calendar", 420, 1050, 240, "rule", "drop", "shake", label="2019", labelY=42)]},
    "lu17-advice": {"bg": A + "bg_lu17.png",
                    "props": [P("prop_tea", 680, 1130, 300, None, "pop", "float"), P("prop_bulb", 700, 900, 220, "c", "pop", "swing")]},
    "lu18-next-to": {"bg": A + "bg_test.png",
                     "props": [P("prop_magnifier", 675, 425, 300, "mark", "slideR", "none", front=True), P("mg_wateringcan", 820, 150, 220, "c", "pop", "shake", front=True)]},
    "lu19-ed": {"bg": A + "bg_lu19.png",
                "props": [P("prop_briefcase", 660, 980, 320, "w0", "drop", "shake", until="w1"), P("prop_gamepad", 650, 1000, 340, "w1", "pop", "swing", until="w2"),
                          P("prop_gift", 680, 960, 300, "w2", "rise", "float", until="repeat")]},
    "lu20-attend": {"bg": A + "bg_lu20.png",
                    "props": [P("prop_lanyard", 700, 1080, 260, None, "pop", "swing"), P("prop_clipboard", 470, 1060, 250, "to", "slideR", "float")]},
}
