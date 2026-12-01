from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel
from database import get_db, ScanHistory, User
from typing import Optional
from datetime import datetime, timedelta

router = APIRouter()

class ScanLogCreate(BaseModel):
    user_id: Optional[int] = None
    user_email: Optional[str] = None
    scan_type: str
    detected_condition: str
    confidence: float = 90.0

@router.post("/log")
def log_scan_history(data: ScanLogCreate, db: Session = Depends(get_db)):
    resolved_user_id = data.user_id
    if data.user_email:
        clean_email = data.user_email.strip().lower()
        u = db.query(User).filter(User.email == clean_email).first()
        if u:
            resolved_user_id = u.id
    elif resolved_user_id:
        u = db.query(User).filter(User.id == resolved_user_id).first()
        if not u:
            resolved_user_id = None

    if not resolved_user_id:
        raise HTTPException(status_code=400, detail="Valid user_id or user_email required to log scan")

    record = ScanHistory(
        user_id=resolved_user_id,
        scan_type=data.scan_type,
        detected_condition=data.detected_condition,
        confidence=data.confidence,
        timestamp=datetime.utcnow()
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return {
        "success": True,
        "id": record.id,
        "user_id": record.user_id,
        "scan_type": record.scan_type,
        "detected_condition": record.detected_condition,
        "confidence": record.confidence
    }

@router.get("/{user_id}")
def get_user_history(user_id: int, db: Session = Depends(get_db)):
    history = db.query(ScanHistory).filter(ScanHistory.user_id == user_id).order_by(ScanHistory.timestamp.desc()).all()
    return {"history": history}

@router.get("/graph/{user_id}")
def get_graph_data(user_id: int, db: Session = Depends(get_db)):
    # Aggregate data by day for the graph
    end_date = datetime.utcnow()
    start_date = end_date - timedelta(days=30)
    
    # We want to show a graph of average confidence scores strictly for abnormal conditions over time
    data = db.query(
        func.date(ScanHistory.timestamp).label("date"),
        func.avg(ScanHistory.confidence).label("avg_confidence"),
        func.count(ScanHistory.id).label("scan_count")
    ).filter(
        ScanHistory.user_id == user_id,
        ScanHistory.timestamp >= start_date
    ).group_by(
        func.date(ScanHistory.timestamp)
    ).order_by(
        func.date(ScanHistory.timestamp)
    ).all()
    
    graph_data = [{"date": row.date, "avg_confidence": round(row.avg_confidence, 2), "scan_count": row.scan_count} for row in data]
    return {"graph_data": graph_data}
