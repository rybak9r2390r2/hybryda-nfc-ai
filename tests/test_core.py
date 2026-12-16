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


def _mode(name, seed=1):
    g = Game(seed=seed)
    hello(g)
    g.handle({"type": "set_mode", "device": "sim_web", "mode": name}, 1)
    return g


# ---- RPG
def test_rpg_fire_costs_mana_and_damages():
    g = _mode("rpg_battle")
    mana = g.state["rpg"]["mana"]
    tap(g, 1)
    assert g.state["rpg"]["mana"] == mana - 1 and g.state["rpg"]["monster_hp"] == 6


def test_rpg_fire_without_mana_uses_no_turn():
    g = _mode("rpg_battle")
    g.state["rpg"]["mana"] = 0
    out = tap(g, 1)
    assert g.state["rpg"]["turn"] == 0 and "Brak many" in out[1]["text"]


def test_rpg_dodge_blocks_attack():
    g = _mode("rpg_battle")
    tap(g, 4)
    assert g.state["rpg"]["hero_hp"] == 10 and g.state["rpg"]["dodge"] is False


def test_rpg_hint_free_and_stealth_doubles_damage():
    g = _mode("rpg_battle")
    tap(g, 12)
    assert g.state["rpg"]["turn"] == 0
    tap(g, 6)       # Energia: potwór traci turę, a następna karta też nie wywoła ataku
    tap(g, 7)       # Skradanie nie zostaje zużyte przez atak potwora
    tap(g, 8)       # Światło 2 x2 = 4 (atak z ukrycia)
    assert g.state["rpg"]["monster_hp"] == 6


def test_rpg_win_and_restart():
    g = _mode("rpg_battle")
    g.state["rpg"]["monster_hp"] = 3
    out = tap(g, 1)
    assert out[0]["screen"] == "rpg_win"
    assert tap(g, 1)[0]["screen"] == "rpg" and g.state["rpg"]["monster_hp"] == 10


def test_rpg_lose():
    g = _mode("rpg_battle")
    g.state["rpg"]["hero_hp"] = 1
    out = tap(g, 9)   # Kryształ: potwór atakuje
    assert out[0]["screen"] == "rpg_lost"


def test_rpg_haste_skips_two_monster_attacks():
    g = _mode("rpg_battle")
    tap(g, 6)
    tap(g, 9)
    assert g.state["rpg"]["hero_hp"] == 10


# ---- Escape
def test_escape_solvable_and_wins():
    g = _mode("escape", seed=4)
    steps = list(g.state["escape"]["steps"])
    for s in steps:
        out = tap(g, s)
    assert out[0]["screen"] == "escape_win" and "artifact" in g.state["inventory"]


def test_escape_wrong_rune_resets_runes_only():
    g = _mode("escape", seed=4)
    steps = g.state["escape"]["steps"]
    tap(g, steps[0])
    tap(g, steps[2])   # zła kolejność
    assert g.state["escape"]["idx"] == 0 and g.state["escape"]["mistakes"] == 1
    for s in steps[:4]:
        tap(g, s)
    tap(g, 3 if steps[4] != 3 else 1)   # zła karta po runach: bez kary
    assert g.state["escape"]["idx"] == 4 and g.state["escape"]["mistakes"] == 1


def test_escape_hint_reveals_next_card():
    g = _mode("escape", seed=4)
    nxt = g.state["escape"]["steps"][0]
    out = tap(g, 12)
    assert CARD_ESC[nxt] in out[1]["text"] and g.state["escape"]["hints"] == 1


CARD_ESC = {1: "Runa I", 2: "Runa II", 3: "Runa III", 4: "Runa IV"}


# ---- Edu
def test_edu_correct_wrong_and_auto_elimination():
    g = _mode("edu_quiz")
    e = g.state["edu"]
    wrong = [s for s in range(1, 5) if s != e["answer_slot"]]
    tap(g, wrong[0])
    out = tap(g, wrong[1])
    assert "odpada" in out[1]["text"] and len(e["eliminated"]) == 1
    tap(g, e["answer_slot"])
    assert e["answered"] and e["score"] == 1       # 3 - 2 błędy


def test_edu_bonus_doubles_and_hint_reduces():
    g = _mode("edu_quiz")
    tap(g, 6)
    tap(g, 5)
    e = g.state["edu"]
    tap(g, e["answer_slot"])
    assert e["score"] == 4                          # (3 - 1 podpowiedź) x 2


