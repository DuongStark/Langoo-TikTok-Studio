"""Tạo tranh cho một tập bằng Codex CLI (model gpt-6-luna, công cụ tạo ảnh của Codex).

usage:
  python scripts/gen_art.py <episode_id> <prompts.json> [name ...]

prompts.json: {"style": "...", "refs": ["public/...png"], "items": {"<name>": "<mô tả>", ...}}
Ảnh lưu ở public/episodes/<episode_id>/art/<name>.png; ảnh đã có thì bỏ qua (xóa file để tạo lại).
Tự tìm codex.exe mới nhất trong thư mục app Codex (thư mục đổi tên mỗi lần app cập nhật), hoặc dùng biến CODEX_CLI_PATH.
"""
import concurrent.futures as cf
import glob
import re
import shutil
import time
import json
import os
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MODEL = os.environ.get("LANGOO_ART_MODEL", "gpt-6-luna")


def codex_exe():
    env = os.environ.get("CODEX_CLI_PATH")
    if env and os.path.exists(env):
        return env
    loc = subprocess.run(["powershell", "-NoProfile", "-Command", "(Get-AppxPackage -Name OpenAI.Codex).InstallLocation"],
                         capture_output=True, text=True).stdout.strip()
    exe = os.path.join(loc, "app", "resources", "codex.exe") if loc else ""
    if not os.path.exists(exe):
        sys.exit("Không tìm thấy codex.exe — đặt biến CODEX_CLI_PATH")
    return exe


def main():
    ep, spec_path, *names = sys.argv[1:]
    spec = json.load(open(spec_path, encoding="utf-8"))
    out_dir = os.path.join(ROOT, "public", "episodes", ep, "art")
    os.makedirs(out_dir, exist_ok=True)
    refs = [os.path.join(ROOT, r) for r in spec.get("refs", [])]
    ref_txt = (" First look at these reference images and match their painting style, line weight and palette: " + " and ".join(refs) + ".") if refs else ""
    cx = codex_exe()

    def run(name):
        out = os.path.join(out_dir, name + ".png")
        if os.path.exists(out):
            return name, "exists"
        prompt = (f"Use your image generation tool to create one image: {spec['items'][name]} {spec.get('style', '')}{ref_txt} "
                  f"Save it as {name}.png in the current directory. Then reply with only the saved file path.")
        t0 = time.time()
        r = subprocess.run([cx, "exec", "--skip-git-repo-check", "-m", MODEL, "--sandbox", "workspace-write", prompt],
                           cwd=out_dir, capture_output=True, text=True, encoding="utf-8", errors="replace")
        if not os.path.exists(out):
            # Codex sometimes generates the image but fails to copy it; take it from ~/.codex/generated_images
            sid = re.search(r"session id: (\S+)", r.stdout + r.stderr)
            pool = glob.glob(os.path.expanduser(f"~/.codex/generated_images/{sid.group(1) if sid else '*'}/*.png"))
            fresh = [q for q in pool if os.path.getmtime(q) >= t0]
            if fresh:
                shutil.copy(max(fresh, key=os.path.getmtime), out)
                return name, "ok (lấy từ generated_images)"
        return name, ("ok" if os.path.exists(out) else "FAIL " + (r.stdout + r.stderr)[-500:])

    todo = names or list(spec["items"])
    with cf.ThreadPoolExecutor(int(os.environ.get("LANGOO_ART_JOBS", "3"))) as ex:
        for n, s in ex.map(run, todo):
            print(n, s, flush=True)


if __name__ == "__main__":
    main()
