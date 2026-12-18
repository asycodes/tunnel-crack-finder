"""Mix narration and music, then mux with the rendered video.

  build.py audio    -> ../work/mix.wav      (narration at scene offsets + ducked music, -16 LUFS)
  build.py master   -> ../out/product_video_v1_master.mp4   (video as rendered, AAC 192 kb/s)
  build.py readme [HEIGHT] -> ../out/product_video_v1.mp4   (two-pass H.264 sized for a 10 MB GitHub attachment)
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORK, OUT = ROOT / "work", ROOT / "out"
TL = json.load(open(ROOT / "stage" / "timeline.json", encoding="utf-8"))
MUSIC = ROOT / "audio" / "music" / "Wallpaper.mp3"
MUSIC_GAIN = 0.32          # bed level before ducking (initial, set by ear)
TARGET_MB = 9.4            # stay under GitHub's 10 MB video attachment limit
AUDIO_KBPS = 96


def run(args: list[str]) -> None:
    print(" ".join(a if " " not in a else f'"{a}"' for a in args[:6]), "...")
    subprocess.run(args, check=True)


def audio() -> None:
    WORK.mkdir(exist_ok=True)
    total = TL["total"]
    voiced = [s for s in TL["scenes"] if "voice_at" in s]
    ins, chains = [], []
    for i, s in enumerate(voiced):
        ins += ["-i", str(ROOT / "audio" / "narration" / f"{s['id']}.mp3")]
        d = int(round(s["voice_at"] * 1000))
        chains.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={d}|{d}[v{i}]")
    n = len(voiced)
    mix_v = "".join(f"[v{i}]" for i in range(n)) + f"amix=inputs={n}:normalize=0,apad,atrim=0:{total},loudnorm=I=-16:TP=-2:LRA=7[voice]"
    ins += ["-i", str(MUSIC)]
    m = n
    music = (f"[{m}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{total},volume={MUSIC_GAIN},"
             f"afade=t=in:st=0:d=2,afade=t=out:st={total - 5}:d=5[bed]")
    duck = "[voice]asplit=2[vo][sc];[bed][sc]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=600:makeup=1[ducked]"
    final = "[vo][ducked]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=9[out]"
    fc = ";".join(chains + [mix_v, music, duck, final])
    run(["ffmpeg", "-y", "-loglevel", "error", *ins, "-filter_complex", fc, "-map", "[out]", "-ar", "48000", str(WORK / "mix.wav")])


def master() -> None:
    OUT.mkdir(exist_ok=True)
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(WORK / "video_noaudio.mp4"), "-i", str(WORK / "mix.wav"),
         "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
         str(OUT / "product_video_v1_master.mp4")])


def readme(height: int) -> None:
    OUT.mkdir(exist_ok=True)
    total = TL["total"]
    vk = int(TARGET_MB * 8 * 1024 / total - AUDIO_KBPS)
    vid = ["-i", str(WORK / "video_noaudio.mp4")]
    enc = ["-vf", f"scale=-2:{height}:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-tune", "animation",
           "-b:v", f"{vk}k", "-maxrate", f"{vk * 3}k", "-bufsize", f"{vk * 6}k", "-pix_fmt", "yuv420p",
           "-passlogfile", str(WORK / "x264")]
    run(["ffmpeg", "-y", "-loglevel", "error", *vid, *enc, "-pass", "1", "-an", "-f", "mp4", "NUL"])
    run(["ffmpeg", "-y", "-loglevel", "error", *vid, "-i", str(WORK / "mix.wav"), "-map", "0:v", "-map", "1:a", *enc,
         "-pass", "2", "-c:a", "aac", "-b:a", f"{AUDIO_KBPS}k", "-shortest", "-movflags", "+faststart",
         str(OUT / "product_video_v1.mp4")])
    size = (OUT / "product_video_v1.mp4").stat().st_size / 1024 / 1024
    print(f"video {vk} kb/s at {height}p -> {size:.2f} MB")


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "audio":
        audio()
    elif cmd == "master":
        master()
    elif cmd == "readme":
        readme(int(sys.argv[2]) if len(sys.argv) > 2 else 1080)
