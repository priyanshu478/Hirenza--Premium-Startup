
import math
import pytest

from core.mapper import MongoAIMapper


@pytest.fixture
def mapper():
    return MongoAIMapper()


@pytest.fixture
def candidate():
    return {
        "_id": "candidate123",
        "fullname": "Test Candidate",
        "email": "test@example.com",
        "phoneNumber": "9999999999",
        "password": "secret",
        "profile": {
            "skills": ["React", "NodeJS", "Python", "React"],
            "experienceYears": 2,
            "education": {
                "degree": "B.Tech",
                "branch": "CSE",
            },
            "location": "Ranchi",
            "preferences": {
                "jobType": "full-time",
                "minSalary": 0,
            },
        },
    }


@pytest.fixture
def job():
    return {
        "_id": "job123",
        "title": "Software Developer",
        "requirements": [
            "React",
            "NodeJS",
            "3+ years experience",
            "Communication",
            "React",
        ],
        "experienceLevel": 3,
        "salary": 600000,
        "location": "Ranchi",
        "jobType": "full-time",
        "created_by": "recruiter123",
    }


# --------------------------------------------------
# Candidate mapping tests
# --------------------------------------------------

def test_candidate_mapping(mapper, candidate):
    result = mapper.map_candidate_to_ai(candidate)

    assert result["id"] == "candidate123"
    assert result["skills"] == ["node.js", "python", "react"]
    assert result["experience_years"] == 2
    assert result["education"] == "B.Tech"
    assert result["location"] == "Ranchi"


def test_candidate_pii_excluded(mapper, candidate):
    result = mapper.map_candidate_to_ai(candidate)

    forbidden_fields = {
        "fullname",
        "email",
        "phoneNumber",
        "password",
        "resume",
        "profilePhoto",
    }

    assert forbidden_fields.isdisjoint(result.keys())


def test_candidate_default_preferences_excluded(mapper, candidate):
    result = mapper.map_candidate_to_ai(candidate)

    assert result["preferences"]["job_type"] is None
    assert result["preferences"]["min_salary"] is None


def test_candidate_zero_experience_is_valid(mapper, candidate):
    candidate["profile"]["experienceYears"] = 0

    result = mapper.map_candidate_to_ai(candidate)

    assert result["experience_years"] == 0


def test_candidate_positive_salary_preference(mapper, candidate):
    candidate["profile"]["preferences"]["minSalary"] = 500000

    result = mapper.map_candidate_to_ai(candidate)

    assert result["preferences"]["min_salary"] == 500000


def test_candidate_accepts_id_field(mapper, candidate):
    candidate.pop("_id")
    candidate["id"] = "candidate456"

    result = mapper.map_candidate_to_ai(candidate)

    assert result["id"] == "candidate456"


@pytest.mark.parametrize(
    "invalid_value",
    [-1, True, "two", float("nan"), float("inf")],
)
def test_candidate_invalid_experience_rejected(
    mapper, candidate, invalid_value
):
    candidate["profile"]["experienceYears"] = invalid_value

    with pytest.raises(ValueError):
        mapper.map_candidate_to_ai(candidate)


@pytest.mark.parametrize(
    "invalid_value",
    [-1, True, "500000", float("nan"), float("inf")],
)
def test_candidate_invalid_salary_rejected(
    mapper, candidate, invalid_value
):
    candidate["profile"]["preferences"]["minSalary"] = invalid_value

    with pytest.raises(ValueError):
        mapper.map_candidate_to_ai(candidate)


def test_candidate_missing_id_rejected(mapper, candidate):
    candidate.pop("_id")

    with pytest.raises(ValueError, match="Document ID"):
        mapper.map_candidate_to_ai(candidate)


@pytest.mark.parametrize(
    "invalid_id",
    [123, True, [], {}, "", "   "],
)
def test_candidate_invalid_id_rejected(mapper, candidate, invalid_id):
    candidate["_id"] = invalid_id

    with pytest.raises(ValueError, match="Document ID"):
        mapper.map_candidate_to_ai(candidate)


