from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from .database import Base

class Child(Base):
    __tablename__ = "children"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    login_pin = Column(String, nullable=False, default="1234")
    current_difficulty = Column(Integer, nullable=False, default=1)
    consecutive_success = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    sessions = relationship("SessionRecord", back_populates="child")

class Exercise(Base):
    __tablename__ = "exercises"

    id = Column(Integer, primary_key=True, index=True)
    label = Column(String, nullable=False)
    category = Column(String, nullable=False, default="letter")
    difficulty = Column(Integer, nullable=False, default=1)
    reference_points = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    sessions = relationship("SessionRecord", back_populates="exercise")

class SessionRecord(Base):
    __tablename__ = "sessions"

    id = Column(Integer, primary_key=True, index=True)
    child_id = Column(Integer, ForeignKey("children.id"), nullable=False)
    exercise_id = Column(Integer, ForeignKey("exercises.id"), nullable=False)
    quality_label = Column(String, nullable=False)
    accuracy = Column(Float, nullable=False)
    path_deviation = Column(Float, nullable=False)
    completion_time = Column(Float, nullable=False)
    smoothness = Column(Float, nullable=False)
    pauses = Column(Integer, nullable=False)
    consecutive_success = Column(Integer, nullable=False)
    recommendation = Column(String, nullable=False)
    difficulty = Column(Integer, nullable=False)
    extracted_features = Column(JSON, nullable=True)
    raw_points = Column(JSON, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    child = relationship("Child", back_populates="sessions")
    exercise = relationship("Exercise", back_populates="sessions")
