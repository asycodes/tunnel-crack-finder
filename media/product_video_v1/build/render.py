"""Render the stage frame by frame.

  render.py stills T1 T2 ...   -> ../preview/still_<T>.jpg
  render.py video              -> ../work/video_noaudio.mp4 (H.264, high quality, no audio)

Needs the stage served at http://127.0.0.1:8002 (uv run python -m http.server 8002 in ../stage).
"""
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = "http://127.0.0.1:8002/index.html"
ARGS = ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist", "--force-device-scale-factor=1"]


def open_stage(p):
    b = p.chromium.launch(channel="chrome", headless=True, args=ARGS)
    pg = b.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
    pg.on("console", lambda m: print("console:", m.text) if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: print("pageerror:", e))
    pg.goto(URL, wait_until="networkidle")
    pg.wait_for_function("window.stageReady", timeout=180000)
    return b, pg, pg.evaluate("window.stageReady")


def main() -> None:
    mode = sys.argv[1]
    with sync_playwright() as p:
        b, pg, info = open_stage(p)
        stage = pg.locator("#stage")
        if mode == "stills":
            out = ROOT / "preview"
            out.mkdir(exist_ok=True)
            for t in sys.argv[2:]:
                pg.evaluate(f"render({float(t)})")
                stage.screenshot(path=str(out / f"still_{float(t):06.1f}.jpg"), type="jpeg", quality=88)
                print("still", t)
        elif mode == "video":
            work = ROOT / "work"
            work.mkdir(exist_ok=True)
            fps, n = info["fps"], info["frames"]
            ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(fps), "-c:v", "mjpeg",
                                   "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p",
                                   str(work / "video_noaudio.mp4")], stdin=subprocess.PIPE)
            t0 = time.time()
            for i in range(n):
                pg.evaluate(f"render({i / fps})")
                ff.stdin.write(stage.screenshot(type="jpeg", quality=93))
                if i % 300 == 0:
                    print(f"frame {i}/{n} ({time.time() - t0:.0f} s)", flush=True)
            ff.stdin.close()
            ff.wait()
            print("done", n, "frames in", round(time.time() - t0), "s")
        b.close()


if __name__ == "__main__":
    main()
