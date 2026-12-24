from fastapi import FastAPI
from pydantic import BaseModel
from core.scorer import ExplainableMatcher

app = FastAPI(title="Hirenza Explainable Matching API")
matcher = ExplainableMatcher(use_ml_normalizer=False)

class RankRequest(BaseModel):
    job: dict
    candidates: list[dict]

@app.post("/rank/candidates")
def rank_candidates(req: RankRequest):
    ranked = matcher.rank_candidates_for_job(req.candidates, req.job)
    return {"job_id": req.job["id"], "ranked_candidates": ranked}