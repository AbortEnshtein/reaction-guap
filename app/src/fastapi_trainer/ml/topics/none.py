from fastapi_trainer.ml.topics.rules import TopicResult


class NoTopics:
    name = "none"

    def classify(self, text: str) -> TopicResult:
        return TopicResult([], 0.0)