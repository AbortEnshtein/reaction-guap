from pydantic import BaseModel


class SectionOut(BaseModel):
    id: str
    glyph: str
    title: str
    videos: int


class GradeOut(BaseModel):
    grade: int
    title: str
    blocks: list[str]
    videos: int


class TopicOut(BaseModel):
    id: str
    title: str
    grade: int
    block: str
    course: list[str]
    exams: list[str]
    deep: bool
    oge: list[str]
    ege: list[str]
    videos: int  # сколько одобренных роликов с этой темой


class CatalogOut(BaseModel):
    course: list[SectionOut]
    exams: list[SectionOut]
    grades: list[GradeOut]
    topics: list[TopicOut]