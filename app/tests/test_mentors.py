import datetime as dt

import pytest
from pydantic import ValidationError

from fastapi_trainer.schemas.mentors import MentorRequestIn

TOMORROW = dt.date.today() + dt.timedelta(days=1)


def make(**kw):
    base = dict(topic="alkanes", description="вопрос", date=TOMORROW, time_from="12:10", time_to="13:40", place="Гастелло 15")
    return MentorRequestIn(**(base | kw))


def test_free_time_ok():
    r = make(time_from="16:05", time_to="17:20")
    assert r.time_from == dt.time(16, 5)


@pytest.mark.parametrize(
    "time_from,time_to",
    [("14:00", "13:00"), ("14:00", "14:00"), ("06:30", "08:00"), ("21:00", "22:30"), ("08:00", "13:00")],
)
def test_bad_time(time_from, time_to):
    with pytest.raises(ValidationError):
        make(time_from=time_from, time_to=time_to)


def test_unknown_topic_and_past_date():
    with pytest.raises(ValidationError):
        make(topic="nope")
    with pytest.raises(ValidationError):
        make(date=dt.date(2020, 1, 1))
