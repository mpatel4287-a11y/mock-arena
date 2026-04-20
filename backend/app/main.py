from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from datetime import datetime
from .database import engine, Base, SessionLocal
from pydantic import BaseModel
from ml.feature_engineering import extract_session_features
from ml.cheating_model import predict_cheating
from ml.pass_predictor import predict_pass_probability
from ml.skill_model import predict_skill
from app.certificate_utils import generate_certificate_uid, generate_verification_hash
from typing import List, Annotated
from fastapi.security import OAuth2PasswordRequestForm
from . import auth, certificate_pdf
from .database import get_db

from . import models

# Create tables
Base.metadata.create_all(bind=engine)

import json
import os

def seed_courses():
    db = SessionLocal()
    if db.query(models.Course).count() == 0:
        courses = [
            models.Course(title="CS Engineering (CSE)", description="Master data structures, algorithms, and systems.", difficulty="Hard", category="CSE"),
            models.Course(title="Robotics & AI", description="Analyze kinematics, path planning, and control systems.", difficulty="Advanced", category="Robotics"),
            models.Course(title="Mechanical Tactical", description="Thermodynamics, fluid dynamics, and statics.", difficulty="Advanced", category="Mechanical"),
            models.Course(title="Cyber Security", description="Cryptography, network security, and exploitation.", difficulty="Elite", category="Security"),
            models.Course(title="Bio-Digital Systems", description="Genetics, bioinformatics, and computational biology.", difficulty="Hard", category="Bio"),
            models.Course(title="Quantum Computing", description="Quantum algorithms, entanglement, and error correction.", difficulty="Elite", category="Quantum"),
        ]
        db.add_all(courses)
        db.commit()
    db.close()

def seed_levels():
    db = SessionLocal()
    if db.query(models.Level).count() == 0:
        courses = db.query(models.Course).all()
        topics_map = {
            "CSE": ["Data Structures", "Algorithms", "Operating Systems", "Networking", "Databases", "System Design", "Advanced Architecture"],
            "Robotics": ["Kinematics", "Dynamics", "Control Systems", "Computer Vision", "Path Planning", "Machine Learning", "Autonomous Systems"],
            "Mechanical": ["Statics", "Dynamics", "Thermodynamics", "Fluid Mechanics", "Heat Transfer", "Materials Science", "Machine Design"],
            "Security": ["Cryptography", "Network Security", "Web Security", "Malware Analysis", "Forensics", "Reverse Engineering", "Advanced Exploitation"],
            "Bio": ["Genetics", "Molecular Biology", "Biochemistry", "Cell Biology", "Bioinformatics", "Systems Biology", "Synthetic Biology"],
            "Quantum": ["Quantum Mechanics", "Qubits", "Quantum Gates", "Algorithms", "Error Correction", "Cryptography", "Hardware Architecture"]
        }
        
        enemies = ["Drone", "Hunter", "Guardian", "Overseer", "Titan", "Colossus", "System God"]
        
        for course in courses:
            topics = topics_map.get(course.category, ["Fundamentals"] * 7)
            for i in range(7):
                level = models.Level(
                    course_id=course.id,
                    level_number=i+1,
                    title=f"Module {i+1}: {topics[i]}",
                    topic=topics[i],
                    enemy_type=enemies[i],
                    passing_score=60 + (i * 5),
                    is_boss=(i == 6),
                    time_limit=300 - (i * 20)
                )
                db.add(level)
        db.commit()
    db.close()

