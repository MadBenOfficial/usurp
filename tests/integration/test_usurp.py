from gltest import get_contract_factory
from gltest.assertions import tx_execution_succeeded


def test_found_and_challenge_consensus():
    factory = get_contract_factory("Usurp")
    contract = factory.deploy(args=[])

    # Deterministic founding write.
    rc = contract.found_arena(
        args=["Best programming paradigm", "Functional programming yields the most maintainable systems."]
    ).transact()
    assert tx_execution_succeeded(rc)

    arenas = contract.get_arenas(args=[0]).call()
    assert len(arenas) == 1
    arena_id = arenas[0]["id"] if not hasattr(arenas[0], "get") else arenas[0]["id"]

    # The AI consensus write: a head-to-head duel. A clearly weaker contender
    # should be a stable HOLD, so validators agree and consensus is reached.
    rc2 = contract.challenge(
        args=[arena_id, "OOP is just better, trust me, everyone knows it."]
    ).transact()
    assert tx_execution_succeeded(rc2)

    arena = contract.get_arena(args=[arena_id]).call()
    assert int(arena["challenges"]) == 1
    assert arena["last_winner"] in ("HOLDER", "CHALLENGER")
    assert 0 <= int(arena["last_margin"]) <= 100

    stats = contract.get_stats(args=[]).call()
    assert int(stats["challenges"]) == 1
