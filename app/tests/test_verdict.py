from fastapi_trainer.moderation.verdict import Decision, Rules, decide

RULES = Rules(nsfw_reject_score=0.85, nsfw_reject_frames=2, profanity_allowed=3, nsfw_series_frames=2, nsfw_series_sec=10.0)

def test_isolated_weak_frames_are_ignored():
    v = decide([(358.0, 0.44), (420.0, 0.41), (2197.0, 0.44)], 0, RULES)
    assert v.decision is Decision.approve


def test_weak_series_goes_to_review():
    assert decide([(100.0, 0.45), (104.0, 0.5)], 0, RULES).decision is Decision.review


def test_series_needs_frames_close_in_time():
    assert decide([(100.0, 0.6), (130.0, 0.6)], 0, RULES).decision is Decision.approve

def test_clean_video_is_approved():
    v = decide([], 0, RULES)
    assert v.decision is Decision.approve
    assert v.reasons == []


def test_two_sure_frames_reject():
    v = decide([(10.0, 0.95), (11.0, 0.90)], 0, RULES)
    assert v.decision is Decision.reject
    assert v.reasons == ["Откровенные кадры: 2"]


def test_one_sure_frame_goes_to_review():
    assert decide([(10.0, 0.95)], 0, RULES).decision is Decision.review


def test_two_hits_on_same_frame_count_once():
    v = decide([(10.0, 0.95), (10.0, 0.91)], 0, RULES)
    assert v.decision is Decision.review
    assert v.reasons == ["Подозрительные кадры: 1"]


def test_weak_frames_go_to_review():
    assert decide([(t, 0.5) for t in range(10)], 0, RULES).decision is Decision.review


def test_little_profanity_is_allowed():
    assert decide([], 3, RULES).decision is Decision.approve


def test_more_profanity_goes_to_review():
    v = decide([], 4, RULES)
    assert v.decision is Decision.review
    assert v.reasons == ["Нецензурная лексика: 4 сл."]


def test_reject_wins_over_everything():
    assert decide([(1.0, 0.9), (2.0, 0.9)], 50, RULES).decision is Decision.reject


def test_all_reasons_are_listed():
    v = decide([(1.0, 0.5), (3.0, 0.5)], 10, RULES)
    assert v.reasons == ["Подозрительные кадры: 2", "Нецензурная лексика: 10 сл."]