def test_edu_full_run_finishes():
    g = _mode("edu_quiz")
    for _ in range(5):
        tap(g, g.state["edu"]["answer_slot"])
        tap(g, 11)
        out = tap(g, 10)
    assert out[0]["screen"] == "edu_done" and g.state["edu"]["score"] == 15
    assert g.state["edu"]["dragon_xp"] == 5


def test_edu_listen_uses_english_and_hides_answer():
    g = _mode("edu_quiz")
    out = tap(g, 8)
    assert out[1]["lang"] == "en-US"
    assert "correct_slot" not in out[0]


def test_full_modes_replay_deterministic():
    for name in ("rpg_battle", "escape", "edu_quiz"):
        g = _mode(name, seed=11)
        for slot in (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12):
            tap(g, slot)
        assert Game.replay(g.log, seed=11).state == g.state


def test_full_modes_render_includes_12_cards():
    g = _mode("rpg_battle")
    assert len(tap(g, 12)[0]["catalog_cards"]) == 12


# ---- Pilot MG
def _gm_game(mode=None, seed=1):
    g = Game(seed=seed)
    hello(g)
    g.handle({"type": "device_hello", "device": "gm_pilot", "role": "gm"}, 0)
    if mode:
        g.handle({"type": "set_mode", "device": "sim_web", "mode": mode}, 1)
    return g


def gm(g, action, ts=50, **kw):
    return g.handle({"type": "gm_action", "device": "gm_pilot", "action": action, **kw}, ts)


def test_gm_actions_require_gm_role():
    g = _gm_game()
    out = g.handle({"type": "gm_action", "device": "sim_web", "action": "reward"}, 5)
    assert out[0]["code"] == "not_gm"
    assert gm(g, "nonsense")[0]["code"] == "unknown_action"


def test_gm_intervention_goes_to_console_and_history():
    g = _gm_game()
    out = gm(g, "hint")
    narr = [m for m in out if m["type"] == "narrate"]
    assert narr and narr[0]["to"] == "sim_web"
    state_msg = [m for m in out if m["type"] == "gm_state"][0]
    assert state_msg["to"] == "gm_pilot" and state_msg["history"][-1]["action"] == "hint"


def test_gm_hint_matches_mode():
    g = _gm_game("dragon")
    goal = CARDS_NAME[g.state["dragon"]["goal_slot"]]
    out = gm(g, "hint")
    assert goal in [m for m in out if m["type"] == "narrate"][0]["text"]


CARDS_NAME = {1: "Ogień", 2: "Woda", 3: "Natura", 4: "Wiatr"}


def test_gm_pause_blocks_cards_and_resumes():
    g = _gm_game("dragon")
    out = gm(g, "pause")
    assert [m for m in out if m["type"] == "render"][0]["screen"] == "paused"
    assert tap(g, 1) == [] and g.state["round"] == 0
    gm(g, "pause")
    assert tap(g, g.state["dragon"]["goal_slot"])[0]["type"] == "render"


def test_gm_restore_energy_and_set_stat_rpg():
    g = _gm_game("rpg_battle")
    g.state["rpg"]["hero_hp"], g.state["rpg"]["mana"] = 2, 0
    gm(g, "restore_energy")
    assert g.state["rpg"]["hero_hp"] == 10 and g.state["rpg"]["mana"] == 5
    gm(g, "set_stat", stat="monster_hp", value=3)
    assert g.state["rpg"]["monster_hp"] == 3
    assert gm(g, "set_stat", stat="hero_hp", value=99)[0]["code"] == "bad_stat"
    assert gm(g, "set_stat", stat="hero_hp", value=2.5)[0]["code"] == "bad_stat"


def test_gm_set_mode_reaches_console():
    g = _gm_game()
    out = g.handle({"type": "set_mode", "device": "gm_pilot", "mode": "dragon"}, 5)
    assert any(m["type"] == "render" and m["to"] == "sim_web" for m in out)
    assert g.state["mode"] == "dragon"


def test_gm_rate_applies_to_narration():
    g = _gm_game()
    gm(g, "set_rate", rate=0.7)
    out = gm(g, "read_instructions")
    assert [m for m in out if m["type"] == "narrate"][0]["rate"] == 0.7
    assert gm(g, "set_rate", rate=3)[0]["code"] == "bad_rate"


