import math
import pytest

from core.normalizer import SkillNormalizer
from core.scorer import ExplainableMatcher


@pytest.fixture
def matcher():
    return ExplainableMatcher(use_ml_normalizer=False)


# Skill normalization
def test_skill_normalization():
    normalizer = SkillNormalizer()

    assert normalizer.normalize_skill("JS") == "javascript"
    assert normalizer.normalize_skill("ReactJS") == "react"
    assert normalizer.normalize_skill("NodeJS") == "node.js"


def test_normalize_list():
    normalizer = SkillNormalizer()

    result = normalizer.normalize_list(
        ["Python3", "ReactJS", "", None]
    )

    assert result == {"python", "react"}


# Skill scoring
def test_skill_score(matcher):
    score, matched, missing = matcher.compute_skill_score(
        {"python", "react"},
        {"python": 1.0, "react": 1.0, "node.js": 1.0}
    )

    assert score == pytest.approx(66.67, abs=0.01)
    assert set(matched) == {"python", "react"}
    assert missing == ["node.js"]

def test_empty_required_skills_excluded(matcher):
    score, matched, missing = matcher.compute_skill_score(
        {"python", "react"},
        {}
    )

    assert score is None
    assert matched == []
    assert missing == []


def test_duplicate_skill_weights(matcher):
    score, matched, missing = matcher.compute_skill_score(
        {"javascript"},
        {"js": 2.0, "javascript": 3.0, "python": 5.0}
    )

    assert score == 50.0
    assert matched == ["javascript"]
    assert missing == ["python"]


# Experience scoring
def test_experience_score(matcher):
    assert matcher.compute_exp_score(3, 2) == 100.0
    assert matcher.compute_exp_score(1, 2) == 50.0
    assert matcher.compute_exp_score(0, 0) == 100.0


# Education scoring
def test_education_score(matcher):
    assert matcher.compute_edu_score("B.Tech", "bachelors") == 100.0
    assert matcher.compute_edu_score("M.Tech", "B.E.") == 100.0
    assert matcher.compute_edu_score("diploma", "bachelors") == pytest.approx(66.67, abs=0.01)

    with pytest.raises(ValueError):
        matcher.compute_edu_score("unknown", "bachelors")

# Location scoring
def test_location_score(matcher):
    assert matcher.compute_loc_score("Ranchi", "Ranchi", False) == 100.0
    assert matcher.compute_loc_score("Ranchi", "Delhi", True) == 100.0
    assert matcher.compute_loc_score("Ranchi", "Delhi", False) == 0.0
    assert matcher.compute_loc_score("", "Delhi", False) is None


# Job preference scoring
def test_preference_score(matcher):
    score = matcher.compute_pref_score(
        {"job_type": "internship", "min_salary": 10000},
        {"job_type": "internship", "salary": 15000}
    )

    assert score == 100.0


# Weight validation
def test_weight_normalization():
    matcher = ExplainableMatcher(
        weights={
            "skill": 5,
            "exp": 2,
            "edu": 1,
            "loc": 1,
            "pref": 1
        }
    )

    assert sum(matcher.weights.values()) == pytest.approx(1.0)
    assert matcher.weights["skill"] == pytest.approx(0.5)


def test_invalid_weights():
    with pytest.raises(ValueError):
        ExplainableMatcher(
            weights={
                "skill": -1,
                "exp": 2,
                "edu": 1,
                "loc": 1,
                "pref": 1
            }
        )


@pytest.mark.parametrize(
    "invalid_weight",
    [
        float("nan"),
        float("inf"),
        float("-inf")
    ]
)
def test_non_finite_weights(invalid_weight):
    with pytest.raises(ValueError):
        ExplainableMatcher(
            weights={
                "skill": invalid_weight,
                "exp": 2,
                "edu": 1,
                "loc": 1,
                "pref": 1
            }
        )


