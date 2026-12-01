from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel
from database import get_db, User, Feedback, ScanHistory, VisionTestHistory, Appointment, EmailNotificationLog
import datetime
from typing import Optional, List

router = APIRouter()

class FeedbackCreate(BaseModel):
    user_name: str
    user_email: str
    rating: int
    feature: Optional[str] = "Overall Platform"
    category: Optional[str] = "Experience"
    comments: str

class FeedbackStatusUpdate(BaseModel):
    status: str

# ─── Platform Analytics Overview ───
@router.get("/overview")
def get_admin_overview(db: Session = Depends(get_db)):
    total_users = db.query(User).count()
    total_scans = db.query(ScanHistory).count()
    total_vision_tests = db.query(VisionTestHistory).count()
    total_appointments = db.query(Appointment).count()
    total_feedbacks = db.query(Feedback).count()
    total_notifications = db.query(EmailNotificationLog).count()

    avg_rating_query = db.query(func.avg(Feedback.rating)).scalar()
    avg_rating = round(float(avg_rating_query), 2) if avg_rating_query else 4.85

    # Recent scans count
    eye_scans = db.query(ScanHistory).filter(ScanHistory.scan_type.ilike("%eye%")).count()
    oral_scans = db.query(ScanHistory).filter(
        (ScanHistory.scan_type.ilike("%oral%")) |
        (ScanHistory.scan_type.ilike("%mouth%")) |
        (ScanHistory.scan_type.ilike("%tongue%"))
    ).count()

    return {
        "total_users": max(total_users, 1),
        "total_scans": total_scans,
        "eye_scans": eye_scans,
        "oral_scans": oral_scans,
        "total_vision_tests": total_vision_tests,
        "total_appointments": total_appointments,
        "total_feedbacks": total_feedbacks,
        "total_notifications": total_notifications,
        "average_rating": avg_rating,
        "server_time": datetime.datetime.utcnow().isoformat()
    }

# ─── All Users Records ───
@router.get("/users")
def get_all_users(db: Session = Depends(get_db)):
    users = db.query(User).order_by(User.created_at.desc(), User.id.desc()).all()
    user_records = []

    for u in users:
        scans_count = db.query(ScanHistory).filter(ScanHistory.user_id == u.id).count()
        tests_count = db.query(VisionTestHistory).filter(VisionTestHistory.user_id == u.id).count()
        appts_count = db.query(Appointment).filter(Appointment.user_email == u.email).count()

        user_records.append({
            "id": u.id,
            "name": u.name or "Anonymous Patient",
            "email": u.email,
            "phone": u.phone or None,
            "role": u.role or "user",
            "auth_type": "Password & OTP" if u.hashed_password else "OTP / Social",
            "created_at": u.created_at.strftime("%Y-%m-%d %H:%M") if u.created_at else "Recently",
            "last_login": u.last_login.strftime("%Y-%m-%d %H:%M") if u.last_login else "Active now",
            "total_scans": scans_count,
            "total_vision_tests": tests_count,
            "total_appointments": appts_count,
        })

    return {"users": user_records, "count": len(user_records)}


# ─── Individual User Clinical Audit Details (Scans + Vision Tests + Appointments) ───
@router.get("/users/{user_id}/details")
def get_user_audit_details(user_id: int, db: Session = Depends(get_db)):
    u = db.query(User).filter(User.id == user_id).first()
    if not u:
        raise HTTPException(status_code=404, detail="User not found")

    scans = db.query(ScanHistory).filter(ScanHistory.user_id == u.id).order_by(ScanHistory.timestamp.desc()).all()
    tests = db.query(VisionTestHistory).filter(VisionTestHistory.user_id == u.id).order_by(VisionTestHistory.timestamp.desc()).all()
    appts = db.query(Appointment).filter(Appointment.user_email == u.email).order_by(Appointment.created_at.desc()).all()

    return {
        "user": {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "phone": u.phone,
            "role": u.role,
            "created_at": u.created_at.strftime("%Y-%m-%d %H:%M") if u.created_at else "Recently",
            "last_login": u.last_login.strftime("%Y-%m-%d %H:%M") if u.last_login else "Now"
        },
        "scans": [
            {
                "id": s.id,
                "scan_type": s.scan_type,
                "detected_condition": s.detected_condition,
                "confidence": round(float(s.confidence), 1) if s.confidence is not None else 0.0,
                "timestamp": s.timestamp.strftime("%Y-%m-%d %H:%M") if s.timestamp else "Recently"
            }
            for s in scans
        ],
        "vision_tests": [
            {
                "id": t.id,
                "test_type": t.test_type,
                "test_title": t.test_title,
                "summary_result": t.summary_result,
                "timestamp": t.timestamp.strftime("%Y-%m-%d %H:%M") if t.timestamp else "Recently"
            }
            for t in tests
        ],
        "appointments": [
            {
                "id": a.id,
                "doctor_name": a.doctor_name,
                "date": a.date,
                "time": a.time,
                "status": a.status
            }
            for a in appts
        ]
    }

# ─── Feedbacks & User Experience Log ───
@router.get("/feedbacks")
def get_all_feedbacks(category: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Feedback)
    if category and category != "all":
        query = query.filter(Feedback.category == category)
    
    feedbacks = query.order_by(Feedback.created_at.desc()).all()

    return {
        "feedbacks": [
            {
                "id": f.id,
                "user_name": f.user_name,
                "user_email": f.user_email,
                "rating": f.rating,
                "feature": f.feature,
                "sentiment": f.sentiment,
                "category": f.category,
                "comments": f.comments,
                "status": f.status,
                "created_at": f.created_at.strftime("%Y-%m-%d %H:%M") if f.created_at else "Recently"
            }
            for f in feedbacks
        ],
        "count": len(feedbacks)
    }

