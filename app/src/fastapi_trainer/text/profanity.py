import re

PREFIX = (
    r"(?:по|на|за|раз|рас|вы|от|отъ|об|объ|о|у|при|пере|недо|до|про"
    r"|под|подъ|с|съ|из|изъ|въ|вз|вс|не|ни|долбо)?"
)

ROOTS = (
    r"ху[йеяюи][а-я]*",
    r"п[ие]зд[а-я]*",
    r"еб[а-я]*",
    r"бля(?:д[а-я]*|ть)?",
    r"муд[аои][а-я]*",
)

PATTERNS = [re.compile(PREFIX + root) for root in ROOTS]

EXCEPTIONS = re.compile(r"себ[а-я]*")
WORD = re.compile(r"[а-яё*]+")

def is_profane(word: str) -> bool:
    if "*" in word:
        return word.strip("*") != ""
    if EXCEPTIONS.fullmatch(word):
        return False
    return any(p.fullmatch(word) for p in PATTERNS)

def find_profanity(text: str) -> list[str]:
    words = (m.group().replace("ё", "е") for m in WORD.finditer(text.lower()))
    return [w for w in words if is_profane(w)]