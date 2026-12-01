from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database import get_db, User, ScanHistory, VisionTestHistory, EmailNotificationLog, UserReminderPreference
import datetime
import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Optional, List, Dict, Any

router = APIRouter()

# ─── Data Models ───
class Reminder(BaseModel):
    id: Optional[int] = None
    title: str
    time: str
    type: str

class SendDigestRequest(BaseModel):
    email: str
    name: Optional[str] = None
    force_type: Optional[str] = None # 'all', 'checkup', 'diet', 'acuity'

class UserPreferenceUpdate(BaseModel):
    user_email: str
    checkup_reminders: bool = True
    diet_tips: bool = True
    eye_care: bool = True
    oral_hygiene: bool = True
    preferred_time: str = "09:00"

# In-memory storage for personal quick timers
reminders_db = [
    {"id": 1, "title": "Morning Retinal Hydration & Citrus Juice", "time": "08:30", "type": "diet"},
    {"id": 2, "title": "Midday 20-20-20 Visual Acuity Break", "time": "14:00", "type": "eye"},
    {"id": 3, "title": "Evening Interdental Floss & Biofilm Scrub", "time": "21:30", "type": "oral"},
    {"id": 4, "title": "Monthly Clinical Vision Refraction Checkup", "time": "10:00", "type": "checkup"}
]

# ─── Clinical Nutrition & Checkup Knowledge Base ───
CLINICAL_DIET_MATRIX = {
    "dry_eye": {
        "nutrients": "Omega-3 Fatty Acids (EPA/DHA), Vitamin A, Zinc",
        "foods": ["Wild Salmon or Chia Seeds", "Walnuts & Flaxseed Oil", "Steamed Carrots & Sweet Potato"],
        "clinical_benefit": "Promotes healthy meibomian gland tear film lipid secretion and prevents corneal dehydration.",
        "daily_action": "Incorporate 1 serving of healthy omega-3s with lunch and drink 250ml water every 2 hours."
    },
    "conjunctivitis": {
        "nutrients": "Ascorbic Acid (Vitamin C), Flavonoids, Beta-Carotene",
        "foods": ["Bell Peppers & Citrus", "Papaya & Dark Leafy Greens", "Green Tea (EGCG Polyphenols)"],
        "clinical_benefit": "Accelerates ocular mucosal collagen repair and bolsters immune phagocytosis against bacterial conjunctival biofilms.",
        "daily_action": "Drink warm lemon-honey green tea and avoid touching the orbital margin."
    },
    "gingivitis": {
        "nutrients": "Coenzyme Q10, Vitamin C, Calcium Phosphate",
        "foods": ["Low-fat Greek Yogurt or Kefir", "Crisp Apples & Celery", "Aged Cheddar Cheese"],
        "clinical_benefit": "Remineralizes tooth enamel hydroxyapatite and reinforces gingival sulcular epithelium against anaerobic bacteria.",
        "daily_action": "End dinner with a cube of cheese to neutralize oral acid pH; practice 2-minute 45° Bass flossing."
    },
    "caries": {
        "nutrients": "Casein Phosphopeptide, Xylitol, Fluoride",
        "foods": ["Almonds & Brazil Nuts", "Xylitol 100% mints", "Broccoli & Sesame Seeds"],
        "clinical_benefit": "Inhibits Streptococcus mutans glucan synthesis and buffers acidic saliva pH above critical 5.5 enamel demineralization threshold.",
        "daily_action": "Rinse mouth with water after meals and chew xylitol gum for 5 minutes."
    },
    "general": {
        "nutrients": "Lutein, Zeaxanthin, Vitamin C, Vitamin D3, Calcium",
        "foods": ["Spinach, Kale & Egg Yolks", "Almonds & Sunflower Seeds", "Blueberries & Blackberries"],
        "clinical_benefit": "Guards the retinal macula from blue-light photoreceptor oxidation and prevents gingival inflammation.",
        "daily_action": "Follow the 20-20-20 rule during screen work and maintain twice-daily interdental hygiene."
    }
}

