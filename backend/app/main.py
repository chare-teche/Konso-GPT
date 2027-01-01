import hmac, json, os, re, secrets, uuid, datetime as dt
from pathlib import Path
from typing import Literal, Optional
from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, Query, Request, UploadFile
from fastapi.responses import FileResponse, HTMLResponse, PlainTextResponse
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, String, Text, DateTime, Integer, Boolean, inspect, text, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker, Session
from .search import search
from .rag import answer, llm_explain
from .store import load_entries
from .auth import hash_password, verify_password, make_token, read_token, RateLimiter

DB_URL = os.environ.get("DATABASE_URL", "sqlite:///./konso.db")
SECRET = os.environ.get("SECRET_KEY") or secrets.token_hex(32)   # set SECRET_KEY in production or tokens reset on restart
AUDIO_DIR = Path(os.environ.get("AUDIO_DIR", "./audio_store")); AUDIO_DIR.mkdir(parents=True, exist_ok=True)
MAX_AUDIO = 10 * 1024 * 1024
engine = create_engine(DB_URL, connect_args={"check_same_thread": False} if DB_URL.startswith("sqlite") else {})
SessionLocal = sessionmaker(bind=engine)
login_limit = RateLimiter(10, 300)

class Base(DeclarativeBase): pass
def now(): return dt.datetime.utcnow()

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(200), unique=True)
    password_hash: Mapped[str] = mapped_column(String(300))
    role: Mapped[str] = mapped_column(String(20), default="user")   # user | reviewer | admin
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    last_login: Mapped[Optional[dt.datetime]] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[dt.datetime] = mapped_column(DateTime, default=now)

class Contribution(Base):
    __tablename__ = "contributions"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    kind: Mapped[str] = mapped_column(String(20))
    english: Mapped[str] = mapped_column(String(200), default="")
    afaa_xonso: Mapped[str] = mapped_column(String(200), default="")
    amharic: Mapped[str] = mapped_column(String(200), default="")
    dialect: Mapped[str] = mapped_column(String(20), default="Karatte")
    note: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[str] = mapped_column(String(20), default="PENDING")
    created_at: Mapped[dt.datetime] = mapped_column(DateTime, default=now)

class Review(Base):
    __tablename__ = "reviews"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer)
    entry_id: Mapped[str] = mapped_column(String(60))
    decision: Mapped[str] = mapped_column(String(20))
    english: Mapped[str] = mapped_column(String(200), default="")
    afaa_xonso: Mapped[str] = mapped_column(String(200), default="")
    amharic: Mapped[str] = mapped_column(String(200), default="")
    comment: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[str] = mapped_column(String(20), default="PENDING")
    created_at: Mapped[dt.datetime] = mapped_column(DateTime, default=now)

class AudioFile(Base):
    __tablename__ = "audio_files"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer)
    word: Mapped[str] = mapped_column(String(200))
    entry_id: Mapped[str] = mapped_column(String(60), default="")
    dialect: Mapped[str] = mapped_column(String(20), default="Karatte")
    speaker_name: Mapped[str] = mapped_column(String(100), default="")
    path: Mapped[str] = mapped_column(String(300))
    consent_text: Mapped[str] = mapped_column(Text)
    consent_at: Mapped[dt.datetime] = mapped_column(DateTime, default=now)
    status: Mapped[str] = mapped_column(String(20), default="PENDING")

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id: Mapped[int] = mapped_column(primary_key=True)
    actor: Mapped[str] = mapped_column(String(100))
    action: Mapped[str] = mapped_column(String(60))
    target: Mapped[str] = mapped_column(String(100), default="")
    at: Mapped[dt.datetime] = mapped_column(DateTime, default=now)

class Setting(Base):
    __tablename__ = "settings"
    key: Mapped[str] = mapped_column(String(60), primary_key=True)
    value: Mapped[str] = mapped_column(Text, default="")

