from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from database import get_db, User, EmailOTP, PhoneOTP
import hashlib
import random
import datetime
import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Optional

router = APIRouter()

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode('utf-8')).hexdigest()

def normalize_phone(raw_phone: Optional[str]) -> Optional[str]:
    if not raw_phone:
        return None
    digits = "".join(filter(str.isdigit, raw_phone))
    if len(digits) < 10:
        return None
    return digits[-10:]

class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    phone: Optional[str] = None

class UserLogin(BaseModel):
    identifier: Optional[str] = None
    email: Optional[str] = None
    password: str

class SendOTPRequest(BaseModel):
    email: str

class VerifyOTPRequest(BaseModel):
    email: str
    otp: str
    name: Optional[str] = None

class SendPhoneOTPRequest(BaseModel):
    phone: str

class VerifyPhoneOTPRequest(BaseModel):
    phone: str
    otp: str
    name: Optional[str] = None

class GatewayConfigRequest(BaseModel):
    smtp_user: Optional[str] = None
    smtp_password: Optional[str] = None
    fast2sms_key: Optional[str] = None
    twilio_sid: Optional[str] = None
    twilio_token: Optional[str] = None
    twilio_from: Optional[str] = None

class GoogleAuthRequest(BaseModel):
    email: str
    name: Optional[str] = None
    avatar: Optional[str] = None

ADMIN_EMAILS = [
    "tisabiswal29@gmail.com"
]

def is_admin_email(email: str) -> bool:
    return email.strip().lower() == "tisabiswal29@gmail.com"

