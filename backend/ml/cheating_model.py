import os
import joblib
import numpy as np
from sklearn.ensemble import IsolationForest


MODEL_PATH = "ml/models/cheating_model.pkl"


def train_cheating_model(training_data):
    """_
    training_data: list of feature dicts
    """

    X = np.array([
        [
            d["accuracy"],
            d["avg_response_time"],
            d["std_response_time"],
            d["weighted_accuracy"],
            d["total_questions"]
        ]
        for d in training_data
    ])

    model = IsolationForest(
        n_estimators=100,
        contamination=0.05,
        random_state=42
    )

    model.fit(X)

    joblib.dump(model, MODEL_PATH)

    return model


def load_cheating_model():
    if os.path.exists(MODEL_PATH):
        return joblib.load(MODEL_PATH)
    return None


def predict_cheating(features):
    model = load_cheating_model()
    if not model:
        return None

    X = np.array([[
        features["accuracy"],
        features["avg_response_time"],
        features["std_response_time"],
        features["weighted_accuracy"],
        features["total_questions"]
    ]])

    prediction = model.predict(X)

    # IsolationForest: -1 = anomaly
    return True if prediction[0] == -1 else False