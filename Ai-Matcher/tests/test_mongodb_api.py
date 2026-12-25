
import pytest
from fastapi.testclient import TestClient

from api import app

client = TestClient(app)


def valid_payload():
    return {
        "job": {
            "id": "job123",
            "requirements": ["React", "JavaScript"],
            "experienceLevel": 1,
            "salary": 500000,
            "location": "Ranchi",
            "jobType": "full-time",
        },
        "candidates": [
            {
                "id": "candidate1",
                "profile": {
                    "skills": ["ReactJS", "JavaScript"],
                    "experienceYears": 2,
                    "education": {
                        "degree": "Bachelors"
                    },
                    "location": "Ranchi",
                    "preferences": {
                        "minSalary": 0
                    },
                },
            }
        ],
    }


def test_mongodb_ranking_success():
    response = client.post("/rank/mongodb", json=valid_payload())

    assert response.status_code == 200

    data = response.json()

    assert data["job_id"] == "job123"
    assert len(data["ranked_candidates"]) == 1

    candidate = data["ranked_candidates"][0]

    assert candidate["candidate_id"] == "candidate1"
    assert candidate["job_id"] == "job123"
    assert 0 <= candidate["total_score"] <= 100
    assert "breakdown" in candidate
    assert "explanations" in candidate


def test_mongodb_ranking_invalid_job():
    payload = valid_payload()
    payload["job"]["jobType"] = "invalid-type"

    response = client.post("/rank/mongodb", json=payload)

    assert response.status_code == 422


def test_mongodb_ranking_invalid_candidate():
    payload = valid_payload()
    payload["candidates"][0]["profile"]["skills"] = "React"

    response = client.post("/rank/mongodb", json=payload)

    assert response.status_code == 422


def test_mongodb_ranking_empty_candidates():
    payload = valid_payload()
    payload["candidates"] = []

    response = client.post("/rank/mongodb", json=payload)

    assert response.status_code == 200
    assert response.json()["ranked_candidates"] == []


def test_mongodb_rejects_candidate_email():
    payload = valid_payload()
    payload["candidates"][0]["email"] = "test@example.com"

    response = client.post("/rank/mongodb", json=payload)

    assert response.status_code == 422


def test_mongodb_rejects_candidate_phone():
    payload = valid_payload()
    payload["candidates"][0]["phone"] = "9999999999"

    response = client.post("/rank/mongodb", json=payload)

    assert response.status_code == 422


def test_mongodb_rejects_candidate_password():
    payload = valid_payload()
    payload["candidates"][0]["password"] = "secret"

    response = client.post("/rank/mongodb", json=payload)

    assert response.status_code == 422


def test_mongodb_rejects_job_extra_fields():
    payload = valid_payload()
    payload["job"]["created_by"] = "recruiter123"

    response = client.post("/rank/mongodb", json=payload)

    assert response.status_code == 422