#!/usr/bin/env python3
"""
Langoo × Pô — Studio v4 ("Nhật ký Pô")

Một kịch bản (episodes/<id>/script.json) -> một video, không canh tay mốc thời gian nào.

  studio lint   <id>   kiểm kịch bản theo studio.config.json (ước lượng thời lượng)
  studio voice  <id>   tạo clip giọng còn thiếu (VieNeu trên máy; SaydiVoice thì ghi voice/todo.json)
  studio build  <id>   lấy giọng Nhật VOICEVOX, ghép giọng Pô, trộn audio, sinh timeline.json
  studio verify <id>   nghe lại bằng Whisper: giọng Việt khớp kịch bản, tên miền, giọng Nhật khớp kana, loudness
  studio render <id>   Remotion -> out/<id>/<id>.mp4
  studio qa     <id>   đo video đã render: nhịp đổi hình, khung đen, màn hình trống + contact sheet
  studio post   <id>   sinh out/<id>/post.md (caption, hashtag, comment ghim, credit bắt buộc)
  studio all    <id>   chạy cả 7 bước, dừng ngay khi có lỗi
  studio plan          lịch đăng: mỗi ngày cần 2 tập nào, đã có gì, thiếu gì
  studio media <id> <tên> "<từ khoá>" [--pick N]   tìm ảnh giấy phép tự do, xem ứng viên, cài ảnh số N

Mọi con số nằm ở studio.config.json. Chạy qua wrapper `scripts/studio` (tự chọn đúng Python).
"""
import argparse
import difflib
import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
import time
import unicodedata
import urllib.parse
import urllib.request
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
CFG = json.loads((ROOT / "studio.config.json").read_text(encoding="utf-8"))
if os.environ.get("LANGOO_VOICE"):  # thử giọng phụ cho riêng lần chạy này (studio.config.json → voices)
    _alt = os.environ["LANGOO_VOICE"]
    if _alt not in CFG.get("voices", {}):
        sys.exit(f"LANGOO_VOICE={_alt} không có trong studio.config.json → voices")
    CFG["voice"] = {**CFG["voice"], **CFG["voices"][_alt]}
SR = 44100
FPS = CFG["video"]["fps"]
LIM, PACE, AUD = CFG["limits"], CFG["pacing"], CFG["audio"]

STAGE_ELEMENTS = {
    "statement": ["sub"],
    "hook": ["options", "answer"],  # quiz-style sets (e.g. dango_quiz) reveal by show
    "word": ["gloss", "kana", "meaning", "note", "strike"],
    "versus": ["strike", "bottom", "row1"],
    "list": ["row0", "row1", "row2", "row3"],
    "photo": [],
    "example": ["vi"],
    "quiz": ["options", "answer"],
    "langoo": [],
}
JP_RE = re.compile(r"[\u3040-\u30ff\u4e00-\u9fff]")
KANJI_RE = re.compile(r"[\u4e00-\u9fff]")
KANA_RE = re.compile(r"[\u3040-\u30ff]")


# ───────────────────────────── helpers ─────────────────────────────
class Report:
    def __init__(self, title):
        self.title, self.errors, self.warnings, self.notes = title, [], [], []

    def err(self, m):
        self.errors.append(m)

    def warn(self, m):
        self.warnings.append(m)

    def note(self, m):
        self.notes.append(m)

    def show(self):
        print(f"\n=== {self.title} ===")
        for n in self.notes:
            print(f"  · {n}")
        for w in self.warnings:
            print(f"  ⚠ {w}")
        for e in self.errors:
            print(f"  ✖ {e}")
        print("  ✓ ĐẠT" if not self.errors else f"  ✖ {len(self.errors)} LỖI — sửa rồi chạy lại")
        return not self.errors


def ep_paths(arg):
    p = Path(arg)
    ep_id = p.parent.name if p.suffix == ".json" else p.name
    d = ROOT / "episodes" / ep_id
    if not (d / "script.json").exists():
        sys.exit(f"Không thấy {d / 'script.json'}")
    out = ROOT / "out" / ep_id
    out.mkdir(parents=True, exist_ok=True)
    (d / "voice").mkdir(exist_ok=True)
    pub = ROOT / "public" / "episodes" / ep_id
    pub.mkdir(parents=True, exist_ok=True)
    return ep_id, d, out, pub


def load_script(d):
    return json.loads((d / "script.json").read_text(encoding="utf-8"))


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, **kw)