class UsageLog(Base):
    __tablename__ = "usage_logs"
    id: Mapped[int] = mapped_column(primary_key=True)
    kind: Mapped[str] = mapped_column(String(20))   # search | translate | chat
    at: Mapped[dt.datetime] = mapped_column(DateTime, default=now)

Base.metadata.create_all(engine)
def _migrate():
    cols = {c["name"] for c in inspect(engine).get_columns("users")}
    with engine.begin() as cx:
        if "active" not in cols: cx.execute(text("ALTER TABLE users ADD COLUMN active BOOLEAN DEFAULT TRUE"))
        if "last_login" not in cols: cx.execute(text("ALTER TABLE users ADD COLUMN last_login TIMESTAMP"))
_migrate()
ENTRIES = load_entries()
DIALECTS = ["Karatte", "Faasha", "Tuuro", "Xolme"]
Dialect = Literal["Karatte", "Faasha", "Tuuro", "Xolme"]
app = FastAPI(title="Konso-GPT API", version="0.6.0")

AI_DEFAULTS = {"llm_enabled": "true", "llm_model": "", "llm_system_prompt": "", "llm_daily_limit": "0"}
def get_settings(s: Session) -> dict:
    out = dict(AI_DEFAULTS)
    for r in s.query(Setting).all(): out[r.key] = r.value
    return out

def db():
    s = SessionLocal()
    try: yield s
    finally: s.close()

def audit(s: Session, actor, action: str, target: str = ""):
    s.add(AuditLog(actor=str(actor), action=action, target=target)); s.commit()

def user_from(authorization: str, s: Session):
    if not authorization.startswith("Bearer "): return None
    d = read_token(authorization[7:], SECRET)
    u = s.get(User, d["uid"]) if d else None
    return u if u and u.active is not False else None

def optional_user(authorization: str = Header(default=""), s: Session = Depends(db)): return user_from(authorization, s)
def current_user(u=Depends(optional_user)):
    if not u: raise HTTPException(401, "Login required")
    return u
def _bootstrap(tok: str):
    t = os.environ.get("ADMIN_TOKEN")
    return bool(t) and hmac.compare_digest(tok, t)
def staff(x_admin_token: str = Header(default=""), u=Depends(optional_user)):
    if _bootstrap(x_admin_token): return "admin-token"
    if u and u.role in ("reviewer", "admin"): return u
    raise HTTPException(403, "Reviewer or admin required")
def admin(x_admin_token: str = Header(default=""), u=Depends(optional_user)):
    if _bootstrap(x_admin_token): return "admin-token"
    if u and u.role == "admin": return u
    raise HTTPException(403, "Admin required")
def who(a): return a if isinstance(a, str) else a.email

# ---------- public ----------
class TranslateIn(BaseModel):
    text: str = Field(min_length=1, max_length=200)
    source: Literal["en", "xon", "am"]
    dialect: Optional[Dialect] = "Karatte"
class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=500)
    dialect: Optional[str] = "Karatte"

@app.get("/health")
def health(): return {"ok": True, "entries": len(ENTRIES)}

@app.get("/dictionary/search")
def dict_search(q: str = Query(min_length=1, max_length=100), lang: Literal["any", "en", "xon", "am"] = "any",
                dialect: Optional[str] = None, limit: int = Query(20, ge=1, le=50), s: Session = Depends(db)):
    s.add(UsageLog(kind="search")); s.commit()
    return {"results": search(ENTRIES, q, lang, dialect, limit)}

@app.get("/dictionary/dialects")
def dialects(): return {"dialects": [{"name": d, "entries": sum(e["dialect"] == d for e in ENTRIES)} for d in DIALECTS]}

@app.post("/translate")
def translate(body: TranslateIn, s: Session = Depends(db)):
    s.add(UsageLog(kind="translate")); s.commit()
    res = search(ENTRIES, body.text, body.source, body.dialect, 5)
    return {"results": res, "found": bool(res), "message": None if res else "No dictionary entry found. Not guessing; consider submitting a contribution."}

