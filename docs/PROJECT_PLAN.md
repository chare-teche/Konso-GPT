# Project plan
| Stage | State |
|---|---|
| 1 Foundation, docs, CI | Done (v0.1.0) |
| 2 Dictionary processing | Extracted; **human review not started** |
| 3 Language database | Schema designed (docs/schema.sql). **Not migrated**; backend uses SQLite for contributions and JSON for entries. Alembic still to add |
| 4 Backend API | Done: accounts, roles, login rate limit, audit log. **Missing:** email verification, password reset |
| 5 AI engine | Retrieval, guard and optional LLM explanation (untested against the live API). **Missing:** embeddings, evaluation set |
| 6 Mobile app | Core screens done. **Missing:** device testing, Amharic/Xonso interface language; lessons are drafts |
| 7 Community and admin | Queue, review screen and web admin dashboard (/admin) done. **Missing:** polished moderation workflow |
| 8 Audio and speech | Consented recording, upload, review and deletion done. **Not started:** speech recognition and synthesis (need collected, evaluated recordings) |
| 9 Testing and release | CI in place. Needs device testing and native-speaker evaluation |

Next steps: (1) review the 169 flagged records, then sample-review the rest with native speakers; (2) test the APK on a phone; (3) add accounts and Alembic; (4) design the first lessons with speakers.
