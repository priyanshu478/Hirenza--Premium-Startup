import pytest

from core.normalizer import SkillNormalizer


@pytest.fixture
def normalizer():
    return SkillNormalizer()


# Basic normalization
def test_normalize_skill(normalizer):
    assert normalizer.normalize_skill("Python") == "python"


def test_normalize_skill_with_whitespace(normalizer):
    assert normalizer.normalize_skill("  Python  ") == "python"


# Synonym normalization
def test_normalize_skill_synonym(normalizer):
    assert normalizer.normalize_skill("ReactJS") == "react"


def test_normalize_skill_javascript_alias(normalizer):
    assert normalizer.normalize_skill("JS") == "javascript"


# Invalid input
@pytest.mark.parametrize(
    "invalid_skill",
    [None, 123, True, [], {}]
)
def test_normalize_skill_invalid_input(normalizer, invalid_skill):
    with pytest.raises(ValueError):
        normalizer.normalize_skill(invalid_skill)


# List normalization
def test_normalize_list_skips_invalid_values(normalizer):
    result = normalizer.normalize_list(
        ["Python", None, 123, "", "React"]
    )

    assert result == {"python", "react"}


# Threshold validation
@pytest.mark.parametrize(
    "invalid_threshold",
    [float("nan"), float("inf"), float("-inf"), -0.1, 1.1, True, "0.82"]
)
def test_invalid_similarity_threshold(invalid_threshold):
    with pytest.raises(ValueError):
        SkillNormalizer(similarity_threshold=invalid_threshold)


@pytest.mark.parametrize(
    "valid_threshold",
    [0, 0.5, 0.82, 1]
)
def test_valid_similarity_threshold(valid_threshold):
    normalizer = SkillNormalizer(
        similarity_threshold=valid_threshold
    )

    assert normalizer.threshold == float(valid_threshold)



@pytest.mark.parametrize(
    "raw_skill, expected",
    [
        ("MongoDB", "mongodb"),
        ("Mongo DB", "mongodb"),
        ("ExpressJS", "express"),
        ("TypeScript", "typescript"),
        ("NextJS", "next.js"),
        ("Tailwind", "tailwind css"),
        ("C++", "c++"),
        ("Java", "java"),
        ("Docker", "docker"),
        ("Kubernetes", "kubernetes"),
        ("Figma", "figma"),
        ("Postgres", "postgresql"),
        ("AWS", "aws"),
        ("TensorFlow", "tensorflow"),
    ],
)
def test_normalize_extended_skills(normalizer, raw_skill, expected):
    assert normalizer.normalize_skill(raw_skill) == expected