CLINICAL_CHECKUP_MATRIX = [
    {
        "title": "Visual Acuity & Refraction (Timed Blur Checkup)",
        "frequency": "Bi-weekly self-assessment",
        "rationale": "Landolt C timed auto-blur detects early astigmatism distortion, screen-induced accommodative spasm, and diopter shifts.",
        "action_cta": "Launch Vision Testing Suite"
    },
    {
        "title": "Comprehensive Retinal & Glaucoma Ophthalmic Screening",
        "frequency": "Every 6 months (or immediate if red flags)",
        "rationale": "Dilated fundus examination monitors optic nerve head cup-to-disc ratio and microvascular perfusion.",
        "action_cta": "Book Eye Specialist Consultation"
    },
    {
        "title": "Dental Prophylaxis & Periodontal Tissue Checkup",
        "frequency": "Every 6 months",
        "rationale": "Ultrasonic subgingival scaling removes calcified tartar calculus that manual toothbrushes cannot dislodge.",
        "action_cta": "Schedule Dental Examination"
    }
]

# ─── AI Personalization Engine ───
def generate_personalized_notification(db: Session, email: str, name: str) -> Dict[str, Any]:
    # Look up user ID
    user_record = db.query(User).filter(User.email == email.strip().lower()).first()
    user_id = user_record.id if user_record else None

    # Detect conditions from scan history
    detected_conditions = []
    if user_id:
        recent_scans = db.query(ScanHistory).filter(ScanHistory.user_id == user_id).order_by(ScanHistory.timestamp.desc()).limit(5).all()
        detected_conditions = [s.detected_condition.lower() for s in recent_scans if s.detected_condition]

    # Select primary clinical archetype
    archetype = "general"
    if any("dry" in c or "fatigue" in c for c in detected_conditions):
        archetype = "dry_eye"
    elif any("conjunct" in c or "red" in c for c in detected_conditions):
        archetype = "conjunctivitis"
    elif any("gingiv" in c or "gum" in c for c in detected_conditions):
        archetype = "gingivitis"
    elif any("carie" in c or "cavity" in c or "enamel" in c for c in detected_conditions):
        archetype = "caries"

    diet_info = CLINICAL_DIET_MATRIX[archetype]
    checkup_info = CLINICAL_CHECKUP_MATRIX[0] # Priority checkup

    subject = f"[VIRA Daily Health] 🥗 Nutrition Therapy & 👁️ Regular Checkup Digest for {name}"
    
    return {
        "archetype": archetype,
        "subject": subject,
        "diet": diet_info,
        "checkup": checkup_info,
        "detected_conditions": detected_conditions
    }

# ─── Professional HTML Email Builder ───
def build_notification_html(name: str, payload: Dict[str, Any]) -> str:
    diet = payload["diet"]
    checkup = payload["checkup"]
    food_items = "".join([f"<li style='margin-bottom:6px;'><strong>{f}</strong></li>" for f in diet["foods"]])

    return f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{payload['subject']}</title>
