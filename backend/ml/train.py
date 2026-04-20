from ml.cheating_model import train_cheating_model
from ml.skill_model import train_skill_model
from ml.pass_predictor import train_pass_model
from ml.feature_engineering import extract_session_features
from app.database import SessionLocal
from app import models
import random
import numpy as np

def fetch_real_training_data():
    """
    Fetch completed exam sessions from the database and extract features.
    """
    db = SessionLocal()
    sessions = db.query(models.ExamSession).filter(models.ExamSession.status == "completed").all()
    
    questions = db.query(models.Question).all()
    questions_dict = {q.id: q for q in questions}
    
    data = []
    
    for session in sessions:
        answers = db.query(models.Answer).filter(models.Answer.session_id == session.id).all()
        if not answers:
            continue
            
        features = extract_session_features(session, answers, questions_dict)
        if features:
            features["current_total_score"] = session.total_score
            level = db.query(models.Level).filter(models.Level.id == session.level_id).first()
            passed = 1 if session.total_score >= (level.passing_score if level else 60) else 0
            
            # Simple heuristic for skill label based on real accuracy
            if features["accuracy"] < 0.5:
                skill_label = 0
            elif features["accuracy"] < 0.75:
                skill_label = 1
            else:
                skill_label = 2
                
            data.append({
                "features": features,
                "passed": passed,
                "skill_label": skill_label,
                "is_cheating": getattr(session, 'suspicious_flag', False)
            })
            
    db.close()
    return data

def generate_synthetic_data(n=500):
    """Fallback synthetic generation if DB is empty"""
    data = []
    for _ in range(n):
        accuracy = random.uniform(0.4, 0.9)
        avg_response_time = random.uniform(8, 40)
        std_response_time = random.uniform(1, 10)
        weighted_accuracy = random.uniform(0.4, 0.9)
        total_questions = random.randint(5, 30)
        current_total_score = random.uniform(0, 100)
        
        features = {
            "accuracy": accuracy,
            "avg_response_time": avg_response_time,
            "std_response_time": std_response_time,
            "weighted_accuracy": weighted_accuracy,
            "total_questions": total_questions,
            "current_total_score": current_total_score
        }
        
        passed = 1 if (accuracy > 0.65 and weighted_accuracy > 0.6) else 0
        
        if accuracy < 0.5:
            skill_label = 0
        elif accuracy < 0.75:
            skill_label = 1
        else:
            skill_label = 2
            
        is_cheating = True if avg_response_time < 3 and accuracy > 0.9 else False
            
        data.append({
            "features": features,
            "passed": passed,
            "skill_label": skill_label,
            "is_cheating": is_cheating
        })
    return data

def train_models():
    real_data = fetch_real_training_data()
    
    if len(real_data) < 50:
        print(f"Only {len(real_data)} real sessions found. Supplementing with synthetic data...")
        synthetic_data = generate_synthetic_data(500 - len(real_data))
        combined_data = real_data + synthetic_data
    else:
        print(f"Training on {len(real_data)} real database sessions.")
        combined_data = real_data

    # Cheat Model expects list of feature dicts
    cheat_features = [d["features"] for d in combined_data]
    train_cheating_model(cheat_features)
    print("Cheating model trained and saved.")

    # Skill Model expects tuples of (feature_dict, label)
    skill_training_data = [(d["features"], d["skill_label"]) for d in combined_data]
    train_skill_model(skill_training_data)
    print("Skill model trained and saved.")

    # Pass Model expects tuples of (feature_dict, label) 
    pass_training_data = [(d["features"], d["passed"]) for d in combined_data]
    train_pass_model(pass_training_data)
    print("Pass predictor model trained and saved.")

if __name__ == "__main__":
    train_models()