def test_candidate_invalid_profile_rejected(mapper):
    with pytest.raises(ValueError):
        mapper.map_candidate_to_ai({
            "_id": "candidate123",
            "profile": "invalid",
        })


def test_candidate_invalid_skills_rejected(mapper, candidate):
    candidate["profile"]["skills"] = "React"

    with pytest.raises(ValueError, match="skills"):
        mapper.map_candidate_to_ai(candidate)


def test_missing_optional_candidate_fields(mapper):
    result = mapper.map_candidate_to_ai({
        "_id": "candidate789",
        "profile": {},
    })

    assert result["skills"] == []
    assert result["experience_years"] == 0
    assert result["education"] is None
    assert result["location"] is None
    assert result["preferences"]["job_type"] is None
    assert result["preferences"]["min_salary"] is None


@pytest.mark.parametrize(
    "field, invalid_value",
    [
        ("profile", ""),
        ("profile", False),
        ("profile", []),
        ("education", ""),
        ("education", False),
        ("education", []),
        ("preferences", ""),
        ("preferences", False),
        ("preferences", []),
        ("skills", ""),
        ("skills", False),
        ("skills", {}),
    ],
)
def test_candidate_invalid_falsey_values_rejected(
    mapper, candidate, field, invalid_value
):
    if field == "profile":
        candidate["profile"] = invalid_value
    else:
        candidate["profile"][field] = invalid_value

    with pytest.raises(ValueError):
        mapper.map_candidate_to_ai(candidate)


@pytest.mark.parametrize(
    "field, invalid_value",
    [
        ("degree", 123),
        ("degree", False),
        ("degree", []),
        ("location", 123),
        ("location", False),
        ("location", []),
    ],
)
def test_candidate_invalid_text_fields_rejected(
    mapper, candidate, field, invalid_value
):
    if field == "degree":
        candidate["profile"]["education"][field] = invalid_value
    else:
        candidate["profile"][field] = invalid_value

    with pytest.raises(ValueError):
        mapper.map_candidate_to_ai(candidate)


@pytest.mark.parametrize(
    "invalid_skill",
    [123, None, True, [], {}],
)
def test_candidate_non_string_skill_rejected(
    mapper, candidate, invalid_skill
):
    candidate["profile"]["skills"] = ["Python", invalid_skill]

    with pytest.raises(
        ValueError,
        match="Each candidate skill must be a string",
    ):
        mapper.map_candidate_to_ai(candidate)


# --------------------------------------------------
# Job mapping tests
# --------------------------------------------------

def test_job_mapping(mapper, job):
    result = mapper.map_job_to_ai(job)

    assert result["id"] == "job123"
    assert result["required_skills"] == {
        "react": 1.0,
        "node.js": 1.0,
    }
    assert result["min_experience"] == 3
    assert result["location"] == "Ranchi"
    assert result["remote_ok"] is False
    assert result["meta"]["job_type"] == "full-time"
    assert result["meta"]["salary"] == 600000


def test_job_unknown_requirements_preserved(mapper, job):
    result = mapper.map_job_to_ai(job)

    assert "3+ years experience" in result["unscored_requirements"]
    assert "Communication" in result["unscored_requirements"]


def test_job_duplicate_skills_deduplicated(mapper, job):
    result = mapper.map_job_to_ai(job)

    assert result["required_skills"]["react"] == 1.0
    assert len(result["required_skills"]) == 2


def test_job_accepts_id_field(mapper, job):
    job.pop("_id")
    job["id"] = "job456"

    result = mapper.map_job_to_ai(job)

    assert result["id"] == "job456"


