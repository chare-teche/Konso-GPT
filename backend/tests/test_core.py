import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from app.search import search, normalize
from app.rag import answer
from app.store import load_entries

E = load_entries()

def test_dataset_loaded_and_all_unverified():
    assert len(E) > 3000
    assert all(e["verification_status"] == "NEEDS_REVIEW" for e in E)
    assert all(e["source"] and e["page"] for e in E)

def test_english_exact():
    r = search(E, "cow", "en")
    assert r and r[0]["afaa_xonso"] == "okkatta" and r[0]["page"] == 33

def test_xonso_and_amharic_lookup():
    assert any(h["english"] == "crocodile" for h in search(E, "naaccaa", "xon"))
    assert any(h["english"] == "cow" for h in search(E, "ላም", "am"))

def test_dialect_filter_never_merges():
    assert search(E, "cow", "en", "Faasha") == []

def test_apostrophe_normalisation():
    assert normalize("ka’alta") == normalize("ka'alta")

def test_guard_no_invented_answer():
    r = answer(E, "zzzqqqxx")
    assert r["status"] == "NO_MATCH" and r["sources"] == [] and r["needs_confirmation"]

def test_answer_carries_source_and_flags_unreviewed():
    r = answer(E, "cow")
    assert "okkatta" in r["answer"] and r["sources"][0]["page"] == 33 and r["needs_confirmation"]

def test_api_endpoints(tmp_path, monkeypatch):
    import pytest; pytest.importorskip("fastapi"); pytest.importorskip("httpx"); pytest.importorskip("multipart")
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{tmp_path}/t.db"); monkeypatch.setenv("AUDIO_DIR", str(tmp_path / "a"))
    monkeypatch.setenv("ADMIN_EMAIL", "boss@example.org"); monkeypatch.setenv("SECRET_KEY", "k")
    from fastapi.testclient import TestClient
    from app.main import app
    c = TestClient(app)
    assert c.get("/health").json()["ok"]
    assert c.get("/dictionary/search", params={"q": "cow", "lang": "en"}).json()["results"][0]["afaa_xonso"] == "okkatta"
    assert c.post("/translate", json={"text": "zzzqqq", "source": "en"}).json()["found"] is False
    assert c.post("/chat", json={"message": "zzzqqq"}).json()["status"] == "NO_MATCH"
    # accounts and roles
    adm = c.post("/auth/register", json={"email": "boss@example.org", "password": "longpassword1"}).json()
    usr = c.post("/auth/register", json={"email": "a@example.org", "password": "longpassword2"}).json()
    assert adm["role"] == "admin" and usr["role"] == "user"
    assert c.post("/auth/login", json={"email": "a@example.org", "password": "nope-nope"}).status_code == 401
    H = lambda t: {"Authorization": "Bearer " + t["token"]}
    cid = c.post("/contributions", json={"kind": "word", "english": "x", "afaa_xonso": "y"}, headers=H(usr)).json()["id"]
    assert c.get("/contributions").status_code == 403 and c.get("/contributions", headers=H(usr)).status_code == 403
    assert c.get("/contributions", headers=H(adm)).json()[0]["id"] == cid
    assert c.patch(f"/contributions/{cid}", params={"decision": "APPROVED"}, headers=H(adm)).json()["status"] == "APPROVED"
    # reviews need login
    body = {"entry_id": "fwd-1", "decision": "CORRECTED", "afaa_xonso": "z"}
    assert c.post("/reviews", json=body).status_code == 401
    assert c.post("/reviews", json=body, headers=H(usr)).status_code == 201
    # audio: consent is mandatory
    f = {"file": ("w.m4a", b"abc", "audio/mp4")}
    d = {"word": "cow", "consent_text": "I agree"}
    assert c.post("/audio", files=f, data={**d, "consent": "false"}, headers=H(usr)).status_code == 400
    aid = c.post("/audio", files=f, data={**d, "consent": "true"}, headers=H(usr)).json()["id"]
    assert c.get("/audio", headers=H(usr)).status_code == 403
    assert c.get(f"/audio/{aid}/file", headers=H(adm)).content == b"abc"
    # admin area and audit log
    assert c.get("/admin/users", headers=H(usr)).status_code == 403
    assert len(c.get("/admin/users", headers=H(adm)).json()) == 2
    assert any(r["action"] == "contribution_approved" for r in c.get("/admin/audit", headers=H(adm)).json())
    assert c.get("/admin").status_code == 200
    st = c.get("/admin/stats", headers=H(adm)).json()
    assert st["users_total"] == 2 and st["ai_requests"]["total"] >= 1 and st["translations"]["total"] >= 1 and st["dictionary_searches"]["total"] >= 1
    assert len(st["signups_14d"]) == 14 and sum(d["count"] for d in st["signups_14d"]) == 2
    assert c.get("/admin/stats", headers=H(usr)).status_code == 403
    # suspend and restore
    uid = [u for u in c.get("/admin/users", headers=H(adm)).json() if u["email"] == "a@example.org"][0]["id"]
    assert c.patch(f"/admin/users/{uid}/active", params={"active": "false"}, headers=H(adm)).json()["active"] is False
    assert c.post("/auth/login", json={"email": "a@example.org", "password": "longpassword2"}).status_code == 403
    assert c.get("/auth/me", headers=H(usr)).status_code == 401
    admin_id = [u for u in c.get("/admin/users", headers=H(adm)).json() if u["email"] == "boss@example.org"][0]["id"]
    assert c.patch(f"/admin/users/{admin_id}/active", params={"active": "false"}, headers=H(adm)).status_code == 400
    assert c.patch(f"/admin/users/{uid}/active", params={"active": "true"}, headers=H(adm)).json()["active"] is True
    usr = c.post("/auth/login", json={"email": "a@example.org", "password": "longpassword2"}).json()
    # AI settings, dictionary management, report, kind filter
    cfg = c.get("/admin/settings", headers=H(adm)).json()
    assert cfg["llm_enabled"] is True and "provider_key_configured" in cfg and "LLM_API_KEY" not in str(cfg)
    assert c.put("/admin/settings", json={"llm_enabled": False, "llm_model": "m", "llm_system_prompt": "p", "llm_daily_limit": 5}, headers=H(adm)).json()["saved"]
    assert c.get("/admin/settings", headers=H(adm)).json()["llm_daily_limit"] == 5
    assert c.get("/admin/settings", headers=H(usr)).status_code == 403
    d = c.get("/admin/dictionary", params={"q": "cow"}, headers=H(adm)).json()
    assert d["total"] > 3000 and d["results"][0]["afaa_xonso"] == "okkatta"
    assert c.get("/admin/report.csv", headers=H(adm)).text.startswith("metric,value")
    assert c.get("/contributions", params={"kind": "translation"}, headers=H(adm)).json() == []
    assert c.get("/admin/logo.png").status_code == 200
    # account deletion removes recordings
    assert c.delete("/auth/me", headers=H(usr)).json()["deleted"]
    assert c.get(f"/audio/{aid}/file", headers=H(adm)).status_code == 404
