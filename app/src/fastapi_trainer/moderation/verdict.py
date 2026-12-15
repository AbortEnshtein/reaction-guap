import enum
from dataclasses import dataclass


class Decision(enum.StrEnum):
    approve = "approve"
    review = "review"
    reject = "reject"


@dataclass(frozen=True)
class Rules:
    nsfw_reject_score: float
    nsfw_reject_frames: int
    profanity_allowed: int
    nsfw_series_frames: int
    nsfw_series_sec: float


@dataclass(frozen=True)
class Verdict:
    decision: Decision
    reasons: list[str]

def has_series(secs: set[float], frames: int, window: float) -> bool:
    s = sorted(secs)
    return any(s[i + frames - 1] - s[i] <= window for i in range(len(s) - frames + 1))

def decide(nsfw: list[tuple[float, float]], profanity: int, rules: Rules) -> Verdict:
    sure = {sec for sec, score in nsfw if score >= rules.nsfw_reject_score}
    if len(sure) >= rules.nsfw_reject_frames:
        return Verdict(Decision.reject, [f"Откровенные кадры: {len(sure)}"])

    reasons = []
    flagged = {sec for sec, _ in nsfw}
    if sure or has_series(flagged, rules.nsfw_series_frames, rules.nsfw_series_sec):
        reasons.append(f"Подозрительные кадры: {len(flagged)}")
    if profanity > rules.profanity_allowed:
        reasons.append(f"Нецензурная лексика: {profanity} сл.")

    if reasons:
        return Verdict(Decision.review, reasons)
    return Verdict(Decision.approve, [])