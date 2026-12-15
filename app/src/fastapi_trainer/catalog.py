from collections import Counter
from collections.abc import Iterable
from typing import NamedTuple

from fastapi_trainer.ml.topics.chemistry import COURSE, EXAMS, GRADES, TOPICS, Topic

BY_ID: dict[str, Topic] = {t.id: t for t in TOPICS}

# Каталог правят руками — опечатка с повтором id должна ронять приложение при старте,
# а не тихо затирать тему в словаре.
assert len(BY_ID) == len(TOPICS), "в каталоге повторяется id темы"

class VideoCounts(NamedTuple):
    topics: Counter[str]
    course: Counter[str]  # id раздела «Общего курса» → разных роликов
    exams: Counter[str]  # отдельно от course: id «inorganic», «organic», «life» есть в обоих
    grades: Counter[int]

def count_videos(video_topics: Iterable[list[str]]) -> VideoCounts:
    """Сколько разных роликов в каждой теме, разделе и классе.
    Ролик считается в разделе один раз, сколько бы его тем туда ни попало."""
    n = VideoCounts(Counter(), Counter(), Counter(), Counter())
    for ids in video_topics:
        topics = [BY_ID[i] for i in known(ids)]
        n.topics.update(t.id for t in topics)
        n.course.update({s for t in topics for s in t.course})
        n.exams.update({s for t in topics for s in t.exams})
        n.grades.update({t.grade for t in topics})
    return n

def known(ids: list[str]) -> list[str]:
    """Только темы, которые есть в каталоге, без повторов, порядок сохраняется."""
    return [i for i in dict.fromkeys(ids) if i in BY_ID]