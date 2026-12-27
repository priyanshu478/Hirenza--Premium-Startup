# Ismein hum test karenge:
# - 80:20 hybrid score calculation.
# - Semantic score correctly attach ho raha hai.
# - Semantic failure par structured fallback.
# - Candidates correct score ke descending order mein rank ho rahe hain.


import pytest

from core.hybrid_matcher import ExplainableHybridMatcher


class FakeStructuredMatcher:
    def score_pair(self, candidate, job):
        return {
            "candidate_id": candidate["id"],
            "job_id": job["id"],
            "total_score": candidate["structured_score"],
            "breakdown": {},
            "matched_skills": [],
            "missing_skills": [],
            "explanations": [],
        }


class FakeSemanticMatcher:
    def __init__(self, scores=None, should_fail=False):
        self.scores = scores or {}
        self.should_fail = should_fail

    def similarity(self, candidate_text, job_text):
        if self.should_fail:
            raise RuntimeError("Semantic model unavailable.")

        return self.scores[candidate_text]


def make_matcher(semantic_matcher=None):
    matcher = ExplainableHybridMatcher.__new__(
        ExplainableHybridMatcher
    )

    matcher.structured_weight = 0.80
    matcher.semantic_weight = 0.20

    matcher.structured_matcher = FakeStructuredMatcher()
    matcher.semantic_matcher = semantic_matcher or FakeSemanticMatcher(
        {
            "candidate A": 90.0,
            "candidate B": 60.0,
        }
    )

    return matcher


def make_job():
    return {
        "id": "J1",
        "semantic_text": "Python developer job",
    }


def make_candidate(candidate_id, structured_score, semantic_text):
    return {
        "id": candidate_id,
        "structured_score": structured_score,
        "semantic_text": semantic_text,
    }


def test_hybrid_score_uses_80_20_weights():
    matcher = make_matcher()

    candidate = make_candidate("C1", 80.0, "candidate A")

    result = matcher.rank_candidates_for_job(
        [candidate],
        make_job()
    )[0]

    expected_score = (0.80 * 80.0) + (0.20 * 90.0)

    assert result["total_score"] == pytest.approx(expected_score)
    assert result["structured_score"] == 80.0
    assert result["semantic_score"] == 90.0
    assert result["scoring_mode"] == "hybrid"


def test_semantic_score_is_added_to_breakdown():
    matcher = make_matcher()

    result = matcher.rank_candidates_for_job(
        [make_candidate("C1", 80.0, "candidate A")],
        make_job()
    )[0]

    assert result["breakdown"]["S_semantic"] == 90.0


def test_semantic_failure_uses_structured_fallback():
    matcher = make_matcher(
        FakeSemanticMatcher(should_fail=True)
    )

    result = matcher.rank_candidates_for_job(
        [make_candidate("C1", 75.0, "candidate A")],
        make_job()
    )[0]

    assert result["total_score"] == 75.0
    assert result["structured_score"] == 75.0
    assert result["semantic_score"] is None
    assert result["breakdown"]["S_semantic"] is None
    assert result["scoring_mode"] == "structured_fallback"


def test_candidates_are_sorted_by_hybrid_score():
    matcher = make_matcher()

    candidates = [
        make_candidate("C1", 70.0, "candidate A"),
        make_candidate("C2", 90.0, "candidate B"),
    ]

    results = matcher.rank_candidates_for_job(
        candidates,
        make_job()
    )

    assert results[0]["candidate_id"] == "C2"
    assert results[1]["candidate_id"] == "C1"
    assert results[0]["total_score"] == 84.0
    assert results[1]["total_score"] == 74.0


def test_missing_semantic_text_uses_structured_fallback():
    matcher = make_matcher()

    candidate = {
        "id": "C1",
        "structured_score": 85.0,
    }

    result = matcher.rank_candidates_for_job(
        [candidate],
        make_job()
    )[0]

    assert result["total_score"] == 85.0
    assert result["scoring_mode"] == "structured_fallback"


def test_empty_candidates_return_empty_list():
    matcher = make_matcher()

    result = matcher.rank_candidates_for_job(
        [],
        make_job()
    )

    assert result == []
