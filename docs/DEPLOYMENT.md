# Deployment
**APK:** push to `main`. The workflow generates the Android project with `expo prebuild`, runs `gradlew assembleRelease` and publishes the APK to the
`latest` release. It is signed with the Expo default debug key, so it installs for testing but is not for the Play Store. A Play Store release needs your own keystore.
**Server variables:** SECRET_KEY, ADMIN_EMAIL, DATABASE_URL, AUDIO_DIR, optional LLM_API_KEY and LLM_MODEL. Never commit them.
**Backend:** `docker build -f backend/Dockerfile -t konso-api .` then `docker run -p 8000:8000 -e ADMIN_TOKEN=change-me konso-api`. Set `DATABASE_URL` for PostgreSQL.
