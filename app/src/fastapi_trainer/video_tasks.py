import dataclasses
import shutil
import uuid
from collections.abc import Callable
from datetime import UTC, datetime, timedelta

from celery import chain
from celery.exceptions import Ignore, SoftTimeLimitExceeded
from sqlalchemy import delete, func, select, update
from sqlalchemy.orm import Session

from fastapi_trainer import media
from fastapi_trainer.catalog import known
from fastapi_trainer.celery_app import celery_app
from fastapi_trainer.config import settings
from fastapi_trainer.db import SessionLocal
from fastapi_trainer.ml.asr import Transcript, get_recognizer
from fastapi_trainer.ml.nsfw import get_detector
from fastapi_trainer.ml.topics import get_classifier
from fastapi_trainer.models import Finding, FindingKind, Video, VideoTranscript
from fastapi_trainer.models.video import VideoStatus
from fastapi_trainer.moderation.verdict import Decision, Rules, Verdict, decide
from fastapi_trainer.storage import (
    audio_path,
    evidence_dir,
    frames_dir,
    original_path,
    sha256_file,
    video_dir,
)
from fastapi_trainer.text.profanity import find_profanity


def failure_text(exc: BaseException) -> str:
    """Что сказать автору. Подробности (traceback, пути, SQL) — только в логах воркера."""
    if isinstance(exc, TooManyAttempts):
        return f"{exc}. Скорее всего, видео слишком тяжёлое для сервера."
    if isinstance(exc, media.FfmpegError):
        return "Не удалось прочитать видео: файл повреждён или в неподдерживаемом формате."
    if isinstance(exc, SoftTimeLimitExceeded):
        return "Проверка заняла слишком много времени и была остановлена."
    return "Внутренняя ошибка сервера. Попробуйте загрузить видео ещё раз."
ACTIVE = (VideoStatus.uploaded, VideoStatus.processing)

def mark_failed(video_id: str, reason: str) -> None:
    with SessionLocal() as session:
        session.execute(
            update(Video)
            .where(Video.id == uuid.UUID(video_id), Video.status.in_(ACTIVE))
            .values(status=VideoStatus.failed, step=None, progress=None, fail_reason=reason)
        )
        session.commit()


def drop_all_files(video_id: uuid.UUID) -> None:
    shutil.rmtree(video_dir(video_id), ignore_errors=True)


class VideoTask(celery_app.Task):
    def __call__(self, *args, **kwargs):
        try:
            return super().__call__(*args, **kwargs)
        except Canceled:
            drop_all_files(uuid.UUID(args[0]))
            raise Ignore()

    def on_failure(self, exc, task_id, args, kwargs, einfo):
            mark_failed(args[0], failure_text(exc))

MAX_ATTEMPTS = 3
STUCK_TEXT = "Обработка прервалась на сервере. Загрузите видео ещё раз."

@celery_app.task
def sweep_stuck_videos() -> int:
    """Активные видео без признаков жизни дольше stuck_after_min — в failed, файлы удалить."""
    deadline = datetime.now(UTC) - timedelta(minutes=settings.stuck_after_min)
    with SessionLocal() as session:
        ids = session.execute(
            update(Video)
            .where(Video.status.in_(ACTIVE), Video.updated_at < deadline)
            .values(status=VideoStatus.failed, step=None, progress=None, fail_reason=STUCK_TEXT)
            .returning(Video.id)
        ).scalars().all()
        session.commit()
    for video_id in ids:
        drop_all_files(video_id)
    return len(ids)

class TooManyAttempts(Exception):
    pass

class Canceled(Exception):
    """Видео перестало быть активным (автор отменил), пока шёл шаг: бросаем работу."""


def progress_writer(session: Session, video: Video) -> Callable[[float], None]:
    last = -1

    def write(fraction: float) -> None:
        nonlocal last
        pct = int(fraction * 100)
        if pct == last:
            return
        last = pct
        result = session.execute(
            update(Video)
            .where(Video.id == video.id, Video.status.in_(ACTIVE))
            .values(progress=pct)
        )
        session.commit()
        if result.rowcount == 0:
            raise Canceled()

    return write

def begin_step(session: Session, video: Video, name: str) -> None:
    if video.step == name:
        video.attempts += 1
    else:
        video.step = name
        video.attempts = 1
    if video.attempts > MAX_ATTEMPTS:
        raise TooManyAttempts(f"Шаг «{name}» прерывался {MAX_ATTEMPTS} раза подряд")
    video.progress = 0
    session.commit()
      

