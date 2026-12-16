# Changelog
## 0.4.0
- Brand: original emblem, launcher and adaptive icons, splash, wordmark, SVG, brand kit and generator script.
- Design: navy, gold and orange palette with coloured feature cards; reduced-motion support; skeleton and pop-in animations.
- App: onboarding, More hub, favourites, progress with streaks, points, levels and 11 achievements, profile, about and support.
- Chat: persistent history, regenerate, clear, helpful or not helpful, report to reviewers. Translate: recent translations. Home: greeting, phrase to try, continue learning, recent chats.
- Backend: usage statistics, suspend and restore users, last login, light migration. Admin dashboard restyled with a Dashboard tab.
- Docs: architecture report, roadmap with honest status of all 20 requested screens, brand guide.
## 0.3.0
- Design system: dark theme by default with warm orange accents (light theme kept), shared tokens in `mobile/src/theme.ts`.
- One button component with primary, secondary, outline, selected, disabled and loading states, plus icon button, chips, choice (quiz) buttons, sheet, picker, search field, empty state, copy button, word-detail sheet.
- Redesigned Home, AI Chat (bubbles, input, send, copy, share, AI states), Translate (language pickers, swap, input and output panels), Dictionary (filters, result cards, detail sheet), Learn and lessons (cards, progress, quiz feedback), bottom navigation.
- Fixes: tab and screen backgrounds set to avoid transition overlap, bottom bar respects Android gesture insets, keyboard resize mode, scrolling and clipping.
- Saved settings, queue, reviews, recordings and progress are kept. Existing installs switch to the dark theme once.
## 0.2.0
- App: animated splash and screens, colour-coded sections, press and flip animations, "Designed by Chare" credit.
- App: 7 draft lessons (numbers, family, greetings, body, animals, colours, food) generated from dictionary entries; flashcards and quizzes.
- App: review screen for the 169 flagged records; consented audio recording with playback and slow playback; account login in Settings.
- Backend: accounts, roles (user, reviewer, admin), reviews, audio upload that refuses without consent, account deletion, admin dashboard, audit log, login rate limit.
- Backend: optional AI explanation limited to retrieved records, key read from the environment.
## 0.1.0
- Dictionary extractor, review datasets, offline app, FastAPI backend, CI that unpacks a zip, tests the backend and builds the APK.
