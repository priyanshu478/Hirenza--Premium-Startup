
import math
from collections.abc import Mapping

from core.normalizer import SkillNormalizer


EDU_LEVELS = {
    "high school": 1,
    "diploma": 2,
    "bachelors": 3,
    "masters": 4,
    "phd": 5,
}

EDU_ALIASES = {
    "10th": "high school",
    "12th": "high school",
    "intermediate": "high school",
    "higher secondary": "high school",
    "high school": "high school",
    "diploma": "diploma",
    "bachelor": "bachelors",
    "bachelors": "bachelors",
    "b.tech": "bachelors",
    "btech": "bachelors",
    "b.e.": "bachelors",
    "be": "bachelors",
    "bca": "bachelors",
    "bsc": "bachelors",
    "b.sc": "bachelors",
    "master": "masters",
    "masters": "masters",
    "m.tech": "masters",
    "mtech": "masters",
    "m.e.": "masters",
    "mba": "masters",
    "mca": "masters",
    "msc": "masters",
    "m.sc": "masters",
    "phd": "phd",
    "doctorate": "phd",
}

DEFAULT_WEIGHTS = {
    "skill": 0.50,
    "exp": 0.20,
    "edu": 0.15,
    "loc": 0.10,
    "pref": 0.05,
}


class ExplainableMatcher:

    def __init__(self, weights=None, use_ml_normalizer=False):
        self.normalizer = SkillNormalizer(
            use_ml_fallback=use_ml_normalizer
        )

        self.weights = dict(
            weights if weights is not None else DEFAULT_WEIGHTS
        )

        required_keys = set(DEFAULT_WEIGHTS)

        if set(self.weights) != required_keys:
            raise ValueError(
                "Weights must contain exactly: "
                "skill, exp, edu, loc, pref."
            )

        for key, value in self.weights.items():
            if (
                isinstance(value, bool)
                or not isinstance(value, (int, float))
                or not math.isfinite(value)
                or value < 0
            ):
                raise ValueError(f"Invalid weight for {key}.")

        total = sum(self.weights.values())

        if not math.isfinite(total) or total <= 0:
            raise ValueError(
                "Total weights must be positive and finite."
            )

        self.weights = {
            key: value / total
            for key, value in self.weights.items()
        }

    # --------------------------------------------------
    # General validation
    # --------------------------------------------------

    @staticmethod
    def _validate_id(value, field_name):
        if not isinstance(value, str) or not value.strip():
            raise ValueError(
                f"{field_name} must be a non-empty string."
            )

        return value.strip()

    @staticmethod
    def _validate_number(value, field_name):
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

    # --------------------------------------------------
    # Skill normalization
    # --------------------------------------------------

    def _normalize_skill(self, skill):
        if not isinstance(skill, str) or not skill.strip():
            raise ValueError("Skills must be non-empty strings.")

        normalized = self.normalizer.normalize_skill(skill)

        if not isinstance(normalized, str) or not normalized.strip():
            raise ValueError(f"Invalid skill: {skill}")

        return normalized.strip().lower()

    # --------------------------------------------------
    # Skill scoring
    # --------------------------------------------------

    def compute_skill_score(self, candidate_skills, required_skills):

        if not isinstance(candidate_skills, (list, tuple, set)):
            raise ValueError(
                "Candidate skills must be a list, tuple or set."
            )

        if not isinstance(required_skills, Mapping):
            raise ValueError(
                "Required skills must be a dictionary."
            )

        normalized_candidates = {
            self._normalize_skill(skill)
            for skill in candidate_skills
        }

        if not required_skills:
            return None, [], []

        normalized_required = {}

        for skill, weight in required_skills.items():
            normalized_skill = self._normalize_skill(skill)

            weight = self._validate_number(
                weight,
                "Skill importance weight"
            )

            combined_weight = (
                normalized_required.get(normalized_skill, 0.0)
                + weight
            )

            if not math.isfinite(combined_weight):
                raise ValueError(
                    "Combined skill importance weight overflow."
                )

            normalized_required[normalized_skill] = combined_weight

        total_weight = sum(normalized_required.values())

        if not math.isfinite(total_weight):
            raise ValueError(
                "Total skill importance weight overflow."
            )

        if total_weight <= 0:
            raise ValueError(
                "Total skill importance weight must be positive."
            )

        matched = sorted(
            skill
            for skill in normalized_required
            if skill in normalized_candidates
        )

        missing = sorted(
            skill
            for skill in normalized_required
            if skill not in normalized_candidates
        )

        matched_weight = sum(
            normalized_required[skill]
            for skill in matched
        )

        score = round(
            100.0 * matched_weight / total_weight,
            2
        )

        return score, matched, missing

    # --------------------------------------------------
    # Experience scoring
    # --------------------------------------------------

    @classmethod
    def compute_exp_score(cls, cand_exp, min_exp):

        if cand_exp is None or min_exp is None:
            return None

        cand_exp = cls._validate_number(
            cand_exp,
            "Candidate experience"
        )

        min_exp = cls._validate_number(
            min_exp,
            "Minimum required experience"
        )

        if min_exp == 0:
            return 100.0

        if cand_exp >= min_exp:
            return 100.0

        return round(
            100.0 * cand_exp / min_exp,
            2
        )

    # --------------------------------------------------
    # Education scoring
    # --------------------------------------------------

    @staticmethod
    def normalize_education(education):

        if education is None:
            return None

        if not isinstance(education, str):
            raise ValueError("Education must be a string.")

        education = education.strip().lower()

        if not education:
            return None

        if education in EDU_ALIASES:
            return EDU_ALIASES[education]

        for alias, level in EDU_ALIASES.items():
            if alias in education:
                return level

        return None

    def compute_edu_score(self, cand_edu, req_edu):

        if req_edu is None or (
            isinstance(req_edu, str) and not req_edu.strip()
        ):
            return 100.0

        required_level = self.normalize_education(req_edu)

        if required_level is None:
            raise ValueError("Invalid required education level.")

        if cand_edu is None or (
            isinstance(cand_edu, str) and not cand_edu.strip()
        ):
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
    # Location scoring
    # --------------------------------------------------

    @staticmethod
    def compute_loc_score(cand_loc, job_loc, remote_ok):

        if not isinstance(remote_ok, bool):
            raise ValueError("remote_ok must be a boolean.")

        if remote_ok:
            return 100.0

        if cand_loc is None or job_loc is None:
            return None

        if not isinstance(cand_loc, str) or not isinstance(job_loc, str):
            raise ValueError("Locations must be strings.")

        candidate_location = cand_loc.strip().lower()
        job_location = job_loc.strip().lower()

        if not candidate_location or not job_location:
            return None

        return (
            100.0
            if candidate_location == job_location
            else 0.0
        )

    # --------------------------------------------------
    # Job preference scoring
    # --------------------------------------------------

    def compute_pref_score(
        self,
        candidate_preferences,
        job_preferences
    ):

        if not isinstance(candidate_preferences, Mapping):
            raise ValueError(
                "Candidate preferences must be a dictionary."
            )

        if not isinstance(job_preferences, Mapping):
            raise ValueError(
                "Job preferences must be a dictionary."
            )

        scores = []

        candidate_type = candidate_preferences.get("job_type")
        job_type = job_preferences.get("job_type")

        if candidate_type is not None:
            if (
                not isinstance(candidate_type, str)
                or not candidate_type.strip()
            ):
                raise ValueError("Invalid candidate job type.")

        if job_type is not None:
            if (
                not isinstance(job_type, str)
                or not job_type.strip()
            ):
                raise ValueError("Invalid job type.")

        if candidate_type is not None and job_type is not None:
            scores.append(
                100.0
                if candidate_type.strip().lower()
                == job_type.strip().lower()
                else 0.0
            )

        min_salary = candidate_preferences.get("min_salary")
        offered_salary = job_preferences.get("salary")

        if min_salary is not None:
            min_salary = self._validate_number(
                min_salary,
                "Minimum salary"
            )

        if offered_salary is not None:
            offered_salary = self._validate_number(
                offered_salary,
                "Offered salary"
            )

        if (
            min_salary is not None
            and min_salary > 0
            and offered_salary is not None
        ):
            scores.append(
                100.0
                if offered_salary >= min_salary
                else 0.0
            )

        if not scores:
            return None

        return round(sum(scores) / len(scores), 2)

    # --------------------------------------------------
    # Compatibility formatting
    # --------------------------------------------------

    @staticmethod
    def _format_compatibility(value):
        if value is None:
            return "Not evaluated"

        return f"{value:.1f}%"

    # --------------------------------------------------
    # Complete candidate-job scoring
    # --------------------------------------------------

    def score_pair(self, candidate, job):

        if not isinstance(candidate, Mapping):
            raise ValueError("Candidate must be a dictionary.")

        if not isinstance(job, Mapping):
            raise ValueError("Job must be a dictionary.")

        candidate_id = self._validate_id(
            candidate.get("id"),
            "Candidate ID"
        )

        job_id = self._validate_id(
            job.get("id"),
            "Job ID"
        )

        candidate_skills = candidate.get("skills", [])
        required_skills = job.get("required_skills", {})

        skill_score, matched_skills, missing_skills = (
            self.compute_skill_score(
                candidate_skills,
                required_skills
            )
        )


        candidate_exp = candidate.get("experience_years")

        if candidate_exp is None:
            candidate_exp = candidate.get("experience")

        min_exp = job.get("min_experience")

        if min_exp is None:
            min_exp = job.get("experienceLevel")

        # Missing job requirement means zero minimum experience.
        if min_exp is None:
            min_exp = 0

        if candidate_exp is None:
            experience_score = None
        else:
            experience_score = self.compute_exp_score(
                candidate_exp,
                min_exp
            )

        education_score = self.compute_edu_score(
            candidate.get("education"),
            job.get("min_education")
        )

        remote_ok = job.get("remote_ok", False)

        if not isinstance(remote_ok, bool):
            raise ValueError("remote_ok must be a boolean.")

        location_score = self.compute_loc_score(
            candidate.get("location"),
            job.get("location"),
            remote_ok
        )

        job_meta = job.get("meta", {})

        if not isinstance(job_meta, Mapping):
            raise ValueError("Job meta must be a dictionary.")

        job_preferences = {
            "job_type": job_meta.get(
                "job_type",
                job.get("job_type")
            ),
            "salary": job_meta.get(
                "salary",
                job.get("salary")
            ),
        }

        preference_score = self.compute_pref_score(
            candidate.get("preferences", {}),
            job_preferences
        )

        breakdown = {
            "S_skill": skill_score,
            "S_exp": experience_score,
            "S_edu": education_score,
            "S_loc": location_score,
            "S_pref": preference_score,
        }

        score_keys = {
            "S_skill": "skill",
            "S_exp": "exp",
            "S_edu": "edu",
            "S_loc": "loc",
            "S_pref": "pref",
        }

        active_scores = [
            (score_keys[key], value)
            for key, value in breakdown.items()
            if value is not None
        ]

        active_weight = sum(
            self.weights[key]
            for key, _ in active_scores
        )

        if active_weight <= 0:
            total_score = 0.0
        else:
            total_score = sum(
                self.weights[key] * value
                for key, value in active_scores
            ) / active_weight

        total_score = round(
            max(0.0, min(100.0, total_score)),
            2
        )

        # Only detailed insights are returned here.
        # Compatibility percentages are already available
        # in breakdown and should not be repeated in AI Insights.

        explanations = []

        if skill_score is None:
            explanations.append(
                "no valid required skills were provided; "
                "skill score was excluded."
            )
        else:
            explanations.append(
                f"Skill compatibility: {skill_score:.1f}%."
            )

        explanations.append(
            "Experience compatibility: "
            + self._format_compatibility(experience_score)
            + "."
        )

        explanations.append(
            "Education compatibility: "
            + self._format_compatibility(education_score)
            + "."
        )

        explanations.append(
            "Location compatibility: "
            + self._format_compatibility(location_score)
            + "."
        )

        explanations.append(
            "Preference compatibility: "
            + self._format_compatibility(preference_score)
            + "."
        )

        if matched_skills:
            explanations.append(
                "Matched skills: "
                + ", ".join(matched_skills)
                + "."
            )

        if missing_skills:
            explanations.append(
                "Missing skills: "
                + ", ".join(missing_skills)
                + "."
            )
        return {
            "candidate_id": candidate_id,
            "job_id": job_id,
            "total_score": total_score,
            "breakdown": breakdown,
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "explanations": explanations,
        }

    # --------------------------------------------------
    # Candidate ranking
    # --------------------------------------------------

    def rank_candidates_for_job(self, candidates, job):

        if not isinstance(candidates, (list, tuple)):
            raise ValueError(
                "Candidates must be a list or tuple."
            )

        if not isinstance(job, Mapping):
            raise ValueError("Job must be a dictionary.")

        self._validate_id(job.get("id"), "Job ID")

        ranked_candidates = []

        for candidate in candidates:
            result = self.score_pair(candidate, job)
            ranked_candidates.append(result)

        ranked_candidates.sort(
            key=lambda item: item["total_score"],
            reverse=True
        )

        return ranked_candidates
