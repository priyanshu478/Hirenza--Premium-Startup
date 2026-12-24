from core.normalizer import SkillNormalizer

EDU_LEVELS = {"high school": 1, "diploma": 2, "bachelors": 3, "masters": 4, "phd": 5}

class ExplainableMatcher:
    def __init__(self, weights=None, use_ml_normalizer=False):
        self.normalizer = SkillNormalizer(use_ml_fallback=use_ml_normalizer)
        self.weights = weights or {
            "skill": 0.50,
            "exp": 0.20,
            "edu": 0.15,
            "loc": 0.10,
            "pref": 0.05
        }

    def compute_skill_score(self, cand_skills: set[str], req_skills: dict[str, float]):
        """
        req_skills: dict of {raw_skill_name: importance_weight}
        """
        norm_req = {self.normalizer.normalize_skill(k): v for k, v in req_skills.items()}
        total_weight = sum(norm_req.values())
        if total_weight == 0:
            return 100.0, [], []

        matched = [s for s in norm_req if s in cand_skills]
        missing = [s for s in norm_req if s not in cand_skills]
        
        matched_weight = sum(norm_req[s] for s in matched)
        score = 100.0 * (matched_weight / total_weight)
        return round(score, 2), matched, missing

    def compute_exp_score(self, cand_exp: float, min_exp: float) -> float:
        if min_exp <= 0:
            return 100.0
        if cand_exp >= min_exp:
            return 100.0
        return round(100.0 * (cand_exp / min_exp), 2)

    def compute_edu_score(self, cand_edu: str, req_edu: str) -> float:
        c_val = EDU_LEVELS.get(cand_edu.lower(), 0)
        r_val = EDU_LEVELS.get(req_edu.lower(), 0)
        if r_val == 0 or c_val >= r_val:
            return 100.0
        return round(100.0 * (c_val / r_val), 2)

    def compute_loc_score(self, cand_loc: str, job_loc: str, remote_ok: bool) -> float:
        if remote_ok or cand_loc.lower() == job_loc.lower():
            return 100.0
        return 0.0

    def compute_pref_score(self, cand_prefs: dict, job_meta: dict) -> float:
        # Example: job type (full-time/intern) and salary expectation alignment
        matches = 0
        total = 2
        if cand_prefs.get("job_type", "").lower() == job_meta.get("job_type", "").lower():
            matches += 1
        if job_meta.get("salary", 0) >= cand_prefs.get("min_salary", 0):
            matches += 1
        return round(100.0 * (matches / total), 2)

    def score_pair(self, candidate: dict, job: dict) -> dict:
        cand_skills = self.normalizer.normalize_list(candidate["skills"])
        
        s_skill, matched, missing = self.compute_skill_score(cand_skills, job["required_skills"])
        s_exp = self.compute_exp_score(candidate["experience_years"], job["min_experience"])
        s_edu = self.compute_edu_score(candidate["education"], job["min_education"])
        s_loc = self.compute_loc_score(candidate["location"], job["location"], job.get("remote_ok", False))
        s_pref = self.compute_pref_score(candidate.get("preferences", {}), job.get("meta", {}))

        # Final weighted compatibility score
        total_score = (
            self.weights["skill"] * s_skill +
            self.weights["exp"] * s_exp +
            self.weights["edu"] * s_edu +
            self.weights["loc"] * s_loc +
            self.weights["pref"] * s_pref
        )

        # Build human-readable explanation
        reasons = [
            f"Matched {len(matched)}/{len(matched) + len(missing)} required skills ({s_skill}%).",
            f"Experience: {candidate['experience_years']} yrs vs {job['min_experience']} yrs required ({s_exp}%).",
            f"Education: {candidate['education']} vs {job['min_education']} required ({s_edu}%)."
        ]
        if missing:
            reasons.append(f"Skill gaps to address: {', '.join(missing)}.")

        return {
            #Isse recruiter ko sirf score nahi, balki score ke peeche ka reason bhi milega.
            "candidate_id": candidate["id"],
            "job_id": job["id"],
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

    def rank_candidates_for_job(self, candidates: list[dict], job: dict) -> list[dict]:
        results = [self.score_pair(c, job) for c in candidates]
        return sorted(results, key=lambda x: x["total_score"], reverse=True)