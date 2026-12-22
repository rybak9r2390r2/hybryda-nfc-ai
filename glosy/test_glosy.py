"""Lokalny test, wymaga Playwright i Chrome. Bez dźwięku."""
import threading
from playwright.sync_api import sync_playwright
import glosy as g

server = g.ThreadingHTTPServer(("127.0.0.1",0),g.Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome",headless=True,args=["--mute-audio"])
    errors=[]
    def device(pilot=False):
        page=browser.new_page(viewport={"width":360,"height":800})
        page.set_default_timeout(6500)
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.add_init_script("""window.lines=[];Object.defineProperty(window,'speechSynthesis',{value:{
        getVoices(){return []},cancel(){},speak(u){lines.push(u.text);setTimeout(()=>u.onend(),50)}
        }});""")
        page.goto("http://127.0.0.1:%s/"%server.server_port)
        page.fill("#code",g.HOST_KEY if pilot else g.JOIN)
        page.get_by_text("Pilot prowadzącego" if pilot else "Maskotka",exact=True).click()
        if not pilot:
            page.click("#arm")
            page.wait_for_function("ready && document.querySelector('#status').textContent.includes('gotowy')")
        return page
    mg=device(True)
    owl=device()
    dragon=device()
    mg.select_option("#unit1 select","sowa")
    mg.select_option("#unit2 select","smok")
    owl.wait_for_function("role==='sowa'")
    dragon.wait_for_function("role==='smok'")
    mg.locator("#unit1 button").first.click()
    owl.wait_for_function("lines.length===2")
    assert owl.evaluate("lines[1]").startswith("Poszukajcie")
    assert dragon.evaluate("lines.length===1")
    dragon.context.set_offline(True)
    dragon.wait_for_function("document.querySelector('#status').textContent.includes('Brak')")
    dragon.context.set_offline(False)
    dragon.wait_for_function("document.querySelector('#status').textContent.includes('Połączono')")
    dragon.reload()
    dragon.wait_for_function("role==='smok'")
    dragon.click("#arm")
    dragon.wait_for_function("ready && document.querySelector('#status').textContent.includes('gotowy')")
    mg.fill("#unit2 textarea","Wrrr! Próba druga")
    mg.locator("#unit2 button").last.click()
    dragon.wait_for_function("lines.includes('Próba druga')")
    mg.select_option("#unit2 select","sowa")
    owl.wait_for_function("role===''")
    assert owl.evaluate("lines.length===2")
    mg.click(".stop")
    for page in [mg,owl,dragon]:
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors,errors
    browser.close()
    print("OK")
finally:
 server.shutdown()
 server.server_close()
