# Project plan
| Stage | State |
|---|---|
| 1 Foundation, docs, CI | Done (v0.1.0) |
| 2 Dictionary processing | Extracted; **human review not started** |
| 3 Language database | Schema designed (docs/schema.sql). **Not migrated**; backend uses SQLite for contributions and JSON for entries. Alembic still to add |
| 4 Backend API | Core endpoints done. **Missing:** user accounts and login, roles, rate limiting, audit log |
| 5 AI engine | Retrieval and guard done. **Missing:** embeddings, LLM provider adapter (interface stub only) |
| 6 Mobile app | Core screens done. **Missing:** device testing, Amharic/Xonso interface language, lessons |
| 7 Community and admin | Submission queue done. **Missing:** admin dashboard, moderation UI |
| 8 Audio and speech | Not started. Needs consented native-speaker recordings first |
| 9 Testing and release | CI in place. Needs device testing and native-speaker evaluation |

Next steps: (1) review the 169 flagged records, then sample-review the rest with native speakers; (2) test the APK on a phone; (3) add accounts and Alembic; (4) design the first lessons with speakers.
