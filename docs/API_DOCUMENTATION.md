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
Not yet built: user login (JWT), roles beyond the admin token, rate limiting.
