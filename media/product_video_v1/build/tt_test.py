from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True, args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 960, "height": 1080})
    pg.goto("http://127.0.0.1:8002/turntable.html", wait_until="networkidle")
    pg.wait_for_function("window.turntableReady", timeout=120000)
    print(pg.evaluate("window.turntableReady"))
    for a in (0, 90, 200):
        pg.evaluate(f"setAngle({a})")
        pg.screenshot(path=f"../stage/tt_test_{a}.png", omit_background=True)
    b.close()
