from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import datetime

SQLALCHEMY_DATABASE_URL = "sqlite:///./health_monitor.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String, nullable=True)
    name = Column(String)
    role = Column(String, default="user") # "admin", "user", "clinician"
    phone = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    last_login = Column(DateTime, default=datetime.datetime.utcnow)

class EmailOTP(Base):
    __tablename__ = "email_otps"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, index=True)
    otp_code = Column(String)
    expires_at = Column(DateTime)
    is_verified = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class PhoneOTP(Base):
    __tablename__ = "phone_otps"
    id = Column(Integer, primary_key=True, index=True)
    phone = Column(String, index=True)
    otp_code = Column(String)
    expires_at = Column(DateTime)
    is_verified = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Feedback(Base):
    __tablename__ = "feedbacks"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True)
    user_name = Column(String)
    user_email = Column(String)
    rating = Column(Integer, default=5) # 1 to 5 stars
    feature = Column(String, default="Overall Platform") # "Vision & Acuity Test", "AI Eye Screening", "Tongue Pathology Check", "AI Oral Screening", "Clinic Booking", "Overall Platform"
    sentiment = Column(String, default="Positive") # "Positive", "Neutral", "Needs Attention"
    category = Column(String, default="Experience") # "Experience", "Accuracy / Diagnostic", "UI / Usability", "Bug Report", "Feature Suggestion"
    comments = Column(String)
    status = Column(String, default="Reviewed") # "Pending", "Reviewed", "Resolved"
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class ScanHistory(Base):
    __tablename__ = "scan_history"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer)
    scan_type = Column(String) # eye, oral, full
    detected_condition = Column(String)
    confidence = Column(Float)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

class Appointment(Base):
    __tablename__ = "appointments"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True)
    user_email = Column(String)
    user_name = Column(String)
    doctor_name = Column(String)
    doctor_specialty = Column(String)
    facility_name = Column(String, nullable=True)
    facility_address = Column(String, nullable=True)
    facility_phone = Column(String, nullable=True)
    date = Column(String)
    time = Column(String)
    appointment_type = Column(String)
    reason = Column(String)
    status = Column(String, default="Confirmed")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class VisionTestHistory(Base):
    __tablename__ = "vision_test_history"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True)
    test_type = Column(String)  # acuity, astigmatism, nearfar, color_perception, daltonism, contrast
    test_title = Column(String)
    summary_result = Column(String)
    details_json = Column(String)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

class EmailNotificationLog(Base):
    __tablename__ = "email_notifications_log"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True)
    recipient_email = Column(String, index=True)
    recipient_name = Column(String)
    subject = Column(String)
    notification_type = Column(String, default="Daily Checkup & Diet")
    status = Column(String, default="Delivered")
    sent_at = Column(DateTime, default=datetime.datetime.utcnow)
    content_preview = Column(String)

class UserReminderPreference(Base):
    __tablename__ = "user_reminder_preferences"
    id = Column(Integer, primary_key=True, index=True)
    user_email = Column(String, unique=True, index=True)
    checkup_reminders = Column(Integer, default=1)
    diet_tips = Column(Integer, default=1)
    eye_care = Column(Integer, default=1)
    oral_hygiene = Column(Integer, default=1)
    preferred_time = Column(String, default="09:00")
    updated_at = Column(DateTime, default=datetime.datetime.utcnow)

Base.metadata.create_all(bind=engine)

# Safe SQLite table migration helper
def run_db_migrations():
    import sqlite3
    try:
        con = sqlite3.connect("health_monitor.db")
        cur = con.cursor()
        user_cols = [c[1] for c in cur.execute("PRAGMA table_info(users);").fetchall()]
        if "role" not in user_cols:
            cur.execute("ALTER TABLE users ADD COLUMN role VARCHAR DEFAULT 'user';")
        if "phone" not in user_cols:
            cur.execute("ALTER TABLE users ADD COLUMN phone VARCHAR;")
        if "created_at" not in user_cols:
            cur.execute("ALTER TABLE users ADD COLUMN created_at DATETIME;")
        if "last_login" not in user_cols:
            cur.execute("ALTER TABLE users ADD COLUMN last_login DATETIME;")
        con.commit()
        con.close()
    except Exception as e:
        print("Database migration check:", e)

run_db_migrations()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
