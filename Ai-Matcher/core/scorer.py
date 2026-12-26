import math
from core.normalizer import SkillNormalizer


# Education hierarchy
EDU_LEVELS = {
    "high school": 1,
    "diploma": 2,
    "bachelors": 3,
    "masters": 4,
    "phd": 5
}


# Education aliases mapped to canonical levels
EDU_ALIASES = {
    "10th": "high school",
    "12th": "high school",
    "intermediate": "high school",
    "high school": "high school",

    "diploma": "diploma",
    "polytechnic": "diploma",

    "b.tech": "bachelors",
    "btech": "bachelors",
    "b.e.": "bachelors",
    "be": "bachelors",
    "bachelor": "bachelors",
    "bachelors": "bachelors",
    "b.sc": "bachelors",
    "bsc": "bachelors",
    "bca": "bachelors",
    "b.a.": "bachelors",
    "ba": "bachelors",
    "bba": "bachelors",

    "m.tech": "masters",
    "mtech": "masters",
    "m.e.": "masters",
    "me": "masters",
    "m.sc": "masters",
    "msc": "masters",
    "mba": "masters",
    "master": "masters",
    "masters": "masters",

    "phd": "phd",
    "ph.d": "phd",
    "doctorate": "phd"
}


DEFAULT_WEIGHTS = {
    "skill": 0.50,
    "exp": 0.20,
    "edu": 0.15,
    "loc": 0.10,
    "pref": 0.05
}


