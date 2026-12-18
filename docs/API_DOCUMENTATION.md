# API
Interactive docs at `/docs` when the server runs.
| Method | Path | Notes |
|---|---|---|
| GET | /health | entry count |
| GET | /dictionary/search?q=&lang=any/en/xon/am&dialect=&limit= | ranked results with page and status |
| GET | /dictionary/dialects | entries per dialect |
| POST | /translate | `{text, source, dialect}`; returns `found:false` with no guess when missing |
| POST | /chat | retrieval answer with sources; `NO_MATCH` when nothing found |
| POST | /contributions | public submission, validated, status PENDING |
| GET | /contributions | admin, header `X-Admin-Token` (env `ADMIN_TOKEN`) |
| PATCH | /contributions/{id}?decision=APPROVED/REJECTED | admin |
| POST | /auth/register, /auth/login | email + password (8+); rate limited; `ADMIN_EMAIL` registers as admin |
| GET / DELETE | /auth/me | profile / delete account, recordings and reviews |
| POST | /reviews | login required; staff list with GET and decide with PATCH |
| POST | /audio | login required, multipart, **refused unless consent=true**; staff GET /audio, GET /audio/{id}/file, PATCH decision; owner or admin DELETE |
| GET | /admin/users, /admin/audit, /admin/export | admin only; PATCH /admin/users/{id}/role |
| GET | /admin/stats | admin: users, active users, new registrations, AI requests, translations, searches, pending queues, health |
| PATCH | /admin/users/{id}/active?active=true/false | admin: suspend or restore (suspended users cannot log in) |
| GET / PUT | /admin/settings | admin: AI on/off, model, system prompt, daily limit on AI explanations (the provider key is never returned) |
| GET | /admin/dictionary?q= | admin: browse the dictionary with page and status |
| GET | /admin/report.csv | admin: summary report |
| GET | /contributions?kind= | staff: filter by kind (for example translation) |
| GET | /admin | web dashboard |
Staff = reviewer or admin. `/chat` adds an `explanation` field when `LLM_API_KEY` is set.
Not yet built: email verification, password reset.
