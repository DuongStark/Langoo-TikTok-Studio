#!/usr/bin/env python3
"""
Langoo TikTok Studio — Audio Mastering Engine v3
- Downloads SaydiVoice HD WAV clips for Vietnamese narration (speed=1.0, ZERO double speedup)
- Supports native VOICEVOX Duo (`voicevox_duo`) for Japanese pronunciation:
    Turn 1: Shikoku Metan (speaker=2, anime female, tempo=0.88) -> 0.65s gap -> Turn 2: Aoyama Ryusei (speaker=13, anime male, tempo=0.88)
- Gentle silence trimming (-52dB with 60ms safety tail so NO Vietnamese tone/consonant is swallowed)
- Normalizes vocals cleanly to -14 LUFS broadcast standard
- Mixes real curated gentle BGM (-16 LUFS, bgm_volume=0.23) with phone-friendly sidechain ducking (ratio=1.45)
- Layers Langoo Foley SFX (tick_wood, answer_chime, soft page_turn) and prints exact frame-accurate timings.json
"""
import json
import os
import subprocess
import sys
import time
import urllib.parse
import urllib.request

def get_duration(path: str) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        path
    ]).decode().strip()
    return float(out)

def fetch_voicevox_wav(text: str, speaker: int, out_path: str):
    if os.path.exists(out_path) and os.path.getsize(out_path) > 1000:
        return
    url = f"https://api.tts.quest/v3/voicevox/synthesis?speaker={speaker}&text={urllib.parse.quote(text)}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=25) as r:
        data = json.loads(r.read().decode())
    if not data.get("success"):
        raise RuntimeError(f"VOICEVOX synthesis failed for speaker={speaker}: {data}")
    status_url = data["audioStatusUrl"]
    wav_url = data["wavDownloadUrl"]
    for _ in range(35):
        with urllib.request.urlopen(urllib.request.Request(status_url, headers={"User-Agent": "Mozilla/5.0"}), timeout=15) as sr:
            st = json.loads(sr.read().decode())
        if st.get("isAudioReady"):
            break
        time.sleep(0.45)
    with urllib.request.urlopen(urllib.request.Request(wav_url, headers={"User-Agent": "Mozilla/5.0"}), timeout=25) as wr, open(out_path, "wb") as f:
        f.write(wr.read())

