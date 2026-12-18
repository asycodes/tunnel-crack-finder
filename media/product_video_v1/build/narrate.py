"""Generate per-scene narration with ElevenLabs (with character timestamps for captions).

Usage: narrate.py add-voice | narrate.py gen [SCENE ...]
Reads the approved narration from ../script.md. Writes ../audio/narration/<scene>.mp3 and <scene>.json.
"""
import base64
import json
import re
import sys
from pathlib import Path

from eleven import call

VOICE_ID = "nPczCjzI2devNBz1zQrb"  # Brian (ElevenLabs premade). Author asked for Mike Mills - Commercial & Advertising (library voice jWKQ9ZMaw9ANaDZRrimc), which the free plan cannot use via the API
OWNER_ID = "19d7c0355a0c14179a740a196c068c17f035ca2f7e4efb333474b9c63195d574"
MODEL_ID = "eleven_multilingual_v2"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "audio" / "narration"


def narration() -> dict[str, str]:
    text = (ROOT / "script.md").read_text(encoding="utf-8")
    block = text.split("## Narration (for approval)")[1].split("## Storyboard")[0]
    rows = re.findall(r"^\| (S\d) [^|]*\| (.+?) \|$", block, flags=re.M)
    return {sid: body.strip() for sid, body in rows}


if __name__ == "__main__":
    if sys.argv[1] == "add-voice":
        print(call("POST", f"/v1/voices/add/{OWNER_ID}/{VOICE_ID}", {"new_name": "Mike Mills - Commercial & Advertising"}))
    elif sys.argv[1] == "gen":
        OUT.mkdir(parents=True, exist_ok=True)
        scenes = narration()
        wanted = sys.argv[2:] or list(scenes)
        for sid in wanted:
            res = call("POST", f"/v1/text-to-speech/{VOICE_ID}/with-timestamps",
                       {"text": scenes[sid], "model_id": MODEL_ID,
                        "voice_settings": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True}},
                       params={"output_format": "mp3_44100_128"})
            if "audio_base64" not in res:
                print(sid, res); sys.exit(1)
            (OUT / f"{sid}.mp3").write_bytes(base64.b64decode(res["audio_base64"]))
            json.dump({"text": scenes[sid], "alignment": res["alignment"]}, open(OUT / f"{sid}.json", "w", encoding="utf-8"))
            print(sid, len(scenes[sid]), "chars")
