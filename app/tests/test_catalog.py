from fastapi_trainer.catalog import count_videos


def test_video_counted_once_per_section():
    # все три темы — «Общая химия», 8 класс
    n = count_videos([["atoms-molecules", "relative-mass", "amount-of-substance"]])
    assert n.topics["atoms-molecules"] == 1
    assert n.course["general"] == 1
    assert n.grades[8] == 1


def test_course_and_exams_are_separate():
    n = count_videos([["alkanes"]])  # «organic» и в курсе, и в экзаменах
    assert n.course["organic"] == 1 and n.exams["organic"] == 1


def test_unknown_and_repeated_ids_ignored():
    n = count_videos([["alkanes", "alkanes", "no-such-topic"]])
    assert n.topics["alkanes"] == 1 and "no-such-topic" not in n.topics

def test_university_email():
    from fastapi_trainer.config import settings

    assert settings.is_university_email("ivanov@guap.ru")
    assert settings.is_university_email("Ivanov@Stud.GUAP.ru")  # поддомен и регистр
    assert not settings.is_university_email("ivanov@gmail.com")
    assert not settings.is_university_email("ivanov@notguap.ru")  # не поддомен, просто похоже
    assert not settings.is_university_email("guap.ru")  # без @ — не почта
