from collections import Counter

from fastapi_trainer.ml.topics.catalog import OTHER
from fastapi_trainer.ml.topics.rules import NEUTRAL

O = NEUTRAL
from fastapi_trainer.ml.topics.rules import OTHER_PREFIX, choose_topics

H = OTHER_PREFIX + "История"

def test_neutral_bucket_exists():
    assert NEUTRAL.removeprefix(OTHER_PREFIX) in OTHER  # корзину не переименовали молча


def test_organizational_is_neutral():
    r = choose_topics(Counter({O: 18, "alkanes": 9, H: 3}), 30)
    assert r.topics == ["alkanes"] and r.chemistry == 0.75  # 9 из 12, а не 9 из 30

def test_empty_lecture():
    assert choose_topics(Counter(), 0).topics == []


def test_not_chemistry():
    r = choose_topics(Counter({H: 8, "alkanes": 2}), 10)
    assert r.topics == [] and r.chemistry == 0.2


def test_leader_and_strong_second():
    r = choose_topics(Counter({"alkanes": 6, "alkenes": 3, "phenols": 1}), 10)
    assert r.topics == ["alkanes", "alkenes"]  # phenols: 1 из 10 < 15%


def test_share_counted_among_chemistry_only():
    # 8 химических из 20; alkenes — 2 из 8 = 25% ≥ 15%, хотя от всех кусков это 10%
    r = choose_topics(Counter({H: 12, "alkanes": 6, "alkenes": 2}), 20)
    assert r.topics == ["alkanes", "alkenes"]


def test_single_vote_is_noise():
    # 1 из 5 = 20% проходит долю, но не минимум голосов
    assert choose_topics(Counter({"a": 4, "b": 1}), 5).topics == ["a"]


def test_tie_broken_by_center():
    r = choose_topics(Counter({"a": 2, "b": 2}), 4, {"a": 0.90, "b": 0.91})
    assert r.topics == ["b", "a"]


def test_at_most_three():
    r = choose_topics(Counter({"a": 3, "b": 3, "c": 3, "d": 3}), 12)
    assert len(r.topics) == 3