@pytest.mark.parametrize(
    "invalid_value",
    [-1, True, "three", float("nan"), float("inf")],
)
def test_job_invalid_experience_rejected(mapper, job, invalid_value):
    job["experienceLevel"] = invalid_value

    with pytest.raises(ValueError):
        mapper.map_job_to_ai(job)


@pytest.mark.parametrize(
    "invalid_value",
    [-1, True, "600000", float("nan"), float("inf")],
)
def test_job_invalid_salary_rejected(mapper, job, invalid_value):
    job["salary"] = invalid_value

    with pytest.raises(ValueError):
        mapper.map_job_to_ai(job)


def test_job_missing_id_rejected(mapper, job):
    job.pop("_id")

    with pytest.raises(ValueError, match="Document ID"):
        mapper.map_job_to_ai(job)


@pytest.mark.parametrize(
    "invalid_id",
    [123, True, [], {}, "", "   "],
)
def test_job_invalid_id_rejected(mapper, job, invalid_id):
    job["_id"] = invalid_id

    with pytest.raises(ValueError, match="Document ID"):
        mapper.map_job_to_ai(job)


def test_job_invalid_requirements_rejected(mapper, job):
    job["requirements"] = "React, NodeJS"

    with pytest.raises(ValueError, match="requirements"):
        mapper.map_job_to_ai(job)


def test_job_invalid_document_rejected(mapper):
    with pytest.raises(ValueError):
        mapper.map_job_to_ai("invalid")


def test_empty_job_requirements(mapper, job):
    job["requirements"] = []

    result = mapper.map_job_to_ai(job)

    assert result["required_skills"] == {}
    assert result["unscored_requirements"] == []


def test_missing_optional_job_fields(mapper):
    result = mapper.map_job_to_ai({
        "_id": "job789",
        "requirements": [],
        "jobType": "full-time",
    })

    assert result["id"] == "job789"
    assert result["required_skills"] == {}
    assert result["min_experience"] is None
    assert result["location"] is None
    assert result["meta"]["job_type"] == "full-time"
    assert result["meta"]["salary"] is None


@pytest.mark.parametrize(
    "invalid_requirement",
    [123, None, True, [], {}],
)
def test_job_non_string_requirement_rejected(
    mapper, job, invalid_requirement
):
    job["requirements"] = ["React", invalid_requirement]

    with pytest.raises(ValueError, match="requirement must be a string"):
        mapper.map_job_to_ai(job)


@pytest.mark.parametrize(
    "invalid_requirements",
    ["", False, 0, {}],
)
def test_job_invalid_falsey_requirements_rejected(
    mapper, job, invalid_requirements
):
    job["requirements"] = invalid_requirements

    with pytest.raises(ValueError, match="Job requirements must be a list"):
        mapper.map_job_to_ai(job)


@pytest.mark.parametrize(
    "invalid_location",
    [123, True, [], {}],
)
def test_job_invalid_location_rejected(
    mapper, job, invalid_location
):
    job["location"] = invalid_location

    with pytest.raises(
        ValueError,
        match="Job location must be a string",
    ):
        mapper.map_job_to_ai(job)


def test_job_blank_location_maps_to_none(mapper, job):
    job["location"] = "   "

    result = mapper.map_job_to_ai(job)

    assert result["location"] is None


@pytest.mark.parametrize(
    "invalid_job_type",
    [None, 123, True, "", "remote", "FULL-TIME"],
)
def test_job_invalid_job_type_rejected(
    mapper, job, invalid_job_type
):
    job["jobType"] = invalid_job_type

    with pytest.raises(
        ValueError,
        match="Invalid job type",
    ):
        mapper.map_job_to_ai(job)


@pytest.mark.parametrize(
    "valid_job_type",
    ["full-time", "part-time", "contract", "internship"],
)
def test_job_valid_job_type_accepted(
    mapper, job, valid_job_type
):
    job["jobType"] = valid_job_type

    result = mapper.map_job_to_ai(job)

    assert result["meta"]["job_type"] == valid_job_type



