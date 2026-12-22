"""Generate the portable offline edition without installing dependencies."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root = Path(__file__).resolve().parent
def read(name):
    return (root/name).read_text(encoding="utf-8-sig")
def bundle():
    page = read("index.html")
    for marker, source in [("PETS",read("../android/assets/art.js").split("function landscape")[0]),
                           ("STYLE",read("style.css")),("PORT",read("port.js")),
                           ("RULES",read("rules.js")),("APP",read("app.js")),("MAIL",read("mail.js")),("GUEST",read("guest.js"))]:
        page = page.replace("/*"+marker+"*/",source)
    return page
if __name__ == "__main__":
    data=bundle().encode()
    (root/"Port-Gwiazd.html").write_bytes(data)
    with ZipFile(root/"Port-Gwiazd.zip","w",ZIP_DEFLATED) as z:
        z.writestr("Port-Gwiazd.html",data)
        z.write(root/"START.bat","START.bat")
        z.write(root/"README.md","README.md")
