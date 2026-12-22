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
        page.screenshot(path="logs/browser-home.png", full_page=True)
        page.click("#companion")
        assert page.locator("#journal").is_visible()
        page.click("#companion")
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
        pilot.click('[data-id="narrator"]')
        pilot.click("#draft")
        pilot.wait_for_selector("#sayNow:enabled")
        pilot.fill("#line","Słyszę szelest w trawie!")
        pilot.click("#sayNow")
        page.wait_for_selector("#voice:text('Słyszę szelest')")
        pilot.click('[data-id="swiat"]')
        pilot.wait_for_function("document.querySelector('#journey').textContent.length > 0")
        page.set_viewport_size({"width":1280, "height":820})
        page.click("#m9")
        page.click("#resize")
        page.wait_for_selector("#resize:text('8 × 8')")
        assert srv.game.state["board"]["size"] == 10
        page.click("#mechanism summary")
        page.keyboard.press("ArrowRight")
        page.wait_for_selector("#rigState:text('Gotowe')",timeout=8500)
        page.locator("#mechanism").screenshot(path="logs/browser-xy.png")
        board_log = len(srv.game.log)
        page.click("#rerun")
        page.wait_for_selector("#rigState:text('Gotowe')",timeout=8500)
        assert len(srv.game.log)==board_log
        page.click("#mechanism summary")
        campaign(page, srv)
        browser.close()
    assert not errors, errors
    print("OK: przygoda i 9 trybów, dwa rozmiary, ładowanie, Ołtarz → RPG, Pilot MG")


def campaign(page, srv):
    def begin(n):
        page.click("#quest")
        page.wait_for_selector("#quest:disabled")
        assert srv.game.state.get("quest") == n, n
        print("Rozdział", n+1, flush=True)

    def tap(slot):
        page.click(f'.card[data-slot="{slot}"]')
        page.wait_for_timeout(120)

    begin(0)
    tap(1)
    begin(1)
    page.locator(".card").first.hover()
    page.mouse.down()
    page.wait_for_timeout(2150)
    page.mouse.up()
    begin(2)
    for name in ("color", "motion", "light", "sound"):
        page.locator(f'[data-sensor="{name}"]').first.click()
    page.wait_for_selector("#quest:enabled",timeout=24000)
    begin(3)
    for _ in range(5):
        tap(srv.game.state["dragon"]["goal_slot"])
    begin(4)
    for _ in range(5):
        tap(srv.game.state["edu"]["answer_slot"])
        tap(10)
    begin(5)
    for _ in range(5):
        sequence = list(srv.game.state["altar"]["sequence"])
        page.wait_for_timeout(900*len(sequence)+350)
        for slot in sequence:
            tap(slot)
    begin(6)
    page.screenshot(path="logs/browser-board.png", full_page=True)
    from server.adventure import neighbors
    for direction in ["Right"]*7+["Down"]*7:
        b = srv.game.state["board"]
        if b["goblin"] in neighbors(b["hero"],8):
            page.click("#mechanism summary")
            page.select_option("#baseSize","44")
            page.wait_for_selector("#rigState:text('STOP')")
            page.select_option("#baseSize","18")
            page.click("#mechanism summary")
            page.click("#fire")
            page.wait_for_timeout(120)
        page.keyboard.press("Arrow"+direction)
        page.wait_for_timeout(120)
    page.wait_for_selector("#prop.gate.open")
    begin(7)
    for _ in range(3):
        tap(1)
    begin(8)
    for slot in list(srv.game.state["escape"]["steps"]):
        tap(slot)
    page.wait_for_selector("#prop.chest.open")
    begin(9)
    tap(11)
    page.wait_for_selector("#chapter:text('Kampania ukończona')")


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
