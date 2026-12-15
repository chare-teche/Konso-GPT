import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { Screen, Card, Chip, Btn } from '../../src/ui';
import { useApp } from '../../src/store';
import { ENTRIES, Entry } from '../../src/dictionary';

const POOL = ENTRIES.filter((e) => e.t && !e.e.includes(' ') && !e.x.includes(' ') && !e.x.includes(',') && e.x.length > 2);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
function question(): { q: Entry; opts: Entry[] } {
  const q = pick(POOL); const opts = [q];
  while (opts.length < 4) { const o = pick(POOL); if (!opts.some((x) => x.x === o.x) && o.e !== q.e) opts.push(o); }
  return { q, opts: opts.sort(() => Math.random() - 0.5) };
}
export default function Learn() {
  const { t, s, set } = useApp();
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const cur = useMemo(question, [n]);
  function choose(o: Entry) {
    if (picked) return;
    const ok = o.x === cur.q.x; setPicked(o.x);
    const st = ok ? streak + 1 : 0; setStreak(st);
    set({ answered: s.answered + 1, correct: s.correct + (ok ? 1 : 0), best: Math.max(s.best, st) });
  }
  return (
    <Screen title="Learn" sub="Practice quiz built from dictionary entries">
      <Card><Text style={{ color: t.mute, fontSize: 12 }}>PROGRESS</Text>
        <Text style={{ color: t.ink, fontSize: 16 }}>{s.correct} correct of {s.answered} · best streak {s.best}</Text></Card>
      <Card>
        <Text style={{ color: t.mute }}>Which is the Afaa Xonso word for</Text>
        <Text style={{ color: t.ink, fontSize: 28, fontWeight: '700' }}>{cur.q.e}</Text>
        <Text style={{ color: t.mute }}>{cur.q.a}</Text>
      </Card>
      {cur.opts.map((o) => {
        const done = !!picked; const right = o.x === cur.q.x; const mine = picked === o.x;
        return <Btn key={o.i} ghost={!(done && right)} label={`${o.x}${done && right ? '  ✓' : done && mine ? '  ✗' : ''}`} onPress={() => choose(o)} />;
      })}
      {picked ? (<>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}><Chip kind="wa" label="From the dictionary, not yet reviewed" /></View>
        <Text style={{ color: t.mute, fontSize: 12 }}>Source: page {cur.q.g}</Text>
        <Btn label="Next question" onPress={() => { setPicked(null); setN(n + 1); }} />
      </>) : null}
      <Card><Text style={{ color: t.ink, fontWeight: '700' }}>Lessons</Text>
        <Text style={{ color: t.mute }}>Alphabet, greetings, numbers and grammar lessons are not published yet. They need native-speaker review before they appear here.</Text></Card>
    </Screen>
  );
}
