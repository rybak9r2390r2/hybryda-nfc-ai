from server.core import Game


def hello(g, dev="sim_web", ts=0):
    return g.handle({"type": "device_hello", "device": dev}, ts)


def test_tap_is_single_action():
    g = Game()
    hello(g)
    out = g.handle({"type": "card_tap", "device": "sim_web", "slot": 1}, 10)
    assert [m["type"] for m in out] == ["render", "narrate"]
    assert out[0]["screen"] == "scan"


def test_tap_during_hold_ignored():
    g = Game()
    hello(g)
    g.handle({"type": "card_hold_start", "device": "sim_web", "slot": 2}, 1)
    assert g.handle({"type": "card_tap", "device": "sim_web", "slot": 2}, 2) == []
    out = g.handle({"type": "card_hold_end", "device": "sim_web", "slot": 2, "duration_ms": 1000}, 3)
    assert out[0]["charge"] == 50


def test_charge_caps_and_flags():
    g = Game()
    hello(g)
    g.handle({"type": "card_hold_start", "device": "sim_web", "slot": 3}, 1)
    out = g.handle({"type": "card_hold_end", "device": "sim_web", "slot": 3, "duration_ms": 9000}, 2)
    assert out[0]["screen"] == "full" and out[0]["charge"] == 100
    assert g.state["world_flags"]["charged_nature"] is True


def test_slot_5_not_available_in_1A():
    g = Game()
    hello(g)
    out = g.handle({"type": "card_tap", "device": "sim_web", "slot": 5}, 1)
    assert out[0]["code"] == "slot_not_available"


def test_unknown_device_rejected():
    g = Game()
    out = g.handle({"type": "card_tap", "device": "ghost", "slot": 1}, 1)
    assert out[0]["code"] == "unknown_device"


def test_reset_bumps_scene_to_invalidate_narration():
    g = Game()
    hello(g)
    out = g.handle({"type": "card_tap", "device": "sim_web", "slot": 1}, 1)
    old = out[1]["scene_id"]
    out2 = g.handle({"type": "reset", "device": "sim_web"}, 2)
    assert out2[1]["scene_id"] > old
    assert g.state["round"] == 0


def test_replay_reproduces_state():
    g = Game(seed=7)
    hello(g)
    g.handle({"type": "card_hold_start", "device": "sim_web", "slot": 1}, 1)
    g.handle({"type": "card_hold_end", "device": "sim_web", "slot": 1, "duration_ms": 700}, 2)
    g.handle({"type": "card_tap", "device": "sim_web", "slot": 4}, 3)
    r = Game.replay(g.log, seed=7)
    assert r.state == g.state


def _dragon(seed=3):
    g = Game(seed=seed)
    hello(g)
    g.handle({"type": "set_mode", "device": "sim_web", "mode": "dragon"}, 1)
    return g


def test_dragon_win_with_correct_cards():
    g = _dragon()
    for i in range(5):
        goal = g.state["dragon"]["goal_slot"]
        out = g.handle({"type": "card_tap", "device": "sim_web", "slot": goal}, 10 + i)
    assert out[0]["screen"] == "dragon_win"
    assert g.state["dragon"]["status"] == "won"


def test_dragon_lose_after_three_noises():
    g = _dragon()
    for i in range(3):
        goal = g.state["dragon"]["goal_slot"]
        wrong = 1 if goal != 1 else 2
        out = g.handle({"type": "card_tap", "device": "sim_web", "slot": wrong}, 10 + i)
    assert out[0]["screen"] == "dragon_lost"


def test_dragon_hold_counts_as_noise():
    g = _dragon()
    slot = g.state["dragon"]["goal_slot"]
    assert g.handle({"type": "card_hold_start", "device": "sim_web", "slot": slot}, 1) == []
    g.handle({"type": "card_hold_end", "device": "sim_web", "slot": slot, "duration_ms": 800}, 2)
    assert g.state["dragon"]["noise"] == 1


def test_dragon_same_seed_same_goals():
    a, b = _dragon(5), _dragon(5)
    assert a.state["dragon"]["goal_slot"] == b.state["dragon"]["goal_slot"]