class ImageIn(BaseModel):
    prompt: str = Field(min_length=3, max_length=1200)
    size: str = Field(default="1024x1024", pattern=r"^(1024x1024|1024x1536|1536x1024)$")

@app.post("/images/generate")
def generate_image(body: ImageIn):
    """Optional OpenAI-compatible image provider. API credentials remain server-side."""
    import httpx
    endpoint = os.environ.get("IMAGE_API_URL", "").strip()
    key = os.environ.get("IMAGE_API_KEY", "").strip()
    model = os.environ.get("IMAGE_MODEL", "gpt-image-2.6-flare")
    if not endpoint or not key:
        raise HTTPException(503, "Image generation is not configured. Set IMAGE_API_URL, IMAGE_API_KEY and IMAGE_MODEL on the server.")
    url = endpoint.rstrip("/")
    if not url.endswith("/images/generations"):
        url += "/images/generations"
    try:
        response = httpx.post(url, timeout=120,
            headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
            json={"model": model, "prompt": body.prompt, "size": body.size, "n": 1})
        response.raise_for_status()
        result = response.json()
        item = (result.get("data") or [{}])[0]
        image_url = item.get("url")
        if not image_url and item.get("b64_json"):
            image_url = "data:image/png;base64," + item["b64_json"]
        if not image_url:
            raise HTTPException(502, "Image provider returned no image.")
        return {"image_url": image_url, "revised_prompt": item.get("revised_prompt")}
    except httpx.HTTPStatusError as exc:
        detail = exc.response.text[:700]
        raise HTTPException(502, f"Image provider error: {detail}")
    except httpx.RequestError:
        raise HTTPException(502, "Could not reach the image provider.")

@app.post("/chat")
def chat(body: ChatIn, s: Session = Depends(db)):
    s.add(UsageLog(kind="chat")); s.commit()
    r = answer(ENTRIES, body.message, body.dialect)
    cfg = get_settings(s)
    if r["sources"] and os.environ.get("LLM_API_KEY") and cfg["llm_enabled"] == "true":
        limit = int(cfg["llm_daily_limit"] or 0)
        used = s.query(func.count(UsageLog.id)).filter(UsageLog.kind == "llm", UsageLog.at >= now() - dt.timedelta(days=1)).scalar()
        if not limit or used < limit:
            try:
                r["explanation"] = llm_explain(body.message, r["answer"], model=cfg["llm_model"] or None, system=cfg["llm_system_prompt"] or None)
                s.add(UsageLog(kind="llm")); s.commit()
            except Exception: pass   # fall back to the plain retrieval answer
    return r

# ---------- accounts ----------
class AuthIn(BaseModel):
    email: str = Field(max_length=200)
    password: str = Field(min_length=8, max_length=200)

def _limit(request: Request):
    if not login_limit.allow(request.client.host if request.client else "?"): raise HTTPException(429, "Too many attempts. Try again later.")

@app.post("/auth/register", status_code=201)
def register(body: AuthIn, request: Request, s: Session = Depends(db)):
    _limit(request)
    email = body.email.strip().lower()
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email): raise HTTPException(422, "Invalid email")
    if s.query(User).filter(User.email == email).first(): raise HTTPException(409, "Email already registered")
    role = "admin" if email == (os.environ.get("ADMIN_EMAIL", "").strip().lower()) else "user"
    u = User(email=email, password_hash=hash_password(body.password), role=role); s.add(u); s.commit()
    audit(s, email, "register", f"user:{u.id}")
    return {"token": make_token(u.id, SECRET), "email": u.email, "role": u.role}

