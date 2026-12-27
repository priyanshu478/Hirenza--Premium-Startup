
import logging
import math

from core.scorer import ExplainableMatcher
from core.semantic_matcher import SemanticMatcher

logger = logging.getLogger(__name__)

DEFAULT_STRUCTURED_WEIGHT = 0.80
DEFAULT_SEMANTIC_WEIGHT = 0.20


class ExplainableHybridMatcher:
    """
    Combines structured explainable matching with
    Sentence Transformer semantic similarity.
    """

    def __init__(
        self,
        structured_weight=DEFAULT_STRUCTURED_WEIGHT,
        semantic_weight=DEFAULT_SEMANTIC_WEIGHT,
    ):
        if (
            isinstance(structured_weight, bool)
            or isinstance(semantic_weight, bool)
            or not isinstance(structured_weight, (int, float))
            or not isinstance(semantic_weight, (int, float))
            or not math.isfinite(structured_weight)
            or not math.isfinite(semantic_weight)
            or structured_weight < 0
            or semantic_weight < 0
            or structured_weight + semantic_weight <= 0
        ):
            raise ValueError("Invalid hybrid scoring weights.")

        total = structured_weight + semantic_weight

        self.structured_weight = structured_weight / total
        self.semantic_weight = semantic_weight / total

        self.structured_matcher = ExplainableMatcher(
            use_ml_normalizer=False
        )

        self.semantic_matcher = None
        self._semantic_init_attempted = False

    def _get_semantic_matcher(self):
        semantic_matcher = getattr(self, "semantic_matcher", None)

        if semantic_matcher is not None:
            return semantic_matcher

        if not getattr(self, "_semantic_init_attempted", False):
            self._semantic_init_attempted = True

            try:
                self.semantic_matcher = SemanticMatcher()
            except Exception:
                logger.exception(
                    "Failed to initialize Sentence Transformer. "
                    "Using structured matching fallback."
                )
                self.semantic_matcher = None

        return self.semantic_matcher

    def rank_candidates_for_job(self, candidates, job):
        if not isinstance(candidates, list):
            raise ValueError("Candidates must be a list.")

        if not isinstance(job, dict):
            raise ValueError("Job must be a dictionary.")

        results = []
        semantic_candidates = []

        job_text = job.get("semantic_text")

        # First calculate structured scores for every candidate.
        for index, candidate in enumerate(candidates):
            result = self.structured_matcher.score_pair(
                candidate,
                job
            )

            results.append(result)

            candidate_text = candidate.get("semantic_text")

            if (
                isinstance(candidate_text, str)
                and candidate_text.strip()
                and isinstance(job_text, str)
                and job_text.strip()
            ):
                semantic_candidates.append(
                    (index, candidate_text)
                )

        semantic_scores = {}

        # Run semantic inference in batches.
        if semantic_candidates:
            semantic_matcher = self._get_semantic_matcher()

            if semantic_matcher is not None:
                candidate_texts = [
                    item[1] for item in semantic_candidates
                ]

                try:
                    similarity_many = getattr(
                        semantic_matcher,
                        "similarity_many",
                        None
                    )

                    if callable(similarity_many):
                        scores = similarity_many(
                            candidate_texts,
                            job_text,
                            batch_size=8
                        )

                        if (
                            not isinstance(scores, list)
                            or len(scores) != len(semantic_candidates)
                        ):
                            raise ValueError(
                                "Invalid batch similarity result."
                            )

                        for (index, _), score in zip(
                            semantic_candidates,
                            scores
                        ):
                            if (
                                isinstance(score, bool)
                                or not isinstance(score, (int, float))
                                or not math.isfinite(score)
                            ):
                                raise ValueError(
                                    "Invalid semantic similarity score."
                                )

                            semantic_scores[index] = max(
                                0.0,
                                min(100.0, float(score))
                            )

                    else:
                        # Compatibility with existing matchers or test doubles.
                        for index, candidate_text in semantic_candidates:
                            score = semantic_matcher.similarity(
                                candidate_text,
                                job_text
                            )

                            if (
                                isinstance(score, bool)
                                or not isinstance(score, (int, float))
                                or not math.isfinite(score)
                            ):
                                raise ValueError(
                                    "Invalid semantic similarity score."
                                )

                            semantic_scores[index] = max(
                                0.0,
                                min(100.0, float(score))
                            )

                except Exception:
                    logger.exception(
                        "Semantic batch inference failed. "
                        "Using structured matching fallback."
                    )
                    semantic_scores.clear()

        # Combine scores and preserve explainability.
        for index, result in enumerate(results):
            structured_score = result["total_score"]
            semantic_score = semantic_scores.get(index)

            result["structured_score"] = round(
                structured_score,
                2
            )

            if semantic_score is not None:
                hybrid_score = (
                    self.structured_weight * structured_score
                    + self.semantic_weight * semantic_score
                )

                result["total_score"] = round(
                    hybrid_score,
                    2
                )

                result["scoring_mode"] = "hybrid"
                result["semantic_score"] = round(
                    semantic_score,
                    2
                )

                result["breakdown"]["S_semantic"] = round(
                    semantic_score,
                    2
                )

                result["explanations"].append(
                    f"Semantic similarity: {semantic_score:.2f}%."
                )

                result["explanations"].append(
                    f"Final score combines "
                    f"{self.structured_weight:.0%} structured matching "
                    f"and {self.semantic_weight:.0%} semantic similarity."
                )

            else:
                result["scoring_mode"] = "structured_fallback"
                result["semantic_score"] = None
                result["breakdown"]["S_semantic"] = None

                result["explanations"].append(
                    "Semantic matching unavailable; final score "
                    "uses structured matching only."
                )

        return sorted(
            results,
            key=lambda item: item["total_score"],
            reverse=True
        )
