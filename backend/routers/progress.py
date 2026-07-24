from typing import Optional, Dict
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Child, SessionRecord, Exercise
from ..schemas import ProgressReportResponse, ProgressPoint, CategoryInsight, DifficultyTimelineEvent
from ..services.pdf_generator import generate_pdf_report

router = APIRouter(prefix="/progress", tags=["Progress"])

@router.get("/{child_id}/report")
def download_pdf_report(
    child_id: int,
    range: Optional[str] = Query("week", pattern="^(week|month)$"),
    db: Session = Depends(get_db)
):
    child = db.query(Child).filter(Child.id == child_id).first()
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")

    now = datetime.utcnow()
    cutoff = now - timedelta(days=30 if range == "month" else 7)

    sessions = (
        db.query(SessionRecord)
        .filter(SessionRecord.child_id == child_id)
        .filter(SessionRecord.timestamp >= cutoff)
        .order_by(SessionRecord.timestamp.asc())
        .all()
    )

    if not sessions:
        sessions = db.query(SessionRecord).filter(SessionRecord.child_id == child_id).order_by(SessionRecord.timestamp.asc()).all()

    total_sessions = len(sessions)
    avg_acc = float(sum(s.accuracy for s in sessions) / total_sessions) if total_sessions > 0 else 0.0
    avg_smooth = float(sum(s.smoothness for s in sessions) / total_sessions) if total_sessions > 0 else 0.0

    pdf_bytes = generate_pdf_report(
        child_name=child.name,
        current_difficulty=child.current_difficulty,
        total_sessions=total_sessions,
        avg_acc=avg_acc,
        avg_smooth=avg_smooth,
        history=sessions,
        range_type=range
    )

    filename = f"handwriting_progress_{child.name.replace(' ', '_')}_{range}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )

@router.get("/{child_id}", response_model=ProgressReportResponse)
def get_progress_report(
    child_id: int,
    range: Optional[str] = Query("week", pattern="^(week|month)$"),
    db: Session = Depends(get_db)
):
    child = db.query(Child).filter(Child.id == child_id).first()
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")

    now = datetime.utcnow()
    cutoff = now - timedelta(days=30 if range == "month" else 7)

    sessions = (
        db.query(SessionRecord)
        .filter(SessionRecord.child_id == child_id)
        .filter(SessionRecord.timestamp >= cutoff)
        .order_by(SessionRecord.timestamp.asc())
        .all()
    )

    if not sessions:
        sessions = db.query(SessionRecord).filter(SessionRecord.child_id == child_id).order_by(SessionRecord.timestamp.asc()).all()

    history = [
        ProgressPoint(
            timestamp=s.timestamp,
            accuracy=s.accuracy,
            smoothness=s.smoothness,
            difficulty=s.difficulty,
            quality_label=s.quality_label,
            recommendation=s.recommendation
        )
        for s in sessions
    ]

    total_sessions = len(sessions)
    avg_acc = float(sum(s.accuracy for s in sessions) / total_sessions) if total_sessions > 0 else 0.0
    avg_smooth = float(sum(s.smoothness for s in sessions) / total_sessions) if total_sessions > 0 else 0.0

    # Priority 5 Enrichments: Category Breakdown & Needs Focus / Most Improved
    cat_stats: Dict[str, list] = {}
    ex_stats: Dict[str, list] = {}
    difficulty_timeline = []

    for s in sessions:
        ex_label = s.exercise.label if s.exercise else f"Exercise #{s.exercise_id}"
        ex_cat = s.exercise.category if s.exercise else "general"

        if ex_cat not in cat_stats: cat_stats[ex_cat] = []
        cat_stats[ex_cat].append(s.accuracy)

        if ex_label not in ex_stats: ex_stats[ex_label] = []
        ex_stats[ex_label].append(s.accuracy)

        difficulty_timeline.append(DifficultyTimelineEvent(
            timestamp=s.timestamp,
            difficulty=s.difficulty,
            exercise_label=ex_label,
            recommendation=s.recommendation
        ))

    category_breakdown = [
        CategoryInsight(
            category=cat.capitalize(),
            session_count=len(accs),
            average_accuracy=round(float(sum(accs) / len(accs)), 1)
        )
        for cat, accs in cat_stats.items()
    ]

    # Focus / Improved indicators
    needs_focus = "None"
    most_improved = "None"
    if ex_stats:
        sorted_ex = sorted(ex_stats.items(), key=lambda item: sum(item[1]) / len(item[1]))
        needs_focus = f"{sorted_ex[0][0]} ({round(sum(sorted_ex[0][1])/len(sorted_ex[0][1]), 1)}%)"
        most_improved = f"{sorted_ex[-1][0]} ({round(sum(sorted_ex[-1][1])/len(sorted_ex[-1][1]), 1)}%)"

    return ProgressReportResponse(
        child_id=child.id,
        child_name=child.name,
        total_sessions=total_sessions,
        average_accuracy=round(avg_acc, 2),
        average_smoothness=round(avg_smooth, 3),
        current_difficulty=child.current_difficulty,
        needs_focus_exercise=needs_focus,
        most_improved_exercise=most_improved,
        category_breakdown=category_breakdown,
        difficulty_timeline=difficulty_timeline,
        history=history
    )