def test_gm_settings_survive_mode_change():
    g = _gm_game()
    gm(g, "change_weather", weather="storm")
    g.handle({"type": "set_mode", "device": "sim_web", "mode": "altar"}, 60)
    assert g.state["gm"]["weather"] == "storm" and g.state["gm"]["history"]


def test_undo_reverts_last_card():
    g = _gm_game("dragon")
    goal = g.state["dragon"]["goal_slot"]
    tap(g, goal)
    assert g.state["dragon"]["progress"] == 1
    out = gm(g, "undo")
    assert g.state["dragon"]["progress"] == 0 and g.state["dragon"]["goal_slot"] == goal
    assert g.state["gm"]["history"][-1]["action"] == "undo"
    assert [m for m in out if m["type"] == "render"][0]["to"] == "sim_web"


def test_undo_twice_and_nothing_left():
    g = _gm_game("dragon")
    start = g.state["dragon"]["goal_slot"]
    tap(g, start)
    tap(g, g.state["dragon"]["goal_slot"])
    gm(g, "undo")
    gm(g, "undo")
    assert g.state["dragon"]["progress"] == 0
    gm(g, "undo")   # cofnij zmianę trybu
    assert g.state["mode"] == "scan_and_charge"
    assert gm(g, "undo")[0]["code"] == "nothing_to_undo"


def test_undo_ignores_sensor_noise_and_hints():
    g = _gm_game("forest_quest")
    g.handle({"type": "sensor", "device": "sim_web", "sensor": "light", "value": 50}, 5)
    gm(g, "hint")
    gm(g, "undo")       # cofa set_mode, nie odczyt czujnika ani podpowiedź
    assert g.state["mode"] == "scan_and_charge"


def test_replay_with_undo_and_gm_is_deterministic():
    g = _gm_game("rpg_battle", seed=5)
    tap(g, 1); tap(g, 9)
    gm(g, "restore_energy")
    gm(g, "undo")
    tap(g, 2)
    gm(g, "pause"); gm(g, "pause")
    r = Game.replay(g.log, seed=5)
    assert r.state == g.state


# ---- MikroNauka (2C)
from server import microlearn as ml


def _edu_wrong_slots(g):
    e = g.state["edu"]
    return [s for s in range(1, 5) if s != e["answer_slot"]]


def test_review_recorded_only_after_real_attempt():
    g = _mode("edu_quiz")
    assert g.state["learner"]["reviews"] == []
    tap(g, 10)                                    # pominięcie bez próby: brak powtórki
    assert g.state["learner"]["reviews"] == []
    tap(g, _edu_wrong_slots(g)[0])
    tap(g, 10)                                    # była pomyłka, potem pominięcie: nieudana powtórka
    r = g.state["learner"]["reviews"]
    assert len(r) == 1 and r[0]["grade"] == 1 and r[0]["solved"] is False


def test_grades_fast_slow_hint_and_wrong():
    assert ml.grade_for(0, False, 1000, True) == 5
    assert ml.grade_for(0, False, 9000, True) == 4
    assert ml.grade_for(0, True, 1000, True) == 3
    assert ml.grade_for(1, False, 1000, True) == 3
    assert ml.grade_for(2, False, 1000, True) == 2


def test_good_answers_space_out_and_bad_reset():
    L = ml.new_learner()
    ml.record_review(L, "key", 0, 5, 1, 0, 1000)
    ml.record_review(L, "key", 1, 5, 1, 0, 1000)
    c = L["cards"]["key"]
    assert c["reps"] == 2 and c["interval"] == 3 and c["due"] == 1 + 3 * ml.DAY_MS
    ml.record_review(L, "key", 2, 1, 1, 0, 1000, solved=False)
    assert c["reps"] == 0 and c["due"] == 2 + ml.RELEARN_MS and c["ease"] < 2.5


