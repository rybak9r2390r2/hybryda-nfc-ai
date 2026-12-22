"""Build with JDK 17, Android platform 35 and build-tools 35.0.0."""
from pathlib import Path
import os, subprocess, zipfile

root = Path(__file__).resolve().parent
os.chdir(root)
sdk = Path(os.environ.get("ANDROID_HOME", "sdk"))
jdk = Path(os.environ["JAVA_HOME"])/"bin"
platform = Path(os.environ.get("ANDROID_PLATFORM", sdk/"platforms/android-35"))/"android.jar"
tools = Path(os.environ.get("ANDROID_TOOLS", sdk/"build-tools/35.0.0"))
out = root/"build"
out.mkdir(exist_ok=True)
classes = out/"classes"
classes.mkdir(exist_ok=True)
dex = out/"dex"
dex.mkdir(exist_ok=True)
key = Path(os.environ.get("TRAIL_KEYSTORE",out/"test.p12")).resolve()
env = os.environ.copy()
env.setdefault("TRAIL_KEYPASS","android")
def run(*args):
    subprocess.run([str(x) for x in args],check=True,env=env)
def tool(name):
    return name+(".exe" if os.name=="nt" else "")
run(tools/tool("aapt2"),"compile","--dir","res","-o",out/"res.zip")
run(tools/tool("aapt2"),"link","-I",platform,"--manifest","AndroidManifest.xml",
    "-A","assets","-o",out/"base.apk",out/"res.zip")
javac = ([jdk/tool("java"),"-jar",os.environ["ECJ"],"-8","-proc:none","-nowarn"]
         if "ECJ" in os.environ else [jdk/tool("javac"),"--release","8"])
run(*javac,"-encoding","UTF-8","-classpath",platform,"-d",classes,"MainActivity.java")
run(jdk/tool("java"),"-cp",tools/"lib/d8.jar","com.android.tools.r8.D8","--min-api","26",
    "--lib",platform,"--output",dex,*classes.rglob("*.class"))
with zipfile.ZipFile(out/"base.apk","a") as apk:
    apk.write(dex/"classes.dex","classes.dex")
run(tools/tool("zipalign"),"-f","4",out/"base.apk",out/"aligned.apk")
if not key.exists():
    run(jdk/tool("keytool"),"-genkeypair","-keystore",key,"-storepass:env","TRAIL_KEYPASS",
        "-alias","trail","-keyalg","RSA","-keysize","2048","-validity","10000",
        "-dname","CN=Dolina Iskierki Test")
sign=[jdk/tool("java"),"-jar",tools/"lib/apksigner.jar"]
target=out/"Dolina-Iskierki.apk"
run(*sign,"sign","--ks",key,"--ks-pass","env:TRAIL_KEYPASS","--out",target,out/"aligned.apk")
run(*sign,"verify","--verbose",target)
run(tools/tool("zipalign"),"-c","4",target)
