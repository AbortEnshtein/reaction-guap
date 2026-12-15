from pathlib import Path

from fastapi_trainer.config import settings
from fastapi_trainer.media import FRAME_FPS
from fastapi_trainer.ml.nsfw import Detection

FAKE_FROM_SEC = 10.0
FAKE_TO_SEC = 14.0


class FakeDetector:
    name = "fake"

    def detect(self, image: Path) -> list[Detection]:
        t = int(image.stem) / FRAME_FPS
        if FAKE_FROM_SEC <= t <= FAKE_TO_SEC and settings.nsfw_fake_score > 0:
            return [Detection("FAKE_EXPOSED", settings.nsfw_fake_score, (0, 0, 100, 100))]
        return []

    