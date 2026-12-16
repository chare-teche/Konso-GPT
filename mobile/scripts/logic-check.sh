#!/usr/bin/env bash
# Compiles the app's pure logic (dictionary search, lessons) and checks it against the bundled data. Run from mobile/.
set -e
OUT=$(mktemp -d)
FLAGS="--outDir $OUT --module commonjs --target es2020 --resolveJsonModule --esModuleInterop --skipLibCheck"
tsc --ignoreConfig $FLAGS src/dictionary.ts src/lessons.ts src/progress.ts 2>/dev/null || tsc $FLAGS src/dictionary.ts src/lessons.ts src/progress.ts
node - "$OUT" <<'JS'
const assert = require('assert'); const out = process.argv[2];
const d = require(out + '/src/dictionary.js'); const l = require(out + '/src/lessons.js');
assert.strictEqual(d.ENTRIES.length, 3411, 'dictionary entry count changed');
assert(d.ENTRIES.every(e => e.e && e.x && e.g), 'every entry keeps word, Xonso and page');
const cow = d.search('cow', 'en'); assert(cow[0].x === 'okkatta' && cow[0].g === 33, 'English lookup');
assert(d.search('naaccaa', 'xon').some(e => e.e === 'crocodile'), 'Xonso lookup');
assert(d.search('ላም', 'am').some(e => e.e === 'cow'), 'Amharic lookup');
assert.deepStrictEqual(d.search('zzzqqqxx', 'any'), [], 'no match returns nothing');
assert(d.norm("ka’alta") === d.norm("ka'alta"), 'apostrophes normalised');
assert(d.reply('cow').found && !d.reply('zzzqqqxx').found, 'chat guard');
const counts = l.LESSONS.map(x => [x.id, l.lessonEntries(x).length]); console.log('lessons', JSON.stringify(counts));
assert(counts.every(([, n]) => n >= 6), 'every lesson has at least 6 dictionary-backed words');
const pr = require(out + '/src/progress.js');
assert.strictEqual(pr.currentStreak(['2026-12-14', '2026-12-15', '2026-12-16'], '2026-12-16'), 3, 'streak counts consecutive days');
assert.strictEqual(pr.currentStreak(['2026-12-14', '2026-12-15'], '2026-12-16'), 2, 'streak survives until the day is over');
assert.strictEqual(pr.currentStreak(['2026-12-10'], '2026-12-16'), 0, 'streak breaks after a missed day');
assert.strictEqual(pr.longestStreak(['2026-01-01', '2026-01-02', '2026-01-03', '2026-02-01']), 3, 'longest streak');
assert.strictEqual(pr.currentStreak(['2026-03-28', '2026-03-29', '2026-03-30'], '2026-03-30'), 3, 'streak across a DST change');
const none = { answered: 0, correct: 0, longest: 0, lessonsStarted: 0, lessonsMastered: 0, reviews: 0, favorites: 0, queue: 0, recordings: 0 };
assert(pr.ACHIEVEMENTS.every(a => !a.test(none)), 'no achievement is unlocked without activity');
assert(pr.ACHIEVEMENTS.find(a => a.id === 'ten').test({ ...none, correct: 10 }), 'ten correct unlocks');
assert.strictEqual(pr.level(0).name, 'Bronze'); assert.strictEqual(pr.level(600).name, 'Gold'); assert.strictEqual(pr.points({ ...none, correct: 3, lessonsMastered: 1 }), 80);
console.log('logic checks passed');
JS
