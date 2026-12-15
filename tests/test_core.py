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


GREEN = {"r": 20, "g": 200, "b": 30}
RED = {"r": 200, "g": 20, "b": 30}


def _forest():
    g = Game()
    hello(g)
    g.handle({"type": "set_mode", "device": "sim_web", "mode": "forest_quest"}, 0)
    return g


def sensor(g, name, value, ts):
    return g.handle({"type": "sensor", "device": "sim_web", "sensor": name, "value": value}, ts)


def test_forest_color_needs_sustained_green():
    g = _forest()
    sensor(g, "color", GREEN, 100)
    sensor(g, "color", RED, 600)          # przerwanie zeruje odliczanie
    sensor(g, "color", GREEN, 700)
    assert sensor(g, "color", GREEN, 1500) == [] or "crystal_nature" not in g.state["inventory"]
    out = sensor(g, "color", GREEN, 1800)  # 1100 ms od 700
    assert "crystal_nature" in g.state["inventory"]
    assert g.state["forest"]["task"] == 1
    assert any(m["type"] == "narrate" for m in out)


def test_forest_wrong_sensor_ignored():
    g = _forest()
    assert sensor(g, "light", 0, 100) == []
    assert g.state["inventory"] == []


def test_forest_bad_value_rejected():
    g = _forest()
    assert sensor(g, "light", 500, 1)[0]["code"] == "bad_value"
    assert sensor(g, "color", {"r": 1}, 1)[0]["code"] == "bad_value"
    assert sensor(g, "nope", 1, 1)[0]["code"] == "bad_value"


def _finish_first_three(g):
    t = 0
    for i, (name, good) in enumerate((("color", GREEN), ("motion", 5), ("light", 5))):
        while g.state["forest"]["task"] == i:
            t += 100
            sensor(g, name, good, t)
    return t


def test_forest_silence_has_grace_and_mutes_narrator():
    g = _forest()
    t = _finish_first_three(g)
    assert g.state["forest"]["task"] == 3
    # w czasie karencji cisza nie jest liczona
    assert sensor(g, "sound", 0, t + 500) == []
    assert g.state["forest"]["armed"] is False
    # po karencji pierwszy odczyt uzbraja mikrofon i wycisza narratora
    out = sensor(g, "sound", 0, t + 4500)
    assert out[0]["muted"] is True and all(m["type"] != "narrate" for m in out)
    sensor(g, "sound", 0, t + 4600)
    out = sensor(g, "sound", 0, t + 7700)
    assert out[0]["screen"] == "forest_win"
    assert g.state["inventory"] == ["crystal_nature", "crystal_balance", "spell_shadow", "skill_stealth"]


def test_forest_noise_breaks_silence():
    g = _forest()
    t = _finish_first_three(g)
    sensor(g, "sound", 0, t + 4500)
    sensor(g, "sound", 0, t + 6000)
    sensor(g, "sound", 80, t + 6100)      # hałas zeruje
    sensor(g, "sound", 0, t + 6200)
    sensor(g, "sound", 0, t + 8000)
    assert "skill_stealth" not in g.state["inventory"]


def test_sensors_ignored_outside_forest_mode():
    g = Game()
    hello(g)
    assert sensor(g, "light", 0, 1) == []


def test_forest_replay_reproduces_state():
    g = _forest()
    _finish_first_three(g)
    assert Game.replay(g.log).state == g.state


def _altar(seed=2):
    g = Game(seed=seed)
    hello(g)
    g.handle({"type": "set_mode", "device": "sim_web", "mode": "altar"}, 1)
    return g


def tap(g, slot, ts=10):
    return g.handle({"type": "card_tap", "device": "sim_web", "slot": slot}, ts)


def play_round(g):
    for slot in list(g.state["altar"]["sequence"]):
        out = tap(g, slot)
    return out


def test_altar_round_grows_sequence():
    g = _altar()
    assert len(g.state["altar"]["sequence"]) == 2
    out = play_round(g)
    assert g.state["altar"]["round"] == 2 and len(g.state["altar"]["sequence"]) == 3
    assert out[0]["screen"] == "altar_show"


def test_altar_win_after_five_rounds():
    g = _altar()
    for _ in range(5):
        out = play_round(g)
    assert out[0]["screen"] == "altar_win"
    assert g.state["world_flags"]["altar_complete"] is True


def test_altar_mistake_replays_without_losing_progress():
    g = _altar()
    first = g.state["altar"]["sequence"][0]
    wrong = 1 if first != 1 else 2
    seq = list(g.state["altar"]["sequence"])
    out = tap(g, wrong)
    assert out[0]["sequence"] == seq and g.state["altar"]["input"] == []
    assert g.state["altar"]["round"] == 1


def test_altar_hint_after_three_mistakes():
    g = _altar()
    first = g.state["altar"]["sequence"][0]
    wrong = 1 if first != 1 else 2
    tap(g, wrong); tap(g, wrong)
    out = tap(g, wrong)
    assert out[1]["text"].startswith("Podpowiedź")


def test_altar_replay_deterministic():
    g = _altar(9)
    play_round(g)
    assert Game.replay(g.log, seed=9).state == g.state


def _catalog():
    g = Game()
    hello(g)
    g.handle({"type": "set_mode", "device": "sim_web", "mode": "catalog"}, 1)
    return g


def test_catalog_has_12_cards_with_four_roles():
    from server.core import CARD_CATALOG
    assert sorted(CARD_CATALOG) == list(range(1, 13))
    assert all(set(c["roles"]) == {"rpg", "edu", "field", "escape"} for c in CARD_CATALOG.values())
    assert len({c["color"] for c in CARD_CATALOG.values()}) == 12


def test_catalog_scan_slot_12_in_each_context():
    g = _catalog()
    out = tap(g, 12)
    assert out[0]["role"] == "Pomoc"
    expected = {"edu": "Instrukcja", "field": "Mapa", "escape": "Wskazówka"}
    for ctx, role in expected.items():
        g.handle({"type": "set_context", "device": "sim_web", "context": ctx}, 5)
        assert tap(g, 12)[0]["role"] == role


def test_catalog_unknown_context_and_slot():
    g = _catalog()
    assert g.handle({"type": "set_context", "device": "sim_web", "context": "x"}, 2)[0]["code"] == "unknown_context"
    assert tap(g, 13)[0]["code"] == "slot_not_available"


def test_slots_5_to_12_still_rejected_in_older_modes():
    g = Game()
    hello(g)
    assert tap(g, 9)[0]["code"] == "slot_not_available"
    g.handle({"type": "set_mode", "device": "sim_web", "mode": "altar"}, 2)
    assert tap(g, 9)[0]["code"] == "slot_not_available"


def test_catalog_hold_is_ignored():
    g = _catalog()
    assert g.handle({"type": "card_hold_start", "device": "sim_web", "slot": 3}, 2) == []
    assert g.handle({"type": "card_hold_end", "device": "sim_web", "slot": 3, "duration_ms": 900}, 3) == []