@app.post("/auth/login")
def login(body: AuthIn, request: Request, s: Session = Depends(db)):
    _limit(request)
    u = s.query(User).filter(User.email == body.email.strip().lower()).first()
    if not u or not verify_password(body.password, u.password_hash): raise HTTPException(401, "Wrong email or password")
    if u.active is False: raise HTTPException(403, "This account is suspended")
    u.last_login = now(); s.commit()
    return {"token": make_token(u.id, SECRET), "email": u.email, "role": u.role}

@app.get("/auth/me")
def me(u: User = Depends(current_user)): return {"email": u.email, "role": u.role}

@app.delete("/auth/me")
def delete_me(u: User = Depends(current_user), s: Session = Depends(db)):
    """Delete the account, its recordings (files and rows) and its reviews."""
    for a in s.query(AudioFile).filter(AudioFile.user_id == u.id).all():
        Path(a.path).unlink(missing_ok=True); s.delete(a)
    s.query(Review).filter(Review.user_id == u.id).delete()
    s.query(Contribution).filter(Contribution.user_id == u.id).update({"user_id": None})
    email = u.email; s.delete(u); s.commit(); audit(s, email, "delete_account")
    return {"deleted": True}

# ---------- contributions ----------
class ContribIn(BaseModel):
    kind: Literal["word", "translation", "correction", "dialect_variant"]
    english: str = Field(default="", max_length=200)
    afaa_xonso: str = Field(default="", max_length=200)
    amharic: str = Field(default="", max_length=200)
    dialect: Dialect = "Karatte"
    note: str = Field(default="", max_length=1000)

@app.post("/contributions", status_code=201)
def contribute(body: ContribIn, u=Depends(optional_user), s: Session = Depends(db)):
    c = Contribution(**body.model_dump(), user_id=u.id if u else None); s.add(c); s.commit()
    return {"id": c.id, "status": c.status}

@app.get("/contributions")
def list_contribs(status: str = "PENDING", kind: Optional[str] = None, _=Depends(staff), s: Session = Depends(db)):
    q = s.query(Contribution).filter(Contribution.status == status)
    if kind: q = q.filter(Contribution.kind == kind)
    rows = q.order_by(Contribution.id).all()
    return [{k: getattr(r, k) for k in ("id", "kind", "english", "afaa_xonso", "amharic", "dialect", "note", "status")} for r in rows]

@app.patch("/contributions/{cid}")
def review_contrib(cid: int, decision: Literal["APPROVED", "REJECTED"], a=Depends(staff), s: Session = Depends(db)):
    c = s.get(Contribution, cid)
    if not c: raise HTTPException(404, "Not found")
    c.status = decision; s.commit(); audit(s, who(a), f"contribution_{decision.lower()}", f"contribution:{cid}")
    return {"id": cid, "status": c.status}

# ---------- reviews of flagged dictionary entries ----------
class ReviewIn(BaseModel):
    entry_id: str = Field(max_length=60)
    decision: Literal["CONFIRMED", "CORRECTED", "UNCLEAR"]
    english: str = Field(default="", max_length=200)
    afaa_xonso: str = Field(default="", max_length=200)
    amharic: str = Field(default="", max_length=200)
    comment: str = Field(default="", max_length=1000)

@app.post("/reviews", status_code=201)
def submit_review(body: ReviewIn, u: User = Depends(current_user), s: Session = Depends(db)):
    r = Review(**body.model_dump(), user_id=u.id); s.add(r); s.commit(); return {"id": r.id, "status": r.status}

@app.get("/reviews")
def list_reviews(status: str = "PENDING", _=Depends(staff), s: Session = Depends(db)):
    rows = s.query(Review).filter(Review.status == status).order_by(Review.id).all()
    return [{k: getattr(r, k) for k in ("id", "entry_id", "decision", "english", "afaa_xonso", "amharic", "comment", "status")} for r in rows]

@app.patch("/reviews/{rid}")
def decide_review(rid: int, decision: Literal["APPROVED", "REJECTED"], a=Depends(staff), s: Session = Depends(db)):
    r = s.get(Review, rid)
    if not r: raise HTTPException(404, "Not found")
    r.status = decision; s.commit(); audit(s, who(a), f"review_{decision.lower()}", f"review:{rid}")
    return {"id": rid, "status": r.status}

