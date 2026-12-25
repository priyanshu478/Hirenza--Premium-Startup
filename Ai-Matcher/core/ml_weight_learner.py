
import math

import numpy as np
from sklearn.linear_model import LogisticRegression


DEFAULT_WEIGHTS = {
    "skill": 0.50,
    "exp": 0.20,
    "edu": 0.15,
    "loc": 0.10,
    "pref": 0.05,
}

FEATURE_KEYS = ["S_skill", "S_exp", "S_edu", "S_loc", "S_pref"]


def learn_optimal_weights(
    historical_breakdowns: list[dict],
    recruiter_labels: list[int]
) -> dict:

    # Validate input containers
    if not isinstance(historical_breakdowns, list):
        raise ValueError("Historical breakdowns must be a list.")

    if not isinstance(recruiter_labels, list):
        raise ValueError("Recruiter labels must be a list.")

    if not historical_breakdowns:
        raise ValueError("Historical training data cannot be empty.")

    if len(historical_breakdowns) != len(recruiter_labels):
        raise ValueError("Breakdowns and labels must have equal lengths.")

    if len(historical_breakdowns) < 2:
        raise ValueError("At least two training examples are required.")

    # Validate recruiter labels
    for label in recruiter_labels:
        if type(label) is not int or label not in (0, 1):
            raise ValueError("Recruiter labels must be integer 0 or 1.")

    if len(set(recruiter_labels)) != 2:
        raise ValueError("Training data must contain both label classes.")

    # Validate historical feature breakdowns
    X = []

    for breakdown in historical_breakdowns:
        if not isinstance(breakdown, dict):
            raise ValueError("Each historical breakdown must be a dictionary.")

        row = []

        for key in FEATURE_KEYS:
            if key not in breakdown:
                raise ValueError(f"Missing feature: {key}")

            value = breakdown[key]

            if (
                isinstance(value, bool)
                or not isinstance(value, (int, float))
                or not math.isfinite(value)
                or not 0 <= value <= 100
            ):
                raise ValueError(
                    f"{key} must be a finite number between 0 and 100."
                )

            row.append(value / 100.0)

        X.append(row)

    X = np.array(X, dtype=float)
    y = np.array(recruiter_labels)

    # Train Logistic Regression
    clf = LogisticRegression(alpha=1.0, solver="lbfgs")
    clf.fit(X, y)

    # Convert positive coefficients into normalized weights
    raw_weights = np.maximum(clf.coef_[0], 0.0)

    if raw_weights.sum() == 0:
        return DEFAULT_WEIGHTS.copy()

    normalized_weights = raw_weights / raw_weights.sum()

    return {
        "skill": round(float(normalized_weights[0]), 3),
        "exp": round(float(normalized_weights[1]), 3),
        "edu": round(float(normalized_weights[2]), 3),
        "loc": round(float(normalized_weights[3]), 3),
        "pref": round(float(normalized_weights[4]), 3),
    }
