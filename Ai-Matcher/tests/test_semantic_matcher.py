
import pytest

from core.semantic_matcher import SemanticMatcher


def test_similarity_returns_valid_score():
    score = SemanticMatcher.similarity(
        "Python developer with Django experience",
        "Python backend developer"
    )

    assert isinstance(score, float)
    assert 0 <= score <= 100


def test_similar_text_has_higher_score():
    similar = SemanticMatcher.similarity(
        "Python Django backend developer",
        "Python Django backend engineer"
    )

    unrelated = SemanticMatcher.similarity(
        "Python Django backend developer",
        "Graphic design and video editing"
    )

    assert similar > unrelated


def test_similarity_is_symmetric():
    first = SemanticMatcher.similarity(
        "Python Java developer",
        "Python backend engineer"
    )

    second = SemanticMatcher.similarity(
        "Python backend engineer",
        "Python Java developer"
    )

    assert first == pytest.approx(second)


@pytest.mark.parametrize(
    "candidate_text",
    ["", "   ", None, 123]
)
def test_invalid_candidate_text_returns_zero(candidate_text):
    score = SemanticMatcher.similarity(
        candidate_text,
        "Python developer"
    )

    assert score == 0.0


def test_invalid_job_text_raises_error():
    with pytest.raises(ValueError):
        SemanticMatcher.similarity(
            "Python developer",
            None
        )


def test_batch_similarity_returns_correct_length():
    scores = SemanticMatcher.similarity_many(
        [
            "Python developer",
            "Java developer",
            "Graphic designer"
        ],
        "Python backend developer"
    )

    assert len(scores) == 3
    assert all(0 <= score <= 100 for score in scores)


def test_batch_and_single_similarity_match():
    candidates = [
        "Python developer",
        "Java backend engineer",
        "React frontend developer"
    ]

    job = "Python backend developer"

    batch_scores = SemanticMatcher.similarity_many(
        candidates,
        job
    )

    single_scores = [
        SemanticMatcher.similarity(candidate, job)
        for candidate in candidates
    ]

    assert batch_scores == pytest.approx(single_scores)


def test_empty_candidate_list():
    assert SemanticMatcher.similarity_many(
        [],
        "Python developer"
    ) == []


def test_invalid_batch_size():
    with pytest.raises(ValueError):
        SemanticMatcher.similarity_many(
            ["Python developer"],
            "Python engineer",
            batch_size=0
        )

def test_no_common_words_returns_valid_semantic_score():
    score = SemanticMatcher.similarity(
        "Graphic designer",
        "Database administrator"
    )

    assert isinstance(score, float)
    assert 0.0 <= score <= 100.0