"""Opcjonalny test integracyjny. Wymaga Playwright i lokalnej przeglądarki Chrome."""
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import sync_playwright
from server.app import GameServer, make_http_server


def check(url, srv):
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", args=["--mute-audio"])
        page = browser.new_page(viewport={"width": 1280, "height": 820})
        page.set_default_timeout(4000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url)
        page.wait_for_function("document.querySelector('#status').textContent.includes('sim_web')")
        page.check("#mute")
        page.click("#m4")
        page.wait_for_timeout(180)
        page.click("#m6")
        page.wait_for_selector("#cards .card:nth-child(12)")
        def pixels():
            return page.locator("#screen").evaluate("c => c.toDataURL()")
        image = pixels()
        page.wait_for_timeout(1050)
        if pixels() != image:
            errors.append("Ołtarz nadpisuje ekran RPG")
        for width in (1280, 360):
            page.set_viewport_size({"width":width, "height":820})
            for i in range(1, 9):
                with page.expect_response(lambda r: r.url.endswith("/api/msg")
                                          and r.request.post_data_json["type"] == "set_mode"):
                    page.click(f"#m{i}")
                page.wait_for_timeout(180)
                assert page.locator(".card").count() == (4 if i < 5 else 12)
                if page.evaluate("document.documentElement.scrollWidth > innerWidth"):
                    errors.append(f"poziome przewijanie {width}/{i}")
                if i != 4 and i != 3:
                    page.locator(".card").first.click()
                if width == 1280 and i in (1, 6):
                    page.wait_for_timeout(150)
                    page.screenshot(path=f"logs/browser-{i}.png", full_page=True)
        page.click("#m1")
        page.wait_for_timeout(250)
        card = page.locator(".card").first
        card.hover()
        page.mouse.down()
        page.wait_for_timeout(600)
        page.mouse.up()
        page.wait_for_timeout(200)
        assert srv.game.state["charge"]["1"] > 0
        pilot = browser.new_page(viewport={"width":390, "height":844})
        pilot.on("pageerror", lambda e: errors.append(str(e)))
        pilot.goto(url + "/gm")
        pilot.wait_for_selector("#tabs button")
        pilot.screenshot(path="logs/browser-gm.png", full_page=True)
        browser.close()
    assert not errors, errors
    print("OK: 8 trybów, dwa rozmiary, ładowanie, Ołtarz → RPG, Pilot MG")


if __name__ == "__main__":
    with TemporaryDirectory() as tmp:
        srv = GameServer(log_dir=tmp, data_dir=tmp)
        http = make_http_server(srv, port=0)
        thread = Thread(target=http.serve_forever, daemon=True)
        thread.start()
        Path("logs").mkdir(exist_ok=True)
        try:
            check(f"http://127.0.0.1:{http.server_port}", srv)
        finally:
            http.shutdown()
            http.server_close()
            thread.join()
