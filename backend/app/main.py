import os, datetime as dt
from typing import Literal, Optional
from fastapi import Depends, FastAPI, Header, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, String, Text, DateTime
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker, Session
from .search import search
from .rag import answer
from .store import load_entries

DB_URL = os.environ.get("DATABASE_URL", "sqlite:///./konso.db")
engine = create_engine(DB_URL, connect_args={"check_same_thread": False} if DB_URL.startswith("sqlite") else {})
SessionLocal = sessionmaker(bind=engine)

class Base(DeclarativeBase): pass

class Contribution(Base):
    __tablename__ = "contributions"
    id: Mapped[int] = mapped_column(primary_key=True)
    kind: Mapped[str] = mapped_column(String(20))
    english: Mapped[str] = mapped_column(String(200), default="")
    afaa_xonso: Mapped[str] = mapped_column(String(200), default="")
    amharic: Mapped[str] = mapped_column(String(200), default="")
    dialect: Mapped[str] = mapped_column(String(20), default="Karatte")
    note: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[str] = mapped_column(String(20), default="PENDING")
    created_at: Mapped[dt.datetime] = mapped_column(DateTime, default=dt.datetime.utcnow)

Base.metadata.create_all(engine)
ENTRIES = load_entries()
DIALECTS = ["Karatte", "Faasha", "Tuuro", "Xolme"]
app = FastAPI(title="Konso-GPT API", version="0.1.0")

def db():
    s = SessionLocal()
    try: yield s
    finally: s.close()

def admin(x_admin_token: str = Header(default="")):
    tok = os.environ.get("ADMIN_TOKEN")
    if not tok or x_admin_token != tok: raise HTTPException(403, "Admin token required")

class TranslateIn(BaseModel):
    text: str = Field(min_length=1, max_length=200)
    source: Literal["en", "xon", "am"]
    dialect: Optional[Literal["Karatte", "Faasha", "Tuuro", "Xolme"]] = "Karatte"

class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=500)
    dialect: Optional[str] = "Karatte"

class ContribIn(BaseModel):
    kind: Literal["word", "translation", "correction", "dialect_variant"]
    english: str = Field(default="", max_length=200)
    afaa_xonso: str = Field(default="", max_length=200)
    amharic: str = Field(default="", max_length=200)
    dialect: Literal["Karatte", "Faasha", "Tuuro", "Xolme"] = "Karatte"
    note: str = Field(default="", max_length=1000)

@app.get("/health")
def health(): return {"ok": True, "entries": len(ENTRIES)}

@app.get("/dictionary/search")
def dict_search(q: str = Query(min_length=1, max_length=100), lang: Literal["any", "en", "xon", "am"] = "any",
                dialect: Optional[str] = None, limit: int = Query(20, ge=1, le=50)):
    return {"results": search(ENTRIES, q, lang, dialect, limit)}

@app.get("/dictionary/dialects")
def dialects(): return {"dialects": [{"name": d, "entries": sum(e["dialect"] == d for e in ENTRIES)} for d in DIALECTS]}

@app.post("/translate")
def translate(body: TranslateIn):
    res = search(ENTRIES, body.text, body.source, body.dialect, 5)
    return {"results": res, "found": bool(res),
            "message": None if res else "No dictionary entry found. Not guessing; consider submitting a contribution."}

@app.post("/chat")
def chat(body: ChatIn): return answer(ENTRIES, body.message, body.dialect)

@app.post("/contributions", status_code=201)
def contribute(body: ContribIn, s: Session = Depends(db)):
    c = Contribution(**body.model_dump()); s.add(c); s.commit(); return {"id": c.id, "status": c.status}

@app.get("/contributions", dependencies=[Depends(admin)])
def list_contribs(status: str = "PENDING", s: Session = Depends(db)):
    rows = s.query(Contribution).filter(Contribution.status == status).order_by(Contribution.id).all()
    return [{k: getattr(r, k) for k in ("id", "kind", "english", "afaa_xonso", "amharic", "dialect", "note", "status")} for r in rows]

@app.patch("/contributions/{cid}", dependencies=[Depends(admin)])
def review(cid: int, decision: Literal["APPROVED", "REJECTED"], s: Session = Depends(db)):
    c = s.get(Contribution, cid)
    if not c: raise HTTPException(404, "Not found")
    c.status = decision; s.commit(); return {"id": cid, "status": c.status}
