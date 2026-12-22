from server.adventure import neighbors, route, info
from server.app import GameServer
from server.core import Game


def test_route():
    assert route(0, 2, 8, {1}) == [0, 8, 9, 10, 2]
    assert not route(0, 2, 8, {1, 8})
    assert 8 not in neighbors(7, 8)


def test_full_campaign():
    g = Game(seed=1)
    def send(kind, **fields):
        return g.handle(dict(type=kind, device="sim_web", **fields), len(g.log)*500)
    def tap(slot):
        send("card_tap", slot=slot)
    def start(index):
        assert info(g.state)["index"] == index
        send("adventure")
        assert info(g.state)["active"]
    send("device_hello")
    start(0)
    tap(2)
    assert info(g.state)["index"] == 0
    tap(1)
    start(1)
    send("card_hold_start", slot=1)
    send("card_hold_end", slot=1, duration_ms=2100)
    start(2)
    for _ in range(45):
        send("sensors", readings=dict(color=dict(r=3,g=230,b=0), motion=4,light=0,sound=0))
    start(3)
    for _ in range(5):
        tap(g.state["dragon"]["goal_slot"])
    start(4)
    for _ in range(5):
        tap(g.state["edu"]["answer_slot"])
        tap(10)
    start(5)
    for _ in range(5):
        for slot in list(g.state["altar"]["sequence"]):
            tap(slot)
    start(6)
    b = g.state["board"]
    for cell in [*range(1,8), *range(15,64,8)]:
        if b["goblin"] in neighbors(b["hero"], 8):
            tap(1)
        send("board_move", cell=cell)
    start(7)
    assert g.state["rpg"]["shield"] == 3
    for _ in range(3):
        tap(1)
    start(8)
    for slot in list(g.state["escape"]["steps"]):
        tap(slot)
    start(9)
    tap(11)
    assert info(g.state)["index"] == 10
    assert len(info(g.state)["runes"]) == 5
    assert Game.replay(g.log, seed=1).snapshot() == g.snapshot()


def test_checkpoint_after_restart_and_undo(tmp_path):
    srv = GameServer(log_dir=tmp_path, data_dir=tmp_path)
    for action in ("device_hello","adventure","card_tap"):
        srv.process(dict(type=action,device="sim_web",slot=1))
    assert info(GameServer(log_dir=tmp_path, data_dir=tmp_path).game.state)["index"] == 1
    srv.process(dict(type="device_hello", device="gm_test", role="gm"))
    srv.process(dict(type="gm_action", device="gm_test", action="undo"))
    assert info(GameServer(log_dir=tmp_path, data_dir=tmp_path).game.state)["index"] == 0


def test_board_pause_and_blocked_move():
    g = Game()
    g.handle(dict(type="device_hello",device="c"),0)
    g.handle(dict(type="device_hello",device="gm",role="gm"),1)
    g.handle(dict(type="set_mode",device="c",mode="board",size=10),2)
    b = g.state["board"]
    assert b["size"] == 10
    g.handle(dict(type="board_move",device="c",cell=99),3)
    g.handle(dict(type="gm_action",action="pause",device="gm"),4)
    g.handle(dict(type="board_move",device="c",cell=1),5)
    assert b["turn"] == 0 and b["hero"] == 0
