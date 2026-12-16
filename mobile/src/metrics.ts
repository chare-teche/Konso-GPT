import { useApp } from './store';
import { Metrics, longestStreak } from './progress';

export function useMetrics(): Metrics {
  const { s } = useApp();
  const done = Object.values(s.lessonDone);
  return { answered: s.answered, correct: s.correct, longest: longestStreak(s.activeDays), lessonsStarted: done.length, lessonsMastered: done.filter((v) => v >= 100).length, reviews: s.reviews.length, favorites: s.favorites.length, queue: s.queue.length, recordings: s.recordings.length };
}