def find_duplicate(session: Session, video: Video) -> str | None:
    same = select(Video).where(Video.sha256 == video.sha256, Video.id != video.id)

    rejected = session.scalars(
        same.where(Video.status == VideoStatus.rejected).limit(1)
    ).first()
    if rejected is not None:
        return rejected.reject_reason or "Это видео уже было отклонено"

    own = session.scalars(
        same.where(
            Video.owner_id == video.owner_id,
            Video.status.in_([
                VideoStatus.uploaded,
                VideoStatus.processing,
                VideoStatus.approved,
                VideoStatus.needs_review,
            ]),
        ).limit(1)
    ).first()
    if own is not None:
        return "Вы уже загружали это видео"

    return None

def lock_if_active(session: Session, video: Video) -> bool:
    """Перечитывает строку из базы с блокировкой. True — можно писать итог."""
    session.refresh(video, with_for_update=True)
    return video.status in ACTIVE

def reject(session: Session, video: Video, reason: str) -> None:
    video.status = VideoStatus.rejected
    video.reject_reason = reason
    video.step = None
    video.progress = None
    session.commit()
    original_path(video.id).unlink(missing_ok=True)
    drop_work_files(video.id)

def current_rules() -> Rules:
    return Rules(
        nsfw_reject_score=settings.nsfw_reject_score,
        nsfw_reject_frames=settings.nsfw_reject_frames,
        profanity_allowed=settings.profanity_allowed,
        nsfw_series_frames=settings.nsfw_series_frames,
        nsfw_series_sec=settings.nsfw_series_sec
    )


def model_names(session: Session, video: Video) -> dict[str, str]:
    transcript = session.get(VideoTranscript, video.id)
    return {
        "nsfw": get_detector().name,
        "asr": transcript.model if transcript else "не запускалось",
        "topics": get_classifier().name,
    }


def drop_work_files(video_id: uuid.UUID) -> None:
    shutil.rmtree(frames_dir(video_id), ignore_errors=True)
    audio_path(video_id).unlink(missing_ok=True)


def apply_verdict(session: Session, video: Video, verdict: Verdict, rules: Rules) -> None:
    if not lock_if_active(session, video):
        return
    video.moderation = {
        "decision": verdict.decision,
        "reasons": verdict.reasons,
        "rules": dataclasses.asdict(rules),
        "models": model_names(session, video),
    }
    if verdict.decision is Decision.reject:
        reject(session, video, "; ".join(verdict.reasons))
        return
    if verdict.decision is Decision.approve:
        video.status = VideoStatus.approved
    else:
        video.status = VideoStatus.needs_review
    video.step = None
    video.progress = None
    session.commit()
    drop_work_files(video.id)

def load_active(session: Session, video_id: str) -> Video | None:
    """Читает видео с блокировкой строки. None — видео нет или оно уже не активно."""
    video = session.get(Video, uuid.UUID(video_id), with_for_update=True)
    if video is None or video.status not in ACTIVE:
        return None
    return video

@celery_app.task(base=VideoTask, soft_time_limit=15 * 60, time_limit=16 * 60)
def check_duplicate(video_id: str) -> str:
    with SessionLocal() as session:
        video = load_active(session, video_id)
        if video is None:
            return video_id

        video.status = VideoStatus.processing
        begin_step(session, video, "Проверка на повторную загрузку")

        path = original_path(video.id)
        sha = sha256_file(path, progress_writer(session, video))

        session.execute(select(func.pg_advisory_xact_lock(func.hashtext(sha))))
        if not lock_if_active(session, video):
            return video_id
        video.sha256 = sha
        reason = find_duplicate(session, video)
        if reason is not None:
            reject(session, video, reason)
        else:
            session.commit()

    return video_id

@celery_app.task(base=VideoTask, soft_time_limit=15 * 60, time_limit=16 * 60)
def extract_frames(video_id: str) -> str:
    with SessionLocal() as session:
        video = load_active(session, video_id)
        if video is None:
            return video_id

        begin_step(session, video, "Извлечение кадров")

        frames = frames_dir(video.id)
        shutil.rmtree(frames, ignore_errors=True)
        frames.mkdir(parents=True)
        media.extract_frames(
            original_path(video.id),
            frames,
            video.duration_sec,
            progress_writer(session, video),
        )
    return video_id

@celery_app.task(base=VideoTask, soft_time_limit=60, time_limit=90)
def finalize(video_id: str) -> str:
    with SessionLocal() as session:
        video = load_active(session, video_id)
        if video is None:
            return video_id
        begin_step(session, video, "Вынесение решения")
        rules = current_rules()
        nsfw = session.execute(
            select(Finding.time_sec, Finding.score).where(
                Finding.video_id == video.id, Finding.kind == FindingKind.nsfw
            )
        ).tuples().all()
        profanity = session.scalar(
            select(func.count()).select_from(Finding).where(
                Finding.video_id == video.id, Finding.kind == FindingKind.profanity
            )
        )
        apply_verdict(session, video, decide(nsfw, profanity, rules), rules)
    return video_id



