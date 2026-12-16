"""Dependency-free auth helpers: password hashing, signed tokens, rate limiting."""
import base64, hashlib, hmac, json, os, time

ITER = 200_000

def hash_password(pw: str, salt: bytes | None = None, iters: int = ITER) -> str:
    salt = salt or os.urandom(16)
    h = hashlib.pbkdf2_hmac("sha256", pw.encode(), salt, iters)
    return f"pbkdf2${iters}${salt.hex()}${h.hex()}"

def verify_password(pw: str, stored: str) -> bool:
    try:
        _, it, salt, h = stored.split("$")
        c = hashlib.pbkdf2_hmac("sha256", pw.encode(), bytes.fromhex(salt), int(it))
        return hmac.compare_digest(c.hex(), h)
    except Exception:
        return False

def _b64(b: bytes) -> str: return base64.urlsafe_b64encode(b).rstrip(b"=").decode()
def _unb64(s: str) -> bytes: return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))

def make_token(uid: int, secret: str, ttl: int = 7 * 86400, now: float | None = None) -> str:
    payload = json.dumps({"uid": uid, "exp": int((now or time.time()) + ttl)}, separators=(",", ":")).encode()
    return _b64(payload) + "." + _b64(hmac.new(secret.encode(), payload, hashlib.sha256).digest())

def read_token(token: str, secret: str, now: float | None = None):
    try:
        p, sig = token.split(".")
        payload = _unb64(p)
        if not hmac.compare_digest(_unb64(sig), hmac.new(secret.encode(), payload, hashlib.sha256).digest()):
            return None
        d = json.loads(payload)
        return d if d["exp"] >= (now or time.time()) else None
    except Exception:
        return None

class RateLimiter:
    def __init__(self, limit: int, window: int): self.limit, self.window, self.hits = limit, window, {}
    def allow(self, key: str, now: float | None = None) -> bool:
        now = now or time.time()
        h = [t for t in self.hits.get(key, []) if now - t < self.window]
        ok = len(h) < self.limit
        if ok: h.append(now)
        self.hits[key] = h
        return ok
