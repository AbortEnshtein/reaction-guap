import functools
from dataclasses import dataclass
from pathlib import Path
from typing import Protocol

from fastapi_trainer.config import settings
from fastapi_trainer.ml import load_backend


@dataclass(frozen=True)
class Detection:
    label: str
    score: float
    box: tuple[int, int, int, int]  # x, y, ширина, высота в пикселях кадра


class NsfwDetector(Protocol):
    name: str

    def detect(self, image: Path) -> list[Detection]: ...



BACKENDS = {
    "nudenet": "fastapi_trainer.ml.nsfw.nudenet_backend:NudeNetDetector",
    "fake": "fastapi_trainer.ml.nsfw.fake:FakeDetector",
}


@functools.cache
def get_detector() -> NsfwDetector:
    return load_backend(BACKENDS, settings.nsfw_backend, "NSFW_BACKEND")

