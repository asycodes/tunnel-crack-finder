"""Minimal ElevenLabs API client for the product video. Reads the key from the author's file; never prints it."""
import json
import sys
import urllib.parse
import urllib.request
from pathlib import Path

KEY_FILE = Path.home() / ".elevenlabs" / "key.txt"
API = "https://api.elevenlabs.io"


def key() -> str:
    return KEY_FILE.read_text(encoding="utf-8").strip()


def call(method: str, path: str, body: dict | None = None, params: dict | None = None) -> dict:
    url = API + path + ("?" + urllib.parse.urlencode(params) if params else "")
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method,
                                 headers={"xi-api-key": key(), "Content-Type": "application/json",
                                          "User-Agent": "product-video-build"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        return {"http_error": e.code, "body": e.read().decode()[:600]}


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "search":
        res = call("GET", "/v1/shared-voices", params={"search": sys.argv[2], "page_size": 30})
        if "voices" not in res:
            print(res); sys.exit(1)
        for v in res["voices"]:
            print(f'{v["name"]} | {v.get("gender")} | {v.get("age")} | {v.get("accent")} | {v.get("use_case")} | '
                  f'{v.get("category")} | voice_id={v["voice_id"]} | owner={v["public_owner_id"]}')
    elif cmd == "sub":
        res = call("GET", "/v1/user/subscription")
        print({k: res.get(k) for k in ("tier", "character_count", "character_limit", "voice_limit", "voice_slots_used",
                                       "next_character_count_reset_unix", "http_error", "body")})
