"""Оценка примерного времени обработки видео (для плашки ожидания).

Эмпирическая формула, коэффициенты задаются настройками queue_estimate_*:
для одного видео — setup + k_compress×минут + k_transcribe×минут + analyze.
Для видео в очереди добавляем оценки всех более ранних (необработанных)
видео, чтобы плашка показывала честное «осталось ~N секунд».
"""

from __future__ import annotations

from typing import Iterable

from app.config import settings


def estimate_single_seconds(duration_seconds: float | None) -> int:
    """Оценка обработки одного видео по его длительности (секунды)."""
    minutes = max(float(duration_seconds or 60.0), 1.0) / 60.0
    total = (
        settings.queue_estimate_setup_sec
        + settings.queue_estimate_compress_sec_per_min * minutes
        + settings.queue_estimate_transcribe_sec_per_min * minutes
        + settings.queue_estimate_analyze_sec
    )
    return max(int(round(total)), 10)


def estimate_total_wait_seconds(
    my_duration_seconds: float | None,
    ahead_durations: Iterable[float | None],
    already_processing: bool = False,
) -> int:
    """Оставшееся время ожидания с учётом очереди впереди.

    ahead_durations — длительности видео, которые стоят в очереди раньше текущего
    (включая то, что сейчас обрабатывается). already_processing=True означает,
    что текущее видео уже обрабатывается: считаем только «остаток» — половину
    своей оценки.
    """
    wait = 0
    for duration in ahead_durations:
        wait += estimate_single_seconds(duration)

    own = estimate_single_seconds(my_duration_seconds)
    if already_processing:
        wait += int(own * 0.5)
    else:
        wait += own
    return wait
