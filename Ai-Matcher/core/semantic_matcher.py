
import logging
import math
from threading import Lock

import numpy as np
try:
    from sentence_transformers import SentenceTransformer
except ImportError:
    SentenceTransformer = None


logger = logging.getLogger(__name__)


class SemanticMatcher:
    """
    Contextual semantic similarity using Sentence Transformers.

    Uses all-MiniLM-L6-v2 embeddings and cosine similarity.
    """

    MODEL_NAME = "all-MiniLM-L6-v2"

    _model = None
    _model_lock = Lock()

    @classmethod
    def _get_model(cls):
        if cls._model is not None:
            return cls._model
        if SentenceTransformer is None:
            raise ImportError(
                "sentence-transformers is not installed. "
                "Semantic matching is unavailable."
            )

        with cls._model_lock:
            if cls._model is None:
                try:
                    cls._model = SentenceTransformer(
                        cls.MODEL_NAME,
                        device="cpu",
                        local_files_only=True
                    )
                    logger.info(
                        "Semantic embedding model loaded: %s",
                        cls.MODEL_NAME
                    )
                except Exception:
                    logger.exception(
                        "Failed to load semantic embedding model."
                    )
                    raise

        return cls._model

    @staticmethod
    def _validate_text(text, field_name):
        if not isinstance(text, str):
            raise ValueError(f"{field_name} must be a string.")

        return text.strip()

    @staticmethod
    def _cosine_similarity(vector_a, vector_b):
        norm_a = np.linalg.norm(vector_a)
        norm_b = np.linalg.norm(vector_b)

        if norm_a == 0 or norm_b == 0:
            return 0.0

        score = float(
            np.dot(vector_a, vector_b) / (norm_a * norm_b)
        )

        return max(0.0, min(100.0, score * 100))

    @classmethod
    def similarity_many(
        cls,
        candidate_texts,
        job_text,
        batch_size=8
    ):
        if not isinstance(candidate_texts, list):
            raise ValueError("candidate_texts must be a list.")

        job_text = cls._validate_text(job_text, "job_text")

        if not job_text:
            raise ValueError("job_text cannot be empty.")

        if (
            isinstance(batch_size, bool)
            or not isinstance(batch_size, int)
            or batch_size <= 0
        ):
            raise ValueError("batch_size must be positive.")

        if not candidate_texts:
            return []

        valid_indices = []
        valid_texts = []
        results = [0.0] * len(candidate_texts)

        for index, text in enumerate(candidate_texts):
            if isinstance(text, str) and text.strip():
                valid_indices.append(index)
                valid_texts.append(text.strip())

        if not valid_texts:
            return results

        model = cls._get_model()

        job_embedding = model.encode(
            job_text,
            convert_to_numpy=True,
            normalize_embeddings=True,
            show_progress_bar=False
        )

        candidate_embeddings = model.encode(
            valid_texts,
            batch_size=batch_size,
            convert_to_numpy=True,
            normalize_embeddings=True,
            show_progress_bar=False
        )

        scores = np.dot(
            candidate_embeddings,
            job_embedding
        )

        for index, score in zip(valid_indices, scores):
            if not math.isfinite(float(score)):
                raise ValueError("Invalid semantic similarity score.")

            results[index] = round(
                max(0.0, min(100.0, float(score) * 100)),
                2
            )

        return results

    @classmethod
    def similarity(cls, candidate_text, job_text):
        if (
            not isinstance(candidate_text, str)
            or not candidate_text.strip()
        ):
            return 0.0

        return cls.similarity_many(
            [candidate_text],
            job_text
        )[0]