def seed_questions():
    db = SessionLocal()
    if db.query(models.Question).count() == 0:
        levels = db.query(models.Level).all()
        
        seed_file = os.path.join(os.path.dirname(__file__), "..", "seed_data.json")
        seed_data = []
        if os.path.exists(seed_file):
            with open(seed_file, "r") as f:
                seed_data = json.load(f)
                
        for level in levels:
            course = db.query(models.Course).filter(models.Course.id == level.course_id).first()
            
            # Find matching questions from seed data
            matching_qs = []
            for category_data in seed_data:
                if category_data["category"] == course.category:
                    matching_qs.extend(category_data["questions"])
            
            # Generate 15 distinct questions per level
            for q_num in range(1, 16):
                
                if matching_qs and q_num <= len(matching_qs):
                    q_data = matching_qs[q_num - 1]
                    q_text = q_data["q"]
                    correct_opt = q_data["correct"]
                    wrong_opts = [o for o in q_data["options"] if o != correct_opt]
                else:
                    # Fallback dynamic generation
                    q_text = f"{course.category} Question {q_num} for {level.topic}: Describe the primary mechanism of {level.topic}."
                    correct_opt = "Correct Mechanism"
                    wrong_opts = ["Incorrect Option A", "Incorrect Option B", "Incorrect Option C"]

                q = models.Question(level_id=level.id, question_text=q_text, difficulty="Advanced", weight=10, is_active=True)
                db.add(q)
                db.commit()
                db.refresh(q)
                
                db.add(models.Option(question_id=q.id, option_text=correct_opt, is_correct=True))
                for w in wrong_opts:
                    db.add(models.Option(question_id=q.id, option_text=w, is_correct=False))
                
            db.commit()
    db.close()

seed_courses()
seed_levels()
seed_questions()

