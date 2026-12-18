# Changelog
## 0.6.0
- Design: 20 individual 1080x2340 screen designs (`design/screens`), admin previews, logo kit, animation previews, button and navigation specs. All Konso words in the designs come from the dictionary.
- Navigation: exactly five permanent tabs (Home, Learn, Chat, Translate, More) with a sliding gold indicator, Android safe-area support and per-screen tab ownership. Dictionary is reached from Home and More.
- New screens: Culture (UNESCO-sourced), Voice (recording with live waveform), Notifications (from real activity), Account (login and register), redesigned Settings and More, progress ring.
- Buttons: danger variant, floating action button (Dictionary), progress ring, confirmation alerts for every destructive action.
- Admin panel: 12 sections. Real: overview, users and roles, dictionary browser, translation review, AI configuration with daily limit, moderation, security checklist, audit log, CSV and JSON reports. Clearly marked not built: lessons authoring, premium, push notifications.
- Photography and logo cut from the owner's posters; launcher icon, splash and favicon updated.
## 0.5.0
- UI rebuilt to follow the owner's two design posters (kept in `design/`): gold crown-H logo, Konso house imagery, gradient feature tiles (chat purple, translate green, dictionary orange, learn blue), hero banner with the dictionary-backed greeting, poster-style chat bubbles with bot avatar, translate screen with flags, swap, Translate button and quick actions, dictionary cards with English and Amharic lines and Add to Favorite, learn screen with progress, Continue Lesson and gradient lesson categories, profile card, new splash with loading text.
- Navigation: five tabs as in the poster; the menu button opens More.
- Controls the posters show but that cannot work yet (listen, voice input, premium, notifications) are visible but explain honestly that they are not available.
- Admin panel restyled: sidebar, coloured stat cards, 14-day sign-up chart, recent activity from the audit log.
- Brand assets now built from the owner's posters (`brand/build_from_design.py`).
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
