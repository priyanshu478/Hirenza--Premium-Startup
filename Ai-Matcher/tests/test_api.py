
import pytest
from fastapi.testclient import TestClient

from api import app


@pytest.fixture
def client():
    return TestClient(app)


def test_health_check(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy",
        "service": "Hirenza AI Matcher"
    }


def test_rank_candidates_missing_job_id(client):
    response = client.post(
        "/rank/candidates",
        json={
            "job": {},
            "candidates": []
        }
    )

    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["body", "job", "id"]


def test_rank_candidates_empty_list(client):
    response = client.post(
        "/rank/candidates",
        json={
            "job": {"id": "job123"},
            "candidates": []
        }
    )

    assert response.status_code == 200
    assert response.json() == {
        "job_id": "job123",
        "ranked_candidates": []
    }


def test_rank_candidates_invalid_request_body(client):
    response = client.post(
        "/rank/candidates",
        json=[]
    )

    assert response.status_code == 422


def test_rank_candidates_missing_job(client):
    response = client.post(
        "/rank/candidates",
        json={"candidates": []}
    )

    assert response.status_code == 422


def test_negative_candidate_experience_rejected(client):
    response = client.post(
        "/rank/candidates",
        json={
            "job": {"id": "job123"},
            "candidates": [
                {
                    "id": "candidate123",
                    "experience_years": -2
                }
            ]
        }
    )

    assert response.status_code == 422


def test_boolean_candidate_experience_rejected(client):
    response = client.post(
        "/rank/candidates",
        json={
            "job": {"id": "job123"},
            "candidates": [
                {
                    "id": "candidate123",
                    "experience_years": True
                }
            ]
        }
    )

    assert response.status_code == 422


@pytest.mark.parametrize(
    "value",
    ["NaN", "Infinity", "-Infinity"]
)
def test_invalid_candidate_experience_rejected(client, value):
    response = client.post(
        "/rank/candidates",
        content=(
            '{"job":{"id":"job123"},'
            '"candidates":[{"id":"candidate123",'
            f'"experience_years":"{value}"'
            ' }]}'
        ),
        headers={"Content-Type": "application/json"}
    )

    assert response.status_code == 422


def test_boolean_job_experience_rejected(client):
    response = client.post(
        "/rank/candidates",
        json={
            "job": {
                "id": "job123",
                "min_experience": True
            },
            "candidates": []
        }
    )

    assert response.status_code == 422


@pytest.mark.parametrize(
    "weight",
    [-1, True, "NaN", "Infinity"]
)
def test_invalid_skill_weight_rejected(client, weight):
    if isinstance(weight, str):
        weight_json = f'"{weight}"'
    else:
        weight_json = str(weight).lower()

    response = client.post(
        "/rank/candidates",
        content=(
            '{"job":{"id":"job123","required_skills":'
            '{"Python":' + weight_json + '}},'
            '"candidates":[]}'
        ),
        headers={"Content-Type": "application/json"}
    )

    assert response.status_code == 422

def test_unscored_requirements_accepted(client):
    response = client.post(
        "/rank/candidates",
        json={
            "job": {
                "id": "job123",
                "unscored_requirements": [
                    "Good communication",
                    "Teamwork"
                ]
            },
            "candidates": []
        }
    )

    assert response.status_code == 200

@pytest.mark.parametrize("value", [1, 0, "true", "false", "yes"])
def test_invalid_remote_ok_rejected(client, value):
    response = client.post(
        "/rank/candidates",
        json={
            "job": {
                "id": "job123",
                "remote_ok": value
            },
            "candidates": []
        }
    )

    assert response.status_code == 422


@pytest.mark.parametrize("value", [True, False])
def test_valid_remote_ok_accepted(client, value):
    response = client.post(
        "/rank/candidates",
        json={
            "job": {
                "id": "job123",
                "remote_ok": value
            },
            "candidates": []
        }
    )
    assert response.status_code == 200
