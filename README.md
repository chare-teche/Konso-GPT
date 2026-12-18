# Konso-GPT
*Learn • Speak • Preserve — Our Language, Our Heritage, Our Pride.* By Chare Tech.

An offline-first Android app and API for learning, searching and preserving **Afaa Xonso (Konso)**.
Its source is the *English – Afaa Xonso – Amharic School Dictionary* (2022, Borale Matewos).

> **Accuracy rule:** Konso-GPT never invents Afaa Xonso. Every answer comes from a dictionary record, shows its source page,
> and is labelled. All 3,415 extracted records are currently `NEEDS_REVIEW` until people check them.

## What works today
| Area | Status |
|---|---|
| Dictionary extraction (PDF to JSON/CSV, 2 sections) | Working, run on the full PDF. See `data/extraction_report.json` |
| Android app: animated Home, Chat, Translate, Dictionary, 7 draft lessons with flashcards and quizzes, review of 169 flagged words, consented audio recording, accounts, Community, Settings | Written. v0.1 APK builds in GitHub Actions; v0.2 screens not yet run on a device |
| Backend API (FastAPI): accounts and roles, reviews, consented audio upload, admin dashboard at /admin, audit log, optional AI explanation | Written. Auth logic and search tested locally; API tests run in CI |
| Dialects Faasha, Tuuro, Xolme | Kept as separate categories, **no data yet** |
| Speech recognition and speech synthesis, Alembic migrations, PostgreSQL deployment | **Not built yet.** Native-speaker recordings must be collected and evaluated first |

## Folders
`mobile/` Expo app · `backend/` FastAPI and admin panel · `tools/` extractor · `data/` review datasets · `design/` screen designs, logo kit, animations, references · `brand/` asset generators · `docs/` documentation

## Run the backend
`cd backend && pip install -r requirements.txt && uvicorn app.main:app --reload` (set `ADMIN_TOKEN` to enable review endpoints)

## Run the app
`cd mobile && npm install && npx expo install --fix && npx expo start`

## Re-run the extraction
`pip install pdfplumber && python tools/extract_dictionary.py path/to/dictionary.pdf data`

## Build the APK on GitHub
See docs/DEPLOYMENT.md. Push to `main`; the APK appears under Releases (tag `latest`) and in the Actions run artifacts.

## Server settings (environment variables, never in GitHub)
`SECRET_KEY` (token signing), `ADMIN_EMAIL` (this email becomes admin when it registers), `ADMIN_TOKEN` (optional bootstrap), `DATABASE_URL`, `AUDIO_DIR`,
`LLM_API_KEY` and `LLM_MODEL` (optional AI explanations; the key stays on the server). Open `/admin` on the server for the review dashboard.

See docs/ROADMAP.md for the status of every requested screen and feature, docs/ARCHITECTURE_REPORT.md for how it is built, and docs/BRAND.md for the identity.