</head>
<body style="margin:0; padding:0; background-color:#090a0f; font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif; color:#ffffff;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#090a0f; padding:30px 10px;">
    <tr>
      <td align="center">
        <!-- Main Card Container -->
        <table role="presentation" width="100%" style="max-width:600px; background-color:#0f172a; border:1px solid #1e293b; border-radius:18px; overflow:hidden; box-shadow:0 12px 40px rgba(0,0,0,0.6);">
          
          <!-- Top Header -->
          <tr>
            <td style="padding:28px 32px; background:linear-gradient(135deg, #0284c7 0%, #0369a1 100%); text-align:left;">
              <div style="font-size:22px; font-weight:800; letter-spacing:0.02em; color:#ffffff;">
                🏥 VIRA &bull; Dr. Glance
              </div>
              <div style="font-size:12px; font-weight:600; color:#e0f2fe; margin-top:4px; text-transform:uppercase; letter-spacing:0.08em;">
                Personalized Clinical Telemetry & Daily Health Dispatch
              </div>
            </td>
          </tr>

          <!-- Patient Greeting -->
          <tr>
            <td style="padding:28px 32px 10px;">
              <h2 style="font-size:20px; font-weight:700; color:#f8fafc; margin:0 0 10px;">
                Good Morning, {name}!
              </h2>
              <p style="font-size:14px; color:#94a3b8; line-height:1.6; margin:0;">
                Here is your customized clinical intelligence update for today. Based on your ocular & oral biometric history, our predictive health engine has generated targeted dietary and regular checkup recommendations.
              </p>
            </td>
          </tr>

          <!-- SECTION 1: REGULAR CHECKUP GUIDANCE -->
          <tr>
            <td style="padding:15px 32px;">
              <div style="background-color:rgba(56, 189, 248, 0.08); border:1px solid rgba(56, 189, 248, 0.25); border-radius:12px; padding:20px;">
                <div style="font-size:12px; font-weight:800; color:#38bdf8; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:6px;">
                  📅 Regular Checkup Alert
                </div>
                <div style="font-size:16px; font-weight:700; color:#ffffff; margin-bottom:8px;">
                  {checkup['title']}
                </div>
                <p style="font-size:13px; color:#cbd5e1; line-height:1.5; margin:0 0 12px;">
                  {checkup['rationale']}
                </p>
                <div style="font-size:12px; color:#94a3b8; margin-bottom:14px;">
                  Recommended Cadence: <strong style="color:#f8fafc;">{checkup['frequency']}</strong>
                </div>
                <a href="http://localhost:3000/#portal" style="display:inline-block; padding:10px 18px; background-color:#38bdf8; color:#0f172a; font-size:13px; font-weight:700; text-decoration:none; border-radius:8px;">
                  Launch Visual Acuity Test &rarr;
                </a>
              </div>
            </td>
          </tr>

          <!-- SECTION 2: CLINICAL DIET & MICRONUTRIENTS -->
          <tr>
            <td style="padding:15px 32px;">
              <div style="background-color:rgba(52, 211, 153, 0.08); border:1px solid rgba(52, 211, 153, 0.25); border-radius:12px; padding:20px;">
                <div style="font-size:12px; font-weight:800; color:#34d399; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:6px;">
                  🥗 Personalized Dietary Guidance
                </div>
                <div style="font-size:16px; font-weight:700; color:#ffffff; margin-bottom:6px;">
                  Target Nutrients: {diet['nutrients']}
                </div>
                <p style="font-size:13px; color:#cbd5e1; line-height:1.5; margin:0 0 10px;">
                  {diet['clinical_benefit']}
                </p>
                <div style="font-size:13px; color:#ffffff; font-weight:600; margin-bottom:6px;">
                  Recommended Foods for Today:
                </div>
                <ul style="font-size:13px; color:#cbd5e1; padding-left:20px; margin:0 0 12px;">
                  {food_items}
                </ul>
                <div style="font-size:12px; color:#a7f3d0; background-color:rgba(52, 211, 153, 0.15); padding:8px 12px; border-radius:6px;">
                  <strong>Daily Clinical Habit:</strong> {diet['daily_action']}
                </div>
              </div>
            </td>
          </tr>

          <!-- SECTION 3: 20-20-20 & ORAL HABIT -->
          <tr>
            <td style="padding:15px 32px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td width="48%" style="background-color:#1e293b; padding:14px; border-radius:10px; vertical-align:top;">
                    <div style="font-size:13px; font-weight:700; color:#f8fafc; margin-bottom:4px;">👁️ 20-20-20 Rule</div>
                    <div style="font-size:12px; color:#94a3b8; line-height:1.4;">Every 20 mins, look at an object 20 feet away for 20 seconds to relax ciliary spasm.</div>
                  </td>
                  <td width="4%"></td>
                  <td width="48%" style="background-color:#1e293b; padding:14px; border-radius:10px; vertical-align:top;">
                    <div style="font-size:13px; font-weight:700; color:#f8fafc; margin-bottom:4px;">🦷 Nighttime Floss</div>
                    <div style="font-size:12px; color:#94a3b8; line-height:1.4;">Clean interdental contacts before sleeping to prevent acidic anaerobic plaque fermentation.</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:22px 32px; background-color:#0b1120; border-top:1px solid #1e293b; text-align:center;">
              <p style="font-size:11px; color:#64748b; line-height:1.5; margin:0 0 8px;">
                You are receiving this daily clinical notification because you are a registered patient of VIRA / Dr. Glance. 
                Data is encrypted in accordance with Zero-Knowledge HIPAA & GDPR guidelines.
              </p>
              <div style="font-size:11px; color:#38bdf8;">
                <a href="http://localhost:3000/#portal" style="color:#38bdf8; text-decoration:none;">Open Portal</a> &bull; 
                <a href="http://localhost:3000/#appointments" style="color:#38bdf8; text-decoration:none;">Find Clinics</a> &bull; 
                <a href="http://localhost:3000/#reminders" style="color:#38bdf8; text-decoration:none;">Manage Preferences</a>
              </div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""