@celery_app.task(base=VideoTask, soft_time_limit=15 * 60, time_limit=16 * 60)
def detect_nsfw(video_id: str) -> str:
    with SessionLocal() as session:
        video = load_active(session, video_id)
        if video is None:
            return video_id

        begin_step(session, video, "Проверка кадров")
        
        frames = media.list_frames(frames_dir(video.id))
        if not frames:
            raise RuntimeError("Нет кадров для проверки")
        detector = get_detector()
        evidence = evidence_dir(video.id)
        shutil.rmtree(evidence, ignore_errors=True)
        evidence.mkdir(parents=True)
        found: list[Finding] = []
        on_progress = progress_writer(session, video)
        for i, (sec, frame) in enumerate(frames, start=1):
            hits = [
                d for d in detector.detect(frame)
                if d.score >= settings.nsfw_review_score
            ]
            if hits:
                shutil.copyfile(frame, evidence / frame.name)
            for d in hits:
                found.append(Finding(
                    video_id=video.id,
                    kind=FindingKind.nsfw,
                    time_sec=sec,
                    label=d.label,
                    score=d.score,
                    evidence=f"evidence/{frame.name}",
                ))
            on_progress(i / len(frames))
        session.execute(
            delete(Finding).where(
                Finding.video_id == video.id,
                Finding.kind == FindingKind.nsfw,
        ))
        session.add_all(found)
        session.commit()
        rules = current_rules()
        verdict = decide([(f.time_sec, f.score) for f in found], 0, rules)
        if verdict.decision is Decision.reject:
            apply_verdict(session, video, verdict, rules)
    return video_id

@celery_app.task(base=VideoTask, soft_time_limit=15 * 60, time_limit=16 * 60)
def extract_audio(video_id: str) -> str:
    with SessionLocal() as session:
        video = load_active(session, video_id)
        if video is None:
            return video_id
        if not video.has_audio:
            return video_id

        begin_step(session, video, "Извлечение звука")

        media.extract_audio(
            original_path(video.id),
            audio_path(video.id),
            video.duration_sec,
            progress_writer(session, video),
        )
    return video_id

@celery_app.task(
    base=VideoTask,
    soft_time_limit=settings.asr_time_limit,
    time_limit=settings.asr_time_limit + 60,
)
def transcribe(video_id: str) -> str:
    with SessionLocal() as session:
        video = load_active(session, video_id)
        if video is None:
            return video_id

        begin_step(session, video, "Распознавание речи")
        
        wav = audio_path(video.id)
        if not video.has_audio:
            result = Transcript(model="none", language="ru", segments=[])
        elif not wav.exists():
            raise RuntimeError("Нет звука для распознавания")
        else:
            result = get_recognizer().transcribe(
                wav, progress_writer(session, video)
            )

        session.merge(VideoTranscript(
            video_id=video.id,
            model=result.model,
            language=result.language,
            segments=[dataclasses.asdict(s) for s in result.segments],
        ))
        session.commit()
    return video_id

@celery_app.task(base=VideoTask, soft_time_limit=5 * 60, time_limit=6 * 60)
def analyze_text(video_id: str) -> str:
    with SessionLocal() as session:
        video = load_active(session, video_id)
        if video is None:
            return video_id
        transcript = session.get(VideoTranscript, video.id)
        if transcript is None:
            raise RuntimeError("Нет расшифровки для анализа")

        begin_step(session, video, "Анализ текста")
        video.progress = None

        found = []
        for seg in transcript.segments:
            for word in find_profanity(seg["text"]):
                found.append(Finding(
                    video_id=video.id,
                    kind=FindingKind.profanity,
                    time_sec=seg["start"],
                    label=word,
                    score=1.0,
                    evidence=seg["text"][:255],
                ))
        text = " ".join(seg["text"] for seg in transcript.segments)
        result = get_classifier().classify(text)
        video.topics = known(result.topics)
        session.execute(
            delete(Finding).where(
                Finding.video_id == video.id,
                Finding.kind == FindingKind.profanity,
            )
        )
        session.add_all(found)
        session.commit()
    return video_id

def start_pipeline(video_id: uuid.UUID) -> None:
    chain(
        check_duplicate.s(str(video_id)),
        extract_frames.s(),
        detect_nsfw.s(),
        extract_audio.s(),
        transcribe.s(),
        analyze_text.s(),
        finalize.s(),
    ).apply_async()