def decode(path, ss=None, t=None, af=None, loop=False):
    """Any audio file -> mono float32 @ SR."""
    cmd = ["ffmpeg", "-v", "error"]
    if loop:
        cmd += ["-stream_loop", "-1"]
    if ss is not None:
        cmd += ["-ss", f"{ss}"]
    cmd += ["-i", str(path)]
    if t is not None:
        cmd += ["-t", f"{t}"]
    if af:
        cmd += ["-af", af]
    cmd += ["-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(run(cmd).stdout, dtype=np.float32).copy()


def decode_stereo(path, ss=None, t=None, af=None, loop=False):
    """Any audio file -> stereo float32 (N, 2) @ SR."""
    cmd = ["ffmpeg", "-v", "error"]
    if loop:
        cmd += ["-stream_loop", "-1"]
    if ss is not None:
        cmd += ["-ss", f"{ss}"]
    cmd += ["-i", str(path)]
    if t is not None:
        cmd += ["-t", f"{t}"]
    if af:
        cmd += ["-af", af]
    cmd += ["-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    raw = np.frombuffer(run(cmd).stdout, dtype=np.float32).copy()
    n = len(raw) // 2
    return raw[: n * 2].reshape(n, 2)


def db(x):
    return 20 * math.log10(max(float(x), 1e-9))


def rms_db(a):
    act = a[np.abs(a) > 1e-4]
    return db(np.sqrt(np.mean(act ** 2))) if len(act) else -120.0


def to_rms(a, target_db):
    return a * 10 ** ((target_db - rms_db(a)) / 20)


def pan_stereo(a, pan=0.0, pan_to=None):
    """Mono (N,) or Stereo (N, 2) -> Stereo (N, 2) with constant-power panning (or dynamic sweep pan->pan_to)."""
    pan = float(np.clip(pan or 0.0, -1.0, 1.0))
    if a.ndim == 2:
        if pan == 0.0 and pan_to is None:
            return a.astype(np.float32)
        n = len(a)
        p = np.linspace(pan, float(np.clip(pan_to, -1.0, 1.0)), n, dtype=np.float32) if pan_to is not None else pan
        ang = (p + 1.0) * (math.pi / 4.0)
        gl = np.cos(ang) * math.sqrt(2.0)
        gr = np.sin(ang) * math.sqrt(2.0)
        out = np.empty_like(a, dtype=np.float32)
        out[:, 0] = a[:, 0] * gl
        out[:, 1] = a[:, 1] * gr
        return out
    n = len(a)
    p = np.linspace(pan, float(np.clip(pan_to, -1.0, 1.0)), n, dtype=np.float32) if pan_to is not None else pan
    ang = (p + 1.0) * (math.pi / 4.0)
    out = np.empty((n, 2), dtype=np.float32)
    out[:, 0] = a * (np.cos(ang) * math.sqrt(2.0))
    out[:, 1] = a * (np.sin(ang) * math.sqrt(2.0))
    return out


def tape_stop_stereo(seg):
    """Realistic vinyl/tape pitch-down slowdown across a stereo segment (N, 2)."""
    n = len(seg)
    if n < 64:
        return seg * 0.0
    u = np.linspace(0.0, 1.0, n, dtype=np.float64)
    # Decelerating speed curve: instantaneous speed ~ (1 - u)^1.6 -> integral = 1 - (1 - u)^2.6
    pos = (1.0 - (1.0 - u) ** 2.6) * (n - 1) * 0.42
    idx = np.arange(n, dtype=np.float64)
    fade = np.clip((1.0 - u) / 0.18, 0.0, 1.0).astype(np.float32)
    out = np.empty_like(seg, dtype=np.float32)
    out[:, 0] = np.interp(pos, idx, seg[:, 0]).astype(np.float32) * fade
    out[:, 1] = np.interp(pos, idx, seg[:, 1]).astype(np.float32) * fade
    return out


def lowpass_stereo(seg, cutoff_hz=480.0):
    """Smooth FFT low-pass muffle filter for stereo BGM during freeze-frame/thought moments."""
    n = len(seg)
    if n < 32:
        return seg
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    resp = 1.0 / np.sqrt(1.0 + (freqs / max(60.0, float(cutoff_hz))) ** 4)
    out = np.empty_like(seg, dtype=np.float32)
    for ch in range(2):
        out[:, ch] = np.fft.irfft(np.fft.rfft(seg[:, ch]) * resp, n).astype(np.float32)
    return out


def write_wav(path, a):
    if a.ndim == 2:
        pcm = (np.clip(a, -1, 1) * 32767).astype("<i2")
        with wave.open(str(path), "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(pcm.reshape(-1).tobytes())
        return
    pcm = (np.clip(a, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(np.repeat(pcm, 2).tobytes())


def loudness(path):
    err = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
        stderr=subprocess.PIPE, stdout=subprocess.DEVNULL,
    ).stderr.decode(errors="ignore")
    summ = err[err.rfind("Summary:"):]
    i = float(re.search(r"I:\s+(-?[\d.]+) LUFS", summ).group(1))
    pk = float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", summ).group(1))
    return i, pk


# ───────────────────────── text → typing plan ─────────────────────────
def parse_say(say):
    """'a *b* c' -> segs [{t,hl}], plain text."""
    segs, hl = [], False
    for part in say.split("*"):
        if part:
            segs.append({"t": part, "hl": hl})
        hl = not hl
    return segs, "".join(s["t"] for s in segs)


def unit_weight(tok):
    """How many spoken syllables one on-screen token costs (the URL is read out letter by letter)."""
    return len(CFG["brand"]["urlSpoken"].split()) if CFG["brand"]["url"] in tok else 1


def typing_units(plain):
    """One unit per on-screen syllable: (time_sec, char_end, token). Times here are an ESTIMATE of speech
    (used by lint); `align_units` replaces them with the real voice timing at build."""
    units, t = [], 0.0
    step = 1.0 / PACE["viSylPerSec"]
    for m in re.finditer(r"\S+", plain):
        tok, start = m.group(0), m.start()
        core = tok.rstrip(",.:!?…”’\"')")
        tail = tok[len(core):]
        if not core.strip("“‘\"'("):
            continue
        if JP_RE.search(core):
            for k, ch in enumerate(core):
                if JP_RE.match(ch):
                    units.append((t, start + k + 1, ch))
                    t += step
            units[-1] = (units[-1][0], m.end(), units[-1][2])
        else:
            units.append((t, m.end(), core))
            t += step * unit_weight(core)
        for ch in tail:
            t += PACE["pauses"].get(ch, 0.0)
    return units, t


def align_units(units, a):
    """Spread the syllables over the *voiced* part of the real clip, so text appears as it is spoken
    and waits during pauses."""
    hop = int(0.02 * SR)
    env = np.array([np.sqrt(np.mean(a[k:k + hop] ** 2)) for k in range(0, max(hop, len(a) - hop), hop)])
    cum = np.cumsum(env > env.max() * 0.12)
    weights = np.array([unit_weight(tok) for _, _, tok in units], dtype=float)
    starts = np.concatenate([[0], np.cumsum(weights)[:-1]]) / weights.sum()
    return [(int(np.searchsorted(cum, cum[-1] * f, side="right")) * hop / SR, ce, tok)
            for f, (_, ce, tok) in zip(starts, units)]


def say_chunks(full, units, jp_span=None):
    """Cut a long line into short phrases that the dialog box shows one at a time, each appearing when Pô
    starts saying it. Picks the cuts that give evenly filled phrases (no 2-word phrase flashing by),
    preferring cuts at punctuation. Returns [(char_start, char_end, time_sec)]; Japanese glyphs count double."""
    D = CFG["dialog"]
    cap, cost = D["chunkMaxChars"], D["cutCost"]
    w = lambda a, b: sum(2 if JP_RE.match(c) else 1 for c in full[a:b].strip())
    cuts = [0] + [m.start() for m in re.finditer(r"\s+", full)
                  if 0 < m.start() and not (jp_span and jp_span[0] < m.start() < jp_span[1])] + [len(full)]

    def cut_cost(g):
        if g == len(full) or full[:g].rstrip().rstrip("”’\"')")[-1:] in ",.:;!?…":
            return 0.0
        return cost["beforeLinkWord"] if full[g:].split(maxsplit=1)[0].lower() in D["linkWords"] else cost["midClause"]

    def chunk_cost(a, b):
        n = w(a, b)
        return 1 + (cost["short"] if n < D["chunkMinChars"] else 0) + cost["uneven"] * ((cap - n) / cap) ** 2

    best = {0: (0.0, None)}
    for j in range(1, len(cuts)):
        opts = [(best[i][0] + chunk_cost(cuts[i], cuts[j]) + cut_cost(cuts[j]), i)
                for i in range(j) if i in best and (w(cuts[i], cuts[j]) <= cap or i == j - 1)]
        if opts:
            best[j] = min(opts)
    edges, j = [], len(cuts) - 1
    while j:
        i = best[j][1]
        if w(cuts[i], cuts[j]):
            edges.append((cuts[i], cuts[j]))
        j = i
    edges.reverse()
    return [(a, b, 0.0 if k == 0 else next((t for t, ce, _ in units if ce > a), 0.0)) for k, (a, b) in enumerate(edges)]


# ───────────────────────── Pô/Lu's voice (Vietnamese TTS / recorded clips) ─────────────────────────
JA_MARK = "{ja}"
EN_MARK = "{en}"


def ja_display(b):
    """How the Japanese of a beat is written inside the dialog box (kanji form if given)."""
    j = b.get("ja", {})
    return j.get("show") or j.get("kanji") or j.get("text", "")


def en_items_of(b):
    """Normalize beat['en'] into a list of dicts [{text, show?, voice?, rate?}]."""
    raw = b.get("en")
    if not raw:
        return []
    if isinstance(raw, str):
        return [{"text": raw}]
    if isinstance(raw, dict):
        return [raw]
    return [({"text": x} if isinstance(x, str) else x) for x in raw]


def script_lang(script):
    return script.get("lang") or CFG["series"].get(script.get("format"), {}).get("lang", "ja")


def script_host(script):
    return script.get("host") or CFG["series"].get(script.get("format"), {}).get("host", "po")


def is_story_script(script):
    return (script.get("mode") == "story"
            or CFG["series"].get(script.get("format"), {}).get("mode") == "story")


def tts_parts(b):
    """Vietnamese text(s) for the voice. Supports inline {ja} or one/more inline {en} markers.
    The URL is spelled phonetically; a beat can override everything with "tts" (keep the {ja}/{en} marks)."""
    src = b.get("tts") or parse_say(b.get("say", ""))[1]
    src = src.replace(CFG["brand"]["url"], CFG["brand"]["urlSpoken"])
    if JA_MARK in src and b.get("ja"):
        a, _, c = src.partition(JA_MARK)
        c = c.lstrip(" ,").strip()
        return [a.strip(), c if re.search(r"\w", c) else ""]
    if EN_MARK in src and b.get("en"):
        raw_parts = src.split(EN_MARK)
        out = []
        for idx, p in enumerate(raw_parts):
            c = p.lstrip(" ,").strip() if idx > 0 else p.strip()
            out.append(c if re.search(r"\w", c) else "")
        return out
    return [src.replace(JA_MARK, "").replace(EN_MARK, "").strip()]


def tts_text(b):
    """All Vietnamese the voice says in this beat (used by checks)."""
    return " ".join(x for x in tts_parts(b) if x)


def resolve_voice(script=None, b=None):
    """Giọng của nhịp: beat.voice -> script.voice -> CFG['voice'] (tên khóa trong CFG['voices'])."""
    key = (b.get("voice") if b else None) or (script.get("voice") if script else None)
    if key:
        if isinstance(key, dict):
            return key
        if key not in CFG.get("voices", {}):
            sys.exit(f"Không thấy giọng “{key}” trong studio.config.json → voices")
        return CFG["voices"][key]
    return CFG["voice"]


def vi_voice_path(d, b, bid, part=0, script=None):
    """File name carries a hash of (text, voice, model, speed): change any of them and the old clip can never be reused."""
    v = resolve_voice(script, b)
    text = tts_parts(b)[part]
    h = hashlib.sha1(f"{text}|{v['voiceId']}|{v['model']}|{v['speed']}".encode()).hexdigest()[:8]
    return d / "voice" / (f"vi_{bid}_{h}.wav" if part == 0 else f"vi_{bid}-{part + 1}_{h}.wav")


def beat_voice_files(d, b, bid, script=None):
    """[(part, path, text)] for every Vietnamese clip this beat needs."""
    return [(i, vi_voice_path(d, b, bid, i, script), t) for i, t in enumerate(tts_parts(b)) if t]


def compress_internal_pauses(a, max_pause):
    """Nén êm mọi đoạn im lặng nội bộ dài quá ngưỡng (> max_pause + 0.06s) về đúng max_pause (crossfade 15ms)."""
    if not max_pause or max_pause <= 0 or len(a) < SR // 4:
        return a
    hop = int(0.01 * SR)
    n_hops = len(a) // hop
    if n_hops < 10:
        return a
    frames = a[: n_hops * hop].reshape(n_hops, hop)
    rms = np.sqrt(np.mean(frames ** 2, axis=1))
    thr = max(float(np.max(rms)) * 10 ** (-38 / 20), 1e-4)
    silent = rms <= thr
    min_cut_hops = int(round((max_pause + 0.06) / 0.01))
    keep_hops = max(4, int(round(max_pause / 0.01)))
    xf = int(0.015 * SR)

    out_chunks = []
    pos = 0  # sample index
    i = 0
    while i < n_hops:
        if not silent[i]:
            i += 1
            continue
        j = i
        while j < n_hops and silent[j]:
            j += 1
        # Chỉ nén khoảng lặng NẰM GIỮA câu (không chạm đầu/cuối đã được trim)
        if i > 0 and j < n_hops and (j - i) > min_cut_hops:
            keep_l = keep_hops // 2
            keep_r = keep_hops - keep_l
            cut_start = (i + keep_l) * hop
            cut_end = (j - keep_r) * hop
            if cut_end > cut_start + xf:
                seg_before = a[pos:cut_start + xf]
                out_chunks.append(seg_before)
                pos = cut_end - xf
        i = j
    if not out_chunks:
        return a
    out_chunks.append(a[pos:])
    # Ghép các mảnh với crossfade tuyến tính 15ms để không bao giờ có tiếng tách
    res = out_chunks[0]
    for nxt in out_chunks[1:]:
        ol = min(xf, len(res), len(nxt))
        if ol > 1:
            fade = np.linspace(0.0, 1.0, ol, dtype=np.float32)
            mid = res[-ol:] * (1.0 - fade) + nxt[:ol] * fade
            res = np.concatenate([res[:-ol], mid, nxt[ol:]])
        else:
            res = np.concatenate([res, nxt])
    return res


VOICE_EQ_AF = (
    "highpass=f=85,"
    "lowpass=f=9500,"
    "equalizer=f=220:t=q:w=1.1:g=2.2,"
    "equalizer=f=2600:t=q:w=1.2:g=-2.8,"
    "equalizer=f=4200:t=q:w=1.3:g=-4.2,"
    "equalizer=f=6000:t=q:w=1.5:g=-3.5,"
    "acompressor=threshold=-18dB:ratio=3.2:attack=5:release=65:makeup=1"
)

VOICE_EQ_V5_AF = (
    "highpass=f=85,"
    "lowpass=f=13500,"
    "equalizer=f=210:t=q:w=1.1:g=1.8,"
    "equalizer=f=2800:t=q:w=1.2:g=-1.6,"
    "equalizer=f=4500:t=q:w=1.3:g=-1.8,"
    "equalizer=f=8500:t=q:w=1.2:g=1.6,"
    "acompressor=threshold=-17dB:ratio=2.5:attack=6:release=55:makeup=1"
)

VOICE_FX_MAP = {
    "outdoor": "aecho=0.8:0.7:42:0.16",
    "room": "aecho=0.8:0.8:22:0.13",
    "phone": "highpass=f=320,lowpass=f=3400",
}


def vi_clip(path, speed=1.0, v5=False, fx=None, max_pause=None):
    af_parts = [VOICE_EQ_V5_AF if v5 else VOICE_EQ_AF]
    if speed and abs(float(speed) - 1.0) > 1e-3:
        sp = float(np.clip(float(speed), 0.75, 1.35))
        af_parts.append(f"atempo={sp:.3f}")
    if fx and fx in VOICE_FX_MAP:
        af_parts.append(VOICE_FX_MAP[fx])
    a = decode(path, af=",".join(af_parts))
    thr = max(np.max(np.abs(a)) * 10 ** (-40 / 20), 1e-4)
    idx = np.where(np.abs(a) > thr)[0]
    pad = int(0.03 * SR)
    a = a[max(0, idx[0] - pad): idx[-1] + pad]
    a = compress_internal_pauses(a, PACE.get("maxInternalPauseSec", 0.24) if max_pause is None else max_pause)
    a = to_rms(a, AUD["viRmsDb"])
    return np.clip(a, -0.95, 0.95).astype(np.float32)


def beat_ids(script):
    for si, sc in enumerate(script["scenes"]):
        for bi, b in enumerate(sc["beats"]):
            yield sc, b, b.get("id", f"s{si + 1}b{bi + 1}")


# ───────────────────────── Japanese voice (VOICEVOX) ─────────────────────────
def _get_json(url, ua="Mozilla/5.0"):
    """GET JSON; API miễn phí hay trả 429 -> chờ theo retryAfter rồi thử lại (tối đa ~2 phút)."""
    import urllib.error
    for attempt in range(14):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": ua})
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.loads(r.read().decode())
        except urllib.error.HTTPError as e:
            if e.code != 429 and e.code < 500:
                raise
            wait = 4.0
            try:
                wait = float(json.loads(e.read().decode()).get("retryAfter", wait)) + 1
            except Exception:
                pass
            wait = min(wait + attempt, 15)
            print(f"  … VOICEVOX bận ({e.code}), chờ {wait:.0f}s")
            time.sleep(wait)
        except OSError:
            time.sleep(4)
    sys.exit("VOICEVOX không phản hồi sau nhiều lần thử — chạy lại sau ít phút (các clip đã tải vẫn được giữ).")


def ja_cache_path(d, text, spk):
    h = hashlib.sha1(f"{text}|{spk}".encode()).hexdigest()[:10]
    return d / "voice" / f"ja_s{spk}_{h}.wav"


def fetch_voicevox(d, text, spk):
    """Cache key = hash(text, speaker) -> đổi chữ là chắc chắn tải lại (hết lỗi 'giọng cũ')."""
    out = ja_cache_path(d, text, spk)
    if out.exists() and out.stat().st_size > 2000:
        return out
    url = f"https://api.tts.quest/v3/voicevox/synthesis?speaker={spk}&text={urllib.parse.quote(text)}"
    data = {}
    for _ in range(10):
        data = _get_json(url)
        if data.get("success"):
            break
        time.sleep(float(data.get("retryAfter", 3)) + 1)
    if not data.get("success"):
        sys.exit(f"VOICEVOX từ chối: {data}")
    for _ in range(90):
        if _get_json(data["audioStatusUrl"]).get("isAudioReady"):
            break
        time.sleep(0.5)
    req = urllib.request.Request(data["wavDownloadUrl"], headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=40) as r:
        out.write_bytes(r.read())
    print(f"  ↓ VOICEVOX s{spk} “{text}” -> {out.relative_to(ROOT)}")
    time.sleep(2.5)
    return out


def ja_clip(path, fx=None, tempo=None):
    # tempo: tùy chọn theo nhịp (ja.tempo), ví dụ 1.15 = nói nhanh như ngoài đời, 0.75 = đọc chậm để tách từng âm
    af = f"atempo={tempo or PACE['jaTempo']},highpass=f=70"
    if fx and fx in VOICE_FX_MAP:
        af += "," + VOICE_FX_MAP[fx]
    a = decode(path, af=af)
    thr = np.max(np.abs(a)) * 10 ** (-42 / 20)
    idx = np.where(np.abs(a) > thr)[0]
    pad = int(0.02 * SR)
    a = a[max(0, idx[0] - pad): idx[-1] + pad]
    a = to_rms(a, AUD["jaRmsDb"])
    return a * min(1.0, 0.9 / np.max(np.abs(a)))


def ja_estimate(text, speakers):
    one = 0.2 + 0.17 * len(KANA_RE.findall(text)) / PACE["jaTempo"]
    return one * len(speakers) + PACE["jaDuoGapSec"] * (len(speakers) - 1)


# ───────────────────────── English voice (Edge Neural TTS) ─────────────────────────
def en_cache_path(d, text, voice, rate):
    h = hashlib.sha1(f"{text}|{voice}|{rate}".encode()).hexdigest()[:10]
    return d / "voice" / f"en_{h}.wav"


def fetch_edge_en(d, item):
    en_cfg = CFG.get("enTts", {"voice": "en-US-AndrewNeural", "rate": "-6%"})
    text = item["text"]
    voice = item.get("voice") or en_cfg["voice"]
    rate = item.get("rate") or en_cfg.get("rate", "-6%")
    out = en_cache_path(d, text, voice, rate)
    if out.exists() and out.stat().st_size > 2000:
        return out
    import asyncio
    import edge_tts
    tmp_mp3 = out.with_suffix(".mp3")

    async def _gen():
        await edge_tts.Communicate(text, voice, rate=rate).save(str(tmp_mp3))

    asyncio.run(_gen())
    run(["ffmpeg", "-y", "-v", "error", "-i", str(tmp_mp3), "-ac", "1", "-ar", str(SR), str(out)])
    tmp_mp3.unlink(missing_ok=True)
    print(f"  ↓ Edge-EN ({voice}) “{text}” -> {out.relative_to(ROOT)}")
    return out


def en_clip(path):
    a = decode(path, af="highpass=f=80,equalizer=f=4500:t=q:w=1.4:g=-1.5")
    thr = max(float(np.max(np.abs(a))) * 10 ** (-40 / 20), 1e-4)
    idx = np.where(np.abs(a) > thr)[0]
    pad = int(0.025 * SR)
    a = a[max(0, idx[0] - pad): idx[-1] + pad]
    a = to_rms(a, AUD["jaRmsDb"])
    return (a * min(1.0, 0.9 / max(float(np.max(np.abs(a))), 1e-6))).astype(np.float32)


def en_estimate(text):
    words = max(1, len(re.findall(r"[A-Za-z0-9']+", text)))
    return 0.28 + 0.34 * words


# ───────────────────────────── planning ─────────────────────────────
def cue_frame(cue, full, units, frame):
    """Khung hình mà Pô bắt đầu đọc cụm `cue` trong câu (không có cue = đầu nhịp)."""
    if not cue:
        return frame
    index = full.find(cue)
    onset = next((t for t, end, _ in units if end > index), None)
    if index < 0 or onset is None:
        sys.exit(f"Không tìm thấy mốc dựng “{cue}” trong câu “{full}”")
    return frame + round(onset * FPS)


def plan_photo_edits(edits, full, units, frame):
    result = [{**{key: value for key, value in edit.items() if key != "cue"},
               "at": cue_frame(edit.get("cue"), full, units, frame)} for edit in edits]
    return sorted(result, key=lambda edit: edit["at"])


def plan(script, d, real_audio):
    """script -> timeline (frames). real_audio=False only estimates voice lengths (for lint)."""
    scenes, events, f, missing = [], [], 0, []
    for si, sc in enumerate(script["scenes"]):
        scene = {"stage": sc["stage"], "tint": sc.get("tint", "cream"), "props": sc.get("props", {}),
                 "start": sc.get("start", []), "from": f, "beats": []}
        for bi, b in enumerate(sc["beats"]):
            bid = b.get("id", f"s{si + 1}b{bi + 1}")
            say = b.get("say", "")
            en_list = en_items_of(b)
            inline_en = EN_MARK in say and bool(en_list)
            inline = JA_MARK in say and bool(b.get("ja"))
            # Khoảng nghỉ cuối beat: ưu tiên beat.gap -> beat.pace (tight/normal/dramatic) -> mặc định theo stage
            if "gap" in b:
                after_gap = float(b["gap"])
            elif b.get("pace") in PACE.get("paceGaps", {}):
                after_gap = float(PACE["paceGaps"][b["pace"]])
            else:
                after_gap = PACE["hookAfterVoiceSec" if sc["stage"] == "hook" else "afterVoiceSec"]

            voices = {}
            v5_mode = bool(script.get("audioV5"))
            b_speed = float(b.get("speed", 1.0))
            b_fx = b.get("voiceFx")
            b_pan = float(b.get("pan", 0.0))
            if real_audio:
                for part, vp, _txt in beat_voice_files(d, b, bid, script):
                    if not vp.exists():
                        missing.append(bid if part == 0 else f"{bid}-{part + 1}")
                    else:
                        voices[part] = vi_clip(vp, speed=b_speed, v5=v5_mode, fx=b_fx, max_pause=b.get("maxPauseSec", script.get("maxPauseSec")))

            ja = None
            en_spans = []
            en_audio_events = []
            if inline_en:
                say_parts = say.split(EN_MARK)
                segs, units, voice_events = [], [], []
                t_cur, char_off = 0.0, 0
                last_was_en = False
                for pidx, sp_text in enumerate(say_parts):
                    sk, pk = parse_say(sp_text)
                    uk, dk = typing_units(pk)
                    if real_audio and pidx in voices:
                        dk = len(voices[pidx]) / SR
                        uk = align_units(uk, voices[pidx]) if uk else uk
                    elif not re.search(r"\w", pk):
                        dk = 0.0
                    segs.extend(sk)
                    if pidx in voices:
                        voice_events.append((t_cur, voices[pidx]))
                    for ut, ce, tok in uk:
                        units.append((t_cur + ut, char_off + ce, tok))
                    char_off += len(pk)
                    if dk > 0:
                        t_cur += dk
                        last_was_en = False
                    if pidx < len(en_list):
                        ei = en_list[pidx]
                        if t_cur > 0:
                            t_cur += PACE["jaLeadSec"]
                        eclip = en_clip(fetch_edge_en(d, ei)) if real_audio else None
                        edur = (len(eclip) / SR) if eclip is not None else en_estimate(ei["text"])
                        etxt = ei.get("show") or ei["text"]
                        segs.append({"t": etxt, "hl": False, "en": True})
                        etoks = list(re.finditer(r"\S+", etxt))
                        for k_tok, m_tok in enumerate(etoks):
                            units.append((t_cur + edur * k_tok / max(1, len(etoks)), char_off + m_tok.end(), m_tok.group(0)))
                        en_spans.append({"from": f + round(t_cur * FPS), "to": f + round((t_cur + edur) * FPS)})
                        if eclip is not None:
                            en_audio_events.append((t_cur, eclip))
                        char_off += len(etxt)
                        t_cur += edur
                        last_was_en = True
                        if pidx + 1 < len(say_parts) and re.search(r"\w", parse_say(say_parts[pidx + 1])[1]):
                            t_cur += PACE["jaInlineGapSec"]
                vdur = t_cur
                dur = vdur + (after_gap if ("gap" in b or "pace" in b or not last_was_en) else PACE["jaTailSec"])
            else:
                pre, _, post = say.partition(JA_MARK) if inline else (say, "", "")
                segs_a, plain_a = parse_say(pre)
                segs_b, plain_b = parse_say(post) if inline else ([], "")
                jtxt = ja_display(b) if inline else ""
                segs = segs_a + ([{"t": jtxt, "hl": False, "jp": True}] if inline else []) + segs_b
                units_a, vdur_a = typing_units(plain_a)
                units_b, vdur_b = typing_units(plain_b) if inline else ([], 0.0)
                if real_audio:
                    if 0 in voices:
                        vdur_a = len(voices[0]) / SR
                        units_a = align_units(units_a, voices[0]) if units_a else units_a
                    if 1 in voices:
                        vdur_b = len(voices[1]) / SR
                        units_b = align_units(units_b, voices[1]) if units_b else units_b
                if b.get("ja"):
                    spk = b["ja"].get("speakers", [2])
                    ja_fx = b["ja"].get("fx")
                    clips = [ja_clip(fetch_voicevox(d, b["ja"]["text"], s), fx=ja_fx, tempo=b["ja"].get("tempo")) for s in spk] if real_audio else None
                    ja_dur = (sum(len(c) for c in clips) / SR + PACE["jaDuoGapSec"] * (len(spk) - 1)
                              if real_audio else ja_estimate(b["ja"]["text"], spk))
                    ja = {"start": vdur_a + PACE["jaLeadSec"], "dur": ja_dur, "clips": clips, "speakers": spk, "pan": float(b["ja"].get("pan", b_pan))}
                if inline:
                    # "…câu này: [JA], nghĩa là …" — Vietnamese, native clip, Vietnamese again, all in one beat
                    b_start = ja["start"] + ja["dur"] + PACE["jaInlineGapSec"]
                    n_a = len(plain_a)
                    jp_chars = [k for k, ch in enumerate(jtxt) if JP_RE.match(ch)] or [len(jtxt) - 1]
                    units_j = [(ja["start"] + ja["dur"] * n / max(1, len(jp_chars)), n_a + k + 1, jtxt[k]) for n, k in enumerate(jp_chars)]
                    units_j[-1] = (units_j[-1][0], n_a + len(jtxt), units_j[-1][2])
                    units = list(units_a) + units_j + [(b_start + t, n_a + len(jtxt) + ce, tok) for t, ce, tok in units_b]
                    if not plain_b:  # sentence ends with the Japanese
                        vdur = ja["start"] + ja["dur"]
                        dur = vdur + (after_gap if ("gap" in b or "pace" in b) else PACE["jaTailSec"])
                    else:
                        vdur = b_start + vdur_b
                        dur = vdur + after_gap
                    voice_events = [(0.0, voices.get(0)), (b_start, voices.get(1))]
                else:
                    units, vdur = units_a, vdur_a
                    dur = vdur + after_gap
                    if ja:
                        dur = max(dur, ja["start"] + ja["dur"] + PACE["jaTailSec"])
                    if en_list:
                        t_en = vdur_a + PACE["jaLeadSec"]
                        for idx_e, ei in enumerate(en_list):
                            eclip = en_clip(fetch_edge_en(d, ei)) if real_audio else None
                            edur = (len(eclip) / SR) if eclip is not None else en_estimate(ei["text"])
                            en_spans.append({"from": f + round(t_en * FPS), "to": f + round((t_en + edur) * FPS)})
                            if eclip is not None:
                                en_audio_events.append((t_en, eclip))
                            t_en += edur + (PACE["jaDuoGapSec"] if idx_e < len(en_list) - 1 else 0.0)
                        dur = max(dur, t_en + PACE["jaTailSec"])
                    voice_events = [(0.0, voices.get(0))]
            if si == 0 and bi == 0 and sc["stage"] == "statement":
                # Only legacy statement cards show a different sentence from Pô's voice
                card_words = sum(len(l["t"].split()) for l in sc.get("props", {}).get("lines", []))
                dur = max(dur, PACE["hookReadBaseSec"] + PACE["hookReadSecPerWord"] * card_words)
            cd = None
            if b.get("countdown"):
                # quiz: options stay up, a clock ticks down after Pô finishes asking; the next beat reveals
                cd = {"start": vdur + PACE["countdownLeadSec"], "sec": int(b["countdown"])}
                dur = max(dur, cd["start"] + cd["sec"] + PACE["countdownTailSec"])
            dur = max(dur, PACE["beatMinSec"]) + b.get("hold", 0.0)
            if "durationSec" in b:
                dur = max(dur, float(b["durationSec"]))
            if bi == len(sc["beats"]) - 1 and si < len(script["scenes"]) - 1:
                dur += 0.0 if sc.get("props", {}).get("noEndHold") else PACE["sceneEndHoldSec"]  # let the last reveal sit before the page turns
            frames = math.ceil(dur * FPS)
            t0 = f / FPS
            full = "".join(s["t"] for s in segs)
            chunks = say_chunks(full, units, (len(plain_a), len(plain_a) + len(jtxt)) if inline else None) if full.strip() else []
            beat = {"id": bid, "from": f, "to": f + frames, "po": b["po"],
                    "zoom": bool(b.get("zoom")), "show": b.get("show", []),
                    "say": {"segs": segs, "marks": [[round(t * FPS), ce] for t, ce, _ in units],
                            "chunks": [[a, c, round(t * FPS)] for a, c, t in chunks],
                            "doneAt": round(vdur * FPS)}}
            if b.get("voice"):
                beat["voice"] = b["voice"]
            if b.get("stamp"):
                beat["stamp"] = {**b["stamp"], "at": round(max(0.0, min(vdur - 0.15, dur - 0.9)) * FPS)}
            if script.get("photoMeme") and b.get("edits"):
                beat["edits"] = plan_photo_edits(b["edits"], full, units, f)
                for edit in beat["edits"]:
                    edit_sec = edit["at"] / FPS
                    if edit.get("slash") and not (bi == 0 and si > 0 and edit_sec == t0):
                        events.append(("sfx", edit_sec, CFG["sfx"]["sceneChange"]))
                    if edit.get("slash") == "hit":
                        events.append(("sfx", edit_sec + CFG["photoMeme"]["hitFrames"] / FPS, CFG["sfx"]["stamp"]))
                    if edit.get("tick"):
                        events.append(("sfx", edit_sec, CFG["sfx"]["tick"]))
                    if edit.get("musicBreak"):
                        events.append(("musicBreak", edit_sec, None))
            if b.get("cues"):
                beat["cues"] = []
                for c in b["cues"]:
                    if "atSec" in c:
                        at = f + round(float(c["atSec"]) * FPS)
                    elif c.get("afterVoice"):
                        at = f + round((vdur + float(c.get("afterVoiceSec", 0.0))) * FPS)
                    else:
                        at = cue_frame(c.get("on"), full, units, f)
                    beat["cues"].append({"do": c["do"], "at": at})
                    if c.get("sfx"):
                        events.append(("sfx", at / FPS, {"kind": c["sfx"], "vol": c.get("vol", 0.8), "pan": c.get("pan", 0.0), "panTo": c.get("panTo")}))
                    if c.get("musicBreak") or c.get("musicBreakSec"):
                        events.append(("musicBreak", at / FPS, c.get("musicBreakSec")))
                    if c.get("tapeStop"):
                        events.append(("tapeStop", at / FPS, {"drop": float(c["tapeStop"]), "hold": float(c.get("tapeStopHold", 0.32))}))
                    if c.get("bgmLowpass"):
                        events.append(("bgmLowpass", at / FPS, {"dur": float(c["bgmLowpass"]), "hz": float(c.get("bgmLowpassHz", 480.0))}))
            if b.get("musicMute"):
                events.append(("musicMute", t0, dur))
            if b.get("ytSubNudge"):
                nudge_spec = b["ytSubNudge"]
                if isinstance(nudge_spec, str):
                    matched = next((c["at"] for c in beat.get("cues", []) if c["do"] == nudge_spec), f)
                    beat["ytSubNudge"] = matched + 12
                else:
                    beat["ytSubNudge"] = f + 12
                events.append(("sfx", beat["ytSubNudge"] / FPS, {"kind": "pop", "vol": 0.35}))
            if ja:
                beat["ja"] = {"from": f + round(ja["start"] * FPS), "to": f + round((ja["start"] + ja["dur"]) * FPS)}
            if en_spans:
                beat["en"] = en_spans
            if cd:
                beat["countdown"] = {"from": f + round(cd["start"] * FPS), "sec": cd["sec"]}
                for k in range(cd["sec"]):
                    events.append(("sfx", t0 + cd["start"] + k, {**CFG["sfx"]["tick"], "vol": CFG["sfx"]["tick"]["vol"] * (1.15 if k == cd["sec"] - 1 else 1)}))
            if "answer" in beat["show"]:
                events.append(("sfx", t0 + 0.02, CFG["sfx"]["correct"]))
            scene["beats"].append(beat)
            is_cta = sc["stage"] == "langoo"
            if bi == 0 and si > 0 and not (b.get("noSceneSfx") or sc.get("props", {}).get("noSceneSfx")):
                events.append(("sfx", t0, CFG["sfx"]["cta" if is_cta else "sceneChange"]))
            elif (beat["show"] and "answer" not in beat["show"] and not any(e.get("tick") for e in beat.get("edits", []))
                  and not any(c["do"] in beat["show"] for c in beat.get("cues", []))):
                events.append(("sfx", t0 + 0.03, CFG["sfx"]["show"]))
            if b.get("sfx"):
                events.append(("sfx", t0, {"kind": b["sfx"], "vol": b.get("sfxVol", 0.8), "pan": b.get("sfxPan", 0.0), "panTo": b.get("sfxPanTo")}))
            if b.get("stamp"):
                events.append(("sfx", t0 + beat["stamp"]["at"] / FPS, CFG["sfx"]["stamp"]))
            for vt, vclip in voice_events:
                if vclip is not None:
                    events.append(("voice", t0 + vt, {"clip": vclip, "pan": b_pan}))
            if ja:
                events.append(("ja", t0 + ja["start"], ja))
            for et, eclip in en_audio_events:
                events.append(("en", t0 + et, eclip))
            f += frames
        scene["to"] = f
        scenes.append(scene)
    if missing:
        sys.exit(f"Thiếu giọng đọc cho {len(missing)} nhịp ({', '.join(missing)}). Chạy: ./scripts/studio voice {script['id']}")
    host = script_host(script)
    lang = script_lang(script)
    tl = {"id": script["id"], "day": script["day"], "fps": FPS, "durationInFrames": f,
          "audioSrc": f"episodes/{script['id']}/audio.m4a", "tag": CFG["series"][script["format"]]["tag"],
          "url": CFG["brand"]["url"], "host": host, "lang": lang, "ctaHint": CFG["brand"].get("ctaHint", ""),
          "word": script.get("word") or {"jp": "", "kana": "", "meaning": ""},
          "moods": CFG["shiba"]["moods"] if host == "lu" else CFG["po"]["moods"], "scenes": scenes}
    if is_story_script(script):
        tl["mode"] = "story"
    if script.get("photoMeme"):
        tl["photoMeme"] = CFG["photoMeme"]
    return tl, events


# ───────────────────────────── series & schedule ─────────────────────────────
def expected_series(day):
    """Hai series phải đăng trong ngày `day`: (series hằng ngày, series xen kẽ)."""
    sch = CFG["schedule"]
    return sch["daily"], sch["evenDays"] if day % 2 == 0 else sch["oddDays"]


def is_extra(fmt):
    """Series đăng thêm, không có suất cố định trong lịch 2 video/ngày (schedule.extra)."""
    return fmt in CFG["schedule"].get("extra", {})


def slot_of(script):
    sch = CFG["schedule"]
    if is_extra(script["format"]):
        return sch["extra"][script["format"]]
    return sch["slots"]["daily" if script["format"] == sch["daily"] else "alternate"]


# ───────────────────────────── media (ảnh/clip minh hoạ) ─────────────────────────────
def ep_dir_of(script):
    return ROOT / "episodes" / script["id"]


def load_media(d):
    p = d / "media.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def media_sources(script):
    for sc in script["scenes"]:
        if sc["stage"] == "photo":
            yield sc.get("props", {}).get("src", "")
        if script.get("photoMeme"):
            for beat in sc["beats"]:
                for edit in beat.get("edits", []):
                    if edit.get("photo"):
                        yield edit["photo"]


def media_credit(m):
    if m.get("license", "").lower() in ("cc0", "pdm", "own", "public domain"):
        return None
    lic = m.get("license", "").upper()
    ver = f" {m['licenseVersion']}" if m.get("licenseVersion") else ""
    return f"Ảnh: “{m.get('title', '')}” — {m.get('creator', '?')}, CC {lic}{ver} ({m.get('source', '')})"


def cmd_media(ep, slug, query, pick=None):
    """Tìm ảnh giấy phép tự do (Openverse: CC0 / public domain / CC BY / BY-SA).
    Không có --pick: tải 8 ứng viên + 1 ảnh ghép để chọn bằng mắt. Có --pick N: cài ứng viên N vào tập."""
    ep_id, d, out, pub = ep_paths(ep)
    cand = ROOT / "out" / "media-candidates" / ep_id / slug
    cand.mkdir(parents=True, exist_ok=True)
    meta_path = cand / "meta.json"
    if pick is None:
        url = ("https://api.openverse.org/v1/images/?" + urllib.parse.urlencode(
            {"q": query, "license": CFG["media"]["licenses"], "page_size": 20, "mature": "false"}))
        res = _get_json(url, ua="langoo-tiktok-studio/4 (+https://langoo.org)").get("results", [])
        meta, n = [], 0
        for r in res:
            if n >= 8:
                break
            w, h = r.get("width") or 0, r.get("height") or 0
            if w < 640 or h > w * 1.15:  # too small, or portrait (the frame is landscape)
                continue
            try:
                req = urllib.request.Request(r["url"], headers={"User-Agent": "langoo-tiktok-studio/4 (+https://langoo.org)"})
                with urllib.request.urlopen(req, timeout=40) as resp:
                    data = resp.read()
            except Exception as e:
                print(f"  (bỏ qua 1 ảnh không tải được: {type(e).__name__})")
                continue
            n += 1
            (cand / f"{n:02d}.jpg").write_bytes(data)
            meta.append({"n": n, "title": r.get("title") or "", "creator": r.get("creator") or "?", "license": r.get("license"),
                         "licenseVersion": r.get("license_version"), "source": r.get("foreign_landing_url") or r.get("url")})
        meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
        if not meta:
            print("  ✖ không tìm được ảnh nào — đổi từ khoá (tiếng Anh thường ra nhiều hơn)")
            return False
        for m in meta:  # same-size numbered thumbnails first (candidates differ in size/format), then one sheet
            run(["ffmpeg", "-y", "-v", "error", "-i", str(cand / f"{m['n']:02d}.jpg"), "-frames:v", "1", "-vf",
                 "scale=480:320:force_original_aspect_ratio=increase,crop=480:320,"
                 f"drawtext=text='{m['n']}':x=10:y=8:fontsize=44:fontcolor=white:box=1:boxcolor=black@0.7",
                 str(cand / f"t{m['n']:02d}.png")])
        run(["ffmpeg", "-y", "-v", "error", "-start_number", "1", "-i", str(cand / "t%02d.png"), "-vf", "tile=4x2",
             "-frames:v", "1", "-q:v", "3", str(cand / "sheet.jpg")])
        print(f"\n=== MEDIA: {len(meta)} ứng viên cho “{query}” -> {(cand / 'sheet.jpg').relative_to(ROOT)} (trái→phải, trên→dưới) ===")
        for m in meta:
            print(f"  {m['n']:2d}. {m['license']} {m['licenseVersion'] or ''} · {m['title'][:50]} — {m['creator']}")
        print(f"  Chọn: ./scripts/studio media {ep_id} {slug} --pick N")
        return True
    meta = {m["n"]: m for m in json.loads(meta_path.read_text(encoding="utf-8"))}
    m = meta[int(pick)]
    dst = pub / f"{slug}.jpg"
    run(["ffmpeg", "-y", "-v", "error", "-i", str(cand / f"{int(pick):02d}.jpg"), "-vf", "scale='min(1600,iw)':-2", "-q:v", "3", str(dst)])
    media = load_media(d)
    media[dst.name] = {k: m[k] for k in ("title", "creator", "license", "licenseVersion", "source")}
    (d / "media.json").write_text(json.dumps(media, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"  ✓ {dst.relative_to(ROOT)} · dùng trong script: \"src\": \"episodes/{ep_id}/{dst.name}\"")
    return True


# ───────────────────────────── lint ─────────────────────────────
def all_strings(o):
    if isinstance(o, str):
        yield o
    elif isinstance(o, dict):
        for v in o.values():
            yield from all_strings(v)
    elif isinstance(o, list):
        for v in o:
            yield from all_strings(v)


SPOKEN_DIGITS = {"1": "một", "2": "hai", "3": "ba", "4": "bốn", "5": "năm"}


def words_of(text):
    return [SPOKEN_DIGITS.get(w, w) for w in re.sub(r"[^\w\s]", " ", text.lower()).split()]


def check_hook(scene, beat, rep, estimated):
    """2 giây đầu (PLAYBOOK §3d): xung đột phải nghe xong sớm, và chữ trên thẻ phải chính là lời Pô đang nói."""
    H = CFG["hook"]
    segs, marks = beat["say"]["segs"], beat["say"]["marks"]
    pos, hl_end = 0, None
    for s in segs:
        pos += len(s["t"])
        if s["hl"]:
            hl_end = pos
            break
    if hl_end is None:
        rep.warn("hook: câu mở chưa tô cam cụm xung đột (*…*)")
    else:
        at = next((m for m, ce in marks if ce >= hl_end), marks[-1][0] if marks else 0) / FPS
        msg = f"hook: xung đột (“{segs[[s['hl'] for s in segs].index(True)]['t']}”) nghe ở {at:.1f}s (chuẩn ≤ {H['conflictBySec']}s)"
        (rep.note if at <= H["conflictBySec"] + (0.3 if estimated else 0) else rep.warn)(msg)
    said = set(words_of("".join(s["t"] for s in segs)))
    card = [w for l in scene["props"].get("lines", []) for w in words_of(l["t"])]
    same = sum(w in said for w in card) / max(1, len(card))
    (rep.note if same >= H["cardVoiceMatchMin"] else rep.warn)(
        f"hook: {same:.0%} chữ trên thẻ trùng lời Pô (chuẩn ≥ {H['cardVoiceMatchMin']:.0%}) — lệch thì người xem phải đọc một câu, nghe một câu khác")


def check(script, tl, rep, estimated=False):
    sec = lambda fr: fr / FPS
    is_story = is_story_script(script)
    total = sec(tl["durationInFrames"])
    lo, hi = LIM["durationSec"]
    series_max = CFG["series"].get(script.get("format"), {}).get("maxDurationSec")
    lo = CFG["series"].get(script.get("format"), {}).get("minDurationSec", lo)
    if is_story and series_max:
        hi = series_max
    elif series_max:
        hi = min(hi, series_max)
    rep.note(f"thời lượng {total:.1f}s (chuẩn {lo}–{hi}s)" + (" [mode: story]" if is_story else ""))
    if not lo <= total <= hi:
        # lint chỉ ước lượng (thường dài hơn thật ~10%); build đo bằng clip thật và chặn ở đó
        (rep.warn if estimated else rep.err)(f"thời lượng {total:.1f}s nằm ngoài {lo}–{hi}s" + (" — ước lượng, build sẽ đo lại bằng giọng thật" if estimated else ""))

    beats = [(sc, b) for sc in tl["scenes"] for b in sc["beats"]]
    if len(beats) < LIM["minBeats"]:
        rep.err(f"chỉ có {len(beats)} nhịp (cần ≥ {LIM['minBeats']})")
    first_sc, first_b = beats[0]
    if sec(first_b["to"] - first_b["from"]) > LIM["hookBeatMaxSec"]:
        rep.err(f"nhịp hook dài {sec(first_b['to'] - first_b['from']):.1f}s (> {LIM['hookBeatMaxSec']}s)")
    if not is_story:
        if first_sc["stage"] not in ("hook", "statement") or not first_sc["props"].get("lines"):
            rep.err("cảnh đầu phải là 'hook' (hoặc 'statement' của tập cũ) có 'lines' — chữ hook phải hiện ngay frame 0")
        check_hook(first_sc, first_b, rep, estimated)
    elif first_sc["stage"] != "hook":
        rep.err("mode story: cảnh đầu phải là stage 'hook' (set kín khung)")

    lang = script_lang(script)
    host = script_host(script)
    valid_moods = CFG["shiba"]["moods"] if host == "lu" else CFG["po"]["moods"]

    if not is_story:
        if lang == "en":
            en_at = None
            for sc, b in beats:
                has_en = bool(b.get("en")) or bool(re.search(r"\b[A-Za-z]{3,}\b", json.dumps(sc["props"], ensure_ascii=False)))
                if has_en:
                    en_at = sec(sc["from"] if sc["stage"] == "hook" else b["from"])
                    break
            if en_at is None or en_at > LIM["firstJapaneseBySec"]:
                rep.err(f"tiếng Anh đầu tiên xuất hiện ở {en_at}s (phải ≤ {LIM['firstJapaneseBySec']}s)")
            else:
                rep.note(f"tiếng Anh lên hình ở {en_at:.1f}s")
        else:
            jp_at = None
            for sc, b in beats:
                on_screen = sc["stage"] in ("word", "versus", "example") or JP_RE.search(json.dumps(sc["props"], ensure_ascii=False))
                if on_screen or JP_RE.search("".join(s["t"] for s in b["say"]["segs"])):
                    jp_at = sec(sc["from"] if on_screen else b["from"])
                    break
            if jp_at is None or jp_at > LIM["firstJapaneseBySec"]:
                rep.err(f"tiếng Nhật đầu tiên xuất hiện ở {jp_at}s (phải ≤ {LIM['firstJapaneseBySec']}s)")
            else:
                rep.note(f"tiếng Nhật lên hình ở {jp_at:.1f}s")

    raw_beats = [b for sc in script["scenes"] for b in sc["beats"]]
    for idx_b, (sc, b) in enumerate(beats):
        dur = sec(b["to"] - b["from"])
        plain = "".join(s["t"] for s in b["say"]["segs"])
        raw_b = raw_beats[idx_b] if idx_b < len(raw_beats) else {}
        if not plain.strip() and not (is_story and raw_b.get("durationSec")):
            rep.err(f"[{b['id']}] thiếu 'say' — nhịp nào nhân vật cũng phải nói")
        if len(plain) > LIM["sayMaxChars"]:
            rep.err(f"[{b['id']}] câu thoại {len(plain)} ký tự (> {LIM['sayMaxChars']}) — tách nhịp")
        if dur > LIM["beatMaxSec"]:
            rep.err(f"[{b['id']}] nhịp dài {dur:.1f}s (> {LIM['beatMaxSec']}s) — màn hình đứng quá lâu")
        if b["po"] not in valid_moods:
            rep.err(f"[{b['id']}] mood '{b['po']}' không có cho {host} (chọn: {', '.join(valid_moods)})")
        for el in b["show"]:
            if el not in STAGE_ELEMENTS.get(sc["stage"], []):
                rep.err(f"[{b['id']}] stage '{sc['stage']}' không có phần tử '{el}' (có: {STAGE_ELEMENTS.get(sc['stage'])})")
    for sc in tl["scenes"]:
        if sc["stage"] not in STAGE_ELEMENTS:
            rep.err(f"stage '{sc['stage']}' không tồn tại (chọn: {', '.join(STAGE_ELEMENTS)})")
        if sc["tint"] not in CFG["tints"]:
            rep.err(f"tint '{sc['tint']}' không tồn tại")

    if not is_story:
        last = tl["scenes"][-1]
        cta = sec(last["to"] - last["from"])
        if last["stage"] != "langoo":
            rep.err("cảnh cuối phải là stage 'langoo'")
        elif cta > LIM["ctaMaxSec"]:
            rep.err(f"CTA dài {cta:.1f}s (> {LIM['ctaMaxSec']}s)")
        else:
            rep.note(f"CTA {cta:.1f}s")
        cta_text = " ".join("".join(s["t"] for s in b["say"]["segs"]) for b in last["beats"])
        if CFG["brand"]["url"] not in cta_text:
            rep.err(f"câu CTA phải nhắc '{CFG['brand']['url']}'")
    if any(b["po"] == "sleepy" for b in tl["scenes"][0]["beats"][:1]) and not script.get("allowSleepyHook"):
        rep.warn("Pô ngủ ở frame 0 (thumbnail) — chỉ nên dùng khi đó chính là trò đùa (đặt allowSleepyHook: true)")

    # series + lịch đăng
    if script.get("format") not in CFG["series"]:
        rep.err(f"format '{script.get('format')}' không phải series nào (chọn: {', '.join(CFG['series'])})")
    elif not is_extra(script["format"]) and script["format"] not in expected_series(script["day"]):
        rep.err(f"ngày {script['day']} không có suất cho series '{script['format']}' — hôm đó đăng: {' + '.join(expected_series(script['day']))}")
    else:
        rep.note(f"series {CFG['series'][script['format']]['tag']} · suất đăng: ngày thứ {script['day']} của lịch, {slot_of(script)}")

    # không nhắc "ngày mấy" ở bất cứ thứ gì người xem thấy/nghe (số ngày chỉ là suất trong lịch đăng)
    DAY_RE = re.compile(r"(?i:\bngày\s*\d)|(?:^|[.!?…:]\s*)Ngày\s+(?:một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)\b")
    seen = list(all_strings(script["scenes"])) + [script.get("post", {}).get(k, "") for k in ("caption", "pinnedComment", "coverText")]
    for text in seen:
        if DAY_RE.search(text):
            rep.err(f"có nhắc số ngày: “{text[:60]}” — bỏ “Ngày N” (teaser dùng “TẬP SAU ▸ …”)")
    card_words = sum(len(l["t"].split()) for l in script["scenes"][0].get("props", {}).get("lines", []))
    if card_words > LIM["hookCardMaxWords"]:
        rep.err(f"thẻ hook {card_words} chữ (> {LIM['hookCardMaxWords']}) — người xem không đọc kịp")

    # nghĩa tiếng Việt hiện trên màn hình thì Pô phải ĐỌC lên (người xem không nhìn màn hình vẫn hiểu)
    norm = lambda x: re.sub(r"[^\w\s]", " ", x.lower()).split()
    for sc in script["scenes"]:
        shown = sc.get("props", {}).get("vi" if sc["stage"] == "example" else "meaning") if sc["stage"] in ("example", "word") else None
        if shown and not script.get("allowSilentMeaning"):
            spoken = " ".join(" ".join(norm(tts_text(b))) for b in sc["beats"])
            if " ".join(norm(shown)) not in spoken:
                rep.err(f"nghĩa “{shown}” hiện trên màn hình nhưng Pô không đọc — thêm vào câu thoại của cảnh '{sc['stage']}' (đúng nguyên văn)")

    for sc in script["scenes"]:
        pr = sc.get("props", {})
        if not (sc["stage"] == "quiz" or (sc["stage"] == "hook" and pr.get("options"))):
            continue
        opts, ans = pr.get("options", []), pr.get("answer")
        if not 2 <= len(opts) <= 4 or not isinstance(ans, int) or not 0 <= ans < len(opts):
            rep.err(f"quiz “{pr.get('label')}”: cần 2–4 options và answer là chỉ số (0 = A)")
            continue
        if not any(b.get("countdown") for b in sc["beats"]):
            rep.err(f"quiz “{pr.get('label')}”: nhịp hỏi phải có \"countdown\" (giây đếm ngược)")
        if not any("answer" in b.get("show", []) for b in sc["beats"]):
            rep.err(f"quiz “{pr.get('label')}”: thiếu nhịp có show: [\"answer\"] để lật đáp án")
        spoken = " ".join(" ".join(norm(tts_text(b))) for b in sc["beats"])
        ans_text = opts[ans].get("vi", "") if isinstance(opts[ans], dict) else str(opts[ans])
        if " ".join(norm(ans_text)) not in spoken:
            rep.err(f"đáp án “{ans_text}” hiện trên màn hình nhưng Pô không đọc — thêm nguyên văn vào câu lật đáp án")

    cr = script.get("creative", {})
    lack = [k for k in ("idea", "moments", "different") if not cr.get(k)]
    if lack:
        rep.warn(f"chưa ghi ý tưởng riêng của tập (creative.{', creative.'.join(lack)}) — SANG-TAO.md")

    blob = " ".join(all_strings({k: v for k, v in script.items() if k != "creative"})).lower()
    for phrase in CFG["banned"]:
        if phrase in blob:
            rep.err(f"cụm từ cấm: “{phrase}”")
    for sc in script["scenes"]:
        for b in sc["beats"]:
            if b.get("ja") and KANJI_RE.search(b["ja"]["text"]):
                rep.err(f"ja.text “{b['ja']['text']}” có kanji — đưa kana để VOICEVOX không đọc sai")
    for _, b, bid in beat_ids(script):
        if JP_RE.search(tts_text(b)):
            rep.err(f"[{bid}] câu thoại có chữ Nhật — thêm trường \"tts\" phiên âm kiểu Việt (vd “a na ta”) cho giọng đọc")
    media = load_media(ep_dir_of(script))
    for src in dict.fromkeys(media_sources(script)):
        if not src or not (ROOT / "public" / src).is_file():
            rep.err(f"ảnh/clip “{src}” không có trong public/ — chạy ./scripts/studio media … hoặc tự bỏ file vào")
        elif Path(src).name not in media:
            rep.err(f"“{Path(src).name}” chưa có ghi chú nguồn trong episodes/{script['id']}/media.json (nguồn, tác giả, giấy phép)")
    if not is_story:
        for k in ("jp", "kana", "meaning"):
            if not script.get("word", {}).get(k):
                rep.err(f"thiếu word.{k}")
    post = script.get("post", {})
    for k in ("caption", "pinnedComment", "hashtags"):
        if not post.get(k):
            rep.err(f"thiếu post.{k}")
    h_lo, h_hi = LIM["hashtags"]
    if post.get("hashtags") and not h_lo <= len(post["hashtags"]) <= h_hi:
        rep.err(f"{len(post['hashtags'])} hashtag (chuẩn {h_lo}–{h_hi})")


def cmd_lint(arg):
    ep_id, d, out, pub = ep_paths(arg)
    script = load_script(d)
    rep = Report(f"LINT kịch bản: {ep_id} (ước lượng)")
    try:
        tl, _ = plan(script, d, real_audio=False)
        check(script, tl, rep, estimated=True)
        # F5 hay đọc hỏng câu Việt quá ngắn đứng ngay trước {ja} (ví dụ “Chữ {ja}…”, “Lúc cụng ly {ja}…”)
        for sc in script["scenes"]:
            for b in sc["beats"]:
                parts = tts_parts(b)
                if b.get("ja") and len(parts) == 2 and parts[0] and len(parts[0].split()) < 4:
                    rep.warn(f"[{b['id']}] câu trước {{ja}} chỉ có {len(parts[0].split())} tiếng (“{parts[0]}”) — giọng F5 dễ đọc hỏng, viết dài ra ≥ 4 tiếng")
    except KeyError as e:
        rep.err(f"kịch bản thiếu trường {e}")
    return rep.show()


# ───────────────────────────── voice ─────────────────────────────
def _max_internal_pause(path):
    a = decode(path, af="highpass=f=80")
    thr = max(float(np.max(np.abs(a))) * 10 ** (-38 / 20), 1e-4)
    hop = int(0.02 * SR)
    n = len(a) // hop
    if n < 5:
        return 0.0
    rms = np.sqrt(np.mean(a[: n * hop].reshape(n, hop) ** 2, axis=1))
    act = np.where(rms > thr)[0]
    if not len(act):
        return 0.0
    sub = rms[act[0]: act[-1] + 1] <= thr
    best_run, cur = 0, 0
    for s in sub:
        if s:
            cur += 1
            best_run = max(best_run, cur)
        else:
            cur = 0
    return best_run * 0.02


def cmd_voice(arg, best=1):
    """Bảo đảm mọi câu thoại có clip giọng đọc.
    provider "vieneu": tự tạo ngay trên máy (hỗ trợ --best N chọn take sạch nhất bằng Whisper).
    provider "saydivoice": ghi voice/todo.json để agent tạo qua MCP."""
    ep_id, d, out, pub = ep_paths(arg)
    script = load_script(d)
    v_default = resolve_voice(script)
    todo_path = d / "voice" / "todo.json"
    takes = max(1, int(best or 1))

    def scan():
        todo, used = [], set()
        for _, b, bid in beat_ids(script):
            bv = resolve_voice(script, b)
            for part, p, txt in beat_voice_files(d, b, bid, script):
                used.add(p.name)
                if not (p.exists() and p.stat().st_size > 2000):
                    item = {"beat": bid if part == 0 else f"{bid}-{part + 1}",
                            "file": str(p.relative_to(ROOT)), "text": txt}
                    if bv != v_default:
                        item["voice"] = bv
                    todo.append(item)
        return todo, used

    rep = Report(f"VOICE: {ep_id} — {v_default['name']} ({v_default['provider']})" + (f" · best-of-{takes}" if takes > 1 else ""))
    todo, used = scan()
    if todo:
        todo_path.write_text(json.dumps({"voice": v_default, "items": todo}, ensure_ascii=False, indent=1), encoding="utf-8")
        local = {"vieneu": ("langoo-vieneu", "LANGOO_VIENEU_PY", "tts_vieneu.py", "VieNeu"),
                 "f5": ("langoo-f5", "LANGOO_F5_PY", "tts_f5.py", "F5-TTS")}
        by_prov = {}
        for it in todo:
            prov = (it.get("voice") or v_default)["provider"]
            by_prov.setdefault(prov, []).append(it)
        ran_any = False
        for prov, p_items in by_prov.items():
            if prov not in local:
                continue
            venv, env_key, tts_script, label = local[prov]
            default_py = Path.home() / ".venvs" / venv / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
            py = os.environ.get(env_key, str(default_py))
            if not Path(py).exists():
                rep.err(f"chưa cài {label} (thiếu {py})")
                return rep.show()
            sub_todo = d / "voice" / f"todo_{prov}.json"
            sub_todo.write_text(json.dumps({"voice": v_default, "items": p_items}, ensure_ascii=False, indent=1), encoding="utf-8")
            print(f"\n  tạo {len(p_items)} clip bằng {label}" + (f" × {takes} take…" if takes > 1 else "…"), flush=True)
            cmd = [py, str(ROOT / "scripts" / tts_script)]
            if takes > 1:
                cmd += ["--takes", str(takes)]
            cmd.append(str(sub_todo))
            env = dict(os.environ)  # thư viện CUDA của Whisper (LD_LIBRARY_PATH, Colab) làm torch của F5 nạp nhầm cuDNN
            env["LD_LIBRARY_PATH"] = ":".join(x for x in env.get("LD_LIBRARY_PATH", "").split(":") if "langoo-whisper" not in x)
            subprocess.run(cmd, stderr=subprocess.DEVNULL, env=env)
            sub_todo.unlink(missing_ok=True)
            ran_any = True
        if ran_any:
            if takes > 1:
                w_norm = lambda s: re.sub(r"[^\w\s]", " ", s.lower()).split()
                for it in todo:
                    dst = ROOT / it["file"]
                    cand_paths = [dst.with_name(f"{dst.stem}.__take{k}{dst.suffix}") for k in range(1, takes + 1)]
                    cand_paths = [cp for cp in cand_paths if cp.exists() and cp.stat().st_size > 2000]
                    if not cand_paths:
                        continue
                    best_p, best_score, best_meta = cand_paths[0], -1e9, ""
                    want_w = w_norm(it["text"])
                    for k, cp in enumerate(cand_paths, 1):
                        got = hear(cp, "vi")
                        ratio = difflib.SequenceMatcher(None, want_w, w_norm(got)).ratio()
                        bad_url = 1.0 if re.search(r"chấm\s*(óc|ốc|oóc)", got.lower()) else 0.0
                        max_p = _max_internal_pause(cp)
                        score = ratio - 0.5 * bad_url - max(0.0, max_p - 0.35) * 0.4
                        if score > best_score:
                            best_p, best_score, best_meta = cp, score, f"take {k}/{len(cand_paths)} ({ratio:.0%}, pause≤{max_p:.2f}s)"
                    shutil.copy2(best_p, dst)
                    for cp in cand_paths:
                        cp.unlink(missing_ok=True)
                    print(f"  ★ chọn {dst.name}: {best_meta}", flush=True)
            todo, used = scan()
    stale = sorted(x.name for x in (d / "voice").glob("vi_*.wav") if x.name not in used)
    if stale:
        rep.note(f"{len(stale)} clip cũ không còn dùng (xóa được): {', '.join(stale)}")
    if not todo:
        todo_path.unlink(missing_ok=True)
        rep.note("đủ giọng đọc cho mọi nhịp")
        return rep.show()
    for t in todo:
        rep.note(f"[{t['beat']}] “{t['text']}”")
    rep.err(f"thiếu {len(todo)} clip ({sum(len(t['text']) for t in todo)} ký tự) — danh sách ở {todo_path.relative_to(ROOT)} (AGENTS.md §4)")
    return rep.show()


# ───────────────────────────── build ─────────────────────────────
def cmd_build(arg):
    ep_id, d, out, pub = ep_paths(arg)
    script = load_script(d)
    tl, events = plan(script, d, real_audio=True)
    rep = Report(f"BUILD: {ep_id}")
    check(script, tl, rep)
    if rep.errors:
        return rep.show()

    n = int(tl["durationInFrames"] / FPS * SR)
    ja, sfx, voice = (np.zeros((n + SR, 2), dtype=np.float32) for _ in range(3))
    duck_ja = np.zeros(n + SR, dtype=np.float32)
    duck_vi = np.zeros(n + SR, dtype=np.float32)

    def put_st(buf, t, a, pan=0.0, pan_to=None):
        i = max(0, int(t * SR))
        st = pan_stereo(a, pan=pan, pan_to=pan_to)
        m = min(len(st), len(buf) - i)
        if m > 0:
            buf[i:i + m] += st[:m]

    for kind, t, payload in events:
        if kind == "ja":
            tt = t
            j_pan = float(payload.get("pan", 0.0))
            for c in payload["clips"]:
                put_st(ja, tt, c, pan=j_pan)
                duck_ja[max(0, int((tt - 0.06) * SR)): int(tt * SR) + len(c) + int(0.1 * SR)] = 1
                tt += len(c) / SR + PACE["jaDuoGapSec"]
        elif kind == "en":
            put_st(ja, t, payload, pan=0.0)
            duck_ja[max(0, int((t - 0.05) * SR)): int(t * SR) + len(payload) + int(0.08 * SR)] = 1
        elif kind == "voice":
            vclip = payload["clip"] if isinstance(payload, dict) else payload
            vpan = float(payload.get("pan", 0.0)) if isinstance(payload, dict) else 0.0
            put_st(voice, t, vclip, pan=vpan)
            duck_vi[max(0, int(t * SR)): int(t * SR) + len(vclip)] = 1
        elif kind == "sfx":
            sfx_path = ROOT / "public" / "audio-kit" / "sfx" / f"{payload['kind']}.wav"
            a = decode_stereo(sfx_path)
            if payload.get("pan", 0.0) != 0.0 or payload.get("panTo") is not None:
                a = decode(sfx_path)
            a = a / max(1e-6, float(np.max(np.abs(a)))) * 10 ** (AUD["sfxPeakDb"] / 20) * payload.get("vol", 1.0)
            put_st(sfx, t, a, pan=payload.get("pan", 0.0), pan_to=payload.get("panTo"))

    # Stereo BGM — supports single track or per-scene Multi-BGM with 0.30s equal-power crossfades
    def load_bgm_st(key, ss_override=None, dur_sec=None, gain_db=0.0):
        cfg = CFG["bgm"][key]
        ss = ss_override if ss_override is not None else cfg["startSec"]
        b = decode_stereo(ROOT / "public" / cfg["file"], ss=ss, t=(dur_sec or (n / SR + 1.0)), loop=True)
        b = to_rms(b, AUD["bgmRmsDb"] + float(gain_db))
        return b

    has_multi_bgm = any(sc.get("bgm") or sc.get("bgmGainDb") for sc in script["scenes"])
    if not has_multi_bgm:
        bgm = load_bgm_st(script.get("bgm", "lobby_time"), script.get("bgmStartSec"), n / SR + 1.0)[: n + SR]
        if len(bgm) < n + SR:
            bgm = np.pad(bgm, ((0, n + SR - len(bgm)), (0, 0)))
    else:
        bgm = np.zeros((n + SR, 2), dtype=np.float32)
        xf = int(0.30 * SR)
        default_key = script.get("bgm", "lobby_time")
        cache_bgm = {}
        for si, (sc_raw, sc_tl) in enumerate(zip(script["scenes"], tl["scenes"])):
            bkey = sc_raw.get("bgm", default_key)
            bgain = float(sc_raw.get("bgmGainDb", 0.0))
            bss = sc_raw.get("bgmStartSec", script.get("bgmStartSec") if bkey == default_key else None)
            ckey = (bkey, bss, bgain)
            if ckey not in cache_bgm:
                cache_bgm[ckey] = load_bgm_st(bkey, bss, n / SR + 2.0, bgain)
            track = cache_bgm[ckey]
            s0 = int(sc_tl["from"] / FPS * SR)
            s1 = int(sc_tl["to"] / FPS * SR) + (SR if si == len(script["scenes"]) - 1 else 0)
            s1 = min(s1, n + SR)
            seg_len = max(0, s1 - s0)
            if seg_len == 0:
                continue
            seg = track[s0:s0 + seg_len].copy()
            if len(seg) < seg_len:
                seg = np.pad(seg, ((0, seg_len - len(seg)), (0, 0)))
            if si > 0:
                prev_key = script["scenes"][si - 1].get("bgm", default_key)
                prev_gain = float(script["scenes"][si - 1].get("bgmGainDb", 0.0))
                if (bkey, bgain) != (prev_key, prev_gain):
                    fl = min(xf, seg_len // 2, s0)
                    if fl > 8:
                        t_xf = np.linspace(0.0, 1.0, fl, dtype=np.float32)[:, None]
                        bgm[s0:s0 + fl] *= np.cos(t_xf * (math.pi / 2.0))
                        seg[:fl] *= np.sin(t_xf * (math.pi / 2.0))
                        bgm[s0:s0 + fl] += seg[:fl]
                        bgm[s0 + fl:s1] = seg[fl:]
                        continue
            bgm[s0:s1] = seg

    # Optional stereo Ambience bed (script.ambience)
    amb = np.zeros((n + SR, 2), dtype=np.float32)
    amb_spec = script.get("ambience")
    if amb_spec:
        if isinstance(amb_spec, str):
            amb_path = ROOT / "public" / "audio-kit" / "ambience" / f"{amb_spec}.wav"
            amb_db = -35.0
        else:
            amb_path = ROOT / "public" / amb_spec["file"]
            amb_db = float(amb_spec.get("rmsDb", -35.0))
        if amb_path.exists():
            ab = decode_stereo(amb_path, t=n / SR + 1.0, loop=True)[: n + SR]
            if len(ab) < n + SR:
                ab = np.pad(ab, ((0, n + SR - len(ab)), (0, 0)))
            amb = to_rms(ab, amb_db)

    win = (np.hanning(int(0.3 * SR)) / np.hanning(int(0.3 * SR)).sum()).astype(np.float32)

    def smooth(x):
        m = len(win)
        n_fft = 1 << (len(x) + m - 1).bit_length()
        out_s = np.fft.irfft(np.fft.rfft(x, n_fft) * np.fft.rfft(win, n_fft), n_fft)
        off = (m - 1) // 2
        return out_s[off: off + len(x)].astype(np.float32)

    d_vi = smooth(duck_vi)
    d_ja = smooth(duck_ja)
    bgm_env = (1 - (1 - 10 ** (AUD["bgmDuckVoiceDb"] / 20)) * d_vi) * (1 - (1 - 10 ** ((AUD["bgmDuckDb"] - AUD["bgmDuckVoiceDb"]) / 20)) * d_ja)
    bgm *= bgm_env[:, None]
    amb *= (1 - (1 - 10 ** (-4.0 / 20)) * np.maximum(d_vi, d_ja))[:, None]

    for kind, t, payload in events:
        if kind == "musicBreak":
            edit = CFG["photoMeme"]
            tail_sec = float(payload) if payload is not None else edit["musicBreakTailSec"]
            start = max(0, round((t - edit["musicBreakLeadSec"]) * SR))
            end = min(len(bgm), round((t + tail_sec) * SR))
            fade = min(round(edit["musicBreakFadeSec"] * SR), (end - start) // 2)
            bgm[start:start + fade] *= np.linspace(1, 0, fade, endpoint=False)[:, None]
            bgm[start + fade:end - fade] = 0
            bgm[end - fade:end] *= np.linspace(0, 1, fade, endpoint=False)[:, None]
        elif kind == "musicMute":
            start = max(0, round(t * SR))
            end = min(len(bgm), round((t + float(payload)) * SR))
            fade_o = min(int(0.10 * SR), max(1, (end - start) // 3))
            fade_i = min(int(0.16 * SR), max(1, (end - start) // 3))
            bgm[start:start + fade_o] *= np.linspace(1, 0, fade_o, endpoint=False)[:, None]
            bgm[start + fade_o:end - fade_i] = 0
            bgm[end - fade_i:end] *= np.linspace(0, 1, fade_i, endpoint=False)[:, None]
            amb[start:start + fade_o] *= np.linspace(1, 0, fade_o, endpoint=False)[:, None]
            amb[start + fade_o:end - fade_i] = 0
            amb[end - fade_i:end] *= np.linspace(0, 1, fade_i, endpoint=False)[:, None]
        elif kind == "tapeStop":
            start = max(0, round(t * SR))
            drop_n = int(payload["drop"] * SR)
            hold_n = int(payload["hold"] * SR)
            fade_in = int(0.14 * SR)
            end_drop = min(len(bgm), start + drop_n)
            end_hold = min(len(bgm), end_drop + hold_n)
            end_fi = min(len(bgm), end_hold + fade_in)
            if end_drop > start + 64:
                bgm[start:end_drop] = tape_stop_stereo(bgm[start:end_drop])
            bgm[end_drop:end_hold] = 0
            if end_fi > end_hold:
                bgm[end_hold:end_fi] *= np.linspace(0, 1, end_fi - end_hold, endpoint=False)[:, None]
            amb[start:end_hold] *= 0.25
        elif kind == "bgmLowpass":
            start = max(0, round(t * SR))
            end = min(len(bgm), round((t + payload["dur"]) * SR))
            if end > start + 64:
                muffled = lowpass_stereo(bgm[start:end], payload["hz"]) * 0.72
                fl = min(int(0.08 * SR), (end - start) // 4)
                if fl > 4:
                    ram = np.linspace(0, 1, fl, dtype=np.float32)[:, None]
                    muffled[:fl] = bgm[start:start + fl] * (1 - ram) + muffled[:fl] * ram
                    muffled[-fl:] = bgm[end - fl:end] * ram + muffled[-fl:] * (1 - ram)
                bgm[start:end] = muffled

    fi, fo = int(0.04 * SR), int(0.65 * SR)
    bgm[:fi] *= np.linspace(0, 1, fi)[:, None]
    bgm[n - fo:n] *= np.linspace(1, 0, fo)[:, None]
    amb[:fi] *= np.linspace(0, 1, fi)[:, None]
    amb[n - fo:n] *= np.linspace(1, 0, fo)[:, None]

    mix = (bgm + amb + ja + sfx + voice)[:n]
    tmp = out / "mix_raw.wav"
    write_wav(tmp, mix)
    master = pub / "audio.m4a"
    gain = 0.0
    for _ in range(3):  # linear gain to target LUFS (no pumping), limiter only as a safety net
        i_raw, _ = loudness(tmp)
        gain = AUD["targetLufs"] - i_raw
        run(["ffmpeg", "-y", "-v", "error", "-i", str(tmp), "-af",
             f"volume={gain:.2f}dB,alimiter=limit={10 ** ((AUD['truePeakMaxDb'] - 1.6) / 20):.3f}:level=false",
             "-c:a", "aac", "-b:a", "192k", str(master)])
        i_fin, pk = loudness(master)
        if abs(i_fin - AUD["targetLufs"]) <= AUD["lufsTolerance"] / 2:
            break
        mix = mix * 10 ** ((AUD["targetLufs"] - i_fin + gain) / 20)
        mix = np.tanh(mix / 0.95) * 0.95
        write_wav(tmp, mix)
    tmp.unlink(missing_ok=True)

    tl["audio"] = {"lufs": i_fin, "truePeakDb": pk, "bgm": script.get("bgm", "lobby_time")}
    (d / "timeline.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding="utf-8")
    rep.note(f"audio {n / SR:.2f}s · {i_fin:.1f} LUFS · peak {pk:.1f} dBFS -> {master.relative_to(ROOT)}")
    rep.note(f"timeline -> {(d / 'timeline.json').relative_to(ROOT)}")
    for sc in tl["scenes"]:
        for b in sc["beats"]:
            print(f"  {b['from'] / FPS:6.2f}s  {sc['stage']:9s} {b['id']:8s} {b['po']:7s} "
                  f"{''.join(s['t'] for s in b['say']['segs'])}")
    return rep.show()


# ───────────────────────────── verify ─────────────────────────────
_models = {}


def whisper(lang):
    name = CFG["whisper"][lang]
    if name not in _models:
        from faster_whisper import WhisperModel
        dev = os.environ.get("LANGOO_WHISPER_DEVICE", "cpu")  # máy Colab GPU: LANGOO_WHISPER_DEVICE=cuda
        _models[name] = (WhisperModel(name, device="cuda", compute_type="float16") if dev == "cuda"
                         else WhisperModel(name, device="cpu", compute_type="int8", cpu_threads=os.cpu_count() or 4))
    return _models[name]


def hear(path, lang, prompt=None):
    a = np.frombuffer(run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"]).stdout,
                      dtype=np.float32)
    pad = np.zeros(8000, dtype=np.float32)  # 0.5 s of silence each side: very short clips are otherwise misheard
    a = np.concatenate([pad, a, pad])
    segs, _ = whisper(lang).transcribe(a, language=lang, beam_size=5, initial_prompt=prompt, condition_on_previous_text=False)
    return "".join(s.text for s in segs).strip()


def kana_norm(s):
    s = "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)
    return re.sub(r"[^\u3041-\u3096]", "", s)


def cmd_verify(arg):
    ep_id, d, out, pub = ep_paths(arg)
    script = load_script(d)
    rep = Report(f"VERIFY (Whisper nghe lại): {ep_id}")
    results = []
    # Tên file clip chứa hash nội dung -> đã nghe clip nào thì nhớ luôn, lần sau chỉ nghe clip mới/sửa.
    cache_path = d / "voice" / "heard.json"
    cache = json.loads(cache_path.read_text(encoding="utf-8")) if cache_path.exists() else {}

    def heard(p, lang, prompt=None):
        key = f"{p.name}|{CFG['whisper'][lang]}|{'p' if prompt else '-'}"
        if key not in cache:
            cache[key] = hear(p, lang, prompt)
        return cache[key]

    for sc in script["scenes"]:
        for b in sc["beats"]:
            if b.get("ja"):
                strip = lambda x: re.sub(r"[\s、。！？!?,.　]", "", x)
                wants = [kana_norm(b["ja"]["text"]).replace("う", "")]
                if b["ja"].get("kanji"):
                    wants.append(strip(b["ja"]["kanji"]))
                for spk in b["ja"].get("speakers", [2]):
                    p = ja_cache_path(d, b["ja"]["text"], spk)
                    hs = [heard(p, "ja", "これは ひらがな だけ で かいた ぶんしょう です。"), heard(p, "ja")]
                    gots = [kana_norm(h).replace("う", "") for h in hs] + [strip(h) for h in hs]
                    ratio = max(difflib.SequenceMatcher(None, w, g).ratio() for w in wants for g in gots if g) if any(gots) else 0.0
                    ok = ratio >= 0.8
                    state = "khớp" if ok else "LỆCH — nghe lại bằng tai"
                    results.append({"text": b["ja"]["text"], "speaker": spk, "heard": " / ".join(hs), "match": round(ratio, 2), "state": state})
                    (rep.note if ok else rep.warn)(f"s{spk} “{b['ja']['text']}” → máy nghe “{' / '.join(hs)}” ({ratio:.0%}){'' if ok else ' — NGHE LẠI BẰNG TAI'}")
            for ei in en_items_of(b):
                en_cfg = CFG.get("enTts", {"voice": "en-US-AndrewNeural", "rate": "-6%"})
                p = en_cache_path(d, ei["text"], ei.get("voice") or en_cfg["voice"], ei.get("rate") or en_cfg.get("rate", "-6%"))
                if not p.exists():
                    rep.err(f"thiếu clip tiếng Anh “{ei['text']}”")
                    continue
                got_en = heard(p, "en")
                ew = lambda s: re.sub(r"[^\w\s]", " ", s.lower()).split()
                ratio = difflib.SequenceMatcher(None, ew(ei["text"]), ew(got_en)).ratio()
                ok = ratio >= 0.8
                state = "khớp" if ok else "LỆCH — nghe lại bằng tai"
                results.append({"text": ei["text"], "enVoice": ei.get("voice") or en_cfg["voice"], "heard": got_en, "match": round(ratio, 2), "state": state})
                (rep.note if ok else rep.warn)(f"EN “{ei['text']}” → máy nghe “{got_en}” ({ratio:.0%}){'' if ok else ' — NGHE LẠI BẰNG TAI'}")
    words = lambda x: re.sub(r"[^\w\s]", " ", x.lower()).split()
    url_words = words(CFG["brand"]["urlSpoken"])
    for _, b, bid in beat_ids(script):
      for part, p, want in beat_voice_files(d, b, bid, script):
        bid_p = bid if part == 0 else f"{bid}-{part + 1}"
        if not p.exists():
            rep.err(f"[{bid_p}] thiếu clip giọng đọc")
            continue
        got = heard(p, "vi")
        # ASR writes the spelled-out domain back as "langoo.org" — fold both sides to the same token before comparing
        fold = lambda x: " ".join(words(x)).replace(" ".join(url_words), "URL")
        got_f = re.sub(r"\blan\w*\s*g\w*(\s+chấm)?\s+(org|o rờ gờ|o r g)\b", "URL", " ".join(words(got)))
        ratio = difflib.SequenceMatcher(None, fold(want).split(), got_f.split()).ratio()
        entry = {"beat": bid_p, "want": want, "heard": got, "match": round(ratio, 2)}
        for phrase in CFG["banned"]:
            if phrase in got.lower():
                rep.err(f"[{bid_p}] giọng đọc chứa cụm cấm “{phrase}”")
        if CFG["brand"]["urlSpoken"] in want:
            bad = re.search(r"chấm\s+(óc|ốc|oóc|ooc|ót)\b", got.lower())
            entry["url"] = "ĐỌC SAI" if bad else ("ok" if "URL" in got_f else "không chắc")
            if bad:
                rep.err(f"[{bid_p}] tên miền bị đọc thành “{bad.group(0)}” — tạo lại clip")
            elif "URL" not in got_f:
                rep.warn(f"[{bid_p}] máy không nghe rõ tên miền (“{got}”) — NGHE LẠI BẰNG TAI")
        results.append(entry)
        (rep.note if ratio >= CFG["whisper"]["viWarnBelow"] else rep.warn)(
            f"[{bid_p}] khớp {ratio:.0%} — máy nghe “{got}”" + ("" if ratio >= CFG["whisper"]["viWarnBelow"] else " — NGHE LẠI BẰNG TAI"))
    master = pub / "audio.m4a"
    if not master.exists():
        rep.err("chưa có audio — chạy build trước")
    else:
        i, pk = loudness(master)
        ok = abs(i - AUD["targetLufs"]) <= AUD["lufsTolerance"] and pk <= AUD["truePeakMaxDb"]
        (rep.note if ok else rep.err)(f"master {i:.1f} LUFS (chuẩn {AUD['targetLufs']}±{AUD['lufsTolerance']}), peak {pk:.1f} dBFS (≤ {AUD['truePeakMaxDb']})")
        results.append({"lufs": i, "truePeakDb": pk})
    (out / "verify.json").write_text(json.dumps(results, ensure_ascii=False, indent=1), encoding="utf-8")
    live = {x.name for x in (d / "voice").glob("*.wav")}
    cache = {k: v for k, v in cache.items() if k.split("|")[0] in live}
    cache_path.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")
    return rep.show()


# ───────────────────────────── render ─────────────────────────────
def cmd_render(arg):
    ep_id, d, out, pub = ep_paths(arg)
    if not (d / "timeline.json").exists():
        sys.exit("Chưa có timeline.json — chạy build trước")
    mp4 = out / f"{ep_id}.mp4"
    print(f"\n=== RENDER: {ep_id} ===")
    npx = shutil.which("npx") or ("npx.cmd" if os.name == "nt" else "npx")
    r = subprocess.run([npx, "remotion", "render", "src/index.ts", "PoDiary", str(mp4),
                        f"--props={d / 'timeline.json'}", "--log=error"], cwd=ROOT)
    if r.returncode != 0 or not mp4.exists():
        print("  ✖ render lỗi")
        return False
    print(f"  ✓ {mp4.relative_to(ROOT)} ({mp4.stat().st_size / 1e6:.1f} MB)")
    return True


# ───────────────────────────── qa ─────────────────────────────
def cmd_qa(arg):
    ep_id, d, out, pub = ep_paths(arg)
    mp4 = out / f"{ep_id}.mp4"
    tl = json.loads((d / "timeline.json").read_text(encoding="utf-8"))
    rep = Report(f"QA video: {ep_id}")
    if not mp4.exists():
        rep.err("chưa render")
        return rep.show()
    probe = json.loads(run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_name,width,height,r_frame_rate",
                            "-of", "json", str(mp4)]).stdout)
    v = next(s for s in probe["streams"] if s.get("width"))
    dur = float(probe["format"]["duration"])
    if (v["width"], v["height"], v["r_frame_rate"]) != (CFG["video"]["width"], CFG["video"]["height"], f"{FPS}/1"):
        rep.err(f"sai định dạng: {v['width']}x{v['height']} @ {v['r_frame_rate']}")
    if abs(dur - tl["durationInFrames"] / FPS) > 0.15:
        rep.err(f"độ dài video {dur:.2f}s lệch timeline {tl['durationInFrames'] / FPS:.2f}s")

    W, H, STEP = 54, 96, 5
    raw = run(["ffmpeg", "-v", "error", "-i", str(mp4), "-vf", f"fps={STEP},scale={W}:{H},format=gray", "-f", "rawvideo", "-"]).stdout
    fr = np.frombuffer(raw, dtype=np.uint8).reshape(-1, H, W).astype(np.int16)
    if fr.mean(axis=(1, 2)).min() < 12:
        rep.err(f"có khung hình gần đen ở ~{int(fr.mean(axis=(1, 2)).argmin()) / STEP:.1f}s")
    change = (np.abs(np.diff(fr, axis=0)) > 12).mean(axis=(1, 2))
    # "sự kiện thị giác" = trong 0.4s có ≥ 4% điểm ảnh đổi (đổi dáng Pô, chữ mới, thẻ mới, chuyển cảnh)
    win = np.convolve(change, np.ones(2), mode="same")
    ev = np.where(win >= 0.04)[0]
    gaps = np.diff(np.concatenate([[0], ev, [len(change)]])) / STEP
    longest = float(gaps.max()) if len(gaps) else dur
    (rep.note if longest <= LIM["maxStaticSec"] else rep.err)(
        f"đoạn dài nhất không có thay đổi thị giác: {longest:.1f}s (chuẩn ≤ {LIM['maxStaticSec']}s)")
    H = CFG["hook"]
    moving = float(change[: int(H["motionWindowSec"] * STEP)].mean() * 100)
    script_fmt = json.loads((d / "script.json").read_text(encoding="utf-8")).get("format")
    series_min = CFG["series"].get(script_fmt, {}).get("hookMotionMinPct")
    need = series_min or H["motionMinPct"]
    (rep.note if moving >= need else (rep.err if series_min else rep.warn))(
        f"hook: trung bình {moving:.1f}% điểm ảnh đổi mỗi 0.2s trong {H['motionWindowSec']}s đầu (chuẩn ≥ {need}%)")
    rows = fr[::STEP, :, 4:W - 4]
    blank = float(((rows.max(axis=2) - rows.min(axis=2)) < 14).mean() * 100)
    (rep.note if blank <= LIM["blankRowsWarnPct"] else rep.warn)(f"màn hình trống: {blank:.0f}% số dòng (cảnh báo > {LIM['blankRowsWarnPct']}%)")
    i, pk = loudness(mp4)
    ok = abs(i - AUD["targetLufs"]) <= AUD["lufsTolerance"] and pk <= AUD["truePeakMaxDb"] + 0.5
    (rep.note if ok else rep.err)(f"audio trong mp4: {i:.1f} LUFS, peak {pk:.1f} dBFS")

    # contact sheet: 1 khung / nhịp (ở 80% nhịp) + frame 0 (thumbnail)
    shots = [(0.0, "frame 0")] + [((b["from"] + 0.8 * (b["to"] - b["from"])) / FPS, b["id"]) for sc in tl["scenes"] for b in sc["beats"]]
    tmp = out / "_sheet"
    tmp.mkdir(exist_ok=True)
    font_opt = f":fontfile='{(ROOT / 'public' / 'fonts' / 'Baloo2.ttf').as_posix().replace(':', chr(92) + ':')}'" if os.name == "nt" else ""
    for k, (t, label) in enumerate(shots):
        run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t:.3f}", "-i", str(mp4), "-frames:v", "1", "-vf",
             f"scale=360:640,drawtext=text='{label} {t:.1f}s'{font_opt}:x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.65",
             str(tmp / f"{k:02d}.jpg")])
    cols = min(len(shots), 5)
    rows_n = math.ceil(len(shots) / cols)
    run(["ffmpeg", "-y", "-v", "error", "-i", str(tmp / "%02d.jpg"), "-vf", f"tile={cols}x{rows_n}", "-frames:v", "1", "-q:v", "3", str(out / "sheet.jpg")])
    run(["ffmpeg", "-y", "-v", "error", "-ss", "0", "-i", str(mp4), "-frames:v", "1", "-q:v", "2", str(out / "frame0.jpg")])
    for p in tmp.iterdir():
        p.unlink()
    tmp.rmdir()
    qa = {"durationSec": dur, "hookMotionPct": round(moving, 1), "longestStaticSec": longest, "blankRowsPct": round(blank, 1), "lufs": i, "truePeakDb": pk,
          "errors": rep.errors, "warnings": rep.warnings}
    (out / "qa.json").write_text(json.dumps(qa, ensure_ascii=False, indent=1), encoding="utf-8")
    rep.note(f"contact sheet -> {(out / 'sheet.jpg').relative_to(ROOT)}")
    return rep.show()


# ───────────────────────────── post ─────────────────────────────
def cmd_post(arg):
    ep_id, d, out, pub = ep_paths(arg)
    script = load_script(d)
    post = script["post"]
    speakers = sorted({s for sc in script["scenes"] for b in sc["beats"] if b.get("ja") for s in b["ja"].get("speakers", [2])})
    credits = []
    if speakers:
        # format required by the character terms: one "VOICEVOX:<name>" per voice, e.g. "VOICEVOX:四国めたん、VOICEVOX:青山龍星"
        credits.append("、".join(f"VOICEVOX:{CFG['voicevox'].get(str(s), f'speaker {s}')}" for s in speakers))
    credits.append(CFG["bgm"][script.get("bgm", "lobby_time")]["credit"])
    media = load_media(d)
    for src in media_sources(script):
        c = media_credit(media.get(Path(src).name, {}))
        if c and c not in credits:
            credits.append(c)
    qa = json.loads((out / "qa.json").read_text(encoding="utf-8")) if (out / "qa.json").exists() else {}
    ver = json.loads((out / "verify.json").read_text(encoding="utf-8")) if (out / "verify.json").exists() else []
    ja_lines = [f"- [ ] s{r['speaker']} “{r['text']}” — máy nghe “{r['heard']}” ({r['state']})" for r in ver if "speaker" in r]
    en_lines = [f"- [ ] EN “{r['text']}” — máy nghe “{r['heard']}” ({r['state']})" for r in ver if "enVoice" in r]
    native_lines = ja_lines + en_lines
    deck_name = "Bẫy Từ Quen Cùng Lu" if script_lang(script) == "en" else "Nhật ký Pô"
    vi_flag = [f"- [ ] [{r['beat']}] “{r['want']}” — máy nghe “{r['heard']}” ({r['match']:.0%})"
               for r in ver if "beat" in r and (r["match"] < CFG["whisper"]["viWarnBelow"] or r.get("url") not in (None, "ok"))]
    w = script.get("word") or {"jp": "", "kana": "", "meaning": ""}
    words = next((sc["props"]["words"] for sc in script["scenes"] if sc["stage"] == "langoo" and sc.get("props", {}).get("words")),
                 script.get("vocab") or ([w] if w.get("jp") else []))
    platform_note = "YouTube Shorts (bản riêng tối ưu Subscribe + Comment)" if script.get("platform") == "youtube" else "TikTok / Reels"
    bio_item = ("- [ ] Ghim ngay **Comment ghim** (đặt câu đố ở dòng đầu để kéo bình luận) và bật phụ đề / playlist trên YouTube Studio"
                if script.get("platform") == "youtube"
                else "- [ ] Phần mô tả hồ sơ TikTok có ghi `langoo.org` (chưa đủ 1.000 follower thì chưa gắn được link bấm)")
    is_story = is_story_script(script)
    vocab_section = (
        "## Từ vựng tiếng Nhật cài ngầm trong tập (để dẫn tự nhiên ở Comment ghim)\n"
        + "\n".join(f"- **{x['jp']}** ({x['kana']}) — {x['meaning']}" for x in words)
        if is_story
        else "## Việc trên langoo.org trước khi đăng\n"
        + "\n".join(f"- [ ] Từ **{x['jp']}** ({x['kana']}) đã có trong bộ thẻ công khai “{deck_name}” (xem PLAYBOOK §7)" for x in words)
    )
    md = f"""# {ep_id} — {script['title']}

Video: `out/{ep_id}/{ep_id}.mp4` · {qa.get('durationSec', 0):.1f}s · {qa.get('lufs', 0):.1f} LUFS · Nền tảng: **{platform_note}**
Series: **{CFG['series'][script['format']]['playlist']}** (thêm vào playlist cùng tên) · suất đăng: **ngày thứ {script['day']} của lịch, {slot_of(script)}**

## {'Tiêu đề + Mô tả YouTube Shorts' if script.get('platform') == 'youtube' else 'Caption (dán nguyên khối)'}

{post['caption']}

{' '.join('#' + h.lstrip('#') for h in post['hashtags'])}

{chr(10).join(credits)}

## Comment ghim (đăng ngay sau khi lên bài)

{post['pinnedComment']}
{f'''
## Comment thứ hai (trả lời ngay dưới comment ghim — mỗi comment tối đa 150 ký tự)

{post['replyComment']}
''' if post.get('replyComment') else ''}
## Ảnh bìa
Chọn khung ở giây 0 (`out/{ep_id}/frame0.jpg`). Chữ bìa: **{post.get('coverText', w['jp'] + ' = ?')}**

{vocab_section}
{bio_item}

## Chỉ người mới kiểm được (máy không nghe/không cảm được)
{chr(10).join(native_lines) if native_lines else '- (không có câu ngoại ngữ)'}
{chr(10).join(vi_flag) if vi_flag else '- (mọi câu tiếng Việt máy nghe đều khớp kịch bản)'}
- [ ] Bật loa điện thoại nghe 1 lượt: giọng có tự nhiên không, tên miền đọc có đúng không, nhạc có lấn giọng không
- [ ] Tắt tiếng xem 1 lượt: vẫn hiểu và vẫn buồn cười
- [ ] Đọc lại câu chữ: có câu nào Pô “nói như sách” không

## Sau khi đăng
Ghi số liệu 24h và 72h vào `metrics.csv` (cột có sẵn), rồi đọc mục “Đọc số liệu” trong PLAYBOOK.md.
"""
    (out / "post.md").write_text(md, encoding="utf-8")
    print(f"\n=== POST: {ep_id} ===\n  ✓ {(out / 'post.md').relative_to(ROOT)}")
    return True


def cmd_plan(_arg=None):
    """Lịch đăng: mỗi ngày cần 2 tập nào, tập nào đã có, còn thiếu gì."""
    eps = {}
    for sp in sorted((ROOT / "episodes").glob("*/script.json")):
        sc = json.loads(sp.read_text(encoding="utf-8"))
        if sc.get("platform") == "youtube":
            continue
        if "day" in sc and sc.get("format") in CFG["series"]:
            eps.setdefault((sc["day"], sc["format"]), []).append(sc["id"])
    last = max([d for d, _ in eps] + [0])
    slots = CFG["schedule"]["slots"]
    print(f"\n=== LỊCH ĐĂNG (2 video/ngày: {slots['alternate']} series xen kẽ · {slots['daily']} series hằng ngày) ===")
    missing = 0
    for day in range(1, last + 4):
        daily, alt = expected_series(day)
        cells = []
        for key, slot in ((alt, slots["alternate"]), (daily, slots["daily"])):
            have = eps.get((day, key), [])
            missing += 0 if have or day > last else 1
            cells.append(f"{slot} {CFG['series'][key]['tag']:13s} {'✓ ' + have[0] if have else ('✖ THIẾU' if day <= last else '· chưa viết')}")
        print(f"  NGÀY {day:2d} │ {cells[0]:42s} │ {cells[1]}")
    print(f"  {'✓ đủ tập' if not missing else f'✖ thiếu {missing} tập'} cho các ngày 1–{last}")

    # teaser chain: within a series, each teaser announces the next episode ("TẬP SAU ▸ …")
    by_series = {}
    for (day, key), ids in eps.items():
        for i in ids:
            by_series.setdefault(key, []).append((day, i))
    bad = []
    print("\n  Chuỗi nhá hàng (đọc lướt xem teaser có đúng tập kế không):")
    for key, lst in by_series.items():
        if is_extra(key):
            continue
        lst.sort()
        for n, (day, i) in enumerate(lst):
            sc = json.loads((ROOT / "episodes" / i / "script.json").read_text(encoding="utf-8"))
            teaser = next((s.get("props", {}).get("teaser", "") for s in sc["scenes"] if s["stage"] == "langoo"), "")
            nxt = lst[n + 1][1] if n + 1 < len(lst) else "(chưa có tập kế)"
            print(f"    {i:16s} → {nxt:18s} {teaser}")
            if not teaser.startswith("TẬP SAU ▸"):
                bad.append(f"{i}: teaser phải có dạng “TẬP SAU ▸ …”")
    for b in bad:
        print(f"  ⚠ {b}")
    return True


def cmd_all(arg, best=1):
    for step in (cmd_lint, lambda x: cmd_voice(x, best=best), cmd_build, cmd_verify, cmd_render, cmd_qa, cmd_post):
        if not step(arg):
            name = step.__name__[4:] if hasattr(step, "__name__") and step.__name__.startswith("cmd_") else "voice"
            print(f"\nDỪNG ở bước {name}.")
            return False
    return True


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=["lint", "voice", "build", "verify", "render", "qa", "post", "all", "plan", "media"])
    ap.add_argument("episode", nargs="?", default="", help="id tập (vd d01-benkyou) hoặc đường dẫn tới thư mục/script.json")
    ap.add_argument("slug", nargs="?", help="(media) tên file ảnh, vd ramen-shop")
    ap.add_argument("query", nargs="?", help="(media) từ khoá tìm ảnh")
    ap.add_argument("--pick", type=int, help="(media) cài ứng viên số N")
    ap.add_argument("--best", type=int, default=1, help="(voice/all) tạo N take mỗi clip rồi dùng Whisper chọn take sạch nhất")
    a = ap.parse_args()
    if a.cmd == "media":
        sys.exit(0 if cmd_media(a.episode, a.slug, a.query, a.pick) else 1)
    if a.cmd in ("voice", "all"):
        sys.exit(0 if globals()[f"cmd_{a.cmd}"](a.episode, best=a.best) else 1)
    sys.exit(0 if globals()[f"cmd_{a.cmd}"](a.episode) else 1)
