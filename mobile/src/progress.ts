// Pure progress logic (no React): streaks, points, levels and achievements. All values derive from real activity.
const pad = (n: number) => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const shift = (key: string, days: number) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + days, 12)); };
export function currentStreak(days: string[], today = dayKey()): number {
  const set = new Set(days); let cur = set.has(today) ? today : set.has(shift(today, -1)) ? shift(today, -1) : '';
  let n = 0; while (cur && set.has(cur)) { n++; cur = shift(cur, -1); } return n;
}
export function longestStreak(days: string[]): number {
  const s = [...new Set(days)].sort(); let best = 0, run = 0, prev = '';
  for (const d of s) { run = prev && shift(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; } return best;
}
export type Metrics = { answered: number; correct: number; longest: number; lessonsStarted: number; lessonsMastered: number; reviews: number; favorites: number; queue: number; recordings: number };
export const points = (m: Metrics) => m.correct * 10 + m.lessonsMastered * 50 + m.lessonsStarted * 10 + m.reviews * 5 + m.queue * 5 + m.recordings * 15;
export const LEVELS: [string, number][] = [['Bronze', 0], ['Silver', 200], ['Gold', 600], ['Platinum', 1500]];
export function level(p: number) { let cur = LEVELS[0], next: [string, number] | null = null; for (let i = 0; i < LEVELS.length; i++) if (p >= LEVELS[i][1]) { cur = LEVELS[i]; next = LEVELS[i + 1] || null; } return { name: cur[0], from: cur[1], next }; }
export type Achievement = { id: string; title: string; desc: string; icon: string; test: (m: Metrics) => boolean };
export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first', title: 'First steps', desc: 'Answer your first quiz question', icon: 'footsteps-outline', test: (m) => m.answered >= 1 },
  { id: 'ten', title: 'Ten correct', desc: 'Get 10 quiz answers right', icon: 'checkmark-done-outline', test: (m) => m.correct >= 10 },
  { id: 'fifty', title: 'Word keeper', desc: 'Get 50 quiz answers right', icon: 'ribbon-outline', test: (m) => m.correct >= 50 },
  { id: 'streak3', title: 'Three-day streak', desc: 'Learn on 3 days in a row', icon: 'flame-outline', test: (m) => m.longest >= 3 },
  { id: 'streak7', title: 'Week of Konso', desc: 'Learn on 7 days in a row', icon: 'flame', test: (m) => m.longest >= 7 },
  { id: 'explorer', title: 'Explorer', desc: 'Start 3 different lessons', icon: 'compass-outline', test: (m) => m.lessonsStarted >= 3 },
  { id: 'master', title: 'Lesson master', desc: 'Score 100% in a lesson quiz', icon: 'trophy-outline', test: (m) => m.lessonsMastered >= 1 },
  { id: 'collector', title: 'Collector', desc: 'Save 5 favourite words', icon: 'star-outline', test: (m) => m.favorites >= 5 },
  { id: 'reviewer', title: 'Careful reader', desc: 'Check 10 flagged words against the book', icon: 'eye-outline', test: (m) => m.reviews >= 10 },
  { id: 'contrib', title: 'Contributor', desc: 'Send a community suggestion', icon: 'people-outline', test: (m) => m.queue >= 1 },
  { id: 'voice', title: 'Voice of Konso', desc: 'Save a consented pronunciation', icon: 'mic-outline', test: (m) => m.recordings >= 1 },
];