# ---------- audio (consent required) ----------
AUDIO_EXT = {".m4a", ".mp4", ".3gp", ".aac", ".wav", ".mp3", ".ogg"}

@app.post("/audio", status_code=201)
async def upload_audio(file: UploadFile = File(...), word: str = Form(..., max_length=200), dialect: Dialect = Form("Karatte"),
                       speaker_name: str = Form("", max_length=100), entry_id: str = Form("", max_length=60),
                       consent: str = Form(...), consent_text: str = Form(..., max_length=2000),
                       u: User = Depends(current_user), s: Session = Depends(db)):
    if consent.lower() != "true": raise HTTPException(400, "Informed consent is required before any recording is stored")
    ext = Path(file.filename or "").suffix.lower()
    if ext not in AUDIO_EXT: raise HTTPException(415, "Unsupported audio type")
    data = await file.read(MAX_AUDIO + 1)
    if len(data) > MAX_AUDIO: raise HTTPException(413, "File too large (10 MB max)")
    if not data: raise HTTPException(400, "Empty file")
    path = AUDIO_DIR / f"{uuid.uuid4().hex}{ext}"; path.write_bytes(data)
    a = AudioFile(user_id=u.id, word=word, entry_id=entry_id, dialect=dialect, speaker_name=speaker_name, path=str(path), consent_text=consent_text)
    s.add(a); s.commit(); audit(s, u.email, "audio_upload", f"audio:{a.id}")
    return {"id": a.id, "status": a.status}

@app.get("/audio")
def list_audio(status: str = "PENDING", _=Depends(staff), s: Session = Depends(db)):
    rows = s.query(AudioFile).filter(AudioFile.status == status).order_by(AudioFile.id).all()
    return [{"id": r.id, "word": r.word, "dialect": r.dialect, "speaker_name": r.speaker_name, "consent_at": r.consent_at.isoformat(), "status": r.status} for r in rows]

@app.get("/audio/{aid}/file")
def audio_file(aid: int, _=Depends(staff), s: Session = Depends(db)):
    a = s.get(AudioFile, aid)
    if not a or not Path(a.path).exists(): raise HTTPException(404, "Not found")
    return FileResponse(a.path)

@app.patch("/audio/{aid}")
def decide_audio(aid: int, decision: Literal["APPROVED", "REJECTED"], x=Depends(staff), s: Session = Depends(db)):
    a = s.get(AudioFile, aid)
    if not a: raise HTTPException(404, "Not found")
    a.status = decision; s.commit(); audit(s, who(x), f"audio_{decision.lower()}", f"audio:{aid}")
    return {"id": aid, "status": a.status}

@app.delete("/audio/{aid}")
def delete_audio(aid: int, u: User = Depends(current_user), s: Session = Depends(db)):
    a = s.get(AudioFile, aid)
    if not a or (a.user_id != u.id and u.role != "admin"): raise HTTPException(404, "Not found")
    Path(a.path).unlink(missing_ok=True); s.delete(a); s.commit(); audit(s, u.email, "audio_delete", f"audio:{aid}")
    return {"deleted": True}

# ---------- admin ----------
@app.get("/admin/users")
def users(_=Depends(admin), s: Session = Depends(db)):
    return [{"id": u.id, "email": u.email, "role": u.role, "active": u.active is not False, "last_login": u.last_login.isoformat() if u.last_login else None} for u in s.query(User).order_by(User.id).all()]

@app.patch("/admin/users/{uid}/role")
def set_role(uid: int, role: Literal["user", "reviewer", "admin"], a=Depends(admin), s: Session = Depends(db)):
    u = s.get(User, uid)
    if not u: raise HTTPException(404, "Not found")
    u.role = role; s.commit(); audit(s, who(a), "set_role", f"user:{uid}={role}")
    return {"id": uid, "role": role}

