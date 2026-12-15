from collections import Counter

import numpy as np
import onnxruntime as ort
from huggingface_hub import hf_hub_download
from tokenizers import Tokenizer

from fastapi_trainer.config import settings
from fastapi_trainer.ml.topics.catalog import OTHER
from fastapi_trainer.ml.topics.chemistry import TOPICS
from fastapi_trainer.ml.topics.rules import (
    OTHER_PREFIX,
    TopicResult,
    choose_topics,
)

REPO = "Xenova/multilingual-e5-small"
FILES = ("onnx/model_quantized.onnx", "tokenizer.json")
CHUNK_WORDS = 150
BATCH = 16


def model_file(name: str, offline: bool = True) -> str:
    return hf_hub_download(
        REPO, name, cache_dir=settings.models_dir / "embed", local_files_only=offline
    )


class E5Classifier:
    name = "multilingual-e5-small"

    def __init__(self) -> None:
        self._tok = Tokenizer.from_file(model_file("tokenizer.json"))
        self._tok.enable_truncation(max_length=512)
        self._tok.enable_padding(pad_id=self._tok.token_to_id("<pad>"), pad_token="<pad>")

        opts = ort.SessionOptions()
        opts.intra_op_num_threads = settings.topics_threads
        self._sess = ort.InferenceSession(
            model_file("onnx/model_quantized.onnx"), opts, providers=["CPUExecutionProvider"]
        )
        self._inputs = {i.name for i in self._sess.get_inputs()}

        self._owner: list[tuple[str, str]] = []
        texts = []
        self._labels: list[str] = []
        texts: list[str] = []
        for t in TOPICS:
            self._labels.append(t.id)
            texts.append(f"{t.title}: {t.hint}")
        for name, desc in OTHER.items():
            self._labels.append(OTHER_PREFIX + name)
            texts.append(f"{name}: {desc}")
        self._anchor_vecs = self._embed(texts, "query: ")

    def _embed(self, texts: list[str], prefix: str) -> np.ndarray:
        out = []
        for i in range(0, len(texts), BATCH):
            enc = self._tok.encode_batch([prefix + t for t in texts[i:i + BATCH]])
            ids = np.array([e.ids for e in enc], dtype=np.int64)
            mask = np.array([e.attention_mask for e in enc], dtype=np.int64)
            feed = {"input_ids": ids, "attention_mask": mask}
            if "token_type_ids" in self._inputs:
                feed["token_type_ids"] = np.zeros_like(ids)
            hidden = self._sess.run(None, feed)[0]
            m = mask[..., None].astype(np.float32)
            vec = (hidden * m).sum(axis=1) / m.sum(axis=1)
            out.append(vec / np.linalg.norm(vec, axis=1, keepdims=True))
        return np.vstack(out)

    def analyze(self, text: str) -> tuple[Counter[str], int, dict[str, float]]:
        """Голоса кусков, число кусков и сходство всей лекции (центра) с каждым якорем."""
        words = text.split()
        chunks = [" ".join(words[i:i + CHUNK_WORDS]) for i in range(0, len(words), CHUNK_WORDS)]
        if not chunks:
            return Counter(), 0, {}
        vecs = self._embed(chunks, "passage: ")
        sims = vecs @ self._anchor_vecs.T
        votes = Counter(self._labels[i] for i in sims.argmax(axis=1))

        center = vecs.mean(axis=0)
        center /= np.linalg.norm(center)
        overall = center @ self._anchor_vecs.T
        return votes, len(chunks), dict(zip(self._labels, overall.tolist()))

    def classify(self, text: str) -> TopicResult:
        return choose_topics(*self.analyze(text))