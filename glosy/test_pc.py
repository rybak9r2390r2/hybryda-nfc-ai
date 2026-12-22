from pathlib import Path
from playwright.sync_api import sync_playwright
url=Path(__file__).with_name("Jeden-komputer.html").resolve().as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome",headless=True,args=["--mute-audio"])
 p=b.new_page(viewport={"width":1200,"height":850})
 errors=[]
 p.on("pageerror",lambda e: errors.append(str(e)))
 p.goto(url)
 p.wait_for_timeout(1200)
 print(p.locator("#voices").inner_text())
 p.click("#test")
 p.wait_for_timeout(800)
 print(p.inner_text("#state"))
 p.click("#stop")
 p.close()
 p=b.new_page(viewport={"width":1200,"height":850})
 p.on("pageerror",lambda e: errors.append(str(e)))
 p.add_init_script("""window.lines=[];Object.defineProperty(window,'speechSynthesis',{value:{
 getVoices(){return []},cancel(){},speak(u){lines.push(u.text);setTimeout(()=>u.onend(),100)}
 }});""")
 p.goto(url)
 p.screenshot(path=str(Path(__file__).parent.parent/"pc.png"))
 p.click("#tour")
 p.wait_for_function("lines.length===4")
 assert p.evaluate("lines.every((t,i)=>t===roles[slots[i]][4])")
 p.select_option("#sowa select","smok")
 assert p.evaluate("slots[0]==='smok' && slots[1]==='sowa'")
 p.fill("#custom","Test głosu")
 p.click("#say")
 assert p.evaluate("lines.at(-1)==='Test głosu'")
 p.click("#tour")
 p.click("#stop")
 p.wait_for_timeout(1850)
 assert p.evaluate("lines.length===6")
 for w in [360,820,1024,1366]:
    p.set_viewport_size({"width":w,"height":768})
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
 import io,wave
 buf=io.BytesIO()
 with wave.open(buf,'wb') as wav:
    wav.setparams((1,2,8000,0,'NONE','NONE'))
    wav.writeframes(bytes(3200))
 p.set_input_files("#record",{"name":"test.wav","mimeType":"audio/wav","buffer":buf.getvalue()})
 p.click("#smok .primary")
 p.wait_for_function("document.getElementById('state').textContent.includes('Odtworzono')")
 assert p.evaluate("lines.length===6")
 p.click("#forget")
 assert not errors,errors
 b.close()
 print("OK")
