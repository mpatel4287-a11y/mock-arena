from sqlalchemy import Column, Integer, String, ForeignKey, Boolean, Text, Float, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base


# ================= USERS =================

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    role = Column(String, default="student") # student, admin


# ================= COURSES =================

class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text)
    difficulty = Column(String)
    category = Column(String, default="General") # CSE, Robotics, Mechanical, etc.


# ================= LEVELS =================

class Level(Base):
    __tablename__ = "levels"

    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id"))
    level_number = Column(Integer, nullable=False)
    title = Column(String)
    topic = Column(String, nullable=True) # Specific skill focus
    enemy_type = Column(String, default="drone") # drone, hunter, guardian, overseer, titan, god
    passing_score = Column(Integer)
    is_boss = Column(Boolean, default=False)
    time_limit = Column(Integer, default=300) # seconds


# ================= QUESTIONS =================

class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    level_id = Column(Integer, ForeignKey("levels.id"))
    question_text = Column(String)
    difficulty = Column(String)
    weight = Column(Integer)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    is_active = Column(Boolean, default=True)

    options = relationship("Option", back_populates="question", cascade="all, delete")

# ================= OPTIONS =================

class Option(Base):
    __tablename__ = "options"

    id = Column(Integer, primary_key=True, index=True)
    question_id = Column(Integer, ForeignKey("questions.id"))
    option_text = Column(String)
    is_correct = Column(Boolean)

    question = relationship("Question", back_populates="options")

# ================= CERTIFICATES =================

class Certificate(Base):
    __tablename__ = "certificates"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    course_id = Column(Integer, ForeignKey("courses.id"))

    certificate_uid = Column(String, unique=True, index=True)
    issued_at = Column(DateTime(timezone=True), server_default=func.now())
    verification_hash = Column(String)

# ================= EXAM SESSION =================

class ExamSession(Base):
    __tablename__ = "exam_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    level_id = Column(Integer, ForeignKey("levels.id"))
    total_score = Column(Float, default=0)
    status = Column(String, default="ongoing")
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    ended_at = Column(DateTime(timezone=True), nullable=True)
    suspicious_flag = Column(Boolean, default=False)
    breach_count = Column(Integer, default=0) # Strike system
    predicted_skill_level = Column(String, nullable=True)
    pass_probability_percent = Column(Float, nullable=True)
    selected_language = Column(String, nullable=True) # For code courses


# ================= ANSWERS =================

class Answer(Base):
    __tablename__ = "answers"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("exam_sessions.id"))
    question_id = Column(Integer, ForeignKey("questions.id"))
    selected_option_id = Column(Integer, ForeignKey("options.id"))
    is_correct = Column(Boolean)
    response_time = Column(Float)

#------------------User Skill Progress------------------

class UserCourseProgress(Base):
    __tablename__ = "user_course_progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    course_id = Column(Integer, ForeignKey("courses.id"))

    last_skill_level = Column(String)
    average_pass_probability = Column(Float, default=0)
    exams_taken = Column(Integer, default=0)
    failed_attempts_count = Column(Integer, default=0) # For 24h lockout
    lockout_until = Column(DateTime(timezone=True), nullable=True)

class UserUnlockedLevel(Base):
    __tablename__ = "user_unlocked_levels"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    level_id = Column(Integer, ForeignKey("levels.id"))