import math
from fastapi import FastAPI, HTTPException
from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator
)

from core.scorer import ExplainableMatcher
from core.mapper import MongoAIMapper
from core.hybrid_matcher import ExplainableHybridMatcher

matcher = ExplainableMatcher(use_ml_normalizer=False)
hybrid_matcher = ExplainableHybridMatcher()
mongo_mapper = MongoAIMapper()


app = FastAPI(
    title="Hirenza Explainable Matching API",
    description="AI-powered explainable candidate ranking service",
    version="1.0.0"
)



class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


# --------------------------------------------------
# CANDIDATE PREFERENCES
# --------------------------------------------------

class CandidatePreferences(StrictModel):
    job_type: str | None = Field(default=None, max_length=50)

    min_salary: float | None = Field(
        default=None,
        ge=0,
        allow_inf_nan=False
    )

    @field_validator("min_salary", mode="before")
    @classmethod
    def validate_min_salary(cls, value):
        if isinstance(value, bool):
            raise ValueError("Minimum salary must be a number.")
        return value


# --------------------------------------------------
# JOB METADATA
# --------------------------------------------------

class JobMeta(StrictModel):
    job_type: str | None = Field(default=None, max_length=50)

    salary: float | None = Field(
        default=None,
        ge=0,
        allow_inf_nan=False
    )

    @field_validator("salary", mode="before")
    @classmethod
    def validate_salary(cls, value):
        if isinstance(value, bool):
            raise ValueError("Salary must be a number.")
        return value


# --------------------------------------------------
# CANDIDATE REQUEST
# --------------------------------------------------

class CandidateRequest(StrictModel):
    id: str = Field(min_length=1, max_length=128)
    skills: list[str] = Field(default_factory=list, max_length=100)

    experience_years: float | None = Field(
        default=None,
        ge=0,
        allow_inf_nan=False
    )

    @field_validator("experience_years", mode="before")
    @classmethod
    def validate_experience_years(cls, value):
        if isinstance(value, bool):
            raise ValueError("Experience years must be a number.")
        return value

    education: str | None = Field(default=None, max_length=200)
    location: str | None = Field(default=None, max_length=200)

    preferences: CandidatePreferences = Field(
        default_factory=CandidatePreferences
    )

    @field_validator("id")
    @classmethod
    def validate_id(cls, value):
        if not value.strip():
            raise ValueError("Candidate ID cannot be blank.")
        return value.strip()


# --------------------------------------------------
# JOB REQUEST
# --------------------------------------------------

class JobRequest(StrictModel):
    id: str = Field(min_length=1, max_length=128)

    required_skills: dict[str, float] = Field(
        default_factory=dict
    )

    unscored_requirements: list[str] = Field(
        default_factory=list,
        max_length=100
    )
# Why? This rejects numbers, booleans, and other non-string values instead of silently converting them.
    @field_validator("unscored_requirements", mode="before")
    @classmethod
    def validate_unscored_requirements(cls, value):
        if not isinstance(value, list):
            raise ValueError("Unscored requirements must be a list.")

        if any(not isinstance(item, str) for item in value):
            raise ValueError("Every unscored requirement must be a string.")

        return value

    @field_validator("required_skills", mode="before")
    @classmethod
    def validate_required_skills(cls, value):
        if not isinstance(value, dict):
            raise ValueError("Required skills must be a dictionary.")

        for skill, weight in value.items():
            if not isinstance(skill, str) or not skill.strip():
                raise ValueError("Skill names must be non-empty strings.")

            if isinstance(weight, bool):
                raise ValueError("Skill weights must be numeric.")

            if not isinstance(weight, (int, float)):
                raise ValueError("Skill weights must be numeric.")

            if not math.isfinite(weight) or weight < 0:
                raise ValueError(
                    "Skill weights must be finite and non-negative."
                )

        return value

    min_experience: float | None = Field(
        default=None,
        ge=0,
        allow_inf_nan=False
    )

    @field_validator("min_experience", mode="before")
    @classmethod
    def validate_min_experience(cls, value):
        if isinstance(value, bool):
            raise ValueError("Minimum experience must be a number.")
        return value

    min_education: str | None = Field(
        default=None,
        max_length=200
    )

    location: str | None = Field(
        default=None,
        max_length=200
    )

    remote_ok: bool = Field(default=False, strict=True)

    meta: JobMeta = Field(default_factory=JobMeta)

    @field_validator("id")
    @classmethod
    def validate_id(cls, value):
        if not value.strip():
            raise ValueError("Job ID cannot be blank.")
        return value.strip()


