
import math
from core.normalizer import SkillNormalizer, CANONICAL_SKILLS


class MongoAIMapper:
    """
    Converts MongoDB candidate and job documents
    into sanitized payloads expected by the AI matcher.
    """

    def __init__(self):
        self.normalizer = SkillNormalizer(use_ml_fallback=False)

    @staticmethod
    def _get_id(document: dict) -> str:
        raw_id = document.get("_id")

        if raw_id is None:
            raw_id = document.get("id")

        if not isinstance(raw_id, str):
            raise ValueError("Document ID must be a string.")

        normalized_id = raw_id.strip()

        if not normalized_id:
            raise ValueError("Document ID is required.")

        return normalized_id

    @staticmethod
    def _clean_optional_text(value, field_name):
        if value is None:
            return ""

        if not isinstance(value, str):
            raise ValueError(f"{field_name} must be a string.")

        return value.strip()

    def map_candidate_to_ai(self, candidate: dict) -> dict:
        if not isinstance(candidate, dict):
            raise ValueError("Candidate must be a dictionary.")

        profile = candidate.get("profile", {})

        if profile is None:
            profile = {}

        if not isinstance(profile, dict):
            raise ValueError("Candidate profile must be a dictionary.")

        education = profile.get("education", {})
        preferences = profile.get("preferences", {})
        skills = profile.get("skills", [])

        if education is None:
            education = {}

        if preferences is None:
            preferences = {}

        if not isinstance(education, dict):
            raise ValueError("Education must be a dictionary.")

        if not isinstance(preferences, dict):
            raise ValueError("Preferences must be a dictionary.")

        if not isinstance(skills, list):
            raise ValueError("Candidate skills must be a list.")

        for skill in skills:
            if not isinstance(skill, str):
                raise ValueError("Each candidate skill must be a string.")

        experience_years = profile.get("experienceYears", 0)

        if experience_years is not None:
            if (
                isinstance(experience_years, bool)
                or not isinstance(experience_years, (int, float))
                or not math.isfinite(experience_years)
                or experience_years < 0
            ):
                raise ValueError(
                    "Experience years must be finite and non-negative."
                )

        min_salary = preferences.get("minSalary", 0)

        if (
            isinstance(min_salary, bool)
            or not isinstance(min_salary, (int, float))
            or not math.isfinite(min_salary)
            or min_salary < 0
        ):
            raise ValueError(
                "Minimum salary must be a finite non-negative number."
            )

        if min_salary == 0:
            min_salary = None

        degree = education.get("degree")

        if degree is not None and not isinstance(degree, str):
            raise ValueError("Education degree must be a string.")

        degree = degree.strip() or None if degree is not None else None

        branch = self._clean_optional_text(
            education.get("branch"),
            "Education branch"
        )

        bio = self._clean_optional_text(
            profile.get("bio"),
            "Candidate bio"
        )

        normalized_skills = sorted(
            self.normalizer.normalize_list(skills)
        )

        location = profile.get("location")

        if location is not None and not isinstance(location, str):
            raise ValueError("Candidate location must be a string.")

        location = location.strip() or None if location is not None else None

        # Current UI defaults jobType to full-time.
        # Do not assume this is an explicitly selected preference.
        job_type = None

        candidate_semantic_parts = [
            f"Profile: {bio}" if bio else "",
            f"Skills: {', '.join(normalized_skills)}"
            if normalized_skills else "",
            f"Education: {degree}" if degree else "",
            f"Location: {location}" if location else "",
            f"Branch: {branch}" if branch else "",
            f"Experience: {experience_years} years"
            if experience_years is not None else "",
        ]

        semantic_text = " ".join(
            part for part in candidate_semantic_parts if part
        )

        return {
            "id": self._get_id(candidate),
            "skills": normalized_skills,
            "experience_years": experience_years,
            "education": degree,
            "location": location,
            "preferences": {
                "job_type": job_type,
                "min_salary": min_salary,
            },
            "semantic_text": semantic_text,
        }

    def map_job_to_ai(self, job: dict) -> dict:
        if not isinstance(job, dict):
            raise ValueError("Job must be a dictionary.")

        requirements = job.get("requirements", [])

        if requirements is None:
            requirements = []

        if not isinstance(requirements, list):
            raise ValueError("Job requirements must be a list.")

        for requirement in requirements:
            if not isinstance(requirement, str):
                raise ValueError("Each job requirement must be a string.")

        # Prefer the dedicated technical skills field.
        # Fall back to requirements only for legacy jobs
        # where requiredSkills was never stored.
        if "requiredSkills" in job:
            skills_input = job.get("requiredSkills")
        elif "required_skills" in job:
            skills_input = job.get("required_skills")
        else:
            skills_input = requirements

        if skills_input is None:
            skills_input = []

        if not isinstance(skills_input, list):
            raise ValueError("Job required skills must be a list.")

        required_skills = {}
        semantic_skills = []

        for skill in skills_input:
            if not isinstance(skill, str):
                raise ValueError("Each required skill must be a string.")

            cleaned = skill.strip()

            if not cleaned:
                continue

            semantic_skills.append(cleaned)

            normalized = self.normalizer.normalize_skill(cleaned)

            # Score only recognized canonical skills.
            if normalized in CANONICAL_SKILLS:
                required_skills[normalized] = 1.0

        # Descriptive requirements are not treated as technical skills.
        unscored_requirements = [
            requirement.strip()
            for requirement in requirements
            if requirement.strip()
        ]

        title = self._clean_optional_text(
            job.get("title"),
            "Job title"
        )

        description = self._clean_optional_text(
            job.get("description"),
            "Job description"
        )

        semantic_job_parts = [
            f"Job Title: {title}" if title else "",
            f"Description: {description}" if description else "",
            (
                f"Requirements: {' '.join(unscored_requirements)}"
                if unscored_requirements else ""
            ),
            (
                f"Required Skills: {', '.join(semantic_skills)}"
                if semantic_skills else ""
            ),
        ]

        semantic_text = " ".join(
            part for part in semantic_job_parts if part
        )

        min_education = job.get("minEducation")

        if min_education is not None:
            if not isinstance(min_education, str):
                raise ValueError("Minimum education must be a string.")

            min_education = min_education.strip().lower() or None

            valid_education_levels = {
                "high school",
                "diploma",
                "bachelors",
                "masters",
                "phd",
            }

            if (
                min_education is not None
                and min_education not in valid_education_levels
            ):
                raise ValueError("Invalid minimum education level.")

        experience = job.get("experienceLevel")

        if experience is not None:
            if (
                isinstance(experience, bool)
                or not isinstance(experience, (int, float))
                or not math.isfinite(experience)
                or experience < 0
            ):
                raise ValueError(
                    "Job experience must be finite and non-negative."
                )

        salary = job.get("salary")

        if salary is not None:
            if (
                isinstance(salary, bool)
                or not isinstance(salary, (int, float))
                or not math.isfinite(salary)
                or salary < 0
            ):
                raise ValueError(
                    "Job salary must be finite and non-negative."
                )

        location = job.get("location")

        if location is not None and not isinstance(location, str):
            raise ValueError("Job location must be a string.")

        if isinstance(location, str):
            location = location.strip() or None

        job_type = job.get("jobType")

        valid_job_types = {
            "full-time",
            "part-time",
            "contract",
            "internship",
        }

        if not isinstance(job_type, str) or job_type not in valid_job_types:
            raise ValueError("Invalid job type.")

        return {
            "id": self._get_id(job),
            "required_skills": required_skills,
            "min_experience": experience,
            "min_education": min_education,
            "location": location,
            "remote_ok": False,
            "meta": {
                "job_type": job_type,
                "salary": salary,
            },
            "unscored_requirements": unscored_requirements,
            "semantic_text": semantic_text,
        }
