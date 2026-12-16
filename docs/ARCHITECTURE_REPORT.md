# Architecture report (Phase 1)
Inspected from the real source before this release.
**Mobile** (`mobile/`): Expo SDK 52, React Native 0.76, TypeScript, Expo Router. Screens in `app/(tabs)`, shared design system in `src/ui.tsx`, `src/anim.tsx`, `src/theme.ts`. State in one React context persisted to AsyncStorage (`src/store.tsx`). The dictionary (3,411 entries) ships inside the app as `assets/dictionary.json`; search and lessons run offline in `src/dictionary.ts` and `src/lessons.ts`. Pure progress logic is in `src/progress.ts`.
**Backend** (`backend/`): Python, FastAPI, SQLAlchemy on SQLite (PostgreSQL via `DATABASE_URL`). Modules: `search.py`, `rag.py` (retrieval, guard, optional LLM explanation), `auth.py` (PBKDF2 passwords, signed tokens, rate limiter), `main.py` (routes and models), `admin.html` (dashboard). Secrets only in environment variables.
**Data and tools**: `tools/extract_dictionary.py` builds the review datasets in `data/`; `brand/generate_brand.py` builds the logo assets.
**CI**: one GitHub workflow unpacks an uploaded zip, runs backend tests, builds the release APK.
**Constraints that shaped this release**: no new native modules beyond what already builds; no feature is shown as working unless its workflow works; no Konso text beyond the dictionary.
