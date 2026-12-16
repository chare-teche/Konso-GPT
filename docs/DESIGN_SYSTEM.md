# Design system
Tokens: `mobile/src/theme.ts` (dark default, light available). Warm orange accent, surfaces card and card2, semantic colours for correct, warning and error.
Components: `mobile/src/ui.tsx` and `mobile/src/anim.tsx`. Screens must use these instead of styling their own buttons.
| Component | Notes |
|---|---|
| Btn | variants primary, secondary, outline, selected; states disabled and loading; sizes md (48 px) and sm (40 px); optional icon; radius 14 or 12 |
| IconBtn | 44 px round, filled, tonal or plain |
| Chip, ChipRow | 40 px touch height, selected shows a check, disabled for dialects with no data |
| Choice | quiz answer: idle, correct, wrong, dimmed |
| Sheet, Picker, WordDetail | bottom sheets for language choice and word details |
| SearchField, Field, EmptyState, SectionLabel, CopyBtn, Card, Screen | shared layout and input pieces |
Accessibility: every control has a role and label, touch targets 40 px or more, text contrast checked against the dark and light tokens, text size setting scales entries and results.