# Candidate ranking
def test_candidate_ranking(matcher):
    job = {
        "id": "job1",
        "required_skills": {"python": 1.0, "react": 1.0},
        "min_experience": 1,
        "min_education": "bachelors",
        "location": "Ranchi",
        "remote_ok": False,
        "meta": {
            "job_type": "internship",
            "salary": 15000
        }
    }

    candidates = [
        {
            "id": "candidate1",
            "skills": ["python", "react"],
            "experience_years": 1,
            "education": "B.Tech",
            "location": "Ranchi",
            "preferences": {
                "job_type": "internship",
                "min_salary": 10000
            }
        },
        {
            "id": "candidate2",
            "skills": ["python"],
            "experience_years": 0,
            "education": "diploma",
            "location": "Delhi",
            "preferences": {
                "job_type": "full-time",
                "min_salary": 20000
            }
        }
    ]

    ranked = matcher.rank_candidates_for_job(candidates, job)

    assert len(ranked) == 2
    assert ranked[0]["candidate_id"] == "candidate1"
    assert ranked[0]["total_score"] > ranked[1]["total_score"]
    assert "S_skill" in ranked[0]["breakdown"]
    assert len(ranked[0]["explanations"]) >= 5



@pytest.mark.parametrize(
    "invalid_weight",
    [
        float("nan"),
        float("inf"),
        float("-inf"),
        -1,
        True,
        "invalid"
    ]
)
def test_invalid_skill_importance_weights(matcher, invalid_weight):
    with pytest.raises(ValueError):
        matcher.compute_skill_score(
            {"python"},
            {"python": invalid_weight}
        )


def test_skill_importance_overflow(matcher):
    with pytest.raises(ValueError):
        matcher.compute_skill_score(
            {"javascript"},
            {
                "js": 1e308,
                "javascript": 1e308
            }
        )



@pytest.mark.parametrize(
    "invalid_experience",
    [
        -1,
        float("nan"),
        float("inf"),
        float("-inf"),
        True,
        "invalid"
    ]
)
def test_invalid_candidate_experience(matcher, invalid_experience):
    with pytest.raises(ValueError):
        matcher.compute_exp_score(invalid_experience, 2)


@pytest.mark.parametrize(
    "invalid_experience",
    [
        -1,
        float("nan"),
        float("inf"),
        float("-inf"),
        True,
        "invalid"
    ]
)
def test_invalid_minimum_experience(matcher, invalid_experience):
    with pytest.raises(ValueError):
        matcher.compute_exp_score(2, invalid_experience)


# Missing education tests
# Missing candidate education tests
@pytest.mark.parametrize(
    "candidate_edu, required_edu",
    [
        ("", "bachelors"),
        (None, "bachelors"),
    ]
)
def test_missing_candidate_education_is_excluded(
    matcher,
    candidate_edu,
    required_edu
):
    assert matcher.compute_edu_score(
        candidate_edu,
        required_edu
    ) is None


# No minimum education requirement tests
@pytest.mark.parametrize(
    "required_edu",
    ["", None]
)
def test_no_education_requirement_gets_full_score(
    matcher,
    required_edu
):
    assert matcher.compute_edu_score(
        "B.Tech",
        required_edu
    ) == 100.0

# Invalid education tests
@pytest.mark.parametrize(
    "candidate_edu, required_edu",
    [
        ("unknown", "bachelors"),
        ("B.Tech", "unknown")
    ]
)
def test_invalid_education_is_rejected(
    matcher,
    candidate_edu,
    required_edu
):
    with pytest.raises(ValueError):
        matcher.compute_edu_score(
            candidate_edu,
            required_edu
        )


# Missing location tests
@pytest.mark.parametrize(
    "candidate_location, job_location",
    [
        ("", "Delhi"),
        ("Ranchi", ""),
        (None, "Delhi"),
        ("Ranchi", None),
        ("   ", "Delhi"),
        ("Ranchi", "   ")
    ]
)
def test_missing_location_is_excluded(
    matcher,
    candidate_location,
    job_location
):
    assert matcher.compute_loc_score(
        candidate_location,
        job_location,
        False
    ) is None


# Location matching tests
def test_location_case_insensitive(matcher):
    assert matcher.compute_loc_score(
        "RANCHI",
        "ranchi",
        False
    ) == 100.0


def test_remote_job_location_score(matcher):
    assert matcher.compute_loc_score(
        None,
        None,
        True
    ) == 100.0



# Preference scoring edge cases

