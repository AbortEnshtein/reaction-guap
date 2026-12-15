import functools
from typing import Protocol

from fastapi_trainer.config import settings
from fastapi_trainer.ml import load_backend
from fastapi_trainer.ml.topics.rules import TopicResult


class TopicClassifier(Protocol):
    name: str

    def classify(self, text: str) -> TopicResult: ...


BACKENDS = {
    "e5": "fastapi_trainer.ml.topics.e5:E5Classifier",
    "none": "fastapi_trainer.ml.topics.none:NoTopics",
}


@functools.cache
def get_classifier() -> TopicClassifier:
    return load_backend(BACKENDS, settings.topics_backend, "TOPICS_BACKEND")