class ExplainableMatcher:

    def __init__(self, weights=None, use_ml_normalizer=False):
        self.normalizer = SkillNormalizer(
            use_ml_fallback=use_ml_normalizer
        )

        self.weights = self._validate_weights(weights)

    # --------------------------------------------------
    # WEIGHT VALIDATION
    # --------------------------------------------------

    def _validate_weights(self, weights):
        if weights is None:
            return DEFAULT_WEIGHTS.copy()

        if not isinstance(weights, dict):
            raise ValueError("Weights must be a dictionary.")

        if set(weights.keys()) != set(DEFAULT_WEIGHTS.keys()):
            raise ValueError(
                f"Weights must contain exactly: {list(DEFAULT_WEIGHTS.keys())}"
            )

        validated = {}

        for key, value in weights.items():
            if (
                isinstance(value, bool)
                or not isinstance(value, (int, float))
                or not math.isfinite(value)
                or value < 0
            ):
                raise ValueError(
                    f"Weight '{key}' must be a non-negative number."
                )

            validated[key] = float(value)

        total = sum(validated.values())

        if total <= 0:
            raise ValueError("Total weight must be greater than zero.")

        # Normalize weights so their sum is always 1.
        return {
            key: value / total
            for key, value in validated.items()
        }

    # --------------------------------------------------
    # EDUCATION NORMALIZATION
    # --------------------------------------------------

    @staticmethod
    def normalize_education(education):
        if not isinstance(education, str):
            return None

        cleaned = education.strip().lower()

        return EDU_ALIASES.get(cleaned)

    # --------------------------------------------------
    # SKILL MATCHING
    # --------------------------------------------------


    def compute_skill_score(
        self,
        cand_skills: set[str],
        req_skills: dict[str, float]
    ):
        if not isinstance(req_skills, dict):
            raise ValueError("Required skills must be a dictionary.")

        normalized_requirements = {}

        # Validate and merge weights for duplicate normalized skills.
        for raw_skill, weight in req_skills.items():

            if (
                isinstance(weight, bool)
                or not isinstance(weight, (int, float))
                or not math.isfinite(weight)
                or weight < 0
            ):
                raise ValueError(
                    f"Invalid importance weight for skill: {raw_skill}"
                )

            skill = self.normalizer.normalize_skill(raw_skill)

            if not skill:
                continue

            normalized_requirements[skill] = (
                normalized_requirements.get(skill, 0.0)
                + float(weight)
            )

            # Duplicate weights can also overflow.
            if not math.isfinite(normalized_requirements[skill]):
                raise ValueError(
                    f"Combined importance weight is invalid for skill: {skill}"
                )

        # No valid required skills: exclude skill scoring.
        if not normalized_requirements:
            return None, [], []

        total_weight = sum(normalized_requirements.values())

        if not math.isfinite(total_weight):
            raise ValueError("Total skill importance weight must be finite.")

        if total_weight == 0:
            return 0.0, [], []

        normalized_candidate_skills = self.normalizer.normalize_list(
            list(cand_skills)
        )

        matched = [
            skill
            for skill in normalized_requirements
            if skill in normalized_candidate_skills
        ]

        missing = [
            skill
            for skill in normalized_requirements
            if skill not in normalized_candidate_skills
        ]

        matched_weight = sum(
            normalized_requirements[skill]
            for skill in matched
        )

        score = 100.0 * matched_weight / total_weight

        return round(score, 2), matched, missing


    # --------------------------------------------------
    # EXPERIENCE MATCHING
    # --------------------------------------------------


    def compute_exp_score(
        self,
        cand_exp: float,
        min_exp: float
    ) -> float | None:

        # Missing experience data: exclude this factor.
        if cand_exp is None or min_exp is None:
            return None

        def validate_experience(value, field_name):
            if (
                isinstance(value, bool)
                or not isinstance(value, (int, float))
                or not math.isfinite(value)
                or value < 0
            ):
                raise ValueError(
                    f"{field_name} must be a finite, non-negative number."
                )

            return float(value)

        cand_exp = validate_experience(
            cand_exp, "Candidate experience"
        )

        min_exp = validate_experience(
            min_exp, "Minimum required experience"
        )

        # No experience required.
        if min_exp == 0:
            return 100.0

        # Candidate meets or exceeds the requirement.
        if cand_exp >= min_exp:
            return 100.0

        # Proportional experience score.
        return round(
            100.0 * cand_exp / min_exp,
            2
        )


    # --------------------------------------------------
    # EDUCATION MATCHING
    # --------------------------------------------------


    def compute_edu_score(
        self,
        cand_edu: str,
        req_edu: str
    ) -> float | None:

        # No education requirement: exclude this factor.
        if req_edu is None or req_edu == "":
            return 100.0

        required_level = self.normalize_education(req_edu)

        if required_level is None:
            raise ValueError("Invalid required education level.")

        # Missing candidate education: exclude this factor.
        if cand_edu is None or cand_edu == "":
            return None

        candidate_level = self.normalize_education(cand_edu)

        if candidate_level is None:
            raise ValueError("Invalid candidate education level.")

        candidate_value = EDU_LEVELS[candidate_level]
        required_value = EDU_LEVELS[required_level]

        if candidate_value >= required_value:
            return 100.0

        return round(
            100.0 * candidate_value / required_value,
            2
        )


    # --------------------------------------------------
    # LOCATION MATCHING
    # --------------------------------------------------

    def compute_loc_score(
        self,
        cand_loc: str,
        job_loc: str,
        remote_ok: bool
    ) -> float | None:

        # Remote jobs do not require location matching.
        if remote_ok:
            return 100.0

        # Missing location data: exclude this factor.
        if cand_loc is None or job_loc is None:
            return None

        candidate_location = str(cand_loc).strip().lower()
        job_location = str(job_loc).strip().lower()

        if not candidate_location or not job_location:
            return None

        return (
            100.0
            if candidate_location == job_location
            else 0.0
        )
    # --------------------------------------------------
    # PREFERENCE MATCHING
    # --------------------------------------------------

    def compute_pref_score(
        self,
        cand_prefs: dict,
        job_meta: dict
    ) -> float | None:

        if cand_prefs is None:
            cand_prefs = {}

        if job_meta is None:
            job_meta = {}

        if not isinstance(cand_prefs, dict) or not isinstance(job_meta, dict):
            raise ValueError("Preferences and job metadata must be dictionaries.")

        scores = []

        # Job type compatibility
        candidate_job_type = cand_prefs.get("job_type")
        job_type = job_meta.get("job_type")

        if candidate_job_type is not None and candidate_job_type != "":
            if not isinstance(candidate_job_type, str):
                raise ValueError("Candidate job type must be a string.")

        if job_type is not None and job_type != "":
            if not isinstance(job_type, str):
                raise ValueError("Job type must be a string.")

        candidate_job_type = (
            candidate_job_type.strip().lower()
            if candidate_job_type else ""
        )

        job_type = (
            job_type.strip().lower()
            if job_type else ""
        )

        if candidate_job_type and job_type:
            scores.append(
                100.0 if candidate_job_type == job_type else 0.0
            )

        # Salary compatibility
        minimum_salary = cand_prefs.get("min_salary")
        offered_salary = job_meta.get("salary")

        if minimum_salary not in (None, ""):
            if (
                isinstance(minimum_salary, bool)
                or not isinstance(minimum_salary, (int, float))
                or not math.isfinite(minimum_salary)
                or minimum_salary < 0
            ):
                raise ValueError("Minimum salary must be a finite, non-negative number.")

        if offered_salary not in (None, ""):
            if (
                isinstance(offered_salary, bool)
                or not isinstance(offered_salary, (int, float))
                or not math.isfinite(offered_salary)
                or offered_salary < 0
            ):
                raise ValueError("Offered salary must be a finite, non-negative number.")

        # Zero means no minimum salary preference.
        if minimum_salary is not None and minimum_salary != "" and minimum_salary > 0:
            if offered_salary is not None and offered_salary != "":
                scores.append(
                    100.0 if offered_salary >= minimum_salary else 0.0
                )

        # No available preference information.
        if not scores:
            return None

        return round(sum(scores) / len(scores), 2)

    # --------------------------------------------------
    # COMPLETE CANDIDATE SCORING
    # --------------------------------------------------

    def score_pair(
        self,
        candidate: dict,
        job: dict
    ) -> dict:

        if not isinstance(candidate, dict) or not isinstance(job, dict):
            raise ValueError("Candidate and job must be dictionaries.")

        candidate_id = candidate.get("id")
        job_id = job.get("id")

        if (
            not isinstance(candidate_id, str)
            or not candidate_id.strip()
            or not isinstance(job_id, str)
            or not job_id.strip()
        ):
            raise ValueError("Candidate ID and Job ID must be non-empty strings.")

        #   Hum allow karenge:
        # - List of skills → valid
        # - Missing skills (None) → empty list
        # - Empty list → valid
        # - String/dictionary/integer → ValueError

        raw_candidate_skills = candidate.get("skills")

        if raw_candidate_skills is None:
            raw_candidate_skills = []

        if not isinstance(raw_candidate_skills, list):
            raise ValueError("Candidate skills must be a list.")

        cand_skills = self.normalizer.normalize_list(
            raw_candidate_skills
        )

        # required_skills = job.get("required_skills") or {}
        required_skills = job.get("required_skills")

        if required_skills is None:
            required_skills = {}

        if not isinstance(required_skills, dict):
            raise ValueError("Required skills must be a dictionary.")

        s_skill, matched, missing = self.compute_skill_score(
            cand_skills,
            required_skills
        )

        candidate_exp = candidate.get("experience_years")
        required_exp = job.get("min_experience")

        s_exp = self.compute_exp_score(
            candidate_exp,
            required_exp
        )

        candidate_edu = candidate.get("education")
        required_edu = job.get("min_education")

        s_edu = self.compute_edu_score(
            candidate_edu,
            required_edu
        )

        # s_loc = self.compute_loc_score(
        #     candidate.get("location") or "",
        #     job.get("location") or "",
        #     job.get("remote_ok", False)
        # )

        remote_ok = job.get("remote_ok", False)

        if not isinstance(remote_ok, bool):
            raise ValueError("Remote job flag must be a boolean.")

        s_loc = self.compute_loc_score(
            candidate.get("location") or "",
            job.get("location") or "",
            remote_ok
        )

        s_pref = self.compute_pref_score(
            candidate.get("preferences") or {},
            job.get("meta") or {}
        )

        # # Weighted compatibility score
        # total_score = (
        #     self.weights["skill"] * s_skill
        #     + self.weights["exp"] * s_exp
        #     + self.weights["edu"] * s_edu
        #     + self.weights["loc"] * s_loc
        #     + self.weights["pref"] * s_pref
        # )

        # Weighted compatibility score
        available_scores = {
            "skill": s_skill,
            "exp": s_exp,
            "edu": s_edu,
            "loc": s_loc,
            "pref": s_pref
        }

        active_weight = sum(
            self.weights[key]
            for key, score in available_scores.items()
            if score is not None
        )

        if active_weight <= 0:
            total_score = 0.0
        else:
            total_score = sum(
                self.weights[key] * score
                for key, score in available_scores.items()
                if score is not None
            ) / active_weight


        # Explainable scoring reasons
        education_explanation = (
            f"Education: {candidate_edu or 'Not provided'} vs "
            f"{required_edu or 'Not specified'} ({s_edu}%)."
            if s_edu is not None
            else "Education score excluded because education data or requirement is missing."
        )

        experience_explanation = (
            f"Experience: {candidate_exp} years vs "
            f"{required_exp} years required ({s_exp}%)."
            if s_exp is not None
            else "Experience score excluded because candidate experience or job requirement is missing."
        )

        preference_explanation = (
            f"Job preference compatibility: {s_pref}%."
            if s_pref is not None
            else "Job preference score excluded because preference data is missing."
        )
        skill_explanation = (
            f"Matched {len(matched)}/{len(matched) + len(missing)} "
            f"required skills ({s_skill}%)."
            if s_skill is not None
            else "Skill score excluded because no valid required skills were provided."
        )

        reasons = [
            skill_explanation,
            experience_explanation,

            education_explanation,

            f"Location compatibility: {s_loc}%.",

            preference_explanation
        ]

        if missing:
            reasons.append(
                f"Skill gaps to address: {', '.join(missing)}."
            )

        return {
            "candidate_id": candidate_id,
            "job_id": job_id,
            "total_score": round(total_score, 2),

            "breakdown": {
                "S_skill": s_skill,
                "S_exp": s_exp,
                "S_edu": s_edu,
                "S_loc": s_loc,
                "S_pref": s_pref
            },

            "matched_skills": matched,
            "missing_skills": missing,
            "explanations": reasons
        }
   # --------------------------------------------------
    # RANKING
    # --------------------------------------------------

    def rank_candidates_for_job(
        self,
        candidates: list[dict],
        job: dict
    ) -> list[dict]:

        if not isinstance(candidates, list):
            raise ValueError("Candidates must be a list.")

        results = [
            self.score_pair(candidate, job)
            for candidate in candidates
        ]

        return sorted(
            results,
            key=lambda result: result["total_score"],
            reverse=True
        )
