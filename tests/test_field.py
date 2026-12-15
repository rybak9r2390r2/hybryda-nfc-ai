"""Test integracyjny: prawdziwy serwer HTTP przez zawodną sieć (patrz tools/field_sim.py)."""
import pytest

from tools import field_sim


@pytest.mark.parametrize("seed,loss,resp_loss", [(1, 0.3, 0.2), (7, 0.5, 0.4)])
def test_field_simulation(seed, loss, resp_loss):
    failed = {k: d for k, (ok, d) in field_sim.run(seed, loss, resp_loss).items() if not ok}
    assert not failed, failed