@pytest.mark.parametrize(
    "invalid_salary",
    [
        -1,
        float("nan"),
        float("inf"),
        float("-inf"),
        True,
        "invalid"
    ]
)
def test_invalid_minimum_salary(matcher, invalid_salary):
    with pytest.raises(ValueError):
        matcher.compute_pref_score(
            {"min_salary": invalid_salary},
            {}
        )


@pytest.mark.parametrize(
    "invalid_salary",
    [
        -1,
        float("nan"),
        float("inf"),
        float("-inf"),
        True,
        "invalid"
    ]
)
def test_invalid_offered_salary(matcher, invalid_salary):
    with pytest.raises(ValueError):
        matcher.compute_pref_score(
            {},
            {"salary": invalid_salary}
        )


@pytest.mark.parametrize(
    "invalid_job_type",
    [123, True, [], {}]
)
def test_invalid_job_type(matcher, invalid_job_type):
    with pytest.raises(ValueError):
        matcher.compute_pref_score(
            {"job_type": invalid_job_type},
            {"job_type": "internship"}
        )

def test_preference_job_type_mismatch(matcher):
    assert matcher.compute_pref_score(
        {"job_type": "internship"},
        {"job_type": "full-time"}
    ) == 0.0


def test_preference_job_type_case_insensitive(matcher):
    assert matcher.compute_pref_score(
        {"job_type": "INTERNSHIP"},
        {"job_type": "internship"}
    ) == 100.0


def test_preference_salary_mismatch(matcher):
    assert matcher.compute_pref_score(
        {"min_salary": 20000},
        {"salary": 15000}
    ) == 0.0


def test_preference_only_job_type_available(matcher):
    assert matcher.compute_pref_score(
        {"job_type": "internship"},
        {"job_type": "internship"}
    ) == 100.0


def test_preference_only_salary_available(matcher):
    assert matcher.compute_pref_score(
        {"min_salary": 10000},
        {"salary": 15000}
    ) == 100.0


def test_missing_preferences_return_none(matcher):
    assert matcher.compute_pref_score({}, {}) is None


def test_zero_minimum_salary_is_ignored(matcher):
    assert matcher.compute_pref_score(
        {"min_salary": 0},
        {"salary": 15000}
    ) is None


def test_missing_salary_is_excluded(matcher):
    assert matcher.compute_pref_score(
        {"min_salary": 10000},
        {}
    ) is None


def test_missing_salary_with_job_type(matcher):
    assert matcher.compute_pref_score(
        {"job_type": "internship", "min_salary": 10000},
        {"job_type": "internship"}
    ) == 100.0


def test_invalid_preference_dictionaries(matcher):
    with pytest.raises(ValueError):
        matcher.compute_pref_score([], {})

    with pytest.raises(ValueError):
        matcher.compute_pref_score({}, [])


@pytest.mark.parametrize(
    "candidate_exp, required_exp",
    [
        (None, 2),
        (2, None),
        (None, None)
    ]
)
def test_missing_experience_is_excluded(
    matcher,
    candidate_exp,
    required_exp
):
    assert matcher.compute_exp_score(
        candidate_exp,
        required_exp
    ) is None


@pytest.mark.parametrize(
    "invalid_skills",
    [
        "Python, React",
        {"skill": "Python"},
        123,
        True
    ]
)
def test_invalid_candidate_skills(matcher, invalid_skills):
    candidate = {
        "id": "candidate-1",
        "skills": invalid_skills
    }

    job = {
        "id": "job-1",
        "required_skills": {}
    }

    with pytest.raises(ValueError):
        matcher.score_pair(candidate, job)


@pytest.mark.parametrize(
    "invalid_skills",
    [
        "Python",
        ["Python", "React"],
        123,
        True
    ]
)
def test_invalid_required_skills(matcher, invalid_skills):
    candidate = {
        "id": "candidate-1",
        "skills": ["Python"]
    }

    job = {
        "id": "job-1",
        "required_skills": invalid_skills
    }

    with pytest.raises(ValueError):
        matcher.score_pair(candidate, job)


