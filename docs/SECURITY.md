# Security
Implemented: PBKDF2 password hashing, signed expiring tokens, roles (user, reviewer, admin), login and register rate limit, Pydantic input limits,
audio type and 10 MB limit, consent required before any recording is stored, account deletion that removes recordings, audit log of staff actions,
secrets only in environment variables, optional AI key kept on the server.
Admin panel needs an administrator account; AI settings never expose the provider key; the Security section of the panel shows a live checklist.
Not yet implemented: email verification, password reset, per-endpoint rate limits beyond login, malware scanning of uploads, HTTPS (put the server behind a TLS proxy).
Set `SECRET_KEY` in production; without it tokens reset on every restart. Report problems through a private GitHub security advisory.