def test_queue_prefers_hard_due_cards_then_new():
    import random
    deck = ml.load_deck("basics_en_pl")
    L = ml.new_learner()
    for _ in range(3):
        ml.record_review(L, "bridge", 0, 1, 1, 0, 1000, solved=False)   # trudne
    ml.record_review(L, "river", 0, 5, 1, 0, 1000)                      # łatwe, ale nie zaległe
    q = ml.pick_queue(L, deck, ml.RELEARN_MS + 1, random.Random(1))
    assert q[0] == "bridge" and "river" not in q and len(q) == 5
    assert ml.is_hard(L, "bridge") and not ml.is_hard(L, "river")


def test_hard_word_returns_later_in_session():
    g = _mode("edu_quiz")
    e = g.state["edu"]
    first = e["card"]
    wrong = _edu_wrong_slots(g)
    tap(g, wrong[0]); tap(g, wrong[1])
    out = tap(g, e["answer_slot"])                 # po 2 błędach: ocena 2, wraca później
    assert "Wrócimy" in out[1]["text"]
    assert g.state["edu"]["queue"][-1] == first and len(g.state["edu"]["queue"]) == 6


def test_hard_card_gets_first_letter_hint():
    g = _mode("edu_quiz")
    cid = g.state["edu"]["card"]
    for _ in range(3):
        ml.record_review(g.state["learner"], cid, 0, 1, 1, 0, 1000, solved=False)
    out = tap(g, 5)
    assert "Zaczyna się na literę" in out[1]["text"]


def test_listen_question_hides_word_until_answered():
    g = _mode("edu_quiz", seed=3)
    for cid in list(g.state["learner"]["cards"]) + g.state["edu"]["queue"]:
        g.state["learner"]["cards"][cid] = {**{"reps": 3, "ease": 2.5, "interval": 3, "due": 0, "seen": 3,
                                              "correct": 3, "wrong": 0, "hints": 0, "avg_ms": 0}}
    for _ in range(40):                            # po ustawieniu doświadczenia pojawi się pytanie na słuch
        g.handle({"type": "set_mode", "device": "sim_web", "mode": "edu_quiz"}, 100)
        if g.state["edu"]["qtype"] == "listen":
            break
    assert g.state["edu"]["qtype"] == "listen"
    out = tap(g, 7)
    assert out[0]["listen"] is True and out[0]["word"] is None and out[1]["lang"] == "en-US"
    tap(g, g.state["edu"]["answer_slot"])
    assert tap(g, 12)[0]["word"] == g.state["edu"]["word"]


def test_profile_survives_mode_change_and_reset():
    g = _mode("edu_quiz")
    tap(g, g.state["edu"]["answer_slot"])
    assert len(g.state["learner"]["reviews"]) == 1
    g.handle({"type": "set_mode", "device": "sim_web", "mode": "dragon"}, 5)
    g.handle({"type": "reset", "device": "sim_web"}, 6)
    assert len(g.state["learner"]["reviews"]) == 1


def test_undo_removes_the_review():
    g = _gm_game("edu_quiz")
    tap(g, g.state["edu"]["answer_slot"])
    assert len(g.state["learner"]["reviews"]) == 1
    gm(g, "undo")
    assert g.state["learner"]["reviews"] == [] and g.state["learner"]["cards"] == {}


def test_preloaded_profile_used_in_replay_and_undo():
    L = ml.new_learner()
    ml.record_review(L, "dragon", 0, 4, 1, 0, 1000)
    g = Game(seed=2, learner=L)
    hello(g)
    g.handle({"type": "device_hello", "device": "gm_pilot", "role": "gm"}, 0)
    g.handle({"type": "set_mode", "device": "sim_web", "mode": "edu_quiz"}, 1)
    tap(g, g.state["edu"]["answer_slot"], 2)
    gm(g, "undo")
    assert len(g.state["learner"]["reviews"]) == 1          # wstępny wpis zachowany
    assert Game.replay(g.log, seed=2, learner=L).state == g.state


def test_export_requires_known_scale():
    import pytest
    L = ml.new_learner()
    ml.record_review(L, "key", 0, 5, 1, 0, 800)
    assert ml.export_reviews(L, "anki_1_4")[0]["grade"] == 4
    assert ml.export_reviews(L, "sm2_0_5")[0]["grade"] == 5
    with pytest.raises(ValueError):
        ml.export_reviews(L, "nieznana")


# ---- Teren (2D): dublety, ponowne połączenia, paczki odczytów
def tapn(g, slot, seq, ts=10, cid="p1"):
    return g.handle({"type": "card_tap", "device": "sim_web", "slot": slot, "seq": seq, "cid": cid}, ts)


