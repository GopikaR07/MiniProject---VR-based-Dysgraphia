from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Child, Exercise, SessionRecord
from ..schemas import SessionStartRequest, SessionStartResponse, SessionSubmitRequest, SessionSubmitResponse
from ..services.exercise_service import get_exercise_for_difficulty
from ..services.feature_extractor import extract_features
from ..services.predictor import predictor

router = APIRouter(prefix="/session", tags=["Session"])

@router.get("/exercises")
def list_exercises(db: Session = Depends(get_db)):
    from ..services.exercise_service import seed_exercises_if_empty
    seed_exercises_if_empty(db)
    return db.query(Exercise).order_by(Exercise.difficulty.asc(), Exercise.id.asc()).all()

@router.post("/start", response_model=SessionStartResponse)
def start_session(payload: SessionStartRequest, db: Session = Depends(get_db)):
    child = db.query(Child).filter(Child.id == payload.child_id).first()
    if not child:
        child = Child(name=f"Child_{payload.child_id}", login_pin="1234", current_difficulty=1, consecutive_success=0)
        db.add(child)
        db.commit()
        db.refresh(child)

    if payload.exercise_id:
        exercise = db.query(Exercise).filter(Exercise.id == payload.exercise_id).first()
        if not exercise:
            exercise = get_exercise_for_difficulty(db, child.current_difficulty)
    else:
        exercise = get_exercise_for_difficulty(db, child.current_difficulty)

    return SessionStartResponse(
        session_id=0,
        child_id=child.id,
        current_difficulty=child.current_difficulty,
        exercise=exercise
    )

@router.post("/submit", response_model=SessionSubmitResponse)
def submit_session(payload: SessionSubmitRequest, db: Session = Depends(get_db)):
    # 1. Fetch child and exercise
    child = db.query(Child).filter(Child.id == payload.child_id).first()
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")

    exercise = db.query(Exercise).filter(Exercise.id == payload.exercise_id).first()
    if not exercise:
        raise HTTPException(status_code=404, detail="Exercise template not found")

    # 2. Guardrail check for raw point count
    raw_points_dicts = [{"x": p.x, "y": p.y, "t": p.t} for p in payload.points]
    if len(raw_points_dicts) < 10:
        raise HTTPException(
            status_code=400,
            detail="Too few points captured. Please draw the complete shape on the canvas."
        )

    # 3. Extract 20 features
    features = extract_features(raw_points_dicts, exercise.reference_points)
    if not features:
        raise HTTPException(status_code=400, detail="Feature extraction failed due to invalid trace.")

    # 4. Model 1 Prediction -> quality_label
    quality_label = predictor.predict_model1(features)

    # 5. Extract 5 metrics for Model 2
    metrics = {
        "accuracy": features["trace_accuracy"],
        "path_deviation": features["path_deviation"],
        "completion_time": features["writing_time_sec"],
        "smoothness": features["smoothness"],
        "pauses": features["stops"]
    }

    # 6. Model 2 Prediction -> recommendation (Increase / Maintain / Decrease)
    old_difficulty = child.current_difficulty
    old_consec = child.consecutive_success

    recommendation = predictor.predict_model2(
        metrics=metrics,
        consecutive_success=old_consec,
        current_difficulty=old_difficulty
    )

    # 7. Update child's difficulty and consecutive success counter (bounded 1-5)
    new_difficulty = old_difficulty
    new_consec = old_consec

    if recommendation == "Increase":
        new_consec += 1
        if new_consec >= 1:  # Progress immediately or increment
            new_difficulty = min(5, old_difficulty + 1)
            new_consec = 0
    elif recommendation == "Decrease":
        new_difficulty = max(1, old_difficulty - 1)
        new_consec = 0
    else:  # Maintain
        pass

    child.current_difficulty = new_difficulty
    child.consecutive_success = new_consec

    # 8. Store session record in database
    session_rec = SessionRecord(
        child_id=child.id,
        exercise_id=exercise.id,
        quality_label=quality_label,
        accuracy=metrics["accuracy"],
        path_deviation=metrics["path_deviation"],
        completion_time=metrics["completion_time"],
        smoothness=metrics["smoothness"],
        pauses=metrics["pauses"],
        consecutive_success=old_consec,
        recommendation=recommendation,
        difficulty=old_difficulty,
        extracted_features=features,
        raw_points=raw_points_dicts
    )

    db.add(session_rec)
    db.commit()

    return SessionSubmitResponse(
        quality_label=quality_label,
        metrics=metrics,
        recommendation=recommendation,
        old_difficulty=old_difficulty,
        new_difficulty=new_difficulty,
        consecutive_success=new_consec,
        extracted_features=features
    )