def test_missing_required_skills(matcher):
    candidate = {
        "id": "candidate-1",
        "skills": ["Python"]
    }

    job = {
        "id": "job-1"
    }

    result = matcher.score_pair(candidate, job)

    assert result["breakdown"]["S_skill"] is None
    assert result["matched_skills"] == []
    assert result["missing_skills"] == []
    assert any(
        "no valid required skills" in reason
        for reason in result["explanations"]
    )

@pytest.mark.parametrize(
    "invalid_remote_ok",
    [
        "true",
        "false",
        1,
        0,
        None,
        []
    ]
)
def test_invalid_remote_ok(matcher, invalid_remote_ok):
    candidate = {
        "id": "candidate-1",
        "skills": ["Python"]
    }

    job = {
        "id": "job-1",
        "required_skills": {},
        "remote_ok": invalid_remote_ok
    }

    with pytest.raises(ValueError):
        matcher.score_pair(candidate, job)


@pytest.mark.parametrize(
    "remote_ok",
    [True, False]
)
def test_valid_remote_ok(matcher, remote_ok):
    candidate = {
        "id": "candidate-1",
        "skills": ["Python"]
    }

    job = {
        "id": "job-1",
        "required_skills": {},
        "remote_ok": remote_ok
    }

    result = matcher.score_pair(candidate, job)

    assert result["job_id"] == "job-1"


@pytest.mark.parametrize(
    "invalid_id",
    [
        None,
        "",
        "   ",
        123,
        True,
        [],
        {}
    ]
)
def test_invalid_candidate_id(matcher, invalid_id):
    candidate = {
        "id": invalid_id,
        "skills": ["Python"]
    }

    job = {
        "id": "job-1",
        "required_skills": {}
    }

    with pytest.raises(ValueError):
        matcher.score_pair(candidate, job)


@pytest.mark.parametrize(
    "invalid_id",
    [
        None,
        "",
        "   ",
        123,
        True,
        [],
        {}
    ]
)
def test_invalid_job_id(matcher, invalid_id):
    candidate = {
        "id": "candidate-1",
        "skills": ["Python"]
    }

    job = {
        "id": invalid_id,
        "required_skills": {}
    }

    with pytest.raises(ValueError):
        matcher.score_pair(candidate, job)


def test_valid_string_ids(matcher):
    candidate = {
        "id": "candidate-123",
        "skills": ["Python"]
    }

    job = {
        "id": "job-456",
        "required_skills": {}
    }

    result = matcher.score_pair(candidate, job)

    assert result["candidate_id"] == "candidate-123"
    assert result["job_id"] == "job-456"

def test_empty_candidate_list(matcher):
    result = matcher.rank_candidates_for_job(
        [],
        {"id": "job-1", "required_skills": {}}
    )

    assert result == []


def test_invalid_candidate_in_ranking(matcher):
    candidates = [
        {"id": "candidate-1", "skills": ["Python"]},
        {"skills": ["React"]}
    ]

    job = {
        "id": "job-1",
        "required_skills": {}
    }

    with pytest.raises(ValueError):
        matcher.rank_candidates_for_job(candidates, job)


def test_invalid_job_in_ranking(matcher):
    candidates = [
        {"id": "candidate-1", "skills": ["Python"]}
    ]

    with pytest.raises(ValueError):
        matcher.rank_candidates_for_job(candidates, {})


def test_ranking_order_descending(matcher):
    candidates = [
        {"id": "candidate-1", "skills": ["Python"]},
        {"id": "candidate-2", "skills": []}
    ]

    job = {
        "id": "job-1",
        "required_skills": {"Python": 1}
    }

    results = matcher.rank_candidates_for_job(candidates, job)

    assert results[0]["candidate_id"] == "candidate-1"
    assert results[1]["candidate_id"] == "candidate-2"


def test_total_score_within_valid_range(matcher):
    candidate = {
        "id": "candidate-1",
        "skills": ["Python"],
        "experience_years": 2,
        "education": "B.Tech",
        "location": "Ranchi"
    }

    job = {
        "id": "job-1",
        "required_skills": {"Python": 1},
        "min_experience": 2,
        "min_education": "Bachelors",
        "location": "Ranchi",
        "remote_ok": False
    }

    result = matcher.score_pair(candidate, job)

    assert math.isfinite(result["total_score"])
    assert 0 <= result["total_score"] <= 100
