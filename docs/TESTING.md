# Testing
| Suite | Where | Last result |
|---|---|---|
| Search, guard, dataset integrity | backend/tests/test_core.py | 7 of 7 passed locally (API test needs FastAPI) |
| Passwords, tokens, rate limiter | backend/tests/test_auth.py | 3 of 3 passed locally |
| Extractor parsing | tools/tests/test_extractor.py | 4 of 4 passed locally |
| API: accounts, roles, consent refusal, audio, admin, deletion | backend/tests/test_core.py::test_api_endpoints | Not run locally; runs in GitHub Actions |
| App logic: entry count 3,411 intact, search in 3 languages, no-match guard, 7 lessons, streaks, points, levels, achievements | mobile/scripts/logic-check.sh | Passed locally |
| Admin panel page and scripts, 4 views, mocked API, no script errors, responsive at 390 px | design/render_admin.py | Passed locally |
| Mobile TypeScript | CI `tsc --noEmit` | Syntax checked only; full type check and device run pending |
Run: `python -m pytest backend/tests tools/tests -q`
Not done: native-speaker evaluation, retrieval precision/recall on a reviewed set, mobile UI tests, offline tests on a device.
