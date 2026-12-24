import numpy as np
from sklearn.linear_model import LogisticRegression

def learn_optimal_weights(historical_breakdowns: list[dict], recruiter_labels: list[int]) -> dict:
    """
    historical_breakdowns: list of dicts with keys S_skill, S_exp, S_edu, S_loc, S_pref
    recruiter_labels: binary list (1 = shortlisted/relevant, 0 = not relevant)
    """
    feature_keys = ["S_skill", "S_exp", "S_edu", "S_loc", "S_pref"]
    X = np.array([[b[k] / 100.0 for k in feature_keys] for b in historical_breakdowns])
    y = np.array(recruiter_labels)

    # Train interpretable linear model
    clf = LogisticRegression(C=1.0, solver="lbfgs")
    clf.fit(X, y)

    # Clip negative weights to 0 and normalize so they sum to 1.0
    raw_weights = np.maximum(clf.coef_[0], 0.0)
    if raw_weights.sum() == 0:
        return {"skill": 0.50, "exp": 0.20, "edu": 0.15, "loc": 0.10, "pref": 0.05}

    norm_weights = raw_weights / raw_weights.sum()
    return {
        "skill": round(float(norm_weights[0]), 3),
        "exp": round(float(norm_weights[1]), 3),
        "edu": round(float(norm_weights[2]), 3),
        "loc": round(float(norm_weights[3]), 3),
        "pref": round(float(norm_weights[4]), 3)
    }