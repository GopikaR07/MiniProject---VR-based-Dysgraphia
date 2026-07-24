from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field

class Point(BaseModel):
    x: float
    y: float
    t: float

class ChildCreate(BaseModel):
    name: str
    login_pin: str = "1234"

class ChildResponse(BaseModel):
    id: int
    name: str
    current_difficulty: int
    consecutive_success: int
    created_at: datetime

    class Config:
        from_attributes = True

class ExerciseResponse(BaseModel):
    id: int
    label: str
    category: str
    difficulty: int
    reference_points: List[Dict[str, float]]

    class Config:
        from_attributes = True

class SessionStartRequest(BaseModel):
    child_id: int
    exercise_id: Optional[int] = None

class SessionStartResponse(BaseModel):
    session_id: int
    child_id: int
    current_difficulty: int
    exercise: ExerciseResponse

class SessionSubmitRequest(BaseModel):
    child_id: int
    exercise_id: int
    points: List[Point]

class SessionSubmitResponse(BaseModel):
    quality_label: str
    metrics: Dict[str, float]
    recommendation: str
    old_difficulty: int
    new_difficulty: int
    consecutive_success: int
    extracted_features: Dict[str, float]

class ProgressPoint(BaseModel):
    timestamp: datetime
    accuracy: float
    smoothness: float
    difficulty: int
    quality_label: str
    recommendation: str

class CategoryInsight(BaseModel):
    category: str
    session_count: int
    average_accuracy: float

class DifficultyTimelineEvent(BaseModel):
    timestamp: datetime
    difficulty: int
    exercise_label: str
    recommendation: str

class ProgressReportResponse(BaseModel):
    child_id: int
    child_name: str
    total_sessions: int
    average_accuracy: float
    average_smoothness: float
    current_difficulty: int
    needs_focus_exercise: Optional[str] = "None"
    most_improved_exercise: Optional[str] = "None"
    category_breakdown: List[CategoryInsight] = []
    difficulty_timeline: List[DifficultyTimelineEvent] = []
    history: List[ProgressPoint]
