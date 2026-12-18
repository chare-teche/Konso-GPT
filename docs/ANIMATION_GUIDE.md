# Animation guide
Implemented with React Native `Animated` (no extra libraries). All motion respects Android's reduce-motion setting (`go()` in `src/anim.tsx` jumps to the end state).
| Animation | Where | Spec |
|---|---|---|
| Splash entrance | `app/_layout.tsx` | logo spring-in, text fade and rise 700 ms, fade-out 500 ms. Preview: `design/animations/splash-entrance.gif` |
| Tab indicator | `src/TabBar.tsx` | gold bar and glow pill slide with a spring. Preview: `design/animations/tab-indicator-slide.gif` |
| Press feedback | every `Press`, `Btn`, `Chip` | scale to 0.96 with spring |
| Card entrance | `FadeIn` | fade and rise 420 ms, staggered by index |
| Chat | `chat.tsx` | message fade-in, typing dots, skeleton while a server answers |
| Translate | `translate.tsx` | swap icon rotation, skeleton loading, result fade |
| Quiz | `Choice`, `useShake`, `usePop` | shake on wrong, pop on right, flip cards |
| Progress | `Bar`, `ProgressRing` | animated fill 500 to 800 ms |
| Voice | `voice.tsx` | pulsing mic, live waveform from microphone level |
| Achievements | `PopIn` | scale and fade in |
