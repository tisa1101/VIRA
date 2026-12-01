from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from database import get_db, VisionTestHistory, User
from pydantic import BaseModel
from typing import Optional, List
import datetime
import json

router = APIRouter()

class VisionTestCreate(BaseModel):
    user_id: Optional[int] = None
    user_email: Optional[str] = None
    test_type: str
    test_title: str
    summary_result: str
    details_json: str

@router.post("")
def create_vision_test_result(data: VisionTestCreate, db: Session = Depends(get_db)):
    resolved_user_id = data.user_id
    if data.user_email:
        u = db.query(User).filter(User.email == data.user_email.strip().lower()).first()
        if u:
            resolved_user_id = u.id

    record = VisionTestHistory(
        user_id=resolved_user_id,
        test_type=data.test_type,
        test_title=data.test_title,
        summary_result=data.summary_result,
        details_json=data.details_json,
        timestamp=datetime.datetime.utcnow()
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return {
        "id": record.id,
        "user_id": record.user_id,
        "test_type": record.test_type,
        "test_title": record.test_title,
        "summary_result": record.summary_result,
        "timestamp": record.timestamp.isoformat()
    }

@router.get("")
def list_vision_test_results(
    user_id: Optional[int] = None,
    test_type: Optional[str] = None,
    limit: int = 50,
    db: Session = Depends(get_db)
):
    query = db.query(VisionTestHistory)
    if user_id:
        query = query.filter(VisionTestHistory.user_id == user_id)
    if test_type and test_type != "all":
        query = query.filter(VisionTestHistory.test_type == test_type)
    
    records = query.order_by(VisionTestHistory.timestamp.desc()).limit(limit).all()
    
    return [
        {
            "id": r.id,
            "user_id": r.user_id,
            "test_type": r.test_type,
            "test_title": r.test_title,
            "summary_result": r.summary_result,
            "details": json.loads(r.details_json) if r.details_json else {},
            "timestamp": r.timestamp.isoformat()
        }
        for r in records
    ]

@router.delete("/{record_id}")
def delete_vision_test_result(record_id: int, db: Session = Depends(get_db)):
    record = db.query(VisionTestHistory).filter(VisionTestHistory.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Test record not found")
    db.delete(record)
    db.commit()
    return {"message": "Test record deleted successfully"}

@router.delete("")
def clear_all_vision_test_results(user_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(VisionTestHistory)
    if user_id:
        query = query.filter(VisionTestHistory.user_id == user_id)
    deleted_count = query.delete(synchronize_session=False)
    db.commit()
    return {"message": f"Deleted {deleted_count} test records"}
