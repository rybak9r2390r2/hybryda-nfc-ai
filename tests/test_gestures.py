"""Interakcje kart z pauzą, anulowaniem i odświeżeniem konsoli."""
from server.core import Game


def session():
    game = Game()
    def send(kind, **fields):
        device = "gm_test" if kind == "gm_action" else "console"
        return game.handle(dict(device=device, type=kind, **fields), len(game.log))
    send("device_hello")
    game.handle(dict(device="gm_test", type="device_hello", role="gm"), 1)
    send("card_hold_start", slot=1)
    return game, send


def assert_ready(game, send):
    assert game.state["charge"]["1"] == 0
    assert send("card_tap", slot=2)[0]["screen"] == "scan"
    assert Game.replay(game.log).snapshot() == game.snapshot()


def test_pause_during_hold():
    game, send = session()
    send("gm_action", action="pause")
    send("card_hold_end", slot=1, duration_ms=800)
    send("gm_action", action="pause")
    assert_ready(game, send)


def test_refresh_during_hold():
    game, send = session()
    send("device_hello")
    assert_ready(game, send)


def test_cancel_is_not_a_release():
    game, send = session()
    send("card_cancel", slot=1)
    send("card_hold_end", slot=1, duration_ms=800)
    assert_ready(game, send)


def test_bad_duration_cannot_stick():
    game, send = session()
    send("card_hold_end", slot=1, duration_ms=None)
    assert_ready(game, send)