app = FastAPI(title="SkillArena Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -------------------------------- AUTH --------------------------------

class UserCreate(BaseModel):
    name: str
    email: str
    password: str

@app.post("/register")
def register(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(
        name=user.name,
        email=user.email,
        password_hash=hashed_password,
        role="student"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"message": "User created successfully", "user_id": new_user.id}

@app.post("/login")
def login(form_data: Annotated[OAuth2PasswordRequestForm, Depends()], db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = auth.create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me")
def read_users_me(current_user: Annotated[models.User, Depends(auth.get_current_user)]):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role
    }


@app.get("/")
def root():
    return {"message": "SkillArena Backend Running"}


@app.post("/courses")
def create_course(title: str, description: str, difficulty: str, db: Session = Depends(get_db)):
    course = models.Course(
        title=title,
        description=description,
        difficulty=difficulty
    )
    db.add(course)
    db.commit()
    db.refresh(course)

    return {
        "id": course.id,
        "title": course.title,
        "difficulty": course.difficulty
    }

#-------------------------------- COURSES --------------------------------
@app.get("/courses")
def list_courses(db: Session = Depends(get_db)):
    courses = db.query(models.Course).all()
    return courses

#-------------------------------- LEVELS --------------------------------
@app.post("/levels")
def create_level(
    course_id: int,
    level_number: int,
    title: str,
    passing_score: int,
    is_boss: bool,
    db: Session = Depends(get_db)
):
    level = models.Level(
        course_id=course_id,
        level_number=level_number,
        title=title,
        passing_score=passing_score,
        is_boss=is_boss
    )

    db.add(level)
    db.commit()
    db.refresh(level)

    return {
        "id": level.id,
        "course_id": level.course_id,
        "level_number": level.level_number
    }
#-------------------------------- Courses --------------------------------

@app.get("/courses/{course_id}/levels")
def list_levels(course_id: int, db: Session = Depends(get_db)):
    levels = db.query(models.Level).filter(models.Level.course_id == course_id).all()
    return levels
class OptionCreate(BaseModel):
    option_text: str
    is_correct: bool


class QuestionCreate(BaseModel):
    level_id: int
    question_text: str
    difficulty: str
    weight: int
    options: List[OptionCreate]

#-------------------------------- Questions --------------------------------
@app.post("/questions")
def create_question(payload: QuestionCreate, db: Session = Depends(get_db)):

    question = models.Question(
        level_id=payload.level_id,
        question_text=payload.question_text,
        difficulty=payload.difficulty,
        weight=payload.weight
    )

    db.add(question)
    db.commit()
    db.refresh(question)

    for opt in payload.options:
        option = models.Option(
            question_id=question.id,
            option_text=opt.option_text,
            is_correct=opt.is_correct
        )
        db.add(option)

    db.commit()

    return {"question_id": question.id}

#-------------------------------- Start Exam --------------------------------
@app.post("/start-exam")
def start_exam(
    level_id: int, 
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: Session = Depends(auth.database.get_db)
):
    user_id = current_user.id

    # Check if level exists
    level = db.query(models.Level).filter(models.Level.id == level_id).first()
    if not level:
        raise HTTPException(status_code=404, detail="Level not found")

    # Check previous level
    previous_level = db.query(models.Level).filter(
        models.Level.course_id == level.course_id,
        models.Level.level_number == level.level_number - 1
    ).first()

    # Level locking system
    if level.level_number != 1:
        unlocked = db.query(models.UserUnlockedLevel).filter(
            models.UserUnlockedLevel.user_id == user_id,
            models.UserUnlockedLevel.level_id == level.id
        ).first()

        if not unlocked:
            raise HTTPException(status_code=403, detail="Level locked")

    if previous_level:
        previous_session = db.query(models.ExamSession).filter(
            models.ExamSession.user_id == user_id,
            models.ExamSession.level_id == previous_level.id,
            models.ExamSession.status == "completed",
            models.ExamSession.total_score >= previous_level.passing_score
        ).first()

        if not previous_session:
            raise HTTPException(
                status_code=403,
                detail="Previous level not completed"
            )
        
    # Boss level rule
    if level.is_boss:
        previous_levels = db.query(models.Level).filter(
            models.Level.course_id == level.course_id,
            models.Level.level_number < level.level_number
        ).all()

        for prev in previous_levels:
            passed_prev = db.query(models.ExamSession).filter(
                models.ExamSession.user_id == user_id,
                models.ExamSession.level_id == prev.id,
                models.ExamSession.status == "completed",
                models.ExamSession.total_score >= prev.passing_score
            ).first()

            if not passed_prev:
                raise HTTPException(status_code=403, detail="Complete all previous levels before boss")

    # Block retake if already passed
    existing_pass = db.query(models.ExamSession).filter(
    models.ExamSession.user_id == user_id,
    models.ExamSession.level_id == level_id,
    models.ExamSession.status == "completed",
    models.ExamSession.total_score >= level.passing_score
    ).first()

    if existing_pass:
        raise HTTPException(status_code=403, detail="Level already passed")

    # Block multiple active sessions
    active_session = db.query(models.ExamSession).filter(
    models.ExamSession.user_id == user_id,
    models.ExamSession.status == "ongoing"
    ).first()

    if active_session:
        raise HTTPException(status_code=400, detail="Active session already exists")

    # Check lockout
    progress = db.query(models.UserCourseProgress).filter(
        models.UserCourseProgress.user_id == user_id,
        models.UserCourseProgress.course_id == level.course_id
    ).first()

    if progress and progress.lockout_until and progress.lockout_until > datetime.utcnow():
        wait_time = (progress.lockout_until - datetime.utcnow()).total_seconds()
        hours = int(wait_time // 3600)
        minutes = int((wait_time % 3600) // 60)
        raise HTTPException(
            status_code=403, 
            detail=f"Tactical Lockout Active. Re-authorization in {hours}h {minutes}m."
        )

    # Create exam session
    session = models.ExamSession(
        user_id=user_id,
        level_id=level_id,
        total_score=0,
        status="ongoing",
        breach_count=0
    )

    db.add(session)
    db.commit()
    db.refresh(session)

    return {
        "session_id": session.id,
        "level_id": session.level_id,
        "status": session.status
    }

#-------------------------------- Get Questions --------------------------------
@app.get("/exam/{session_id}/questions")
def get_questions(session_id: int, db: Session = Depends(get_db)):

    session = db.query(models.ExamSession).filter(
        models.ExamSession.id == session_id
    ).first()

    if not session:
        return {"error": "Session not found"}

    # Determine adaptive difficulty
    difficulty_shift = 0

    if session.pass_probability_percent:
        if session.pass_probability_percent > 75:
            difficulty_shift = 1
        elif session.pass_probability_percent < 40:
            difficulty_shift = -1

    # Adjust level
    target_level_id = session.level_id + difficulty_shift

    level = db.query(models.Level).filter(
        models.Level.id == target_level_id
    ).first()

    if not level:
        level = db.query(models.Level).filter(
            models.Level.id == session.level_id
        ).first()

   # Get already answered question IDs
    answered_ids = db.query(models.Answer.question_id).filter(
    models.Answer.session_id == session_id
).all()

    answered_ids = [a[0] for a in answered_ids]

    # Process and filter active questions
    all_level_questions = db.query(models.Question).filter(
        models.Question.level_id == level.id,
        ~models.Question.id.in_(answered_ids)
    ).all()

    from datetime import datetime, timedelta
    import random

    valid_questions = []
    now = datetime.utcnow()
    ninety_days = timedelta(days=90)

    for q in all_level_questions:
        # Check expiration (older than 90 days)
        if q.created_at and (now - q.created_at.replace(tzinfo=None)) > ninety_days:
            q.is_active = False
            db.commit()
            continue
            
        if q.is_active:
            valid_questions.append(q)
            
    # Shuffle the questions
    random.shuffle(valid_questions)

    question_list = []

    for q in valid_questions:
        options = [
            {
                "id": opt.id,
                "option_text": opt.option_text
            } for opt in q.options
        ]
        
        # Shuffle options
        random.shuffle(options)
        
        question_list.append({
            "id": q.id,
            "question_text": q.question_text,
            "difficulty": q.difficulty,
            "weight": q.weight,
            "options": options
        })

    return {
        "level": {
            "id": level.id,
            "title": level.title,
            "topic": level.topic,
            "enemy_type": level.enemy_type,
            "is_boss": level.is_boss,
            "time_limit": level.time_limit
        },
        "questions": question_list
    }

#-------------------------------- Submit Answer --------------------------------
@app.post("/exam/{session_id}/submit-answer")
def submit_answer(
    session_id: int,
    question_id: int,
    selected_option_id: int,
    response_time: float,
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: Session = Depends(auth.database.get_db)
):

    session = db.query(models.ExamSession).filter(
        models.ExamSession.id == session_id,
        models.ExamSession.user_id == current_user.id,
        models.ExamSession.status == "ongoing"
    ).first()

    if not session:
        return {"error": "Invalid or completed session"}
    
    if session.status != "ongoing":
        raise HTTPException(status_code=400, detail="Session already completed")

    question = db.query(models.Question).filter(
        models.Question.id == question_id
    ).first()

    option = db.query(models.Option).filter(
        models.Option.id == selected_option_id,
        models.Option.question_id == question_id
    ).first()

    if not question or not option:
        return {"error": "Invalid question or option"}

    is_correct = option.is_correct
    score_awarded = question.weight if is_correct else 0
    session.total_score += score_awarded

    # Save answer
    answer = models.Answer(
        session_id=session_id,
        question_id=question_id,
        selected_option_id=selected_option_id,
        is_correct=is_correct,
        response_time=response_time
    )
    db.add(answer)
    db.commit()

    # ---- ML Early Prediction ----
    answers = db.query(models.Answer).filter(models.Answer.session_id == session_id).all()
    questions = db.query(models.Question).filter(models.Question.level_id == session.level_id).all()
    questions_dict = {q.id: q for q in questions}

    features = extract_session_features(session, answers, questions_dict)
    early_pass_probability = None

    if features:
        features["current_total_score"] = session.total_score
        prob = predict_pass_probability(features)
        early_pass_probability = round(prob * 100, 2) if prob is not None else None

    # Update session with score (already added, just commit refresh if needed)
    db.refresh(session)

    # Return
    return {
        "correct": is_correct,
        "score_awarded": score_awarded,
        "current_total_score": session.total_score,
        "early_pass_probability_percent": early_pass_probability
    }

#-------------------------------- Complete Exam --------------------------------
@app.post("/exam/{session_id}/complete")
def complete_exam(
    session_id: int, 
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: Session = Depends(auth.database.get_db)
):
    session = db.query(models.ExamSession).filter(
        models.ExamSession.id == session_id,
        models.ExamSession.user_id == current_user.id,
        models.ExamSession.status == "ongoing"
    ).first()

    if not session:
        return {"error": "Invalid session"}

    level = db.query(models.Level).filter(
        models.Level.id == session.level_id
    ).first()

    answers = db.query(models.Answer).filter(
        models.Answer.session_id == session_id
    ).all()

    questions = db.query(models.Question).filter(
        models.Question.level_id == session.level_id
    ).all()

    questions_dict = {q.id: q for q in questions}

    # Extract ML features
    features = extract_session_features(session, answers, questions_dict)

    skill_level = None
    suspicious = False
    pass_probability = None

    if features:
    # Add current score to features for pass model
        features["current_total_score"] = session.total_score


        suspicious = predict_cheating(features)
        skill_level = predict_skill(features)
        prob = predict_pass_probability(features)
        pass_probability = round(prob * 100, 2) if prob is not None else None
        

    passed = session.total_score >= level.passing_score

    session.status = "completed"
    session.ended_at = datetime.utcnow()
    session.suspicious_flag = suspicious
    session.predicted_skill_level = skill_level
    session.pass_probability_percent = pass_probability

    db.flush()
    total_levels_in_course = db.query(models.Level).filter(models.Level.course_id == level.course_id).count()
    passed_levels_count = db.query(models.ExamSession.level_id).join(models.Level, models.ExamSession.level_id == models.Level.id).filter(
        models.ExamSession.user_id == session.user_id,
        models.ExamSession.status == "completed",
        models.ExamSession.total_score >= models.Level.passing_score,
        models.Level.course_id == level.course_id
    ).distinct().count()

    # if passed condition and all course levels done
    if passed and passed_levels_count >= total_levels_in_course:
        cert_uid = generate_certificate_uid()
        cert_hash = generate_verification_hash(
            session.user_id,
            level.course_id,
            cert_uid
        )

        certificate = models.Certificate(
            user_id=session.user_id,
            course_id=level.course_id,
            certificate_uid=cert_uid,
            verification_hash=cert_hash
        )
        db.add(certificate)

    # Update user course progress
    course_id = level.course_id

    progress = db.query(models.UserCourseProgress).filter(
    models.UserCourseProgress.user_id == session.user_id,
    models.UserCourseProgress.course_id == course_id
    ).first()

    if not progress:
        progress = models.UserCourseProgress(
            user_id=session.user_id,
            course_id=course_id,
            last_skill_level=skill_level,
            average_pass_probability=pass_probability if pass_probability is not None else 0,
            exams_taken=1,
            failed_attempts_count=0
        )
        db.add(progress)
    else:
        current_exams = int(progress.exams_taken) if progress.exams_taken is not None else 0
        current_avg = float(progress.average_pass_probability) if progress.average_pass_probability is not None else 0.0
        
        progress.exams_taken = current_exams + 1
        current_prob = float(pass_probability) if pass_probability is not None else 0.0
        progress.average_pass_probability = (
            (current_avg * current_exams + current_prob)
            / (current_exams + 1)
        )
    progress.last_skill_level = skill_level

    # Attempt and Lockout Logic
    current_fails = int(progress.failed_attempts_count) if progress.failed_attempts_count is not None else 0
            
    if not passed:
        progress.failed_attempts_count = current_fails + 1
        if progress.failed_attempts_count >= 2:
            from datetime import timedelta
            progress.lockout_until = datetime.utcnow() + timedelta(hours=24)
            progress.failed_attempts_count = 0 # Reset for next session after lockout
    else:
        progress.failed_attempts_count = 0
        progress.lockout_until = None

    db.commit()

    # Unlock next level
    next_level = db.query(models.Level).filter(
        models.Level.course_id == level.course_id,
        models.Level.level_number == level.level_number + 1
    ).first()

    if next_level and passed:
        existing_unlock = db.query(models.UserUnlockedLevel).filter(
            models.UserUnlockedLevel.user_id == session.user_id,
            models.UserUnlockedLevel.level_id == next_level.id
        ).first()

        if not existing_unlock:
            unlock = models.UserUnlockedLevel(
                user_id=session.user_id,
                level_id=next_level.id
            )
            db.add(unlock)

    return {
    "total_score": session.total_score,
    "passing_score": level.passing_score,
    "passed": passed,
    "suspicious_behavior_detected": session.suspicious_flag,
    "tab_switches_detected": features.get("tab_switches", 0) if features else 0,
    "avg_response_time": round(features.get("avg_response_time", 0.0), 2) if features else 0.0,
    "predicted_skill_level": skill_level,
    "pass_probability": pass_probability,
    "certificate_uid": cert_uid,
    "verification_hash": cert_hash
}

#-------------------------------- Log Security Breach --------------------------------
@app.post("/exam/{session_id}/log-breach")
def log_breach(session_id: int, db: Session = Depends(get_db)):
    session = db.query(models.ExamSession).filter(models.ExamSession.id == session_id).first()
    if session:
        session.breach_count += 1
        session.suspicious_flag = True
        
        # If second strike, terminate mission
        if session.breach_count >= 2:
            session.status = "failed"
            session.ended_at = datetime.utcnow()
            db.commit()
            return {"status": "TERMINATED", "breach_count": session.breach_count}
            
        db.commit()
        return {"status": "WARNING", "breach_count": session.breach_count}
    return {"error": "Invalid Session"}

#-------------------------------- Verify Certificate --------------------------------
@app.get("/verify-certificate/{certificate_uid}")
def verify_certificate(certificate_uid: str, db: Session = Depends(get_db)):
    cert = db.query(models.Certificate).filter(
        models.Certificate.certificate_uid == certificate_uid
    ).first()

    if not cert:
        return {"valid": False}

    expected_hash = generate_verification_hash(
        cert.user_id,
        cert.course_id,
        cert.certificate_uid
    )

    user = db.query(models.User).filter(models.User.id == cert.user_id).first()
    course = db.query(models.Course).filter(models.Course.id == cert.course_id).first()

    return {
        "valid": expected_hash == cert.verification_hash,
        "certificate_uid": cert.certificate_uid,
        "user_id": cert.user_id,
        "user_name": user.name if user else "Unknown",
        "course_id": cert.course_id,
        "course_title": course.title if course else "Unknown",
        "issued_at": cert.issued_at
    }


# -------------------------------- FEATURES --------------------------------

@app.get("/leaderboard")
def get_leaderboard(db: Session = Depends(auth.database.get_db)):
    # Simple leaderboard based on average pass probability and exams taken
    top_progress = db.query(models.UserCourseProgress).order_by(
        models.UserCourseProgress.average_pass_probability.desc()
    ).limit(10).all()
    
    results = []
    for p in top_progress:
        user = db.query(models.User).filter(models.User.id == p.user_id).first()
        results.append({
            "user_name": user.name if user else "Unknown",
            "course_id": p.course_id,
            "average_pass_probability": p.average_pass_probability,
            "last_skill_level": p.last_skill_level,
            "exams_taken": p.exams_taken
        })
    return results

@app.get("/users/me/unlocked-levels")
def get_unlocked_levels(
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: Session = Depends(auth.database.get_db)
):
    unlocked = db.query(models.UserUnlockedLevel).filter(
        models.UserUnlockedLevel.user_id == current_user.id
    ).all()
    
    level_ids = [u.level_id for u in unlocked]
    levels = db.query(models.Level).filter(models.Level.id.in_(level_ids)).all()
    
    return levels

@app.get("/users/me/history")
def get_my_history(
    current_user: Annotated[models.User, Depends(auth.get_current_user)],
    db: Session = Depends(auth.database.get_db)
):
    history = db.query(models.ExamSession).filter(
        models.ExamSession.user_id == current_user.id,
        models.ExamSession.status == "completed"
    ).order_by(models.ExamSession.ended_at.desc()).all()
    
    return history


@app.get("/certificates/{certificate_uid}/download")
def download_certificate(
    certificate_uid: str,
    db: Session = Depends(auth.database.get_db)
):
    cert = db.query(models.Certificate).filter(
        models.Certificate.certificate_uid == certificate_uid
    ).first()
    
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found")
    
    user = db.query(models.User).filter(models.User.id == cert.user_id).first()
    course = db.query(models.Course).filter(models.Course.id == cert.course_id).first()
    
    verification_url = f"https://skillarena.com/verify/{certificate_uid}" # Example
    
    pdf_path = certificate_pdf.generate_certificate_pdf(
        user_name=user.name,
        course_name=course.title,
        certificate_uid=certificate_uid,
        verification_url=verification_url
    )
    return FileResponse(
        path=pdf_path,
        filename=f"Certificate_{certificate_uid}.pdf",
        media_type="application/pdf"
    )

from ml.train import train_models

@app.post("/admin/retrain-models")
def retrain_ml_models(
    current_admin: Annotated[models.User, Depends(auth.get_current_admin)]
):
    try:
        train_models()
        return {"status": "success", "message": "ML models retrained successfully with latest data."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/admin/dashboard")
def admin_dashboard(
    current_admin: Annotated[models.User, Depends(auth.get_current_admin)],
    db: Session = Depends(auth.database.get_db)
):
    total_users = db.query(models.User).count()
    total_exams = db.query(models.ExamSession).count()
    total_certificates = db.query(models.Certificate).count()
    
    recent_exams = db.query(models.ExamSession).order_by(
        models.ExamSession.started_at.desc()
    ).limit(5).all()
    
    return {
        "total_users": total_users,
        "total_exams": total_exams,
        "total_certificates": total_certificates,
        "recent_exams": recent_exams
    }