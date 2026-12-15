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
    import pytest; pytest.importorskip("fastapi"); pytest.importorskip("httpx")
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{tmp_path}/t.db"); monkeypatch.setenv("ADMIN_TOKEN", "t0k")
    from fastapi.testclient import TestClient
    from app.main import app
    c = TestClient(app)
    assert c.get("/health").json()["ok"]
    assert c.get("/dictionary/search", params={"q": "cow", "lang": "en"}).json()["results"][0]["afaa_xonso"] == "okkatta"
    assert c.post("/translate", json={"text": "zzzqqq", "source": "en"}).json()["found"] is False
    cid = c.post("/contributions", json={"kind": "word", "english": "x", "afaa_xonso": "y"}).json()["id"]
    assert c.get("/contributions").status_code == 403
    assert c.get("/contributions", headers={"X-Admin-Token": "t0k"}).json()[0]["id"] == cid
    assert c.patch(f"/contributions/{cid}", params={"decision": "APPROVED"}, headers={"X-Admin-Token": "t0k"}).json()["status"] == "APPROVED"
