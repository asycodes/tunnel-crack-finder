from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True, args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
    pg = b.new_page(viewport={"width": 640, "height": 360})
    pg.set_content("<canvas id=c></canvas><script>const g=document.getElementById('c').getContext('webgl2');document.title=g?'webgl2 ok '+g.getParameter(g.VERSION):'no webgl';</script>")
    print(pg.title())
    b.close()
