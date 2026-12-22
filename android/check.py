"""Run the actual bundled game from a built APK with a simulated phone."""
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

folder = Path(__file__).resolve().parent
with ZipFile(folder / "build/Dolina-Iskierki.apk") as package:
    assert "classes.dex" in package.namelist()
    def asset(name):
        return package.read("assets/"+name).decode()
    html = asset("index.html")
    for marker, name in (("CSS","style.css"),("ART","art.js"),("GAME","game.js")):
        html = html.replace("/*"+marker+"*/",asset(name))

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", headless=True, args=["--mute-audio"])
    p = browser.new_page(viewport={"width":360,"height":800}, is_mobile=True,has_touch=True)
    p.set_default_timeout(3000)
    errors=[]
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.route("https://dolina.invalid/**",lambda r:r.fulfill(content_type="text/html; charset=utf-8",body=html))
    p.add_init_script("""window.Trail={sense(){},buzz(){},scan(){},walk(start){receive('walk',start?'search':'off')}}""")
    p.goto("https://dolina.invalid/")
    def shot(name):
        p.screenshot(path=str(folder/"build"/(name+".png")))
    def click(action):
        p.locator('[data-act="'+action+'"]').first.tap()
    def device():
        p.evaluate("receive('device',{gps:true,accel:true,gyro:true,nfc:true,enabled:true})")
    device()
    shot("map")
    click("zoom")
    assert p.evaluate("$('viewport').scrollWidth>$('viewport').clientWidth")
    click("zoom")
    click("find0")
    shot("bag")
    click("rotate")
    p.locator("#slots button").last.tap()
    assert p.evaluate("state.pack.length===0 && state.found===1")
    click("slot")
    assert p.evaluate("countFood()===2 && state.pack[0].r===1")
    p.reload()
    device()
    assert not p.locator("[data-act=find0]").count()
    click("chooser")
    click("start")
    p.evaluate("receive('distance',12)")
    assert p.evaluate("state.d")==12
    p.evaluate("receive('pause',true)")
    p.evaluate("receive('walk','off')")
    click("find1")
    click("helpfit")
    click("map")
    click("forward")
    click("forward")
    click("secret")
    shot("grove")
    click("find2")
    shot("basket")
    click("helpfit")
    assert p.evaluate("countFood()===9")
    p.locator("#slots button").first.tap()
    click("snack")
    assert p.evaluate("countFood()===7 && state.pals[0].xp===2")
    click("map")
    for i in range(4):
        for _ in range(20):
            if p.evaluate("asking()"):
                break
            click("forward")
        assert p.evaluate("asking()"), errors
        click("forward")
        if i==0:
            shot("wolf")
            p.evaluate("receive('steady',true)")
            p.wait_for_timeout(3050)
            p.evaluate("receive('steady',true)")
        elif i==1:
            click("wrong")
            click("answer")
        elif i==2:
            click("r3")
            for n in range(1,4):
                click("r"+str(n))
        else:
            p.locator("#hold").click(delay=2250)
        assert p.evaluate("mode")=="win",errors
        click("map")
    p.reload()
    device()
    click("pets")
    assert p.evaluate("state.pals.filter(Boolean).length")==4
    shot("family")
    click("pick0")
    assert not p.locator("[data-act=evolve]").count()
    p.evaluate("state.pals[0].born-=601000;render()")
    click("evolve")
    assert p.evaluate("state.pals[0].form")==1
    click("kit")
    p.locator("summary").tap()
    click("scan")
    p.evaluate("receive('tag',true);receive('tag',true)")
    assert p.evaluate("state.fruit")==12
    for width,height in [(320,640),(360,800),(412,915),(480,950)]:
        p.set_viewport_size({"width":width,"height":height})
        for tab in ["map","pets","nest","kit"]:
            p.locator("nav [data-act="+tab+"]").tap()
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,tab)
    assert not errors,errors
    print("OK: APK, four encounters, persistence, evolution, motion, GPS and NFC events, 4 viewports")
    browser.close()
