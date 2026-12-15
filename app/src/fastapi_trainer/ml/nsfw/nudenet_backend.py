from pathlib import Path

from nudenet import NudeDetector

from fastapi_trainer.ml.nsfw import Detection

UNSAFE = {
    "FEMALE_BREAST_EXPOSED",
    "FEMALE_GENITALIA_EXPOSED",
    "MALE_GENITALIA_EXPOSED",
    "BUTTOCKS_EXPOSED",
    "ANUS_EXPOSED",
}


class NudeNetDetector:
    name = "nudenet-320n"

    def __init__(self) -> None:
        self._model = NudeDetector()

    def detect(self, image: Path) -> list[Detection]:
        return [
            Detection(
                label=d["class"],
                score=float(d["score"]),
                box=tuple(int(v) for v in d["box"]),
            )
            for d in self._model.detect(str(image))
            if d["class"] in UNSAFE
        ]