@app.patch("/admin/users/{uid}/active")
def set_active(uid: int, active: bool, a=Depends(admin), s: Session = Depends(db)):
    u = s.get(User, uid)
    if not u: raise HTTPException(404, "Not found")
    if not isinstance(a, str) and a.id == uid: raise HTTPException(400, "You cannot suspend your own account")
    u.active = active; s.commit(); audit(s, who(a), "restore_user" if active else "suspend_user", f"user:{uid}")
    return {"id": uid, "active": active}

@app.get("/admin/stats")
def stats(_=Depends(admin), s: Session = Depends(db)):
    day = lambda n: now() - dt.timedelta(days=n)
    usage = lambda kind, n=None: s.query(func.count(UsageLog.id)).filter(UsageLog.kind == kind, *( [UsageLog.at >= day(n)] if n else [])).scalar()
    pending = lambda M: s.query(func.count(M.id)).filter(M.status == "PENDING").scalar()
    start = (now() - dt.timedelta(days=13)).replace(hour=0, minute=0, second=0, microsecond=0)
    counts: dict = {}
    for (c,) in s.query(User.created_at).filter(User.created_at >= start).all(): counts[c.date().isoformat()] = counts.get(c.date().isoformat(), 0) + 1
    series = [{"date": (start.date() + dt.timedelta(days=i)).isoformat(), "count": counts.get((start.date() + dt.timedelta(days=i)).isoformat(), 0)} for i in range(14)]
    return {
        "signups_14d": series,
        "users_total": s.query(func.count(User.id)).scalar(),
        "users_active_7d": s.query(func.count(User.id)).filter(User.last_login >= day(7)).scalar(),
        "users_new_7d": s.query(func.count(User.id)).filter(User.created_at >= day(7)).scalar(),
        "users_suspended": s.query(func.count(User.id)).filter(User.active == False).scalar(),  # noqa: E712
        "ai_requests": {"total": usage("chat"), "last_7d": usage("chat", 7)},
        "translations": {"total": usage("translate"), "last_7d": usage("translate", 7)},
        "dictionary_searches": {"total": usage("search"), "last_7d": usage("search", 7)},
        "pending": {"contributions": pending(Contribution), "reviews": pending(Review), "audio": pending(AudioFile)},
        "dictionary_entries": len(ENTRIES),
        "roles": {r: s.query(func.count(User.id)).filter(User.role == r).scalar() for r in ("user", "reviewer", "admin")},
        "security": {"secret_key_from_env": bool(os.environ.get("SECRET_KEY")), "admin_token_set": bool(os.environ.get("ADMIN_TOKEN")), "login_rate_limit": "10 attempts per 5 minutes per address", "https": "terminate TLS in a reverse proxy"},
        "health": {"database": "ok", "llm_configured": bool(os.environ.get("LLM_API_KEY")), "audio_dir_writable": os.access(AUDIO_DIR, os.W_OK)},
    }

@app.get("/admin/dictionary")
def admin_dictionary(q: str = Query("", max_length=100), limit: int = Query(40, ge=1, le=100), _=Depends(admin)):
    rows = search(ENTRIES, q, "any", None, limit) if q.strip() else ENTRIES[:limit]
    return {"total": len(ENTRIES), "results": [{k: e.get(k) for k in ("id", "english", "part_of_speech", "afaa_xonso", "amharic", "dialect", "page", "verification_status")} for e in rows]}

class AISettings(BaseModel):
    llm_enabled: bool
    llm_model: str = Field(default="", max_length=80)
    llm_system_prompt: str = Field(default="", max_length=2000)
    llm_daily_limit: int = Field(default=0, ge=0, le=1000000)

