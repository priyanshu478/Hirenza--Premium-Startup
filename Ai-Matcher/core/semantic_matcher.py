
import math
import re
from collections import Counter


class SemanticMatcher:
    """
    Lightweight TF-IDF-style similarity matcher.
    Uses pure Python without PyTorch or external ML models.

    Each candidate is compared independently with the job description.
    This keeps batch and single-candidate scores consistent.
    """

    STOP_WORDS = {
        "a", "an", "the", "and", "or", "but", "if",
        "in", "on", "at", "to", "for", "of", "with",
        "by", "from", "is", "are", "was", "were",
        "be", "been", "being", "this", "that", "these",
        "those", "as", "it", "its", "i", "we", "you",
        "he", "she", "they", "them", "their", "our",
        "your", "my", "me", "have", "has", "had"
    }

    @classmethod
    def _tokenize(cls, text):
        if not isinstance(text, str):
            return []

        tokens = re.findall(r"[a-zA-Z0-9+#.]+", text.lower())

        return [
            token for token in tokens
            if token not in cls.STOP_WORDS
        ]

    @staticmethod
    def _cosine_similarity(vector_a, vector_b):
        dot_product = sum(
            vector_a.get(token, 0.0) * vector_b.get(token, 0.0)
            for token in vector_a
        )

        norm_a = math.sqrt(
            sum(value * value for value in vector_a.values())
        )

        norm_b = math.sqrt(
            sum(value * value for value in vector_b.values())
        )

        if norm_a == 0 or norm_b == 0:
            return 0.0

        return dot_product / (norm_a * norm_b)

    @classmethod
    def _similarity_from_tokens(cls, candidate_tokens, job_tokens):
        if not candidate_tokens or not job_tokens:
            return 0.0

        documents = [candidate_tokens, job_tokens]
        document_count = len(documents)

        document_frequency = Counter()

        for tokens in documents:
            document_frequency.update(set(tokens))

        def make_vector(tokens):
            frequencies = Counter(tokens)
            vector = {}
            total_tokens = len(tokens)

            for token, count in frequencies.items():
                tf = count / total_tokens

                idf = math.log(
                    (document_count + 1) /
                    (document_frequency[token] + 1)
                ) + 1

                vector[token] = tf * idf

            return vector

        candidate_vector = make_vector(candidate_tokens)
        job_vector = make_vector(job_tokens)

        score = cls._cosine_similarity(
            candidate_vector,
            job_vector
        )

        return round(
            max(0.0, min(100.0, score * 100)),
            2
        )

    @classmethod
    def similarity_many(cls, candidate_texts, job_text, batch_size=8):
        if not isinstance(candidate_texts, list):
            raise ValueError("candidate_texts must be a list")

        if not isinstance(job_text, str):
            raise ValueError("job_text must be a string")

        if (
            isinstance(batch_size, bool)
            or not isinstance(batch_size, int)
            or batch_size <= 0
        ):
            raise ValueError("batch_size must be positive")

        job_tokens = cls._tokenize(job_text)

        results = []

        for start in range(0, len(candidate_texts), batch_size):
            batch = candidate_texts[start:start + batch_size]

            for candidate_text in batch:
                candidate_tokens = cls._tokenize(candidate_text)

                score = cls._similarity_from_tokens(
                    candidate_tokens,
                    job_tokens
                )

                results.append(score)

        return results

    @classmethod
    def similarity(cls, candidate_text, job_text):
        return cls.similarity_many(
            [candidate_text],
            job_text
        )[0]