# ─── Submit Feedback (Public / Authenticated Patient) ───
@router.post("/feedbacks")
def submit_feedback(data: FeedbackCreate, db: Session = Depends(get_db)):
    rating = max(1, min(5, data.rating))
    sentiment = "Positive" if rating >= 4 else ("Neutral" if rating == 3 else "Needs Attention")

    new_feedback = Feedback(
        user_name=data.user_name or "Verified User",
        user_email=data.user_email or "patient@drglance.com",
        rating=rating,
        feature=data.feature or "Overall Platform",
        category=data.category or "Experience",
        sentiment=sentiment,
        comments=data.comments,
        status="Reviewed",
        created_at=datetime.datetime.utcnow()
    )
    db.add(new_feedback)
    db.commit()
    db.refresh(new_feedback)

    return {
        "success": True,
        "message": "Thank you for your valuable feedback! It has been logged in the clinical registry.",
        "feedback_id": new_feedback.id
    }

# ─── Update Feedback Status (Admin) ───
@router.patch("/feedbacks/{feedback_id}/status")
def update_feedback_status(feedback_id: int, req: FeedbackStatusUpdate, db: Session = Depends(get_db)):
    fb = db.query(Feedback).filter(Feedback.id == feedback_id).first()
    if not fb:
        raise HTTPException(status_code=404, detail="Feedback not found")
    
    fb.status = req.status
    db.commit()
    return {"success": True, "message": f"Feedback status updated to {req.status}"}

# ─── Seed Demo Records if Empty ───
@router.post("/seed-demo")
def seed_demo_data(db: Session = Depends(get_db)):
    # Check if feedbacks exist
    if db.query(Feedback).count() == 0:
        demo_feedbacks = [
            Feedback(
                user_name="Dr. Alok Sharma",
                user_email="alok.sharma@gmail.com",
                rating=5,
                feature="Vision & Acuity Test",
                category="Accuracy / Diagnostic",
                sentiment="Positive",
                comments="The Landolt C timed auto-blur is clinically brilliant! Prevents squinting and measures genuine refractive acuity accurately.",
                status="Reviewed",
                created_at=datetime.datetime.utcnow() - datetime.timedelta(days=1)
            ),
            Feedback(
                user_name="Pooja Mehra",
                user_email="pooja.m@gmail.com",
                rating=5,
                feature="AI Eye Screening",
                category="Experience",
                sentiment="Positive",
                comments="Detected my dry eye and fatigue instantly. The recommendation of preservative-free drops and 20-20-20 rule was very helpful.",
                status="Resolved",
                created_at=datetime.datetime.utcnow() - datetime.timedelta(days=2)
            ),
            Feedback(
                user_name="Rajesh Khanna",
                user_email="rajesh.khanna@gmail.com",
                rating=4,
                feature="Tongue Pathology Check",
                category="UI / Usability",
                sentiment="Positive",
                comments="Tongue test caught my mild white coating and suggested copper scraping and probiotic rinses. Very seamless flow.",
                status="Reviewed",
                created_at=datetime.datetime.utcnow() - datetime.timedelta(days=3)
            ),
            Feedback(
                user_name="Aarav Verma",
                user_email="aarav.v@gmail.com",
                rating=5,
                feature="Overall Platform",
                category="Experience",
                sentiment="Positive",
                comments="Login with Gmail OTP is so smooth! No password remembering hassle and instant access to all diagnostic modules.",
                status="Reviewed",
                created_at=datetime.datetime.utcnow() - datetime.timedelta(hours=4)
            )
        ]
        db.add_all(demo_feedbacks)
        db.commit()

    # Ensure sole administrator user exists
    admin_user = db.query(User).filter(User.email == "tisabiswal29@gmail.com").first()
    if not admin_user:
        admin_user = User(
            email="tisabiswal29@gmail.com",
            name="Tisa Biswal",
            role="admin",
            created_at=datetime.datetime.utcnow() - datetime.timedelta(days=10),
            last_login=datetime.datetime.utcnow()
        )
        db.add(admin_user)
        db.commit()

    if db.query(EmailNotificationLog).count() == 0:
        demo_notifications = [
            EmailNotificationLog(
                recipient_email="tisab@gmail.com",
                recipient_name="Dr. Tisa",
                subject="[VIRA Daily Health] 🥗 Nutrition Therapy & 👁️ Regular Checkup Digest for Dr. Tisa",
                notification_type="Daily Checkup & Diet Digest",
                status="Delivered (SMTP TLS)",
                sent_at=datetime.datetime.utcnow() - datetime.timedelta(hours=2),
                content_preview="Nutrients: Omega-3s, Lutein & Zeaxanthin | Checkup: Visual Acuity & Refraction (Timed Blur Checkup)"
            ),
            EmailNotificationLog(
                recipient_email="pooja.m@gmail.com",
                recipient_name="Pooja Mehra",
                subject="[VIRA Daily Health] 🥗 Nutrition Therapy & 👁️ Regular Checkup Digest for Pooja Mehra",
                notification_type="Daily Checkup & Diet Digest",
                status="Delivered (SMTP TLS)",
                sent_at=datetime.datetime.utcnow() - datetime.timedelta(hours=6),
                content_preview="Nutrients: Vitamin C, Zinc & Bioflavonoids | Checkup: 6-Month Dental Prophylaxis & Scaling Alert"
            )
        ]
        db.add_all(demo_notifications)
        db.commit()

    return {"success": True, "message": "Demo data initialized successfully"}
