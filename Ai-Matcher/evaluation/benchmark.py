
import re
import math
import time
import numpy as np

from collections import Counter

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from core.scorer import ExplainableMatcher
from core.semantic_matcher import SemanticMatcher


# --------------------------------------------------
# Common Helpers
# --------------------------------------------------

def _candidate_text(candidate):
    return candidate.get("semantic_text", "").strip()


def _validate_candidates(candidates):
    if not candidates:
        raise ValueError("Candidates cannot be empty.")

    ids = [candidate["id"] for candidate in candidates]

    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate candidate IDs found.")


def _get_structured_scores(candidates, job):

    matcher = ExplainableMatcher()

    results = matcher.rank_candidates_for_job(
        candidates, job
    )

    scores = {}

    for result in results:

        candidate_id = result["candidate_id"]

        score = result.get("total_score")

        if score is None:
            raise KeyError(
                f"Missing total_score for {candidate_id}. "
                f"Available fields: {list(result.keys())}"
            )

        scores[candidate_id] = float(score)

    return scores
def _get_semantic_scores(candidates, job):
    matcher = SemanticMatcher()

    job_text = job.get("semantic_text", "").strip()

    if not job_text:
        raise ValueError("Job semantic_text cannot be empty.")

    candidate_texts = []

    for candidate in candidates:
        candidate_text = _candidate_text(candidate)

        if not candidate_text:
            raise ValueError(
                f"Missing semantic_text for {candidate['id']}"
            )

        candidate_texts.append(candidate_text)

    similarities = matcher.similarity_many(
        candidate_texts,
        job_text
    )

    if len(similarities) != len(candidates):
        raise ValueError(
            "Semantic matcher returned an unexpected number of scores."
        )

    return {
        candidate["id"]: float(score)
        for candidate, score in zip(candidates, similarities)
    }


def _rank_scores(scores):
    return [
        candidate_id
        for candidate_id, _ in sorted(
            scores.items(),
            key=lambda item: item[1],
            reverse=True
        )
    ]


# --------------------------------------------------
# B1: Exact Keyword Baseline
# --------------------------------------------------

def baseline_b1_exact_keyword(candidates, job):

    _validate_candidates(candidates)

    job_text = job.get("semantic_text", "").lower()

    job_keywords = set(
        re.findall(r"\b[a-zA-Z0-9+#.]+\b", job_text)
    )

    scored = []

    for candidate in candidates:
        candidate_text = _candidate_text(candidate).lower()

        candidate_keywords = set(
            re.findall(
                r"\b[a-zA-Z0-9+#.]+\b",
                candidate_text
            )
        )

        score = len(job_keywords & candidate_keywords)

        scored.append((candidate["id"], score))

    scored.sort(
        key=lambda item: item[1],
        reverse=True
    )

    return [candidate_id for candidate_id, _ in scored]


# --------------------------------------------------
# B2: Unweighted Normalized Baseline
# --------------------------------------------------

def baseline_b2_unweighted_normalized(candidates, job):

    _validate_candidates(candidates)

    matcher = ExplainableMatcher(
        weights={
            "skill": 0.2,
            "exp": 0.2,
            "edu": 0.2,
            "loc": 0.2,
            "pref": 0.2
        }
    )

    results = matcher.rank_candidates_for_job(
        candidates, job
    )

    return [
        result["candidate_id"]
        for result in results
    ]


# --------------------------------------------------
# B4: TF-IDF Baseline
# --------------------------------------------------

def baseline_b4_tfidf(candidates, job):

    _validate_candidates(candidates)

    job_text = job.get("semantic_text", "").strip()

    if not job_text:
        raise ValueError("Job semantic_text cannot be empty.")

    documents = [job_text]

    for candidate in candidates:
        text = _candidate_text(candidate)

        if not text:
            raise ValueError(
                f"Missing semantic_text for {candidate['id']}"
            )

        documents.append(text)

    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2)
    )

    tfidf_matrix = vectorizer.fit_transform(documents)

    similarities = cosine_similarity(
        tfidf_matrix[0:1],
        tfidf_matrix[1:]
    )[0]

    scored = [
        (candidate["id"], float(score))
        for candidate, score in zip(candidates, similarities)
    ]

    scored.sort(
        key=lambda item: item[1],
        reverse=True
    )

    return [candidate_id for candidate_id, _ in scored]


