from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Child
from ..schemas import ChildCreate, ChildResponse

router = APIRouter(prefix="/children", tags=["Children"])

@router.post("", response_model=ChildResponse, status_code=status.HTTP_201_CREATED)
def create_or_get_child(payload: ChildCreate, db: Session = Depends(get_db)):
    child = db.query(Child).filter(Child.name == payload.name).first()
    if not child:
        child = Child(
            name=payload.name,
            login_pin=payload.login_pin,
            current_difficulty=1,
            consecutive_success=0
        )
        db.add(child)
        db.commit()
        db.refresh(child)
    return child

@router.get("", response_model=List[ChildResponse])
def list_children(db: Session = Depends(get_db)):
    return db.query(Child).all()

@router.get("/{child_id}", response_model=ChildResponse)
def get_child(child_id: int, db: Session = Depends(get_db)):
    child = db.query(Child).filter(Child.id == child_id).first()
    if not child:
        raise HTTPException(status_code=404, detail="Child not found")
    return child
