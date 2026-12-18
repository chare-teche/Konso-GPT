# Build and testing report (v0.6.0)
## Ran and passed in the build environment
| Check | Result |
|---|---|
| Backend: search, no-guess guard, dataset integrity, passwords, tokens, rate limiter | 10 of 10 passed |
| App logic (`mobile/scripts/logic-check.sh`): 3,411 entries intact, search in three languages, no-match guard, 7 lessons, streaks (including a clock-change case), points, levels, achievements | passed |
| Dictionary data files | byte-identical to the previous release (hash check) |
| All app files: syntax check | 0 errors |
| Admin panel (real page, mocked API): login, 4 views, no script errors, phone-width layout | passed |
| 20 screen designs, 2 animation previews, logo kit | generated and visually inspected |
## Not run here (needs network, an Android build or a phone)
| Item | Why | How it gets checked |
|---|---|---|
| Android APK build | no network for npm and Gradle | the GitHub workflow builds it; this release adds `expo-linear-gradient`, `react-native-svg`, `expo-clipboard`, `expo-av` |
| API integration test (accounts, roles, consent, audio, suspend, AI settings, reports) | FastAPI is not installed in this sandbox | runs in GitHub Actions (`backend` job) |
| Every tap on a real device (tabs, search, translate, chat, quiz, recording) | no device or emulator | needs a person with the APK; please report anything that looks different from `design/screens` |
| Full TypeScript type check | dependencies not installable offline | CI runs `tsc` (non-blocking) |
| AI explanation call to the provider | needs a key and network | set `LLM_API_KEY` on the server |
| Native-speaker review of any language content | not possible here | community review |
## Known limitations
Listening, voice recognition, push notifications, cloud sync, premium and payments, server lesson authoring and dictionary editing with revisions are not built. The app shows these controls only where it explains they are not available yet. The photos come from low-resolution posters.
