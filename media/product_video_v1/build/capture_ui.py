"""Capture the phone mock-ups and the v2 platform screens as stills for the video.

Needs the v2 demo served at http://127.0.0.1:8001 (uv run python -m http.server 8001 in UI_design/v2).
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:8001"
OUT = Path(__file__).resolve().parent.parent / "stage" / "assets"
PHONE = ["precheck", "run", "alert", "docked", "update"]
# page, viewport height (CSS px), selected run for pages that read it
PLATFORM = [("runs", 620), ("map", 1250), ("queue", 1100), ("crack_detail", 760), ("audit", 820), ("health", 1450)]

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    ph = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=3)
    for s in PHONE:
        ph.goto(f"{BASE}/phone/phone_app.html?screen={s}&capture=1", wait_until="networkidle")
        ph.wait_for_timeout(600)
        ph.screenshot(path=str(OUT / f"phone_{s}.png"))
        print("phone", s)
    for name, h in PLATFORM:
        pg = b.new_page(viewport={"width": 1440, "height": h}, device_scale_factor=2)
        pg.goto(f"{BASE}/{name}_tunnel_crack_monitor.html", wait_until="networkidle")
        pg.wait_for_timeout(800)
        pg.screenshot(path=str(OUT / f"ui_{name}.png"))
        print("platform", name)
        pg.close()
    b.close()
