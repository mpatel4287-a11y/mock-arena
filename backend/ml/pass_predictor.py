import os
import joblib
import numpy as np
from sklearn.linear_model import LogisticRegression


MODEL_PATH = "ml/models/pass_model.pkl"


def train_pass_model(training_data):
    """
    training_data: list of tuples (feature_dict, label)
    """

    X = []
    y = []

    for features, label in training_data:
        X.append([
            features["accuracy"],
            features["weighted_accuracy"],
            features["avg_response_time"],
            features["total_questions"],
            features["current_total_score"]
        ])
        y.append(label)

    X = np.array(X)
    y = np.array(y)

    model = LogisticRegression()
    model.fit(X, y)

    joblib.dump(model, MODEL_PATH)

    return model


def load_pass_model():
    if os.path.exists(MODEL_PATH):
        return joblib.load(MODEL_PATH)
    return None


def predict_pass_probability(features):
    model = load_pass_model()
    if not model:
        return None

    X = np.array([[
        features["accuracy"],
        features["weighted_accuracy"],
        features["avg_response_time"],
        features["total_questions"],
        features["current_total_score"]
    ]])

    probability = model.predict_proba(X)[0][1]
    return float(probability)