from collections import Counter
from dataclasses import dataclass

OTHER_PREFIX = "other:"  # метка голоса за корзину не-химии: "other:История"
NEUTRAL = OTHER_PREFIX + "Организационное"  # перекличка, зачёт, перерыв — ни за, ни против химии
CHEM_MIN_SHARE = 0.35  # меньше — лекция не по химии, тегов нет
TOPIC_MIN_SHARE = 0.15  # доля химических голосов, чтобы тема (кроме лидера) попала в теги
MAX_TOPICS = 3


@dataclass(frozen=True)
class TopicResult:
    topics: list[str]  # id тем из каталога
    chemistry: float  # доля кусков лекции, проголосовавших за химию, 0..1

MIN_VOTES = 2

def choose_topics(
    votes: Counter[str], total: int, overall: dict[str, float] | None = None
) -> TopicResult:
    if total == 0:
        return TopicResult([], 0.0)

    chem = Counter({label: n for label, n in votes.items() if not label.startswith(OTHER_PREFIX)})
    chem_total = chem.total()
    counted = total - votes[NEUTRAL]  # куски, которые вообще о чём-то
    if counted <= 0:
        return TopicResult([], 0.0)
    share = chem_total / counted
    if share < CHEM_MIN_SHARE:
        return TopicResult([], share)

    near = overall or {}
    ranked = sorted(chem, key=lambda t: (chem[t], near.get(t, 0.0)), reverse=True)
    leader, *others = ranked[:MAX_TOPICS]
    need = max(MIN_VOTES, TOPIC_MIN_SHARE * chem_total)
    return TopicResult([leader] + [t for t in others if chem[t] >= need], share)