def clean_single_vocal(raw_path: str, out_wav: str, tempo: float = 1.0, gain_db: float = 0.0):
    af_parts = []
    if abs(tempo - 1.0) > 0.005:
        af_parts.append(f"atempo={tempo}")
    af_parts.extend([
        "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-52dB",
        "areverse,silenceremove=start_periods=1:start_duration=0.06:start_threshold=-52dB,areverse",
        "apad=pad_dur=0.06",
        "highpass=f=80",
        "loudnorm=I=-14:TP=-1.5:LRA=8",
    ])
    if abs(gain_db) > 0.01:
        af_parts.append(f"volume={gain_db}dB")
        af_parts.append("alimiter=limit=0.95")
    subprocess.run([
        "ffmpeg", "-y", "-i", raw_path,
        "-af", ",".join(af_parts), "-ar", "44100", "-ac", "2", out_wav
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def concat_with_gaps(wav_paths: list, gap_sec: float, out_wav: str):
    inputs = []
    filters = []
    labels = []
    t_acc = 0.0
    for i, wp in enumerate(wav_paths):
        inputs.extend(["-i", wp])
        delay_ms = int(round(t_acc * 1000))
        filters.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[r{i}]")
        labels.append(f"[r{i}]")
        t_acc += get_duration(wp) + (gap_sec if i < len(wav_paths) - 1 else 0.0)
    fc = ";".join(filters) + ";" + "".join(labels) + f"amix=inputs={len(wav_paths)}:duration=longest:normalize=0,atrim=0:{t_acc:.4f}[rout]"
    subprocess.run([
        "ffmpeg", "-y", *inputs,
        "-filter_complex", fc, "-map", "[rout]",
        "-ar", "44100", "-ac", "2", out_wav
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def main():
    if len(sys.argv) < 2:
        print("Usage: build-episode-audio.py <episode_dir>")
        sys.exit(1)

    ep_dir = os.path.abspath(sys.argv[1])
    studio_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    manifest_path = os.path.join(ep_dir, "audio_manifest.json")
    with open(manifest_path, "r", encoding="utf-8") as f:
        cfg = json.load(f)

    ep_id = cfg["episode_id"]
    work_dir = os.path.join(ep_dir, "audio_work_v3")
    os.makedirs(work_dir, exist_ok=True)
    pub_ep_dir = os.path.join(studio_root, "public", "episodes", ep_id)
    os.makedirs(pub_ep_dir, exist_ok=True)

    clip_timings = {}
    t = cfg.get("lead_in_sec", 0.15)
    scenes_out = []
    cur_scene_id = None
    cur_scene_start = 0.0

    for item in cfg["clips"]:
        cid = item["id"]
        scene_id = item["scene_id"]
        tempo = item.get("tempo", 1.0)
        gap_after = item.get("gap_after", 0.24)
        gain_db = item.get("gain_db", 0.0)
        clean_wav = os.path.join(work_dir, f"{cid}.wav")

        if "voicevox_duo" in item:
            # Native 2-speaker anime Japanese pronunciation (default: Shikoku Metan [2] -> Aoyama Ryusei [13])
            vv = item["voicevox_duo"]
            vv_text = vv["text"]
            speakers = vv.get("speakers", [2, 13])
            vv_gap = float(vv.get("gap", 0.65))
            vv_tempo = float(vv.get("tempo", 0.88))
            turn_wavs = []
            for idx_s, spk in enumerate(speakers):
                raw_s = os.path.join(work_dir, f"{cid}_vv_{spk}.wav")
                cln_s = os.path.join(work_dir, f"{cid}_vv_{spk}_clean.wav")
                fetch_voicevox_wav(vv_text, int(spk), raw_s)
                # Slightly slower 0.88x Japanese delivery + +2.5 dB boost for crisp learner clarity
                clean_single_vocal(raw_s, cln_s, tempo=vv_tempo, gain_db=item.get("gain_db", 2.5))
                turn_wavs.append(cln_s)
            concat_with_gaps(turn_wavs, vv_gap, clean_wav)
        else:
            repeat = int(item.get("repeat", 1))
            repeat_gap = float(item.get("repeat_gap", 0.42))
            # Cache key includes a hash of the source URL: a regenerated clip (new URL) is ALWAYS re-downloaded.
            # Raw clips live in episodes/<ep>/voice/ (tracked by git) because SaydiVoice URLs expire after 7 days.
            import hashlib
            voice_dir = os.path.join(ep_dir, "voice")
            os.makedirs(voice_dir, exist_ok=True)
            src_hash = hashlib.sha1(item["source"].encode()).hexdigest()[:8]
            raw_path = os.path.join(voice_dir, f"{cid}.{src_hash}.wav")
            if not os.path.exists(raw_path) or os.path.getsize(raw_path) < 1000:
                if item["source"].startswith("http"):
                    req = urllib.request.Request(item["source"], headers={"User-Agent": "Mozilla/5.0"})
                    with urllib.request.urlopen(req, timeout=30) as resp, open(raw_path, "wb") as out_f:
                        out_f.write(resp.read())
                else:
                    subprocess.run(["cp", item["source"], raw_path], check=True)
            single_wav = os.path.join(work_dir, f"{cid}_single.wav")
            clean_single_vocal(raw_path, single_wav, tempo=tempo, gain_db=gain_db)
            if repeat > 1:
                concat_with_gaps([single_wav] * repeat, repeat_gap, clean_wav)
            else:
                subprocess.run(["cp", single_wav, clean_wav], check=True)

        dur = round(get_duration(clean_wav), 3)

        if cur_scene_id is None:
            cur_scene_id = scene_id
            cur_scene_start = 0.0
        elif scene_id != cur_scene_id:
            scenes_out.append({"id": cur_scene_id, "startSec": round(cur_scene_start, 3), "endSec": round(t, 3)})
            cur_scene_id = scene_id
            cur_scene_start = t

        clip_timings[cid] = {
            "scene_id": scene_id,
            "startSec": round(t, 3),
            "endSec": round(t + dur, 3),
            "dur": dur,
            "wav": clean_wav,
        }
        print(f"  [{scene_id}] {cid}: {t:.2f}s -> {t+dur:.2f}s ({dur:.2f}s)")
        t += dur + gap_after

    total_dur = round(t + cfg.get("tail_sec", 0.35), 3)
    if cur_scene_id is not None:
        scenes_out.append({"id": cur_scene_id, "startSec": round(cur_scene_start, 3), "endSec": total_dur})

    # Assemble vocal bus
    voc_inputs = []
    voc_filters = []
    voc_labels = []
    for idx, (cid, info) in enumerate(clip_timings.items()):
        voc_inputs.extend(["-i", info["wav"]])
        delay_ms = int(round(info["startSec"] * 1000))
        voc_filters.append(f"[{idx}:a]adelay={delay_ms}|{delay_ms}[v{idx}]")
        voc_labels.append(f"[v{idx}]")

    voc_bus = os.path.join(work_dir, "vocal_bus.wav")
    fc_voc = ";".join(voc_filters) + ";" + "".join(voc_labels) + f"amix=inputs={len(voc_labels)}:duration=longest:normalize=0,apad=whole_dur={total_dur}[vout]"
    subprocess.run([
        "ffmpeg", "-y", *voc_inputs,
        "-filter_complex", fc_voc, "-map", "[vout]",
        "-t", str(total_dur), "-ar", "44100", "-ac", "2", voc_bus
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # Pre-normalize real BGM
    bgm_src = os.path.join(studio_root, "public", cfg["bgm_src"])
    bgm_start = cfg.get("bgm_start_sec", 0.0)
    bgm_norm = os.path.join(work_dir, "bgm_norm.wav")
    subprocess.run([
        "ffmpeg", "-y", "-ss", str(bgm_start), "-stream_loop", "-1", "-i", bgm_src,
        "-t", str(total_dur),
        "-af", f"loudnorm=I=-16:TP=-2:LRA=11,afade=t=in:st=0:d=0.6,afade=t=out:st={max(0, total_dur-1.2)}:d=1.2",
        "-ar", "44100", "-ac", "2", bgm_norm
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    mix_inputs = ["-i", bgm_norm, "-i", voc_bus]
    sfx_filters = []
    sfx_labels = []
    for s_idx, sfx in enumerate(cfg.get("sfx", []), start=2):
        sfx_path = os.path.join(studio_root, "public", "audio-kit", "sfx", f"{sfx['kind']}.wav")
        mix_inputs.extend(["-i", sfx_path])
        if "clip_id" in sfx and sfx["clip_id"] in clip_timings:
            ref_key = "endSec" if sfx.get("anchor") == "end" else "startSec"
            t_sfx = max(0.0, clip_timings[sfx["clip_id"]][ref_key] + sfx.get("offset_sec", 0.0))
        else:
            t_sfx = max(0.0, sfx.get("at_sec", 0.0))
        delay_ms = int(round(t_sfx * 1000))
        vol = sfx.get("volume", 0.35)
        sfx_filters.append(f"[{s_idx}:a]adelay={delay_ms}|{delay_ms},volume={vol}[sx{s_idx}]")
        sfx_labels.append(f"[sx{s_idx}]")

    bgm_vol = cfg.get("bgm_volume", 0.23)
    fc_parts = [
        f"[0:a]volume={bgm_vol}[bgm_raw]",
        "[1:a]asplit=2[voc_main][voc_sc]",
        "[bgm_raw][voc_sc]sidechaincompress=threshold=0.07:ratio=1.45:attack=30:release=320:makeup=1[bgm_ducked]",
    ] + sfx_filters

    final_inputs = ["[bgm_ducked]", "[voc_main]"] + sfx_labels
    fc_parts.append(
        "".join(final_inputs)
        + f"amix=inputs={len(final_inputs)}:duration=first:normalize=0,alimiter=limit=0.95[outa]"
    )

    master_m4a = os.path.join(pub_ep_dir, "master_audio.m4a")
    subprocess.run([
        "ffmpeg", "-y", *mix_inputs,
        "-filter_complex", ";".join(fc_parts),
        "-map", "[outa]", "-t", str(total_dur),
        "-c:a", "aac", "-b:a", "192k", master_m4a
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    result = {
        "totalDurationSec": total_dur,
        "masterAudioSrc": f"episodes/{ep_id}/master_audio.m4a",
        "scenes": scenes_out,
        "clips": {k: {kk: vv for kk, vv in v.items() if kk != "wav"} for k, v in clip_timings.items()},
    }
    with open(os.path.join(ep_dir, "timings.json"), "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2, ensure_ascii=False)

    print(f"\n✓ Mastered v3 audio ({total_dur}s) -> {master_m4a}")
    print(json.dumps(scenes_out, indent=2))

if __name__ == "__main__":
    main()
