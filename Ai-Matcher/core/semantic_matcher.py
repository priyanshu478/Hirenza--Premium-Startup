
import math
from functools import lru_cache

import numpy as np
from sentence_transformers import SentenceTransformer


DEFAULT_MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"

# Maximum number of text embeddings retained in memory.
EMBEDDING_CACHE_SIZE = 4096


class SemanticMatcher:
    """
    Generates semantic embeddings and calculates
    cosine similarity between candidates and jobs.

    Model caching avoids repeated model loading.
    Embedding caching avoids repeated encoding of unchanged text.
    """

    def __init__(self, model_name: str = DEFAULT_MODEL_NAME):
        if not isinstance(model_name, str) or not model_name.strip():
            raise ValueError("Model name must be a non-empty string.")

        self.model_name = model_name.strip()
        self.model = self._load_model(self.model_name)

    @staticmethod
    @lru_cache(maxsize=2)
    def _load_model(model_name: str):
        return SentenceTransformer(model_name)

    @staticmethod
    @lru_cache(maxsize=EMBEDDING_CACHE_SIZE)
    def _encode_cached(model_name: str, text: str) -> np.ndarray:
        """
        Cache embeddings using model name and normalized text
        as the cache key.
        """

        model = SemanticMatcher._load_model(model_name)

        embedding = model.encode(
            text,
            convert_to_numpy=True,
            normalize_embeddings=True,
            show_progress_bar=False,
        )

        embedding = np.asarray(embedding, dtype=np.float32)

        if not np.all(np.isfinite(embedding)):
            raise ValueError("Generated embedding contains invalid values.")

        # Prevent callers from modifying the cached array.
        embedding.setflags(write=False)

        return embedding

    def encode(self, text: str) -> np.ndarray:
        if not isinstance(text, str):
            raise ValueError("Input text must be a string.")

        text = text.strip()

        if not text:
            raise ValueError("Input text cannot be empty.")

        embedding = self._encode_cached(
            self.model_name,
            text
        )

        # Return a copy so external code cannot mutate the cache.
        return embedding.copy()

    def similarity(self, candidate_text: str, job_text: str) -> float:
        candidate_embedding = self.encode(candidate_text)
        job_embedding = self.encode(job_text)

        score = float(
            np.dot(candidate_embedding, job_embedding)
        )

        if not math.isfinite(score):
            raise ValueError("Similarity score is invalid.")

        return round(max(0.0, min(100.0, score * 100)), 2)

    @classmethod
    def embedding_cache_info(cls):
        """Return embedding cache statistics."""
        return cls._encode_cached.cache_info()

    @classmethod
    def clear_embedding_cache(cls):
        """Clear cached embeddings."""
        cls._encode_cached.cache_clear()
