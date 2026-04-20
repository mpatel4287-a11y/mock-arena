import os
import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier


MODEL_PATH = "ml/models/skill_model.pkl"


def train_skill_model(training_data):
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
            features["total_questions"]
        ])
        y.append(label)

    X = np.array(X)
    y = np.array(y)

    model = RandomForestClassifier(
        n_estimators=100,
        random_state=42
    )

    model.fit(X, y)

    joblib.dump(model, MODEL_PATH)

    return model


def load_skill_model():
    if os.path.exists(MODEL_PATH):
        return joblib.load(MODEL_PATH)
    return None


def predict_skill(features):
    model = load_skill_model()
    if not model:
        return None

    X = np.array([[
        features["accuracy"],
        features["weighted_accuracy"],
        features["avg_response_time"],
        features["total_questions"]
    ]])

    prediction = model.predict(X)[0]

    mapping = {
        0: "Beginner",
        1: "Intermediate",
        2: "Advanced"
    }

    return mapping.get(prediction, "Unknown")