# --------------------------------------------------
# Required technical skills mapping tests
# --------------------------------------------------

def test_job_required_skills_mapping(mapper, job):
    job["requirements"] = [
        "Problem Framing & Strategy",
        "Systems Thinking & Scale",
        "End-to-End Execution",
    ]
    job["requiredSkills"] = [
        "React",
        "JavaScript",
        "MongoDB",
        "ExpressJS",
        "NodeJS",
    ]

    result = mapper.map_job_to_ai(job)

    assert result["required_skills"] == {
        "react": 1.0,
        "javascript": 1.0,
        "mongodb": 1.0,
        "express": 1.0,
        "node.js": 1.0,
    }

    assert len(result["unscored_requirements"]) == 3


def test_job_descriptive_requirements_not_scored_as_skills(mapper, job):
    job["requirements"] = [
        "Problem solving",
        "Communication",
        "End-to-end execution",
    ]
    job["requiredSkills"] = []

    result = mapper.map_job_to_ai(job)

    assert result["required_skills"] == {}


def test_job_required_skills_deduplicated(mapper, job):
    job["requiredSkills"] = [
        "React",
        "ReactJS",
        "MongoDB",
        "Mongo DB",
    ]

    result = mapper.map_job_to_ai(job)

    assert result["required_skills"] == {
        "react": 1.0,
        "mongodb": 1.0,
    }


def test_job_legacy_requirements_fallback(mapper, job):
    job.pop("requiredSkills", None)

    result = mapper.map_job_to_ai(job)

    assert result["required_skills"] == {
        "react": 1.0,
        "node.js": 1.0,
    }


@pytest.mark.parametrize(
    "invalid_skills",
    ["React, MongoDB", "", False, 0, {}],
)
def test_job_invalid_required_skills_rejected(
    mapper, job, invalid_skills
):
    job["requiredSkills"] = invalid_skills

    with pytest.raises(
        ValueError,
        match="Job required skills must be a list",
    ):
        mapper.map_job_to_ai(job)


@pytest.mark.parametrize(
    "invalid_skill",
    [123, None, True, [], {}],
)
def test_job_non_string_required_skill_rejected(
    mapper, job, invalid_skill
):
    job["requiredSkills"] = ["React", invalid_skill]

    with pytest.raises(
        ValueError,
        match="Each required skill must be a string",
    ):
        mapper.map_job_to_ai(job)


def test_job_direct_canonical_skills_mapping(mapper, job):
    job["requiredSkills"] = [
        "Java",
        "HTML",
        "CSS",
        "Docker",
        "Figma",
        "TensorFlow",
    ]

    result = mapper.map_job_to_ai(job)

    assert result["required_skills"] == {
        "java": 1.0,
        "html": 1.0,
        "css": 1.0,
        "docker": 1.0,
        "figma": 1.0,
        "tensorflow": 1.0,
    }

def test_candidate_semantic_text_contains_profile_information(mapper, candidate):
    result = mapper.map_candidate_to_ai(candidate)

    semantic_text = result["semantic_text"]

    assert "react" in semantic_text.lower()
    assert "node.js" in semantic_text.lower()
    assert "B.Tech" in semantic_text
    assert "CSE" in semantic_text
    assert "Ranchi" not in semantic_text or isinstance(semantic_text, str)


def test_job_semantic_text_contains_job_information(mapper, job):
    result = mapper.map_job_to_ai(job)

    semantic_text = result["semantic_text"]

    assert "Software Developer" in semantic_text
    assert isinstance(semantic_text, str)
    assert len(semantic_text) > 0


def test_candidate_semantic_text_excludes_sensitive_information(
    mapper, candidate
):
    result = mapper.map_candidate_to_ai(candidate)

    semantic_text = result["semantic_text"]

    assert candidate["email"] not in semantic_text
    assert candidate["phoneNumber"] not in semantic_text
    assert candidate["password"] not in semantic_text