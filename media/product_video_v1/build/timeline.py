"""Build stage/timeline.json and captions.srt from the narration timestamps.

Scene start = previous scene end; narration starts LEAD seconds into its scene and the scene ends TAIL seconds
after the narration. Cue times are the start of a phrase in the narration (from ElevenLabs character alignment).
"""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NARR = ROOT / "audio" / "narration"
FPS = 30
TITLE, END = 4.0, 7.0
LEAD, TAIL = 0.7, 1.1

SCENES = [
    ("S1", "The problem", ["spalling", "graded", "located", "one-kilometre", "Satellite", "depends"]),
    ("S2", "The concept", ["harness", "LED", "two AI models", "review platform"]),
    ("S3", "Workflow 1 · Site set-up (once)", ["small printed plates", "reference points", "stated error"]),
    ("S4", "Workflow 2 · The walk", ["starts at the plate", "turns the camera head", "walks to the far end", "walks back",
                                     "Two passes", "When a crack", "second alert", "No network"]),
    ("S5", "Workflow 3 · After the run", ["docked", "finishes", "uploads", "The platform estimates", "temperature"]),
    ("S6", "Workflow 4 · Review", ["each run", "The map", "circle", "not seen", "review queue", "where a width",
                                   "doubts", "A reviewer", "miss audit", "count the cracks"]),
    ("S7", "Workflow 5 · Improvement (planned, P1)", ["Every review", "train the next", "tested on archived",
                                                       "Phones download", "every record keeps"]),
    ("S8", "Status", ["design concept", "no performance", "next steps"]),
]


def duration(path: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True, check=True).stdout
    return float(out)


def captions(text: str, al: dict, offset: float, max_chars: int = 62) -> list[dict]:
    chars, starts, ends = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    assert "".join(chars) == text
    words, i = [], 0
    while i < len(text):
        if text[i] == " ":
            i += 1
            continue
        j = i
        while j < len(text) and text[j] != " ":
            j += 1
        words.append((text[i:j], starts[i], ends[j - 1]))
        i = j
    lines, cur = [], []
    for w in words:
        trial = " ".join(x[0] for x in cur + [w])
        if cur and (len(trial) > max_chars):
            lines.append(cur)
            cur = []
        cur.append(w)
        n = len(" ".join(x[0] for x in cur))
        if (w[0][-1] in ".:" and n > 20) or (w[0][-1] in ",;" and n >= 34):
            lines.append(cur)
            cur = []
    if cur:
        lines.append(cur)
    out = []
    for k, ln in enumerate(lines):
        start = ln[0][1]
        end = lines[k + 1][0][1] - 0.05 if k + 1 < len(lines) else ln[-1][2] + 0.4
        out.append({"text": " ".join(x[0] for x in ln), "start": round(offset + start, 3), "end": round(offset + end, 3)})
    return out


def srt_time(t: float) -> str:
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def main() -> None:
    t = TITLE
    scenes, caps = [{"id": "TITLE", "label": "", "start": 0.0, "end": TITLE, "cues": {}}], []
    for sid, label, phrases in SCENES:
        meta = json.load(open(NARR / f"{sid}.json", encoding="utf-8"))
        text, al = meta["text"], meta["alignment"]
        d = duration(NARR / f"{sid}.mp3")
        start, voice = t, t + LEAD
        cues = {}
        for ph in phrases:
            idx = text.find(ph)
            assert idx >= 0, (sid, ph)
            cues[ph] = round(LEAD + al["character_start_times_seconds"][idx], 3)
        end = voice + d + TAIL
        scenes.append({"id": sid, "label": label, "start": round(start, 3), "end": round(end, 3),
                       "voice_at": round(voice, 3), "voice_dur": round(d, 3), "cues": cues})
        caps += captions(text, al, voice)
        t = end
    scenes.append({"id": "END", "label": "", "start": round(t, 3), "end": round(t + END, 3), "cues": {}})
    total = t + END
    tl = {"fps": FPS, "total": round(total, 3), "frames": int(round(total * FPS)), "scenes": scenes, "captions": caps}
    json.dump(tl, open(ROOT / "stage" / "timeline.json", "w", encoding="utf-8"), indent=1)
    with open(ROOT / "captions.srt", "w", encoding="utf-8") as f:
        for k, c in enumerate(caps, 1):
            f.write(f"{k}\n{srt_time(c['start'])} --> {srt_time(c['end'])}\n{c['text']}\n\n")
    print(f"total {total:.1f} s, {tl['frames']} frames, {len(caps)} captions")
    for s in scenes:
        print(s["id"], s["start"], s["end"])


if __name__ == "__main__":
    main()
