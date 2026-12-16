#!/usr/bin/env bash
# Compiles the app's pure logic (dictionary search, lessons) and checks it against the bundled data. Run from mobile/.
set -e
OUT=$(mktemp -d)
FLAGS="--outDir $OUT --module commonjs --target es2020 --resolveJsonModule --esModuleInterop --skipLibCheck"
tsc --ignoreConfig $FLAGS src/dictionary.ts src/lessons.ts 2>/dev/null || tsc $FLAGS src/dictionary.ts src/lessons.ts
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
console.log('logic checks passed');
JS
