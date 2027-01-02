import { useMemo, useState } from 'react';
import { Text, View, Animated, ImageBackground } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Chip, Btn, Choice, SectionLabel, Tile, GoldBtn } from '../../src/ui';
import { Press, FadeIn, Bar, useShake, usePop } from '../../src/anim';
import { useApp } from '../../src/store';
import { HeritageBanner } from '../../src/HeritageBanner';
import { ENTRIES, Entry } from '../../src/dictionary';
import { LESSONS, lessonEntries } from '../../src/lessons';

const POOL = ENTRIES.filter((e) => e.t && !e.e.includes(' ') && !e.x.includes(' ') && !e.x.includes(',') && !/[()]/.test(e.x) && e.x.length > 2);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
function question(): { q: Entry; opts: Entry[] } {
  const q = pick(POOL); const opts = [q];
  while (opts.length < 4) { const o = pick(POOL); if (!opts.some((x) => x.x === o.x) && o.e !== q.e) opts.push(o); }
  return { q, opts: opts.sort(() => Math.random() - 0.5) };
}
const KIND = ['dict', 'learn', 'tr', 'chat'];
export default function Learn() {
  const { t, s, set, touch } = useApp();
  const overall = Math.round((LESSONS.reduce((a, l) => a + (s.lessonDone[l.id] || 0), 0) / (LESSONS.length * 100)) * 100);
  const mastered = LESSONS.filter((l) => (s.lessonDone[l.id] || 0) >= 100).length;
  const cont = LESSONS.find((l) => l.id === s.lastLesson);
  const next = cont ? { l: cont, started: true } : { l: LESSONS.find((l) => s.lessonDone[l.id] === undefined) || LESSONS[0], started: false };
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const cur = useMemo(question, [n]);
  const shake = useShake(); const pop = usePop();
  const right = picked === cur.q.x;
  function choose(o: Entry) {
    if (picked) return; touch();
    const ok = o.x === cur.q.x; setPicked(o.x);
    if (ok) pop.run(); else shake.run();
    const st = ok ? streak + 1 : 0; setStreak(st);
    set({ answered: s.answered + 1, correct: s.correct + (ok ? 1 : 0), best: Math.max(s.best, st) });
  }
  return (
    <Screen title="Learn" icon="school" sub="Draft lessons built from dictionary entries">
      <HeritageBanner title="Learn Afaa Xonso" subtitle="Build vocabulary and keep our language alive" scene="terraces" />
      <Card style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text style={{ color: t.ink, fontSize: 18, fontWeight: '700' }}>Your Progress</Text>
          <Text style={{ color: t.gold, fontSize: 20, fontWeight: '700' }}>{overall}%</Text>
        </View>
        <Bar value={overall / 100} color={t.accent} track={t.line} />
        <Text style={{ color: t.mute, fontSize: 13 }}>{mastered} / {LESSONS.length} lessons mastered</Text>
      </Card>
      <Card style={{ gap: 6 }}>
        <Text style={{ color: t.mute, fontSize: 13 }}>{next.started ? 'Continue Lesson' : 'Next Lesson'}</Text>
        <Text style={{ color: t.ink, fontSize: 20, fontWeight: '700' }}>{next.l.title}</Text>
        <View style={{ marginTop: 6 }}><GoldBtn icon="play" label={next.started ? 'Resume' : 'Start Lesson'} onPress={() => router.push({ pathname: '/lesson', params: { id: next.l.id } })} /></View>
      </Card>
      <SectionLabel c="Lesson categories" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {LESSONS.map((l, i) => {
          const total = lessonEntries(l).length; const best = s.lessonDone[l.id];
          return <Tile key={l.id} k={KIND[i % 4]} title={l.title} sub={`${total} words · ${best === undefined ? 'not started' : `best ${best}%`}`} icon={l.icon as never} delay={i * 60} minHeight={104} onPress={() => router.push({ pathname: '/lesson', params: { id: l.id } })} />;
        })}
      </View>
      <Card><Text style={{ color: t.mute, fontSize: 13 }}>Lessons are drafts. Xonso and Amharic forms come straight from the dictionary and have not been reviewed by native speakers yet.</Text></Card>
      <SectionLabel c="Quick quiz" />
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: t.mute, fontSize: 13 }}>{s.correct} correct of {s.answered}</Text><Text style={{ color: t.mute, fontSize: 13 }}>Best streak {s.best}</Text></View>
        <View style={{ marginTop: 8 }}><Bar value={s.answered ? s.correct / s.answered : 0} color={t.accent} track={t.line} /></View>
      </Card>
      <Card bg={t.accentSoft}>
        <Text style={{ color: t.mute }}>Which is the Afaa Xonso word for</Text>
        <Text style={{ color: t.ink, fontSize: 30, fontWeight: '700' }}>{cur.q.e}</Text>
        <Text style={{ color: t.mute }}>{cur.q.a}</Text>
      </Card>
      {cur.opts.map((o) => {
        const done = !!picked; const isRight = o.x === cur.q.x; const mine = picked === o.x;
        const st = !done ? 'idle' : isRight ? 'correct' : mine ? 'wrong' : 'dim';
        return <Animated.View key={o.i} style={done && mine ? (isRight ? pop.style : shake.style) : undefined}><Choice label={o.x} state={st} onPress={() => choose(o)} /></Animated.View>;
      })}
      {picked ? (
        <FadeIn style={{ gap: 10 }}>
          <Text accessibilityLiveRegion="polite" style={{ color: right ? t.ok : t.ai, fontWeight: '700', fontSize: 16 }}>{right ? 'Correct!' : `Not quite. The answer is ${cur.q.x}.`}</Text>
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}><Chip kind="wa" label="Dictionary · not yet reviewed" /></View>
          <Text style={{ color: t.mute, fontSize: 12 }}>Source: page {cur.q.g}</Text>
          <Btn label="Next question" icon="arrow-forward" onPress={() => { setPicked(null); setN(n + 1); }} />
        </FadeIn>
      ) : null}
    </Screen>
  );
}
