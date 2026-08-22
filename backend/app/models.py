import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON, Text
from sqlalchemy.orm import relationship
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    picture = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    interviews = relationship("Interview", back_populates="user")


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    role = Column(String, nullable=False)
    interview_type = Column(String, nullable=False)   # Technical / HR / Technical + HR
    difficulty = Column(String, nullable=False)        # current difficulty, adapts over time
    total_questions = Column(Integer, default=6)
    status = Column(String, default="in_progress")      # in_progress | completed
    covered_topics = Column(JSON, default=list)
    weak_topics = Column(JSON, default=list)
    strong_topics = Column(JSON, default=list)
    overall_score = Column(Float, nullable=True)
    category_scores = Column(JSON, nullable=True)
    strengths = Column(JSON, nullable=True)
    weaknesses = Column(JSON, nullable=True)
    prep_plan = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="interviews")
    qa_pairs = relationship("QAPair", back_populates="interview", order_by="QAPair.id")


class QAPair(Base):
    __tablename__ = "qa_pairs"

    id = Column(Integer, primary_key=True, index=True)
    interview_id = Column(Integer, ForeignKey("interviews.id"), nullable=False)
    question_number = Column(Integer, nullable=False)
    topic = Column(String, nullable=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=True)
    technical_correctness = Column(Float, nullable=True)
    communication = Column(Float, nullable=True)
    relevance = Column(Float, nullable=True)
    structure = Column(Float, nullable=True)
    confidence = Column(Float, nullable=True)
    overall = Column(Float, nullable=True)
    strengths = Column(JSON, nullable=True)
    weaknesses = Column(JSON, nullable=True)
    next_action = Column(String, nullable=True)

    interview = relationship("Interview", back_populates="qa_pairs")
