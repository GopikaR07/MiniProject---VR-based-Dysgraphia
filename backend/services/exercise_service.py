import numpy as np
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from ..models import Exercise

def generate_reference_points(label: str, difficulty: int) -> List[Dict[str, float]]:
    """
    Generates reference point path [(x,y)] for template tracing in 0..300 canvas space.
    """
    num_pts = 60
    t = np.linspace(0, 2 * np.pi, num_pts)
    points = []

    if label == "Circle":
        # Centered circle (150, 150), radius 80
        for angle in t:
            x = 150 + 80 * np.cos(angle)
            y = 150 + 80 * np.sin(angle)
            points.append({"x": round(float(x), 2), "y": round(float(y), 2)})
    elif label == "Square":
        # Box from 70 to 230
        side = np.linspace(70, 230, 15)
        # Top
        for x in side: points.append({"x": round(float(x), 2), "y": 70.0})
        # Right
        for y in side: points.append({"x": 230.0, "y": round(float(y), 2)})
        # Bottom
        for x in reversed(side): points.append({"x": round(float(x), 2), "y": 230.0})
        # Left
        for y in reversed(side): points.append({"x": 70.0, "y": round(float(y), 2)})
    elif label == "Triangle":
        # Peak at (150, 60), Left at (60, 240), Right at (240, 240)
        p1 = np.column_stack((np.linspace(150, 60, 20), np.linspace(60, 240, 20)))
        p2 = np.column_stack((np.linspace(60, 240, 20), np.linspace(240, 240, 20)))
        p3 = np.column_stack((np.linspace(240, 150, 20), np.linspace(240, 60, 20)))
        all_p = np.vstack((p1, p2, p3))
        for pt in all_p:
            points.append({"x": round(float(pt[0]), 2), "y": round(float(pt[1]), 2)})
    elif label == "Letter A":
        # Apex (150, 50), Bottom-left (70, 250), Bottom-right (230, 250), Bar (100..200, 170)
        leg1 = np.column_stack((np.linspace(70, 150, 20), np.linspace(250, 50, 20)))
        leg2 = np.column_stack((np.linspace(150, 230, 20), np.linspace(50, 250, 20)))
        bar = np.column_stack((np.linspace(100, 200, 20), np.full(20, 170)))
        all_p = np.vstack((leg1, leg2, bar))
        for pt in all_p:
            points.append({"x": round(float(pt[0]), 2), "y": round(float(pt[1]), 2)})
    elif label == "Letter B":
        # Vertical spine + two semi-circles
        spine = np.column_stack((np.full(20, 80), np.linspace(50, 250, 20)))
        t_top = np.linspace(-np.pi/2, np.pi/2, 20)
        top_loop = np.column_stack((80 + 50 * np.cos(t_top), 100 + 50 * np.sin(t_top)))
        bot_loop = np.column_stack((80 + 50 * np.cos(t_top), 200 + 50 * np.sin(t_top)))
        all_p = np.vstack((spine, top_loop, bot_loop))
        for pt in all_p:
            points.append({"x": round(float(pt[0]), 2), "y": round(float(pt[1]), 2)})
    elif label == "Number 1":
        # Straight vertical stroke + small top beak
        beak = np.column_stack((np.linspace(110, 150, 10), np.linspace(90, 50, 10)))
        stem = np.column_stack((np.full(30, 150), np.linspace(50, 250, 30)))
        base = np.column_stack((np.linspace(100, 200, 20), np.full(20, 250)))
        all_p = np.vstack((beak, stem, base))
        for pt in all_p:
            points.append({"x": round(float(pt[0]), 2), "y": round(float(pt[1]), 2)})
    else:
        # Default figure 8 / infinity curve for advanced difficulty
        for angle in t:
            x = 150 + 90 * np.sin(angle)
            y = 150 + 90 * np.sin(angle) * np.cos(angle)
            points.append({"x": round(float(x), 2), "y": round(float(y), 2)})

    return points

DEFAULT_EXERCISES = [
    {"label": "Circle", "category": "shape", "difficulty": 1},
    {"label": "Square", "category": "shape", "difficulty": 1},
    {"label": "Number 1", "category": "number", "difficulty": 2},
    {"label": "Triangle", "category": "shape", "difficulty": 2},
    {"label": "Letter A", "category": "letter", "difficulty": 3},
    {"label": "Letter B", "category": "letter", "difficulty": 4},
    {"label": "Infinity Loop", "category": "shape", "difficulty": 5},
]

def seed_exercises_if_empty(db: Session):
    count = db.query(Exercise).count()
    if count == 0:
        for ex in DEFAULT_EXERCISES:
            pts = generate_reference_points(ex["label"], ex["difficulty"])
            db_ex = Exercise(
                label=ex["label"],
                category=ex["category"],
                difficulty=ex["difficulty"],
                reference_points=pts
            )
            db.add(db_ex)
        db.commit()

def get_exercise_for_difficulty(db: Session, difficulty: int) -> Exercise:
    seed_exercises_if_empty(db)
    # Bound difficulty 1..5
    diff = max(1, min(5, difficulty))
    ex = db.query(Exercise).filter(Exercise.difficulty == diff).first()
    if not ex:
        ex = db.query(Exercise).first()
    return ex