def test_retried_message_is_applied_once():
    g = _mode("dragon")
    goal = g.state["dragon"]["goal_slot"]
    assert tapn(g, goal, 0)[0]["type"] == "render"
    assert tapn(g, goal, 0) == []                  # ponowienie po zgubionej odpowiedzi
    assert g.state["dragon"]["progress"] == 1


def test_new_page_load_with_restarted_seq_is_not_ignored():
    g = _mode("dragon")
    tapn(g, g.state["dragon"]["goal_slot"], 5, cid="stara")
    tapn(g, g.state["dragon"]["goal_slot"], 0, cid="nowa")   # strona przeładowana, numeracja od zera
    assert g.state["dragon"]["progress"] == 2


def test_messages_without_seq_are_never_deduplicated():
    g = _mode("scan_and_charge")
    assert tap(g, 1)[0]["type"] == "render" and tap(g, 1)[0]["type"] == "render"


def test_reconnect_hello_resyncs_instead_of_resetting():
    g = _mode("dragon")
    goal = g.state["dragon"]["goal_slot"]
    tap(g, goal)
    progress = g.state["dragon"]["progress"]
    out = g.handle({"type": "device_hello", "device": "sim_web"}, 20)
    assert [m["type"] for m in out] == ["render"] and out[0]["screen"] == "dragon"
    assert out[0]["progress"] == progress and g.state["dragon"]["progress"] == progress


def test_resync_does_not_advance_scene_or_state():
    g = _mode("rpg_battle")
    tap(g, 1)
    scene, before = g.scene_id, g.snapshot()["state"]["rpg"].copy()
    g.handle({"type": "device_hello", "device": "sim_web"}, 30)
    assert g.scene_id == scene and g.state["rpg"] == before


def test_resync_shows_pause():
    g = _gm_game("dragon")
    gm(g, "pause")
    out = g.handle({"type": "device_hello", "device": "sim_web"}, 70)
    assert out[0]["screen"] == "paused"


def test_sensor_batch_equals_individual_readings():
    a, b = _mode("forest_quest"), _mode("forest_quest")
    for t in range(0, 1300, 100):
        a.handle({"type": "sensors", "device": "sim_web", "readings": {"color": GREEN, "light": 90}}, t + 10)
        sensor(b, "color", GREEN, t + 10)
        sensor(b, "light", 90, t + 10)
    assert a.state["inventory"] == b.state["inventory"] == ["crystal_nature"]


def test_sensor_batch_rejects_bad_or_empty():
    g = _mode("forest_quest")
    for bad in ({}, None, {"light": 500}, {"xyz": 1}, {"light": 5, "sound": "x"}):
        assert g.handle({"type": "sensors", "device": "sim_web", "readings": bad}, 5)[0]["code"] == "bad_value"
    assert g.state["sensors"] == {}                # nic nie zastosowano z odrzuconej paczki


def test_duplicates_do_not_return_after_undo():
    g = _gm_game("dragon")
    goal = g.state["dragon"]["goal_slot"]
    tapn(g, goal, 0)
    tapn(g, goal, 0)                               # dublet
    gm(g, "undo")                                  # cofa kliknięcie
    assert g.state["dragon"]["progress"] == 0      # dublet nie ożywa przy odtwarzaniu
    assert Game.replay(g.log, seed=1).state == g.state


# ---- Narrator i towarzysz (2B)
from server import narrator


def test_variants_never_repeat_back_to_back():
    import random
    last, rng, seen = {}, random.Random(3), []
    for _ in range(60):
        seen.append(narrator.pick(rng, last, "dragon_wrong"))
    assert all(a != b for a, b in zip(seen, seen[1:])) and len(set(seen)) == 3


def test_all_templates_format_with_their_variables():
    import random, re
    for key, variants in narrator.TEMPLATES.items():
        names = set().union(*(re.findall(r"{(\w+)}", v) for v in variants))
        # każdy wariant używa tych samych zmiennych, więc podstawienie nie może się nie udać
        assert all(set(re.findall(r"{(\w+)}", v)) == names for v in variants), key
        narrator.pick(random.Random(1), {}, key, **{n: "x" for n in names})


