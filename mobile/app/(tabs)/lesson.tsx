import { useEffect, useMemo, useState } from 'react';
import { Text, View, Animated } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen, Card, Chip, ChipRow, Btn, Choice, s as st } from '../../src/ui';
import { Flip, Press, Bar, useShake, usePop } from '../../src/anim';
import { useApp } from '../../src/store';
import { LESSONS, lessonEntries } from '../../src/lessons';
import { ENTRIES, Entry, SOURCE } from '../../src/dictionary';

const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
export default function Lesson() {
  const { t, s, set, update, touch } = useApp();
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = LESSONS.find((l) => l.id === id) || LESSONS[0];
  const items = useMemo(() => lessonEntries(lesson), [lesson.id]);
  const [mode, setMode] = useState<'cards' | 'quiz'>('cards');
  const [i, setI] = useState(0); const [flipped, setFlipped] = useState(false);
  const [order, setOrder] = useState(() => shuffle(items)); const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0); const [picked, setPicked] = useState<string | null>(null);
  const shake = useShake(); const pop = usePop();
  const q = order[qi];
  const opts = useMemo(() => {
    if (!q) return [] as Entry[];
    const pool = items.length >= 4 ? items : ENTRIES.filter((e) => !/[()]/.test(e.x));
    const o = [q]; let guard = 0;
    while (o.length < 4 && guard++ < 200) { const c = pool[Math.floor(Math.random() * pool.length)]; if (!o.some((x) => x.x === c.x)) o.push(c); }
    return shuffle(o);
  }, [qi, order]);
  const finished = qi >= order.length && order.length > 0;
  useEffect(() => { update((o) => ({ lastLesson: lesson.id, lessonDone: o.lessonDone[lesson.id] === undefined ? { ...o.lessonDone, [lesson.id]: 0 } : o.lessonDone })); }, [lesson.id]);
  function choose(e: Entry) {
    if (picked) return; touch();
    setPicked(e.x);
    if (e.x === q.x) { setScore(score + 1); pop.run(); } else shake.run();
  }
  function next() {
    const ns = qi + 1; setPicked(null); setQi(ns);
    if (ns >= order.length) { const pct = Math.round((score / order.length) * 100); set({ lessonDone: { ...s.lessonDone, [lesson.id]: Math.max(pct, s.lessonDone[lesson.id] || 0) } }); }
  }
  const c = items[i];
  const face = (bg: string) => ({ flex: 1, backgroundColor: bg, borderRadius: 20, alignItems: 'center' as const, justifyContent: 'center' as const, padding: 16, gap: 6 });
  return (
    <Screen title={lesson.title} sub={`${items.length} words · draft, not reviewed by native speakers`} color={t.tint.learn[1]}>
      <Btn variant="outline" size="sm" icon="chevron-back" label="Back to Learn" onPress={() => router.back()} />
      <ChipRow><Chip icon="albums-outline" label="Flashcards" on={mode === 'cards'} onPress={() => setMode('cards')} /><Chip icon="help-circle-outline" label="Quiz" on={mode === 'quiz'} onPress={() => { setMode('quiz'); setOrder(shuffle(items)); setQi(0); setScore(0); setPicked(null); }} /></ChipRow>
      {mode === 'cards' && c ? (<>
        <Bar value={(i + 1) / items.length} color={t.tint.learn[1]} track={t.line} />
        <Press onPress={() => setFlipped(!flipped)} accessibilityRole="button" accessibilityLabel="Flip card">
          <Flip flipped={flipped}
            front={<View style={face(t.tint.learn[0])}><Text style={{ color: t.tint.learn[1], fontSize: 32, fontWeight: '700' }}>{c.e}</Text><Text style={{ color: t.tint.learn[1] }}>Tap to reveal</Text></View>}
            back={<View style={face(t.tint.dict[0])}><Text style={{ color: t.tint.dict[1], fontSize: 32, fontWeight: '700' }}>{c.x}</Text><Text style={{ color: t.tint.dict[1], fontSize: 20 }}>{c.a}</Text></View>} />
        </Press>
        <Text style={{ color: t.mute, fontSize: 12 }}>{SOURCE}, p. {c.g}</Text>
        <View style={st.row}>
          <View style={{ flex: 1 }}><Btn ghost label="Previous" disabled={i === 0} onPress={() => { setFlipped(false); setI(i - 1); }} /></View>
          <View style={{ flex: 1 }}><Btn label="Next" disabled={i >= items.length - 1} onPress={() => { touch(); setFlipped(false); setI(i + 1); }} /></View>
        </View>
      </>) : null}
      {mode === 'quiz' && q && !finished ? (<>
        <Bar value={qi / order.length} color={t.tint.learn[1]} track={t.line} />
        <Card bg={t.tint.learn[0]}><Text style={{ color: t.tint.learn[1] }}>Afaa Xonso for</Text><Text style={{ color: t.tint.learn[1], fontSize: 30, fontWeight: '700' }}>{q.e}</Text></Card>
        <View style={{ gap: 10 }}>
          {opts.map((o) => { const done = !!picked, right = o.x === q.x, mine = picked === o.x;
            return <Animated.View key={o.i} style={done && mine ? (right ? pop.style : shake.style) : undefined}><Choice label={o.x} state={!done ? 'idle' : right ? 'correct' : mine ? 'wrong' : 'dim'} onPress={() => choose(o)} /></Animated.View>; })}
        </View>
        {picked ? <Text accessibilityLiveRegion="polite" style={{ color: picked === q.x ? t.ok : t.ai, fontWeight: '700' }}>{picked === q.x ? 'Correct!' : `Not quite. The answer is ${q.x}.`}</Text> : null}
        {picked ? <Btn icon="arrow-forward" label={qi + 1 >= order.length ? 'See result' : 'Next'} onPress={next} /> : null}
      </>) : null}
      {mode === 'quiz' && finished ? (
        <Card bg={t.tint.learn[0]}><Text style={{ color: t.tint.learn[1], fontSize: 26, fontWeight: '700' }}>{score} of {order.length}</Text>
          <Text style={{ color: t.tint.learn[1] }}>Best for this lesson: {s.lessonDone[lesson.id] || 0}%</Text>
          <View style={{ marginTop: 10 }}><Btn label="Try again" onPress={() => { setOrder(shuffle(items)); setQi(0); setScore(0); setPicked(null); }} /></View></Card>
      ) : null}
    </Screen>
  );
}
