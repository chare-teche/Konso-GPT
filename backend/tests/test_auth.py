import os, sys, time
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from app.auth import hash_password, verify_password, make_token, read_token, RateLimiter

def test_password_hash_roundtrip_and_salt():
    h1, h2 = hash_password("correct horse", iters=1000), hash_password("correct horse", iters=1000)
    assert h1 != h2 and verify_password("correct horse", h1) and not verify_password("wrong", h1)

def test_token_valid_tampered_expired():
    t = make_token(7, "s3cret")
    assert read_token(t, "s3cret")["uid"] == 7
    assert read_token(t, "other") is None
    p, sig = t.split("."); assert read_token(p[:-2] + "AA." + sig, "s3cret") is None
    assert read_token(make_token(7, "s3cret", ttl=-5), "s3cret") is None
    assert read_token("garbage", "s3cret") is None

def test_rate_limiter():
    r = RateLimiter(3, 60)
    assert [r.allow("a", now=1000 + i) for i in range(4)] == [True, True, True, False]
    assert r.allow("a", now=1100) and r.allow("b", now=1000)