def test_dragon_levels_follow_the_table():
    assert [narrator.level_of(x) for x in (0, 4, 5, 22, 159, 160, 999)] == [1, 1, 2, 4, 9, 10, 10]
    assert len(narrator.LEVELS) == 10 and narrator.LEVELS[0][1] == "Jajko" and narrator.LEVELS[9][1] == "Pradawny smok"


def test_remember_levels_up_and_caps_memories():
    L = ml.new_learner()
    assert narrator.remember(L, 0, "e", "x", 4) is None
    assert narrator.remember(L, 1, "e", "y", 1) == "Mały smok"
    for i in range(50):
        narrator.remember(L, i, "e", f"m{i}", 0)
    assert len(L["companion"]["memories"]) == narrator.MAX_MEMORIES
    assert L["companion"]["memories"][-1]["text"] == "m49"


def test_winning_grows_dragon_and_stores_memory():
    g = _mode("dragon")
    for _ in range(5):
        tap(g, g.state["dragon"]["goal_slot"])
    c = g.state["learner"]["companion"]
    assert c["xp"] == 3 and c["memories"][0]["event"] == "dragon_win"


def test_later_victory_can_recall_earlier_memory():
    g = _mode("dragon", seed=2)
    narrator.remember(g.state["learner"], 0, "forest_task", "znaleźliśmy Kryształ natury", 0)
    g.nrng.random = lambda: 0.0                       # wymuś przywołanie wspomnienia
    for _ in range(5):
        out = tap(g, g.state["dragon"]["goal_slot"])
    assert "Kryształ natury" in out[1]["text"]


def test_levelup_is_announced():
    g = _mode("dragon")
    g.state["learner"]["companion"] = {"name": "Iskierka", "xp": 4, "memories": []}
    for _ in range(5):
        out = tap(g, g.state["dragon"]["goal_slot"])
    assert "Mały smok" in out[1]["text"]


def test_forest_tasks_feed_the_dragon():
    g = _mode("forest_quest")
    for t in range(0, 1300, 100):
        sensor(g, "color", GREEN, t + 10)
    assert g.state["learner"]["companion"]["memories"][0]["text"] == "znaleźliśmy: Kryształ natury"


def test_narration_does_not_change_game_rules():
    # różne ziarna narracji nie mogą zmienić przebiegu reguł (np. celów smoka)
    a, b = _mode("dragon", seed=4), _mode("dragon", seed=4)
    b.nrng.seed(12345)
    for _ in range(4):
        assert a.state["dragon"]["goal_slot"] == b.state["dragon"]["goal_slot"]
        tap(a, a.state["dragon"]["goal_slot"]); tap(b, b.state["dragon"]["goal_slot"])


def test_narration_context_has_no_secrets_and_is_json():
    import json
    for name in ("dragon", "altar", "escape", "edu_quiz", "rpg_battle"):
        g = _mode(name)
        text = json.dumps(narrator.narration_context(g.state), ensure_ascii=False)
        assert "answer_slot" not in text and "goal_slot" not in text and "steps" not in text
        assert len(text) < 1500
        if name == "edu_quiz":
            assert g.state["edu"]["options"][g.state["edu"]["answer_slot"] - 1] not in text


def test_undo_rolls_back_companion():
    g = _gm_game("dragon")
    for _ in range(5):
        tap(g, g.state["dragon"]["goal_slot"])
    assert g.state["learner"]["companion"]["xp"] == 3
    gm(g, "undo")
    assert g.state["learner"]["companion"]["xp"] == 0 and g.state["learner"]["companion"]["memories"] == []


def test_gm_state_reports_companion_and_hint_stays_undo_neutral():
    g = _gm_game("dragon")
    out = gm(g, "hint")
    comp = [m for m in out if m["type"] == "gm_state"][0]["companion"]
    assert comp["name"] == "Iskierka" and comp["level"] == 1 and comp["level_name"] == "Jajko"
    gm(g, "undo")                                    # cofa set_mode, nie podpowiedź ani narrację
    assert g.state["mode"] == "scan_and_charge"


def test_replay_with_narration_is_identical():
    g = _gm_game("altar", seed=6)
    for _ in range(12):
        g.handle({"type": "card_tap", "device": "sim_web", "slot": g.state["altar"]["sequence"][len(g.state["altar"]["input"])]}, 5)
    assert Game.replay(g.log, seed=6).state == g.state