@app.get("/admin/settings")
def read_settings(_=Depends(admin), s: Session = Depends(db)):
    c = get_settings(s)
    return {"llm_enabled": c["llm_enabled"] == "true", "llm_model": c["llm_model"], "llm_system_prompt": c["llm_system_prompt"], "llm_daily_limit": int(c["llm_daily_limit"] or 0),
            "provider_key_configured": bool(os.environ.get("LLM_API_KEY")), "default_model": os.environ.get("LLM_MODEL", "claude-sonnet-5-5"),
            "llm_calls_24h": s.query(func.count(UsageLog.id)).filter(UsageLog.kind == "llm", UsageLog.at >= now() - dt.timedelta(days=1)).scalar()}

@app.put("/admin/settings")
def write_settings(body: AISettings, a=Depends(admin), s: Session = Depends(db)):
    for k, v in {"llm_enabled": "true" if body.llm_enabled else "false", "llm_model": body.llm_model.strip(), "llm_system_prompt": body.llm_system_prompt.strip(), "llm_daily_limit": str(body.llm_daily_limit)}.items():
        row = s.get(Setting, k)
        if row: row.value = v
        else: s.add(Setting(key=k, value=v))
    s.commit(); audit(s, who(a), "update_ai_settings", "settings")
    return {"saved": True}

@app.get("/admin/report.csv", response_class=PlainTextResponse)
def report_csv(_=Depends(admin), s: Session = Depends(db)):
    st = stats(_, s)
    rows = [("metric", "value"), ("users_total", st["users_total"]), ("users_active_7d", st["users_active_7d"]), ("users_new_7d", st["users_new_7d"]), ("users_suspended", st["users_suspended"]),
            ("ai_requests_total", st["ai_requests"]["total"]), ("ai_requests_7d", st["ai_requests"]["last_7d"]), ("translations_total", st["translations"]["total"]), ("translations_7d", st["translations"]["last_7d"]),
            ("dictionary_searches_total", st["dictionary_searches"]["total"]), ("dictionary_searches_7d", st["dictionary_searches"]["last_7d"]), ("dictionary_entries", st["dictionary_entries"]),
            ("pending_suggestions", st["pending"]["contributions"]), ("pending_reviews", st["pending"]["reviews"]), ("pending_recordings", st["pending"]["audio"])] + [(f"signups_{d['date']}", d["count"]) for d in st["signups_14d"]]
    return PlainTextResponse("\n".join(f"{k},{v}" for k, v in rows) + "\n", headers={"Content-Disposition": "attachment; filename=konso-gpt-report.csv"})

@app.get("/admin/logo.png", include_in_schema=False)
def admin_logo(): return FileResponse(Path(__file__).with_name("static") / "admin-logo.png")

@app.get("/favicon.ico", include_in_schema=False)
def favicon(): return FileResponse(Path(__file__).with_name("static") / "favicon.png")

@app.get("/admin/audit")
def audit_log(_=Depends(admin), s: Session = Depends(db)):
    return [{"at": r.at.isoformat(), "actor": r.actor, "action": r.action, "target": r.target} for r in s.query(AuditLog).order_by(AuditLog.id.desc()).limit(200)]

@app.get("/admin/export")
def export(_=Depends(admin), s: Session = Depends(db)):
    c = s.query(Contribution).filter(Contribution.status == "APPROVED").all()
    r = s.query(Review).filter(Review.status == "APPROVED").all()
    a = s.query(AudioFile).filter(AudioFile.status == "APPROVED").all()
    return {"contributions": [{k: getattr(x, k) for k in ("id", "kind", "english", "afaa_xonso", "amharic", "dialect", "note")} for x in c],
            "reviews": [{k: getattr(x, k) for k in ("id", "entry_id", "decision", "english", "afaa_xonso", "amharic", "comment")} for x in r],
            "audio": [{"id": x.id, "word": x.word, "dialect": x.dialect} for x in a]}

@app.get("/admin", response_class=HTMLResponse)
def dashboard(): return (Path(__file__).with_name("admin.html")).read_text(encoding="utf-8")