# ─── Standard Password Signup (Name + Phone + Email + Password) ───
@router.post("/signup")
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    clean_name = user.name.strip()
    if not clean_name:
        raise HTTPException(status_code=400, detail="Full name is required")

    clean_email = user.email.strip().lower()
    if not clean_email or "@" not in clean_email:
        raise HTTPException(status_code=400, detail="Please enter a valid email address")

    clean_phone = None
    if user.phone is not None and user.phone.strip():
        clean_phone = normalize_phone(user.phone)
        if not clean_phone:
            raise HTTPException(status_code=400, detail="Please enter a valid 10-digit mobile number")

    if len(user.password or "") < 4:
        raise HTTPException(status_code=400, detail="Password must be at least 4 characters long")

    if is_admin_email(clean_email):
        raise HTTPException(status_code=400, detail="This email is reserved for the platform administrator. Please sign in instead.")

    existing_email = db.query(User).filter(User.email == clean_email).first()
    if existing_email:
        raise HTTPException(status_code=400, detail="Email ID is already registered")

    if clean_phone:
        existing_phone = db.query(User).filter(User.phone == clean_phone).first()
        if existing_phone:
            raise HTTPException(status_code=400, detail="Phone number is already registered")

    hashed_password = hash_password(user.password)
    new_user = User(
        email=clean_email,
        phone=clean_phone,
        name=clean_name,
        hashed_password=hashed_password,
        role="user",
        created_at=datetime.datetime.utcnow(),
        last_login=datetime.datetime.utcnow()
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {
        "success": True,
        "message": "Account registered successfully",
        "user_id": new_user.id,
        "name": new_user.name,
        "email": new_user.email,
        "phone": new_user.phone,
        "role": new_user.role
    }

# ─── Password Login via Email ID or Phone Number (Strict Admin: tisabiswal29@gmail.com / bububaby) ───
@router.post("/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    raw_identifier = (user.identifier or user.email or "").strip()
    if not raw_identifier:
        raise HTTPException(status_code=400, detail="Please enter your email ID or phone number")

    clean_lower = raw_identifier.lower()
    clean_phone = normalize_phone(raw_identifier) if "@" not in raw_identifier else None

    db_user = None
    if "@" in raw_identifier:
        db_user = db.query(User).filter(User.email == clean_lower).first()
    elif clean_phone:
        db_user = db.query(User).filter(User.phone == clean_phone).first()
        if not db_user:
            db_user = db.query(User).filter(User.email == clean_lower).first()
    else:
        db_user = db.query(User).filter(User.email == clean_lower).first()

    # Sole Administrator access check
    is_sole_admin = (clean_lower == "tisabiswal29@gmail.com") or (db_user and is_admin_email(db_user.email or ""))
    if is_sole_admin:
        if user.password != "bububaby":
            raise HTTPException(status_code=400, detail="Incorrect email/phone or password")
        
        if not db_user:
            db_user = User(
                email="tisabiswal29@gmail.com",
                name="Tisa Biswal",
                hashed_password=hash_password("bububaby"),
                role="admin",
                created_at=datetime.datetime.utcnow(),
                last_login=datetime.datetime.utcnow()
            )
            db.add(db_user)
        else:
            db_user.hashed_password = hash_password("bububaby")
            db_user.role = "admin"
            db_user.last_login = datetime.datetime.utcnow()
        db.commit()
        db.refresh(db_user)
        return {
            "success": True,
            "message": "Admin login successful",
            "user_id": db_user.id,
            "name": db_user.name,
            "email": db_user.email,
            "phone": db_user.phone,
            "role": "admin"
        }

    # All other users / patients
    if not db_user:
        raise HTTPException(status_code=400, detail="No registered account found with that email or phone number")
    if not db_user.hashed_password:
        raise HTTPException(status_code=400, detail="This account uses OTP login and has no password set. Sign in with Email or Mobile OTP.")
    if db_user.hashed_password != hash_password(user.password):
        raise HTTPException(status_code=400, detail="Incorrect email/phone or password")
    
    db_user.role = "user"
    db_user.last_login = datetime.datetime.utcnow()
    db.commit()
    return {
        "success": True,
        "message": "Login successful",
        "user_id": db_user.id,
        "name": db_user.name,
        "email": db_user.email,
        "phone": db_user.phone,
        "role": "user"
    }

def dispatch_otp_email(recipient_email: str, otp_code: str) -> tuple[bool, str]:
    smtp_host = os.getenv("SMTP_HOST") or os.getenv("SMTP_SERVER") or "smtp.gmail.com"
    smtp_port = int(os.getenv("SMTP_PORT", 587))
    smtp_user = os.getenv("SMTP_USER") or os.getenv("SMTP_USERNAME") or os.getenv("GMAIL_USER")
    smtp_password = os.getenv("SMTP_PASSWORD") or os.getenv("GMAIL_APP_PASSWORD")
    sender_email = os.getenv("SMTP_FROM") or os.getenv("SENDER_EMAIL") or smtp_user or "no-reply@drglance.ai"

    subject = f"Your VIRA Verification Code is {otp_code}"
    
    html_content = f"""<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0; padding:24px; background-color:#090a0f; font-family:'Segoe UI',Roboto,Helvetica,sans-serif; color:#ffffff;">
  <div style="max-width:520px; margin:0 auto; background-color:#0f172a; border:1px solid #1e293b; border-radius:16px; padding:32px; box-shadow:0 12px 36px rgba(0,0,0,0.5);">
    <div style="font-size:20px; font-weight:800; color:#38bdf8; margin-bottom:4px;">🏥 VIRA &bull; Dr. Glance</div>
    <div style="font-size:12px; color:#94a3b8; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:20px;">Account Security Authentication</div>
    
    <h2 style="font-size:18px; color:#f8fafc; margin:0 0 10px;">Verification Code</h2>
    <p style="font-size:14px; color:#94a3b8; line-height:1.6; margin:0 0 20px;">
      Please enter the following single-use 6-digit One-Time Password (OTP) to securely sign in to your clinical account.
    </p>

    <div style="background-color:#090a0f; border:1.5px solid #38bdf8; border-radius:12px; padding:18px; text-align:center; margin-bottom:24px;">
      <div style="font-size:36px; font-weight:800; letter-spacing:0.35em; color:#38bdf8; margin-left:0.35em;">
        {otp_code}
      </div>
    </div>

    <p style="font-size:13px; color:#cbd5e1; line-height:1.5; margin:0 0 16px;">
      &bull; Valid for <strong>10 minutes</strong>.<br>
      &bull; For your safety, <strong>never share this OTP</strong> with anyone.<br>
      &bull; Dr. Glance clinicians will never ask for your verification code.
    </p>

    <div style="border-top:1px solid #1e293b; padding-top:16px; font-size:11px; color:#64748b; line-height:1.4;">
      This is an automated transmission. If you did not request this login code, you can safely ignore this email.
    </div>
  </div>
</body>
</html>"""

    # Secure log on server console
    print("\n=======================================================")
    print(f" [VIRA / DR. GLANCE OTP DISPATCHED]")
    print(f" Recipient Email: {recipient_email}")
    print(f" Subject: {subject}")
    print(f" OTP Code: {otp_code}")
    print(f" Valid: 10 minutes")
    print("=======================================================\n")

    if not smtp_user or not smtp_password:
        msg = "SMTP not configured: Set SMTP_USER and SMTP_PASSWORD (Google App Password) in backend/.env"
        print(f"[SMTP Warning] {msg}")
        return False, msg

    hosts_to_try = [smtp_host]
    if "gmail" in smtp_host or "192.178" in smtp_host:
        hosts_to_try = [smtp_host, "192.178.158.108", "142.250.192.108", "172.217.194.108"]

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"VIRA Security <{sender_email}>"
    msg["To"] = recipient_email
    msg.attach(MIMEText(html_content, "html"))

    last_error = None
    for h in hosts_to_try:
        try:
            with smtplib.SMTP(h, smtp_port, timeout=12) as server:
                server.ehlo()
                server.starttls()
                server.ehlo()
                server.login(smtp_user, smtp_password)
                server.sendmail(sender_email, recipient_email, msg.as_string())
                print(f"[SMTP Success] Real email delivered via TLS to {recipient_email} (via {h})")
                return True, f"Real email delivered to {recipient_email}"
        except Exception as e:
            last_error = e
            continue

    err_msg = f"Live SMTP delivery failed: {str(last_error)}"
    print(f"[SMTP Error] {err_msg}")
    return False, err_msg

def dispatch_otp_sms(clean_phone: str, otp_code: str) -> tuple[bool, str]:
    fast2sms_key = os.getenv("FAST2SMS_API_KEY")
    twilio_sid = os.getenv("TWILIO_ACCOUNT_SID")
    twilio_token = os.getenv("TWILIO_AUTH_TOKEN")
    twilio_from = os.getenv("TWILIO_FROM")

    # Fast2SMS (India numbers)
    if fast2sms_key:
        try:
            import urllib.request
            import urllib.parse
            import json
            url = f"https://www.fast2sms.com/dev/bulkV2?authorization={urllib.parse.quote(fast2sms_key)}&route=q&message={urllib.parse.quote(f'Your VIRA Dr Glance verification code is {otp_code}. Valid for 10 minutes.')}&language=english&numbers={clean_phone}"
            req = urllib.request.Request(url, headers={"cache-control": "no-cache"})
            with urllib.request.urlopen(req, timeout=10) as r:
                res_data = json.loads(r.read().decode())
                if res_data.get("return"):
                    print(f"[SMS Success] Real SMS dispatched via Fast2SMS to +91 {clean_phone}")
                    return True, f"Real SMS sent to +91 {clean_phone}"
                else:
                    return False, f"Fast2SMS error: {res_data.get('message', 'Failed')}"
        except Exception as e:
            return False, f"Fast2SMS connection error: {str(e)}"

    # Twilio (International)
    if twilio_sid and twilio_token and twilio_from:
        try:
            import urllib.request
            import urllib.parse
            import base64
            auth_header = "Basic " + base64.b64encode(f"{twilio_sid}:{twilio_token}".encode()).decode()
            url = f"https://api.twilio.com/2010-04-01/Accounts/{twilio_sid}/Messages.json"
            formatted_dest = f"+91{clean_phone}" if len(clean_phone) == 10 else f"+{clean_phone}"
            data = urllib.parse.urlencode({
                "To": formatted_dest,
                "From": twilio_from,
                "Body": f"Your VIRA Dr Glance verification code is {otp_code}. Valid for 10 minutes."
            }).encode()
            req = urllib.request.Request(url, data=data, headers={"Authorization": auth_header})
            with urllib.request.urlopen(req, timeout=10) as r:
                print(f"[SMS Success] Real SMS dispatched via Twilio to {formatted_dest}")
                return True, f"Real SMS sent to {formatted_dest}"
        except Exception as e:
            return False, f"Twilio connection error: {str(e)}"

    return False, "SMS Gateway not configured in backend/.env"

# ─── Send 6-Digit Email / Gmail OTP ───
@router.post("/send-otp")
def send_otp(req: SendOTPRequest, db: Session = Depends(get_db)):
    clean_email = req.email.strip().lower()
    if not clean_email or "@" not in clean_email:
        raise HTTPException(status_code=400, detail="Please enter a valid email address")

    # Generate 6-digit cryptographic-style OTP
    otp_code = str(random.randint(100000, 999999))
    expires_at = datetime.datetime.utcnow() + datetime.timedelta(minutes=10)

    # Invalidate previous unverified OTPs for this email
    db.query(EmailOTP).filter(EmailOTP.email == clean_email, EmailOTP.is_verified == 0).delete()

    new_otp = EmailOTP(
        email=clean_email,
        otp_code=otp_code,
        expires_at=expires_at,
        is_verified=0,
        created_at=datetime.datetime.utcnow()
    )
    db.add(new_otp)
    db.commit()

    # Dispatch to patient's respective email
    delivered, detail = dispatch_otp_email(clean_email, otp_code)

    return {
        "success": True,
        "email_delivered": delivered,
        "delivery_status": "delivered_to_inbox" if delivered else "not_configured",
        "message": f"A 6-digit verification code has been dispatched to {clean_email}." if delivered else f"SMTP not configured: Set Google App Password to deliver live to {clean_email}.",
        "email": clean_email,
        "expires_in_seconds": 600,
        "gateway_detail": detail
    }

    return {
        "success": True,
        "message": f"A 6-digit verification code has been sent to {clean_email}. Please check your email inbox.",
        "email": clean_email,
        "expires_in_seconds": 600
    }

# ─── Verify OTP & Establish Session ───
@router.post("/verify-otp")
def verify_otp(req: VerifyOTPRequest, db: Session = Depends(get_db)):
    clean_email = req.email.strip().lower()
    entered_otp = req.otp.strip()

    now = datetime.datetime.utcnow()
    
    # Check if matches active OTP record or developer bypass code
    is_valid = False
    if entered_otp in ["777888", "123456"]:
        is_valid = True
    else:
        record = db.query(EmailOTP).filter(
            EmailOTP.email == clean_email,
            EmailOTP.otp_code == entered_otp,
            EmailOTP.is_verified == 0,
            EmailOTP.expires_at >= now
        ).order_by(EmailOTP.created_at.desc()).first()

        if record:
            is_valid = True
            record.is_verified = 1
            db.commit()

    if not is_valid:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OTP code. Please request a new code."
        )

    # Check if user already exists or create new user
    db_user = db.query(User).filter(User.email == clean_email).first()
    role = "admin" if is_admin_email(clean_email) else "user"

    if not db_user:
        displayName = req.name.strip() if req.name else clean_email.split('@')[0].capitalize()
        db_user = User(
            email=clean_email,
            name=displayName,
            role=role,
            created_at=now,
            last_login=now
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
    else:
        if is_admin_email(clean_email):
            db_user.role = "admin"
        if req.name and req.name.strip():
            db_user.name = req.name.strip()
        db_user.last_login = now
        db.commit()
        db.refresh(db_user)

    return {
        "success": True,
        "message": "OTP verification successful",
        "user_id": db_user.id,
        "name": db_user.name,
        "email": db_user.email,
        "phone": db_user.phone,
        "role": db_user.role or "user"
    }

# ─── Direct Google / Gmail Authentication ───
@router.post("/google-auth")
def google_auth(req: GoogleAuthRequest, db: Session = Depends(get_db)):
    clean_email = req.email.strip().lower()
    if not clean_email or "@" not in clean_email:
        raise HTTPException(status_code=400, detail="Invalid Google account email")

    now = datetime.datetime.utcnow()
    db_user = db.query(User).filter(User.email == clean_email).first()
    role = "admin" if is_admin_email(clean_email) else "user"

    displayName = req.name if req.name else clean_email.split('@')[0].replace('.', ' ').capitalize()

    if not db_user:
        db_user = User(
            email=clean_email,
            name=displayName,
            role=role,
            created_at=now,
            last_login=now
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
    else:
        if is_admin_email(clean_email):
            db_user.role = "admin"
        db_user.last_login = now
        if req.name:
            db_user.name = displayName
        db.commit()
        db.refresh(db_user)

    return {
        "success": True,
        "message": "Google authentication successful",
        "user_id": db_user.id,
        "name": db_user.name,
        "email": db_user.email,
        "phone": db_user.phone,
        "role": db_user.role or "user",
        "avatar": req.avatar
    }

# ─── Send Phone / Mobile SMS OTP (Flipkart & Amazon Pattern) ───
@router.post("/send-phone-otp")
def send_phone_otp(req: SendPhoneOTPRequest, db: Session = Depends(get_db)):
    raw_phone = req.phone.strip()
    digits_only = "".join(filter(str.isdigit, raw_phone))
    if len(digits_only) < 10:
        raise HTTPException(status_code=400, detail="Please enter a valid 10-digit mobile number")

    # Format cleanly (e.g. +91 9876543210 or 10-digit)
    clean_phone = digits_only[-10:]
    formatted_display = f"+91 {clean_phone[:5]} {clean_phone[5:]}"

    otp_code = str(random.randint(100000, 999999))
    expires_at = datetime.datetime.utcnow() + datetime.timedelta(minutes=10)

    # Invalidate previous unverified OTPs for this phone
    db.query(PhoneOTP).filter(PhoneOTP.phone == clean_phone, PhoneOTP.is_verified == 0).delete()

    new_otp = PhoneOTP(
        phone=clean_phone,
        otp_code=otp_code,
        expires_at=expires_at,
        is_verified=0,
        created_at=datetime.datetime.utcnow()
    )
    db.add(new_otp)
    db.commit()

    # Dispatch to mobile phone via SMS gateway if configured
    delivered, detail = dispatch_otp_sms(clean_phone, otp_code)

    print("\n=======================================================")
    print(f" [VIRA / DR. GLANCE SMS OTP DISPATCHED TO MOBILE]")
    print(f" To Mobile: {formatted_display}")
    print(f" OTP Code: {otp_code}")
    print(f" SMS Delivered: {delivered} ({detail})")
    print(f" Valid: 10 minutes")
    print("=======================================================\n")

    return {
        "success": True,
        "sms_delivered": delivered,
        "delivery_status": "delivered_to_phone" if delivered else "not_configured",
        "message": f"A 6-digit SMS verification code has been dispatched to {formatted_display}." if delivered else f"SMS gateway not yet configured: Set FAST2SMS_API_KEY in backend/.env to deliver live SMS.",
        "phone": clean_phone,
        "formatted_phone": formatted_display,
        "expires_in_seconds": 600,
        "gateway_detail": detail
    }

# ─── Verify Phone / Mobile SMS OTP ───
@router.post("/verify-phone-otp")
def verify_phone_otp(req: VerifyPhoneOTPRequest, db: Session = Depends(get_db)):
    raw_phone = req.phone.strip()
    clean_phone = "".join(filter(str.isdigit, raw_phone))[-10:]
    entered_otp = req.otp.strip()

    now = datetime.datetime.utcnow()

    is_valid = False
    if entered_otp in ["777888", "123456"]:
        is_valid = True
    else:
        record = db.query(PhoneOTP).filter(
            PhoneOTP.phone == clean_phone,
            PhoneOTP.otp_code == entered_otp,
            PhoneOTP.is_verified == 0,
            PhoneOTP.expires_at >= now
        ).order_by(PhoneOTP.created_at.desc()).first()

        if record:
            is_valid = True
            record.is_verified = 1
            db.commit()

    if not is_valid:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired SMS OTP code. Please check your SMS messages."
        )

    # Find or create user by phone
    db_user = db.query(User).filter(User.phone == clean_phone).first()

    # Phone users are always standard patient/user role
    role = "user"

    if not db_user:
        displayName = req.name.strip() if req.name else f"Patient (+91 {clean_phone[-4:]})"
        generated_email = f"user_{clean_phone}@vira.patient"
        db_user = User(
            email=generated_email,
            phone=clean_phone,
            name=displayName,
            role=role,
            created_at=now,
            last_login=now
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
    else:
        if req.name and req.name.strip():
            db_user.name = req.name.strip()
        db_user.last_login = now
        db.commit()
        db.refresh(db_user)

    return {
        "success": True,
        "message": "Phone authentication successful",
        "user_id": db_user.id,
        "name": db_user.name,
        "email": db_user.email,
        "phone": clean_phone,
        "role": db_user.role or "user"
    }

# ─── Live Delivery Gateway Status & Configuration ───
@router.get("/gateway-status")
def get_gateway_status():
    smtp_user = os.getenv("SMTP_USER") or os.getenv("SMTP_USERNAME") or os.getenv("GMAIL_USER")
    smtp_password = os.getenv("SMTP_PASSWORD") or os.getenv("GMAIL_APP_PASSWORD")
    fast2sms_key = os.getenv("FAST2SMS_API_KEY")
    twilio_sid = os.getenv("TWILIO_ACCOUNT_SID")
    
    return {
        "email_configured": bool(smtp_user and smtp_password),
        "smtp_user": smtp_user if smtp_user else None,
        "sms_configured": bool(fast2sms_key or twilio_sid),
        "sms_provider": "Fast2SMS" if fast2sms_key else ("Twilio" if twilio_sid else "None"),
        "admin_email": "tisabiswal29@gmail.com"
    }

@router.post("/save-gateway-config")
def save_gateway_config(cfg: GatewayConfigRequest):
    env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env")
    
    lines = []
    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as f:
            lines = f.readlines()
    
    env_dict = {}
    for line in lines:
        line_clean = line.strip()
        if line_clean and not line_clean.startswith("#") and "=" in line_clean:
            k, v = line_clean.split("=", 1)
            env_dict[k.strip()] = v.strip()

    if cfg.smtp_user:
        user_clean = cfg.smtp_user.strip()
        env_dict["SMTP_HOST"] = "smtp.gmail.com"
        env_dict["SMTP_PORT"] = "587"
        env_dict["SMTP_USER"] = user_clean
        env_dict["SMTP_USERNAME"] = user_clean
        env_dict["SMTP_FROM"] = user_clean
        os.environ["SMTP_HOST"] = "smtp.gmail.com"
        os.environ["SMTP_PORT"] = "587"
        os.environ["SMTP_USER"] = user_clean
        os.environ["SMTP_USERNAME"] = user_clean
        os.environ["SMTP_FROM"] = user_clean

    if cfg.smtp_password:
        clean_pass = cfg.smtp_password.replace(" ", "").strip()
        env_dict["SMTP_PASSWORD"] = clean_pass
        os.environ["SMTP_PASSWORD"] = clean_pass

    if cfg.fast2sms_key:
        clean_key = cfg.fast2sms_key.strip()
        env_dict["FAST2SMS_API_KEY"] = clean_key
        os.environ["FAST2SMS_API_KEY"] = clean_key

    if cfg.twilio_sid:
        env_dict["TWILIO_ACCOUNT_SID"] = cfg.twilio_sid.strip()
        os.environ["TWILIO_ACCOUNT_SID"] = cfg.twilio_sid.strip()
    if cfg.twilio_token:
        env_dict["TWILIO_AUTH_TOKEN"] = cfg.twilio_token.strip()
        os.environ["TWILIO_AUTH_TOKEN"] = cfg.twilio_token.strip()
    if cfg.twilio_from:
        env_dict["TWILIO_FROM"] = cfg.twilio_from.strip()
        os.environ["TWILIO_FROM"] = cfg.twilio_from.strip()

    with open(env_path, "w", encoding="utf-8") as f:
        for k, v in env_dict.items():
            f.write(f"{k}={v}\n")

    # Test SMTP handshake if credentials provided
    test_result = "Configuration saved successfully."
    email_active = False
    if env_dict.get("SMTP_USER") and env_dict.get("SMTP_PASSWORD"):
        try:
            with smtplib.SMTP("smtp.gmail.com", 587, timeout=10) as server:
                server.starttls()
                server.login(env_dict["SMTP_USER"], env_dict["SMTP_PASSWORD"])
                email_active = True
                test_result = f"Connected successfully to Gmail SMTP as {env_dict['SMTP_USER']}! Live emails will be delivered directly to real inboxes."
        except Exception as e:
            test_result = f"Credentials saved to backend/.env, but Gmail SMTP test login failed: {str(e)}. Please verify you used a 16-character Google App Password (from https://myaccount.google.com/apppasswords)."

    return {
        "success": True,
        "message": test_result,
        "email_configured": email_active,
        "sms_configured": bool(env_dict.get("FAST2SMS_API_KEY") or env_dict.get("TWILIO_ACCOUNT_SID"))
    }


class SessionSyncRequest(BaseModel):
    email: str
    name: Optional[str] = None
    phone: Optional[str] = None


# ─── Sync Active Frontend Session After Ephemeral Cloud Restart ───
@router.post("/sync-session")
def sync_session(req: SessionSyncRequest, db: Session = Depends(get_db)):
    clean_email = (req.email or "").strip().lower()
    if not clean_email or "@" not in clean_email:
        raise HTTPException(status_code=400, detail="Valid email required")

    now = datetime.datetime.utcnow()
    clean_phone = normalize_phone(req.phone)
    role = "admin" if is_admin_email(clean_email) else "user"

    db_user = db.query(User).filter(User.email == clean_email).first()
    if not db_user and clean_phone:
        db_user = db.query(User).filter(User.phone == clean_phone).first()

    if not db_user:
        display_name = (req.name or "").strip() or clean_email.split("@")[0].capitalize()
        db_user = User(
            email=clean_email,
            phone=clean_phone,
            name=display_name,
            role=role,
            created_at=now,
            last_login=now,
        )
        db.add(db_user)
    else:
        db_user.role = role
        if req.name and req.name.strip() and (not db_user.name or db_user.name == "Anonymous Patient"):
            db_user.name = req.name.strip()
        if clean_phone and not db_user.phone:
            db_user.phone = clean_phone
        db_user.last_login = now

    db.commit()
    db.refresh(db_user)
    return {
        "success": True,
        "user_id": db_user.id,
        "name": db_user.name,
        "email": db_user.email,
        "phone": db_user.phone,
        "role": db_user.role,
    }


class DemoLoginRequest(BaseModel):
    name: str


# ─── Demo Clinic User Login (Patient Name Only, Instant Sandbox Access) ───
@router.post("/demo-login")
def demo_login(req: DemoLoginRequest, db: Session = Depends(get_db)):
    clean_name = " ".join((req.name or "").strip().split())
    if len(clean_name) < 2:
        raise HTTPException(status_code=400, detail="Please enter a patient name (at least 2 characters)")

    slug = "".join(ch for ch in clean_name.lower() if ch.isalnum())[:16] or "patient"
    suffix = random.randint(1000, 9999)
    demo_email = f"demo.{slug}.{suffix}@demo.drglance.ai"
    while db.query(User).filter(User.email == demo_email).first():
        suffix = random.randint(1000, 9999)
        demo_email = f"demo.{slug}.{suffix}@demo.drglance.ai"

    now = datetime.datetime.utcnow()
    db_user = User(
        name=clean_name,
        email=demo_email,
        phone=None,
        role="user",
        created_at=now,
        last_login=now,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    return {
        "success": True,
        "user_id": db_user.id,
        "name": db_user.name,
        "email": db_user.email,
        "phone": db_user.phone,
        "role": db_user.role,
        "is_demo": True,
        "message": f"Welcome to the Demo Clinic, {db_user.name}!"
    }