# --------------------------------------------------
# RANK REQUEST
# --------------------------------------------------

class RankRequest(StrictModel):
    job: JobRequest

    candidates: list[CandidateRequest] = Field(
        default_factory=list,
        max_length=100
    )


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Hirenza AI Matcher"
    }


# --------------------------------------------------
# RANK CANDIDATES
# --------------------------------------------------

@app.post("/rank/candidates")
def rank_candidates(req: RankRequest):

    job = req.job.model_dump()

    candidates = [
        candidate.model_dump()
        for candidate in req.candidates
    ]

    if not candidates:
        return {
            "job_id": job["id"],
            "ranked_candidates": []
        }

    try:
        ranked = matcher.rank_candidates_for_job(
            candidates,
            job
        )

        return {
            "job_id": job["id"],
            "ranked_candidates": ranked
        }

    except (KeyError, TypeError, ValueError):
        raise HTTPException(
            status_code=422,
            detail="Unable to process matching request."
        )




# --------------------------------------------------
# MONGODB DOCUMENT RANKING
# --------------------------------------------------

class MongoEducation(StrictModel):
    degree: str | None = None
    branch: str | None = None


class MongoPreferences(StrictModel):
    minSalary: float | None = None


class MongoCandidateProfile(StrictModel):
    skills: list[str] = Field(default_factory=list)
    bio: str | None = None
    experienceYears: float = 0
    education: MongoEducation = Field(default_factory=MongoEducation)
    location: str | None = None
    preferences: MongoPreferences = Field(
        default_factory=MongoPreferences
    )


class MongoCandidate(StrictModel):
    id: str
    profile: MongoCandidateProfile = Field(
        default_factory=MongoCandidateProfile
    )


class MongoJob(StrictModel):
    id: str
    title: str | None = None
    description: str | None = None
    requirements: list[str] = Field(default_factory=list)
    requiredSkills: list[str] = Field(default_factory=list)
    minEducation: str | None = None
    experienceLevel: float | None = None
    salary: float | None = None
    location: str | None = None
    jobType: str


class MongoRankRequest(StrictModel):
    job: MongoJob
    candidates: list[MongoCandidate] = Field(max_length=100)
class MongoJobRecommendationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    candidate: MongoCandidate
    jobs: list[MongoJob] = Field(min_length=1, max_length=100)


@app.post("/rank/mongodb")
def rank_mongodb_candidates(req: MongoRankRequest):
    try:
        mapped_job = mongo_mapper.map_job_to_ai(
            req.job.model_dump()
        )

        mapped_candidates = [
            mongo_mapper.map_candidate_to_ai(candidate.model_dump())
            for candidate in req.candidates
        ]

        ranked = hybrid_matcher.rank_candidates_for_job(
            mapped_candidates,
            mapped_job
        )

        return {
            "job_id": mapped_job["id"],
            "ranked_candidates": ranked,
        }

    except (ValueError, TypeError, KeyError) as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc)
        ) from exc

@app.post("/recommend/mongodb")
def recommend_jobs_for_candidate(request: MongoJobRecommendationRequest):
    try:
        mapped_candidate = mongo_mapper.map_candidate_to_ai(
            request.candidate.model_dump()
        )

        recommendations = []

        for job in request.jobs:
            mapped_job = mongo_mapper.map_job_to_ai(
                job.model_dump()
            )

            result = hybrid_matcher.rank_candidates_for_job(
                [mapped_candidate],
                mapped_job
            )

            if result:
                recommendations.append(result[0])

        recommendations.sort(
            key=lambda item: item.get("total_score", 0),
            reverse=True
        )

        return {
            "candidate_id": mapped_candidate["id"],
            "recommendations": recommendations
        }

    except (ValueError, TypeError, KeyError) as error:
        raise HTTPException(status_code=422, detail=str(error))