# --------------------------------------------------
# B5: Lightweight Semantic Similarity
# --------------------------------------------------

def baseline_b5_sentence_transformer(candidates, job):

    _validate_candidates(candidates)

    semantic_scores = _get_semantic_scores(
        candidates, job
    )

    return _rank_scores(semantic_scores)


# --------------------------------------------------
# B6: Hybrid Structured + Semantic
# --------------------------------------------------

def get_hybrid_components(candidates, job):

    _validate_candidates(candidates)

    structured_scores = _get_structured_scores(
        candidates, job
    )

    semantic_scores = _get_semantic_scores(
        candidates, job
    )

    expected_ids = {
        candidate["id"] for candidate in candidates
    }

    if (
        set(structured_scores) != expected_ids
        or set(semantic_scores) != expected_ids
    ):
        raise ValueError(
            "Scoring methods returned inconsistent candidate IDs."
        )

    return structured_scores, semantic_scores


def rank_hybrid_from_components(
    structured_scores,
    semantic_scores,
    structured_weight=0.8
):

    if not isinstance(structured_weight, (int, float)):
        raise ValueError("structured_weight must be numeric.")

    if not 0.0 <= structured_weight <= 1.0:
        raise ValueError(
            "structured_weight must be between 0 and 1."
        )

    if set(structured_scores) != set(semantic_scores):
        raise ValueError(
            "Structured and semantic candidate IDs do not match."
        )

    semantic_weight = 1.0 - structured_weight

    scored = []

    for candidate_id in structured_scores:

        structured_score = float(
            structured_scores[candidate_id]
        )

        semantic_score = float(
            semantic_scores[candidate_id]
        )

        final_score = (
            structured_weight * structured_score
            + semantic_weight * semantic_score
        )

        scored.append((candidate_id, final_score))

    scored.sort(
        key=lambda item: item[1],
        reverse=True
    )

    return [
        candidate_id
        for candidate_id, _ in scored
    ]


def baseline_b6_hybrid(
    candidates,
    job,
    structured_weight=0.8
):

    structured_scores, semantic_scores = (
        get_hybrid_components(candidates, job)
    )

    return rank_hybrid_from_components(
        structured_scores,
        semantic_scores,
        structured_weight
    )


# --------------------------------------------------
# Evaluation Metrics
# --------------------------------------------------

def precision_at_k(ranked_ids, relevance_map, k=3):

    if k <= 0:
        raise ValueError("k must be positive.")

    top_k = ranked_ids[:k]

    if not top_k:
        return 0.0

    relevant = sum(
        1
        for candidate_id in top_k
        if relevance_map.get(candidate_id, 0) > 0
    )

    return relevant / k


def recall_at_k(ranked_ids, relevance_map, k=3):

    if k <= 0:
        raise ValueError("k must be positive.")

    total_relevant = sum(
        1
        for relevance in relevance_map.values()
        if relevance > 0
    )

    if total_relevant == 0:
        return 0.0

    retrieved_relevant = sum(
        1
        for candidate_id in ranked_ids[:k]
        if relevance_map.get(candidate_id, 0) > 0
    )

    return retrieved_relevant / total_relevant


def ndcg_at_k(ranked_ids, relevance_map, k=3):

    if k <= 0:
        raise ValueError("k must be positive.")

    def dcg(relevances):
        return sum(
            (2 ** relevance - 1) / math.log2(index + 2)
            for index, relevance in enumerate(relevances)
        )

    actual_relevances = [
        relevance_map.get(candidate_id, 0)
        for candidate_id in ranked_ids[:k]
    ]

    ideal_relevances = sorted(
        relevance_map.values(),
        reverse=True
    )[:k]

    ideal_dcg = dcg(ideal_relevances)

    if ideal_dcg == 0:
        return 0.0

    return dcg(actual_relevances) / ideal_dcg


def mean_reciprocal_rank(ranked_ids, relevance_map):

    for rank, candidate_id in enumerate(ranked_ids, start=1):

        if relevance_map.get(candidate_id, 0) > 0:
            return 1.0 / rank

    return 0.0
