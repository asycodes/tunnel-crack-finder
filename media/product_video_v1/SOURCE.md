# Product video v1: sources and licences

| Asset | Source | Licence / terms |
|---|---|---|
| Narration (`audio/narration/S1–S8.mp3`) | Generated with ElevenLabs (elevenlabs.io), premade voice "Brian", model `eleven_multilingual_v2`, from the approved script in `script.md` | ElevenLabs free plan: attribution to ElevenLabs required; non-commercial use |
| Music (`audio/music/Wallpaper.mp3`) | "Wallpaper" by Kevin MacLeod, incompetech.com | CC BY 4.0 (creativecommons.org/licenses/by/4.0/) |
| 3D model (`assembly.glb`) | Exported by the author from `3D_design/v2/kcl` (Zoo) | Project work |
| Phone screens | `UI_design/v2/phone/phone_app.html`, mock-ups in the Google Stitch style | Project work; sample data |
| Platform screens | `UI_design/v2` demo, captured by `build/capture_ui.py` | Project work; sample data |
| three.js 0.170 | jsDelivr CDN, used by `stage/turntable.html` at render time | MIT |

All figures shown in the video are sample data. The video claims no measured detection, speed or battery performance.

## Rebuild

1. Serve the stage: `uv run --no-project python -m http.server 8002 --bind 127.0.0.1` in `stage/`.
2. `build/narrate.py` (needs the ElevenLabs key in `~/.elevenlabs/key.txt`; uses credits), then `build/timeline.py`.
3. `build/capture_ui.py` (needs the v2 UI served on port 8001).
4. `build/render.py video` → `work/video_noaudio.mp4`.
5. `build/build.py audio`, `build/build.py master`, `build/build.py readme` → `out/`.

Run the Python scripts with `uv run --no-project --with playwright python <script>`.
