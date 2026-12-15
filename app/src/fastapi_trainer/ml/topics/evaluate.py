"""Замер классификатора тем на уже расшифрованных видео — Whisper заново не запускается.

python -m fastapi_trainer.ml.topics.evaluate                       все видео с расшифровкой
python -m fastapi_trainer.ml.topics.evaluate /app/eval/gold.json   плюс сравнение с разметкой
"""
import json
import sys

from sqlalchemy import select

from fastapi_trainer.catalog import BY_ID
from fastapi_trainer.db import SessionLocal
from fastapi_trainer.ml.topics.e5 import E5Classifier
from fastapi_trainer.ml.topics.rules import choose_topics
from fastapi_trainer.models import Video
from fastapi_trainer.models.transcript import VideoTranscript


def name(label: str) -> str:
    return BY_ID[label].title if label in BY_ID else label


def main() -> None:
    gold: dict[str, list[str]] = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
    clf = E5Classifier()
    with SessionLocal() as session:
        rows = session.execute(
            select(Video.id, Video.title, VideoTranscript.segments)
            .join(VideoTranscript, VideoTranscript.video_id == Video.id)
            .order_by(Video.created_at)
        ).all()

        known_videos = {str(v) for v, _, _ in rows}
        for vid, ids in gold.items():
            if vid not in known_videos:
                print(f"!! в разметке видео {vid}, его нет среди расшифрованных")
            for t in ids:
                if t not in BY_ID:
                    print(f"!! в разметке тема {t!r}, её нет в каталоге")

    tp = fp = fn = 0
    lead_votes = lead_center = labeled = 0
    for video_id, title, segments in rows:
        if gold and str(video_id) not in gold:
            continue  # с разметкой показываем только размеченные видео
        votes, total, overall = clf.analyze(" ".join(s["text"] for s in segments))
        res =  choose_topics(votes, total, overall)
        center = sorted(overall, key=overall.get, reverse=True)[:3]
        print(f"\n{title[:70]}  [{video_id}]")
        print(f"  химия {res.chemistry:.0%} из {total} кусков; голоса:")
        for label, n in votes.most_common(6):
            print(f"    {n:3}  {name(label)}")
        print("  → теги:", ", ".join(map(name, res.topics)) or "нет")
        print("  центр лекции:", ", ".join(f"{name(l)} {overall[l]:.3f}" for l in center))

        want = gold.get(str(video_id))
        if want is not None:
            got, exp = set(res.topics), set(want)
            tp, fp, fn = tp + len(got & exp), fp + len(got - exp), fn + len(exp - got)
            print("  ожидали:", ", ".join(map(name, exp)) or "нет")
            if want:
                lead_votes += res.topics[:1] == want[:1]
                lead_center += center[0] == want[0]
                labeled += 1

    if gold:
        precision = tp / (tp + fp) if tp + fp else 0.0
        recall = tp / (tp + fn) if tp + fn else 0.0
        print(f"\nточность {precision:.0%} · полнота {recall:.0%}   (верно {tp}, лишних {fp}, пропущено {fn})")
        print(f"лидер верен: по голосам {lead_votes}/{labeled}, по центру {lead_center}/{labeled}")


if __name__ == "__main__":
    main()