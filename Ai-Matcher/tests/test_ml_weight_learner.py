import math
import pytest

from core.ml_weight_learner import (
    learn_optimal_weights,
    DEFAULT_WEIGHTS,
    FEATURE_KEYS,
)


@pytest.fixture
def valid_data():
    breakdowns = [
        dict(zip(FEATURE_KEYS, [20, 20, 20, 20, 20])),
        dict(zip(FEATURE_KEYS, [30, 30, 30, 30, 30])),
        dict(zip(FEATURE_KEYS, [70, 70, 70, 70, 70])),
        dict(zip(FEATURE_KEYS, [90, 90, 90, 90, 90])),
    ]
    return breakdowns, [0, 0, 1, 1]


def test_valid_training_returns_normalized_weights(valid_data):
    breakdowns, labels = valid_data

    weights = learn_optimal_weights(breakdowns, labels)

    assert set(weights) == {"skill", "exp", "edu", "loc", "pref"}
    assert all(isinstance(value, float) for value in weights.values())
    assert all(0 <= value <= 1 for value in weights.values())
    assert sum(weights.values()) == pytest.approx(1.0, abs=0.005)


def test_empty_training_data_rejected():
    with pytest.raises(ValueError, match="empty"):
        learn_optimal_weights([], [])


def test_non_list_inputs_rejected():
    with pytest.raises(ValueError):
        learn_optimal_weights((), [0, 1])

    with pytest.raises(ValueError):
        learn_optimal_weights([{}], (0, 1))


def test_mismatched_lengths_rejected():
    with pytest.raises(ValueError, match="equal lengths"):
        learn_optimal_weights([{}], [0, 1])


def test_single_training_example_rejected():
    breakdown = dict.fromkeys(FEATURE_KEYS, 50)

    with pytest.raises(ValueError, match="two training examples"):
        learn_optimal_weights([breakdown], [1])


@pytest.mark.parametrize("labels", [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
])
def test_single_class_labels_rejected(valid_data, labels):
    breakdowns, _ = valid_data

    with pytest.raises(ValueError, match="both label classes"):
        learn_optimal_weights(breakdowns, labels)


@pytest.mark.parametrize("label", [True, False, 2, -1, "1", 1.0])
def test_invalid_labels_rejected(valid_data, label):
    breakdowns, _ = valid_data
    labels = [0, 0, 1, label]

    with pytest.raises(ValueError, match="integer 0 or 1"):
        learn_optimal_weights(breakdowns, labels)


def test_non_dictionary_breakdown_rejected():
    with pytest.raises(ValueError, match="dictionary"):
        learn_optimal_weights(["invalid", {}], [0, 1])


def test_missing_feature_rejected():
    breakdown = dict.fromkeys(FEATURE_KEYS, 50)
    del breakdown["S_skill"]

    with pytest.raises(ValueError, match="Missing feature"):
        learn_optimal_weights([breakdown, dict.fromkeys(FEATURE_KEYS, 60)], [0, 1])


@pytest.mark.parametrize("value", [
    -1, 101, True, "50", float("nan"), float("inf"), -float("inf")
])
def test_invalid_feature_scores_rejected(value):
    first = dict.fromkeys(FEATURE_KEYS, 50)
    second = dict.fromkeys(FEATURE_KEYS, 60)
    first["S_skill"] = value

    with pytest.raises(ValueError, match="finite number"):
        learn_optimal_weights([first, second], [0, 1])


def test_zero_coefficients_return_default_weights():
    breakdowns = [
        dict.fromkeys(FEATURE_KEYS, 50),
        dict.fromkeys(FEATURE_KEYS, 50),
    ]

    weights = learn_optimal_weights(breakdowns, [0, 1])

    assert weights == DEFAULT_WEIGHTS
    assert weights is not DEFAULT_WEIGHTS