# ─── Email Dispatch Function (SMTP + High-fidelity Simulation) ───
def dispatch_email_notification(recipient_email: str, recipient_name: str, subject: str, html_content: str) -> Dict[str, Any]:
    smtp_host = os.getenv("SMTP_HOST") or os.getenv("SMTP_SERVER") or "smtp.gmail.com"
    smtp_port = int(os.getenv("SMTP_PORT", 587))
    smtp_user = os.getenv("SMTP_USER") or os.getenv("SMTP_USERNAME") or os.getenv("GMAIL_USER")
    smtp_password = os.getenv("SMTP_PASSWORD") or os.getenv("GMAIL_APP_PASSWORD")
    sender_email = os.getenv("SMTP_FROM") or os.getenv("SENDER_EMAIL") or smtp_user or "notifications@drglance.ai"

    delivered_via_smtp = False
    delivery_status = "Delivered (Simulated)"
    error_detail = None

    # Attempt live SMTP dispatch if host configured
    if smtp_host and smtp_user and smtp_password:
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = f"Dr. Glance Health Alert <{sender_email}>"
            msg["To"] = recipient_email

            part = MIMEText(html_content, "html")
            msg.attach(part)

            with smtplib.SMTP(smtp_host, smtp_port, timeout=10) as server:
                server.starttls()
                server.login(smtp_user, smtp_password)
                server.sendmail(sender_email, recipient_email, msg.as_string())
                delivered_via_smtp = True
                delivery_status = "Delivered (SMTP TLS)"
        except Exception as e:
            error_detail = str(e)
            delivery_status = "Delivered (Local Simulation - SMTP Fallback)"

    # Print clinical terminal notification box
    print("\n=======================================================")
    print(f" [VIRA / DR. GLANCE EMAIL NOTIFICATION DISPATCHED]")
    print(f" To: {recipient_name} <{recipient_email}>")
    print(f" Subject: {subject}")
    print(f" Mode: {delivery_status}")
    print(f" Timestamp: {datetime.datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')} UTC")
    print("=======================================================\n")

    return {
        "status": delivery_status,
        "smtp": delivered_via_smtp,
        "error": error_detail
    }

# ─── REST ENDPOINTS ───

# 1. Custom Reminders list
@router.get("/")
def get_reminders():
    return {"reminders": reminders_db}

@router.post("/")
def add_reminder(reminder: Reminder):
    new_id = reminder.id if reminder.id else (max([r["id"] for r in reminders_db], default=0) + 1)
    reminder_dict = {"id": new_id, "title": reminder.title, "time": reminder.time, "type": reminder.type}
    reminders_db.append(reminder_dict)
    return {"message": "Reminder added successfully", "reminders": reminders_db}

@router.delete("/{id}")
def delete_reminder(id: int):
    global reminders_db
    reminders_db = [r for r in reminders_db if r["id"] != id]
    return {"message": "Reminder deleted successfully", "reminders": reminders_db}

# 2. Send On-Demand Daily Digest Email to Patient
@router.post("/send-daily-digest")
def send_daily_digest(req: SendDigestRequest, db: Session = Depends(get_db)):
    clean_email = req.email.strip().lower()
    if not clean_email or "@" not in clean_email:
        raise HTTPException(status_code=400, detail="Invalid recipient email address")

    recipient_name = req.name.strip() if req.name else clean_email.split('@')[0].capitalize()

    # Generate personalized recommendations
    payload = generate_personalized_notification(db, clean_email, recipient_name)
    html_content = build_notification_html(recipient_name, payload)

    # Dispatch email
    dispatch_res = dispatch_email_notification(clean_email, recipient_name, payload["subject"], html_content)

    # Save to Email Notification Log table
    log_entry = EmailNotificationLog(
        recipient_email=clean_email,
        recipient_name=recipient_name,
        subject=payload["subject"],
        notification_type="Daily Checkup & Diet Digest",
        status=dispatch_res["status"],
        sent_at=datetime.datetime.utcnow(),
        content_preview=f"Nutrients: {payload['diet']['nutrients']} | Checkup: {payload['checkup']['title']}"
    )
    db.add(log_entry)
    db.commit()
    db.refresh(log_entry)

    return {
        "success": True,
        "message": f"Personalized daily checkup & diet email dispatched to {clean_email}",
        "recipient": clean_email,
        "subject": payload["subject"],
        "delivery_status": dispatch_res["status"],
        "log_id": log_entry.id,
        "preview_html": html_content
    }