# strict=True ensures the API doesn't silently treat numbers or strings as booleans.


# --------------------------------------------------
# NESTED PREFERENCES VALIDATION
# --------------------------------------------------

@pytest.mark.parametrize(
    "preferences",
    [
        {"unknown_field": "value"},
        {"min_salary": -100},
        {"min_salary": True},

    ]
)
def test_invalid_candidate_preferences_rejected(client, preferences):
    response = client.post(
        "/rank/candidates",
        json={
            "job": {"id": "job123"},
            "candidates": [
                {
                    "id": "candidate123",
                    "preferences": preferences
                }
            ]
        }
    )

    assert response.status_code == 422


# --------------------------------------------------
# JOB META VALIDATION
# --------------------------------------------------

@pytest.mark.parametrize(
    "meta",
    [
        {"unknown_field": "value"},
        {"salary": -100},
        {"salary": True},
    ]
)
def test_invalid_job_meta_rejected(client, meta):
    response = client.post(
        "/rank/candidates",
        json={
            "job": {
                "id": "job123",
                "meta": meta
            },
            "candidates": []
        }
    )

    assert response.status_code == 422


def test_valid_job_meta_accepted(client):
    response = client.post(
        "/rank/candidates",
        json={
            "job": {
                "id": "job123",
                "meta": {
                    "job_type": "full-time",
                    "salary": 500000
                }
            },
            "candidates": []
        }
    )

    assert response.status_code == 200

# --------------------------------------------------
# NON-FINITE NESTED SALARY VALIDATION
# --------------------------------------------------

from pydantic import ValidationError
from api import CandidatePreferences, JobMeta


@pytest.mark.parametrize(
    "value",
    [
        float("nan"),
        float("inf"),
        float("-inf"),
    ]
)
def test_candidate_preferences_reject_non_finite_salary(value):
    with pytest.raises(ValidationError):
        CandidatePreferences(min_salary=value)


@pytest.mark.parametrize(
    "value",
    [
        float("nan"),
        float("inf"),
        float("-inf"),
    ]
)
def test_job_meta_reject_non_finite_salary(value):
    with pytest.raises(ValidationError):
        JobMeta(salary=value)


# --------------------------------------------------
# UNSCORED REQUIREMENTS VALIDATION
# --------------------------------------------------

@pytest.mark.parametrize(
    "requirements",
    [
        ["React", 123],
        ["Python", True],
        ["Node.js", None],
        "React",
        123,
    ]
)
def test_invalid_unscored_requirements_rejected(client, requirements):
    response = client.post(
        "/rank/candidates",
        json={
            "job": {
                "id": "job123",
                "unscored_requirements": requirements
            },
            "candidates": []
        }
    )

    assert response.status_code == 422


def test_valid_unscored_requirements_accepted(client):
    response = client.post(
        "/rank/candidates",
        json={
            "job": {
                "id": "job123",
                "unscored_requirements": [
                    "Good communication",
                    "Team collaboration"
                ]
            },
            "candidates": []
        }
    )

    assert response.status_code == 200
def test_rank_candidates_success(client):
    response = client.post(
        "/rank/candidates",
        json={
            "job": {
                "id": "job123",
                "required_skills": {"react": 1.0},
                "min_experience": 1,
                "min_education": "B.Tech",
                "location": "Ranchi",
                "remote_ok": False
            },
            "candidates": [
                {
                    "id": "candidate1",
                    "skills": ["React"],
                    "experience_years": 2,
                    "education": "B.Tech",
                    "location": "Ranchi"
                }
            ]
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["job_id"] == "job123"
    assert len(data["ranked_candidates"]) == 1

    candidate = data["ranked_candidates"][0]

    assert candidate["candidate_id"] == "candidate1"
    assert candidate["job_id"] == "job123"
    assert 0 <= candidate["total_score"] <= 100
    assert "breakdown" in candidate
    assert "matched_skills" in candidate
    assert "missing_skills" in candidate
    assert "explanations" in candidate
