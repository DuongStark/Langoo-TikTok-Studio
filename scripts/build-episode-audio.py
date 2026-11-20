#!/usr/bin/env python3
"""
Langoo TikTok Studio — Audio Mastering Engine v2.1
- Downloads SaydiVoice HD WAV clips (keeps natural speed=1.0, ZERO double speedup!)
- Gentle silence trimming (-52dB with 70ms safety tail so NO Vietnamese tone/consonant is clipped!)
- Normalizes vocals to -14 LUFS broadcast standard
- Mixes real curated gentle BGM normalized to -16 LUFS with warm, musical sidechain ducking
- Layers subtle tactile SFX and prints exact scene/clip timings
"""
import json
import os
import subprocess
import sys
import urllib.request

def get_duration(path: str) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        path
    ]).decode().strip()
    return float(out)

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
        repeat = int(item.get("repeat", 1))
        repeat_gap = float(item.get("repeat_gap", 0.42))

        raw_path = os.path.join(work_dir, f"{cid}_raw.audio")
        clean_wav = os.path.join(work_dir, f"{cid}.wav")

        if not os.path.exists(raw_path) or os.path.getsize(raw_path) < 1000:
            if item["source"].startswith("http"):
                req = urllib.request.Request(item["source"], headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, timeout=30) as resp, open(raw_path, "wb") as out_f:
                    out_f.write(resp.read())
            else:
                subprocess.run(["cp", item["source"], raw_path], check=True)

        # Gentle lead-in trim ONLY at -52dB + preserve trailing 60ms natural tail (never swallow syllables!)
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
            af_parts.append("alimiter=limit=0.96")

        single_wav = os.path.join(work_dir, f"{cid}_single.wav")
        subprocess.run([
            "ffmpeg", "-y", "-i", raw_path,
            "-af", ",".join(af_parts), "-ar", "44100", "-ac", "2", single_wav
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        if repeat > 1:
            # Repeat clip N times cleanly with repeat_gap silence between repetitions
            s_dur = get_duration(single_wav)
            rep_inputs = []
            rep_filters = []
            rep_labels = []
            for r_i in range(repeat):
                rep_inputs.extend(["-i", single_wav])
                delay_ms = int(round(r_i * (s_dur + repeat_gap) * 1000))
                rep_filters.append(f"[{r_i}:a]adelay={delay_ms}|{delay_ms}[r{r_i}]")
                rep_labels.append(f"[r{r_i}]")
            total_rep_dur = repeat * s_dur + (repeat - 1) * repeat_gap
            fc_rep = ";".join(rep_filters) + ";" + "".join(rep_labels) + f"amix=inputs={repeat}:duration=longest:normalize=0,atrim=0:{total_rep_dur}[rout]"
            subprocess.run([
                "ffmpeg", "-y", *rep_inputs,
                "-filter_complex", fc_rep, "-map", "[rout]",
                "-ar", "44100", "-ac", "2", clean_wav
            ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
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

    # Pre-normalize real BGM so its gentle background level is always warm & audible!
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

    # Gentle musical BGM level (clearly audible warm music bed, mild sidechain ratio=2.0)
    bgm_vol = cfg.get("bgm_volume", 0.28)
    fc_parts = [
        f"[0:a]volume={bgm_vol}[bgm_raw]",
        "[1:a]asplit=2[voc_main][voc_sc]",
        "[bgm_raw][voc_sc]sidechaincompress=threshold=0.06:ratio=2.0:attack=25:release=350:makeup=1[bgm_ducked]",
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

    print(f"\n✓ Mastered natural-pace audio ({total_dur}s) -> {master_m4a}")
    print(json.dumps(scenes_out, indent=2))

if __name__ == "__main__":
    main()
