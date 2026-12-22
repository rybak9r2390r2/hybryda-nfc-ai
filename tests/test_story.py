import json
from http.client import HTTPConnection
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Event, Thread

from server import story
from server.app import GameServer, make_http_server
from server.core import Game


def test_preview_is_not_a_move():
    game = Game()
    before = json.dumps(game.snapshot())
    draft = story.draft(story.context(game))
    assert draft["source"] == "offline"
    assert before == json.dumps(game.snapshot())
    assert game.log == []


def test_scene_and_permissions():
    g = Game()
    g.handle(dict(type="device_hello",device="c"),0)
    g.handle(dict(type="device_hello",device="gm_test",role="gm"),1)
    msg = dict(type="gm_action",action="story_line",line="Witaj!",scene=g.scene_id)
    assert g.handle(dict(msg, device="c"),2)[0]["code"] == "not_gm"
    msg["device"] = "gm_test"
    assert g.handle(msg,3)[0]["text"] == "Witaj!"
    assert g.handle(msg,4)[0]["code"] == "scene_changed"
    g.handle(dict(type="gm_action",action="pause",device="gm_test"),5)
    assert g.handle(dict(msg,scene=g.scene_id),6)[0]["code"] == "scene_changed"
    assert Game.replay(g.log).snapshot() == g.snapshot()


def test_unavailable(monkeypatch):
    def offline(*_):
        raise TimeoutError()
    monkeypatch.setattr(story, "local_api", offline)
    ctx = story.context(Game())
    assert story.draft(ctx, "test")["source"] == "fallback"
    assert story.draft(ctx, "test")["text"] == story.draft(ctx)["text"]


def test_model_adapter_and_game_run_concurrently(tmp_path, monkeypatch):
    started, release = Event(), Event()
    requests = []

    class Model(BaseHTTPRequestHandler):
        def answer(self, data):
            body = json.dumps(data).encode()
            self.send_response(200)
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            assert self.path == "/api/tags"
            self.answer({"models":[{"name":"test"},{"name":"skip:cloud"},{"name":"remote","remote_host":"example"}]})

        def do_POST(self):
            assert self.path == "/api/generate"
            requests.append(json.loads(self.rfile.read(int(self.headers["Content-Length"]))))
            started.set()
            release.wait(5)
            self.answer({"response":"Witaj w lesie!"})

    model = ThreadingHTTPServer(("127.0.0.1",0), Model)
    monkeypatch.setattr(story,"PORT",model.server_port)
    srv = GameServer(log_dir=tmp_path,data_dir=tmp_path,gm_code="kod")
    api = make_http_server(srv,port=0)
    for service in (model,api):
        Thread(target=service.serve_forever,daemon=True).start()

    def call(path, body, code="kod"):
        conn = HTTPConnection("127.0.0.1",api.server_port,timeout=4)
        conn.request("POST",path,json.dumps(body),{"X-GM-Code":code})
        res = conn.getresponse()
        data = res.read()
        conn.close()
        return res.status, data

    try:
        assert call("/api/story",{}, "wrong")[0] == 403
        assert story.models() == ["test"]
        answer = []
        work = Thread(target=lambda: answer.append(call("/api/story",{"model":"test"})))
        work.start()
        assert started.wait(3)
        assert call("/api/msg",dict(type="device_hello",device="sim_web"))[0] == 204
        assert srv.console_connected.is_set()
        assert call("/api/story",{})[0] == 429
        release.set()
        work.join(3)
        assert json.loads(answer[0][1]) == dict(text="Witaj w lesie!",scene=0,source="Ollama")
        assert set(json.loads(requests[0]["prompt"])) == {"mode","scene","level","memories","weather"}
        assert len(srv.game.log) == 1
    finally:
        release.set()
        for service in (model,api):
            service.shutdown()
            service.server_close()
