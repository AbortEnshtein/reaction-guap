import pytest

from fastapi_trainer.text.profanity import find_profanity

PROFANE = (
    "хуй нахуй похуист хуёво охуенно пизда пиздец распиздяй спиздил "
    "ебать заебал уёбок выебываться подъебка съебался долбоёб "
    "бля блять блядь выблядок мудак мудила х** б***ь"
).split()

CLEAN = (
    "употребляю корабля рубля сабля бляха бляшка себя себе себестоимость "
    "вебинар тебя небо хлеб обед обеспечить небеса похудеть ухудшение "
    "художник страхуется хулиган мудрый мудрость оглобля убеждение ***"
).split()


@pytest.mark.parametrize("word", PROFANE)
def test_finds_profanity(word):
    assert find_profanity(word)


@pytest.mark.parametrize("word", CLEAN)
def test_ignores_clean_word(word):
    assert find_profanity(word) == []


def test_sentence():
    text = "Ну это, блять, полный пиздец, коллеги"
    assert find_profanity(text) == ["блять", "пиздец"]


def test_yo_and_case():
    assert find_profanity("Ёбаный стыд, НАХУЙ") == ["ебаный", "нахуй"]


def test_math_asterisk_is_not_profanity():
    assert find_profanity("умножим 2*3") == []
