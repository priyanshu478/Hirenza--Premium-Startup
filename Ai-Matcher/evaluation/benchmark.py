import time
import math
import numpy as np
from core.scorer import ExplainableMatcher
from core.normalizer import SkillNormalizer

# --- Evaluation Metrics ---
def precision_at_k(ranked_ids: list[str], relevance_map: dict[str, int], k: int = 5) -> float:
    top_k = ranked_ids[:k]
    relevant_count = sum(1 for cid in top_k if relevance_map.get(cid, 0) > 0)
    return round(relevant_count / k, 4)

def ndcg_at_k(ranked_ids: list[str], relevance_map: dict[str, int], k: int = 5) -> float:
    def dcg(rels):
        return sum(rel / math.log2(idx + 2) for idx, rel in enumerate(rels))
    
    actual_rels = [relevance_map.get(cid, 0) for cid in ranked_ids[:k]]
    ideal_rels = sorted(relevance_map.values(), reverse=True)[:k]
    
    ideal_dcg = dcg(ideal_rels)
    return round(dcg(actual_rels) / ideal_dcg, 4) if ideal_dcg > 0 else 0.0

# --- Baselines ---
def baseline_b1_exact_keyword(candidates: list[dict], job: dict) -> list[str]:
    req_raw = {s.lower() for s in job["required_skills"].keys()}
    scored = []
    for c in candidates:
        c_raw = {s.lower() for s in c["skills"]}
        overlap = len(req_raw.intersection(c_raw))
        scored.append((c["id"], overlap))
    scored.sort(key=lambda x: x[1], reverse=True)
    return [cid for cid, _ in scored]

def baseline_b2_unweighted_normalized(candidates: list[dict], job: dict) -> list[str]:
    norm = SkillNormalizer()
    req_norm = norm.normalize_list(list(job["required_skills"].keys()))
    scored = []
    for c in candidates:
        c_norm = norm.normalize_list(c["skills"])
        overlap = len(req_norm.intersection(c_norm)) / max(len(req_norm), 1)
        scored.append((c["id"], overlap))
    scored.sort(key=lambda x: x[1], reverse=True)
    return [cid for cid, _ in scored]

# --- Run Comparison ---
def run_experiment(candidates: list[dict], job: dict, relevance_map: dict[str, int], k: int = 3):
    matcher_b3 = ExplainableMatcher()
    # Ablation: Skill-only weighted model
    matcher_ablation = ExplainableMatcher(weights={"skill": 1.0, "exp": 0.0, "edu": 0.0, "loc": 0.0, "pref": 0.0})

    methods = {
        "B1 (Exact Keyword)": lambda: baseline_b1_exact_keyword(candidates, job),
        "B2 (Normalized Unweighted)": lambda: baseline_b2_unweighted_normalized(candidates, job),
        "Ablation (Weighted Skill-Only)": lambda: [r["candidate_id"] for r in matcher_ablation.rank_candidates_for_job(candidates, job)],
        "B3 (Proposed Multi-Factor)": lambda: [r["candidate_id"] for r in matcher_b3.rank_candidates_for_job(candidates, job)]
    }

    print(f"{'Method':<32} | {'P@' + str(k):<8} | {'NDCG@' + str(k):<8} | {'Latency (ms)'}")
    print("-" * 68)
    for name, fn in methods.items():
        t0 = time.perf_counter()
        ranked_ids = fn()
        elapsed_ms = (time.perf_counter() - t0) * 1000
        
        p_k = precision_at_k(ranked_ids, relevance_map, k)
        n_k = ndcg_at_k(ranked_ids, relevance_map, k)
        print(f"{name:<32} | {p_k:<8.4f} | {n_k:<8.4f} | {elapsed_ms:.3f}")

# --- Quick Test with Synthetic Data ---
if __name__ == "__main__":
    sample_job = {
        "id": "J1",
        "required_skills": {"JavaScript": 3.0, "React": 3.0, "Node.js": 2.0, "PostgreSQL": 1.0},
        "min_experience": 2.0,
        "min_education": "bachelors",
        "location": "Ranchi",
        "remote_ok": False,
        "meta": {"job_type": "full-time", "salary": 800000}
    }

    sample_candidates = [
        {"id": "C1", "skills": ["JS", "ReactJS", "Node", "Postgres"], "experience_years": 3, "education": "bachelors", "location": "Ranchi", "preferences": {"job_type": "full-time", "min_salary": 700000}},
        {"id": "C2", "skills": ["JavaScript", "PostgreSQL"], "experience_years": 0.5, "education": "diploma", "location": "Delhi", "preferences": {"job_type": "intern", "min_salary": 300000}},
        {"id": "C3", "skills": ["Python", "ML", "React"], "experience_years": 4, "education": "masters", "location": "Ranchi", "preferences": {"job_type": "full-time", "min_salary": 900000}},
        {"id": "C4", "skills": ["ES6", "React.js", "NodeJS"], "experience_years": 2, "education": "bachelors", "location": "Ranchi", "preferences": {"job_type": "full-time", "min_salary": 750000}},
    ]

    # Manually reviewed graded relevance (0=Irrelevant, 1=Weak, 2=Good, 3=Ideal)
    ground_truth = {"C1": 3, "C4": 2, "C3": 1, "C2": 0}
    run_experiment(sample_candidates, sample_job, ground_truth, k=3)