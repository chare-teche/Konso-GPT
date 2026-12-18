# Design system (v0.6.0)
Tokens: `mobile/src/theme.ts`. Navy `#070D1F`, card `#0F1A33`, gold `#F6C453`, orange `#FF8A1F`, electric blue `#2563EB`. Feature gradients: Chat blue, Translate green, Dictionary orange, Learn purple (as in the owner's posters).
Components: `mobile/src/ui.tsx`, `anim.tsx`, `TabBar.tsx`. Screens must use these instead of styling their own controls.
## Buttons
| Component | Variants and states |
|---|---|
| `Btn` | primary (orange), secondary (soft orange), outline, selected (with check), danger (red outline), disabled, loading (spinner); sizes md 48 px and sm 40 px; optional icon; 14 px radius |
| `GoldBtn` | gold gradient call to action (Resume, Start Lesson) |
| `IconBtn` | 44 px round: filled, tonal, plain; disabled and loading; gold option |
| `Fab` | 58 px floating action button (Dictionary: suggest a word) |
| `Chip` / `ChipRow` | language and filter chips, 40 px high, selected shows a check, disabled for dialects without data |
| `Choice` | quiz answer: idle, correct, wrong, dimmed |
| `Tile` | gradient feature card |
| `TabBar` | five permanent tabs, gold sliding indicator and glow, safe-area aware |
Every control has a role and label, targets are 40 px or more, destructive actions ask for confirmation, and controls for features that do not exist yet say so when tapped.
