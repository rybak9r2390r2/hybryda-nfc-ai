"""Głosy Doliny • lokalny przekaźnik, Python 3.10+."""
import ipaddress
import json
import secrets
import socket
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
HTML = (ROOT / "index.html").read_bytes()
HOST_KEY = secrets.token_urlsafe(16)
JOIN = secrets.token_hex(4)
lock = threading.Lock()
stations = {}
roles = ("sowa", "smok", "wilk", "kamyk")


def check(ok):
    if not ok:
        raise ValueError()


def dispatch(data):
    now = time.monotonic()
    action = data["action"]
    key = data["key"]
    check(isinstance(key, str))
    if action == "poll":
        check(key == JOIN)
        token = data["token"]
        check(isinstance(token, str) and 20 <= len(token) <= 64)
        if token not in stations:
            check(len(stations) < 32)
            stations[token] = dict(id=len(stations)+1, role="", seq=0, msg="", until=0,
                                   status="Czeka", ready=False)
        s = stations[token]
        s.update(last=now, ready=data.get("ready") is True)
        if s["seq"] and data.get("ack") == s["seq"]:
            status = data.get("status")
            if status in ("Mówię", "Odtworzono", "Błąd głosu", "Zatrzymano"):
                s.update(status=status, msg="")
        if s["msg"] and s["until"] < now:
            s.update(msg="", status="Wygasło")
        return {k:s[k] for k in ("id", "role", "msg", "seq", "ready")}
    check(key == HOST_KEY)
    if action == "list":
        return {"join":JOIN, "stations":[dict(id=s["id"], role=s["role"],
                status=s["status"], ready=s["ready"], online=now-s["last"] < 6)
                for s in stations.values()]}
    if action == "stop":
        for s in stations.values():
            s.update(msg="", seq=s["seq"]+1, status="Stop")
        return {}
    s = next((v for v in stations.values() if v["id"] == data.get("id")), None)
    check(s is not None)
    if action == "assign":
        role = data["role"]
        check(role in (*roles, ""))
        if role:
            for other in stations.values():
                if other["role"] == role and other is not s:
                    other.update(role="", seq=other["seq"]+1, msg="", status="Czeka")
        s.update(role=role, seq=s["seq"]+1, msg="", status="Przypisano")
    elif action == "say":
        msg = data["msg"]
        check(isinstance(msg, str) and 0 < len(msg.strip()) <= 280)
        check(s["role"] and data.get("role") == s["role"] and s["ready"] and now-s["last"] < 6)
        s.update(msg=msg, seq=s["seq"]+1, status="Wysyłam", until=now+8)
    else:
        raise ValueError()
    return {}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def send(self, code, body=b"", mime="application/json"):
        self.send_response(code)
        self.send_header("Content-Type", mime)
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/":
            self.send(200, HTML, "text/html; charset=utf-8")
        else:
            self.send(404)

    def do_POST(self):
        try:
            check(self.path == "/event" and self.headers.get("Content-Type") == "application/json")
            size = int(self.headers["Content-Length"])
            check(0 < size <= 4096)
            data = json.loads(self.rfile.read(size))
            with lock:
                result = dispatch(data)
            self.send(200, json.dumps(result).encode())
        except (ValueError, KeyError, TypeError):
            self.send(403, b"{}")


def addresses():
    ips = socket.gethostbyname_ex(socket.gethostname())[2]
    nets = [ipaddress.ip_network(n) for n in ("10.0.0.0/8","172.16.0.0/12","192.168.0.0/16")]
    return sorted({ip for ip in ips if any(ipaddress.ip_address(ip) in n for n in nets)})


if __name__ == "__main__":
    ips = addresses() + ["127.0.0.1"]
    for i, ip in enumerate(ips,1):
        print(i, ip, "(tylko na komputerze)" if ip.startswith("127.") else "")
    pick = input("Wybierz numer adresu domowego Wi-Fi [1]: ").strip() or "1"
    if not pick.isdigit() or not 1 <= int(pick) <= len(ips):
        raise SystemExit("Niepoprawny numer.")
    ip = ips[int(pick)-1]
    with ThreadingHTTPServer((ip, 8787), Handler) as server:
        print(f"Na telefonach otworz http://{ip}:8787/")
        print("Kod dla maskotek:", JOIN)
        print("Prywatny kod pilota:", HOST_KEY)
        print(f"Pilot na komputerze: http://{ip}:8787/#pilot={HOST_KEY}")
        print("Zatrzymanie: Ctrl+C")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