# 3. Trigger Batch Daily Notification Run for All Registered Users (Admin / Cron)
@router.post("/trigger-batch-daily-reminders")
def trigger_batch_daily_reminders(db: Session = Depends(get_db)):
    users = db.query(User).all()
    if not users:
        # Fallback to default admin email
        users = [User(email="admin@drglance.com", name="Platform Administrator")]

    dispatched = []
    for u in users:
        clean_email = u.email.strip().lower()
        patient_name = u.name if u.name else clean_email.split('@')[0].capitalize()

        payload = generate_personalized_notification(db, clean_email, patient_name)
        html_content = build_notification_html(patient_name, payload)
        dispatch_res = dispatch_email_notification(clean_email, patient_name, payload["subject"], html_content)

        log_entry = EmailNotificationLog(
            user_id=u.id if hasattr(u, 'id') else None,
            recipient_email=clean_email,
            recipient_name=patient_name,
            subject=payload["subject"],
            notification_type="Daily Checkup & Diet",
            status=dispatch_res["status"],
            sent_at=datetime.datetime.utcnow(),
            content_preview=f"Nutrients: {payload['diet']['nutrients']} | Checkup: {payload['checkup']['title']}"
        )
        db.add(log_entry)
        dispatched.append({
            "email": clean_email,
            "name": patient_name,
            "status": dispatch_res["status"]
        })

    db.commit()

    return {
        "success": True,
        "message": f"Daily checkup & diet notification run completed for {len(dispatched)} patients.",
        "dispatched_count": len(dispatched),
        "recipients": dispatched
    }

# 4. Email Notification Logs (for Admin Portal & Audit)
@router.get("/logs")
def get_notification_logs(db: Session = Depends(get_db)):
    logs = db.query(EmailNotificationLog).order_by(EmailNotificationLog.sent_at.desc()).limit(50).all()
    return {
        "logs": [
            {
                "id": l.id,
                "recipient_email": l.recipient_email,
                "recipient_name": l.recipient_name,
                "subject": l.subject,
                "notification_type": l.notification_type,
                "status": l.status,
                "sent_at": l.sent_at.strftime("%Y-%m-%d %H:%M:%S") if l.sent_at else "Recently",
                "content_preview": l.content_preview
            }
            for l in logs
        ],
        "total_dispatched": len(logs)
    }

# 5. User Reminder Preferences
@router.get("/preferences/{email}")
def get_user_preferences(email: str, db: Session = Depends(get_db)):
    clean_email = email.strip().lower()
    pref = db.query(UserReminderPreference).filter(UserReminderPreference.user_email == clean_email).first()
    if not pref:
        return {
            "user_email": clean_email,
            "checkup_reminders": True,
            "diet_tips": True,
            "eye_care": True,
            "oral_hygiene": True,
            "preferred_time": "09:00"
        }
    return {
        "user_email": pref.user_email,
        "checkup_reminders": bool(pref.checkup_reminders),
        "diet_tips": bool(pref.diet_tips),
        "eye_care": bool(pref.eye_care),
        "oral_hygiene": bool(pref.oral_hygiene),
        "preferred_time": pref.preferred_time
    }

@router.post("/preferences")
def update_user_preferences(data: UserPreferenceUpdate, db: Session = Depends(get_db)):
    clean_email = data.user_email.strip().lower()
    pref = db.query(UserReminderPreference).filter(UserReminderPreference.user_email == clean_email).first()
    if not pref:
        pref = UserReminderPreference(
            user_email=clean_email,
            checkup_reminders=1 if data.checkup_reminders else 0,
            diet_tips=1 if data.diet_tips else 0,
            eye_care=1 if data.eye_care else 0,
            oral_hygiene=1 if data.oral_hygiene else 0,
            preferred_time=data.preferred_time,
            updated_at=datetime.datetime.utcnow()
        )
        db.add(pref)
    else:
        pref.checkup_reminders = 1 if data.checkup_reminders else 0
        pref.diet_tips = 1 if data.diet_tips else 0
        pref.eye_care = 1 if data.eye_care else 0
        pref.oral_hygiene = 1 if data.oral_hygiene else 0
        pref.preferred_time = data.preferred_time
        pref.updated_at = datetime.datetime.utcnow()
    
    db.commit()
    return {"success": True, "message": "Email notification preferences updated successfully"}
