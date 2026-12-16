import { useMemo, useState } from 'react';
import { Text, View, Animated } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Chip, Btn } from '../../src/ui';
import { Press, FadeIn, Bar, useShake, usePop } from '../../src/anim';
import { useApp } from '../../src/store';
import { ENTRIES, Entry } from '../../src/dictionary';
import { LESSONS, lessonEntries } from '../../src/lessons';

const POOL = ENTRIES.filter((e) => e.t && !e.e.includes(' ') && !e.x.includes(' ') && !e.x.includes(',') && !/[()]/.test(e.x) && e.x.length > 2);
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
  const shake = useShake(); const pop = usePop();
  function choose(o: Entry) {
    if (picked) return;
    const ok = o.x === cur.q.x; setPicked(o.x);
    if (ok) pop.run(); else shake.run();
    const st = ok ? streak + 1 : 0; setStreak(st);
    set({ answered: s.answered + 1, correct: s.correct + (ok ? 1 : 0), best: Math.max(s.best, st) });
  }
  const tints = ['learn', 'chat', 'tr', 'com', 'dict'];
  return (
    <Screen title="Learn" sub="Draft lessons built from dictionary entries" color={t.tint.learn[1]}>
      <Text style={{ color: t.mute, fontSize: 12, fontWeight: '700' }}>LESSONS</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {LESSONS.map((l, i) => {
          const k = tints[i % tints.length]; const total = lessonEntries(l).length; const best = s.lessonDone[l.id] || 0;
          return (
            <FadeIn key={l.id} delay={i * 70} style={{ width: '47.5%' }}>
              <Press accessibilityRole="button" onPress={() => router.push({ pathname: '/lesson', params: { id: l.id } })} style={{ backgroundColor: t.tint[k][0], borderRadius: 18, padding: 14, gap: 6, minHeight: 112 }}>
                <Ionicons name={l.icon as never} size={24} color={t.tint[k][1]} />
                <Text style={{ color: t.tint[k][1], fontWeight: '700' }}>{l.title}</Text>
                <Text style={{ color: t.tint[k][1], fontSize: 12 }}>{total} words · best {best}%</Text>
              </Press>
            </FadeIn>
          );
        })}
      </View>
      <Card><Text style={{ color: t.mute, fontSize: 13 }}>Lessons are drafts. The Xonso and Amharic forms come straight from the dictionary and have not been reviewed by native speakers yet.</Text></Card>
      <Text style={{ color: t.mute, fontSize: 12, fontWeight: '700', marginTop: 6 }}>QUICK QUIZ</Text>
      <Card><Text style={{ color: t.mute, fontSize: 12 }}>PROGRESS</Text>
        <Text style={{ color: t.ink, fontSize: 16 }}>{s.correct} correct of {s.answered} · best streak {s.best}</Text>
        <View style={{ marginTop: 8 }}><Bar value={s.answered ? s.correct / s.answered : 0} color={t.tint.learn[1]} track={t.line} /></View></Card>
      <Card bg={t.tint.learn[0]}>
        <Text style={{ color: t.tint.learn[1] }}>Which is the Afaa Xonso word for</Text>
        <Text style={{ color: t.tint.learn[1], fontSize: 28, fontWeight: '700' }}>{cur.q.e}</Text>
        <Text style={{ color: t.tint.learn[1] }}>{cur.q.a}</Text>
      </Card>
      {cur.opts.map((o) => {
        const done = !!picked; const right = o.x === cur.q.x; const mine = picked === o.x;
        return <Animated.View key={o.i} style={done && mine ? (right ? pop.style : shake.style) : undefined}><Btn ghost={!(done && right)} color={t.tint.learn[1]} label={`${o.x}${done && right ? '  ✓' : done && mine ? '  ✗' : ''}`} onPress={() => choose(o)} /></Animated.View>;
      })}
      {picked ? (<>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}><Chip kind="wa" label="From the dictionary, not yet reviewed" /></View>
        <Text style={{ color: t.mute, fontSize: 12 }}>Source: page {cur.q.g}</Text>
        <Btn label="Next question" onPress={() => { setPicked(null); setN(n + 1); }} />
      </>) : null}
    </Screen>
  );
}
