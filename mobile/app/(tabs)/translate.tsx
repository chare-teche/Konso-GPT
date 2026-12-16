import { useEffect, useMemo, useState } from 'react';
import { Text, View, TextInput, Animated } from 'react-native';
import { router } from 'expo-router';
import { useRef } from 'react';
import { Screen, Card, Chip, ChipRow, EntryCard, EmptyState, Picker, IconBtn, CopyBtn, SectionLabel, WordDetail } from '../../src/ui';
import { FadeIn } from '../../src/anim';
import { useApp } from '../../src/store';
import { search, Lang, LANG_NAME, Entry, SOURCE } from '../../src/dictionary';

const LANGS: { k: Lang; label: string }[] = [{ k: 'en', label: LANG_NAME.en }, { k: 'xon', label: LANG_NAME.xon }, { k: 'am', label: LANG_NAME.am }];
export default function Translate() {
  const { t, s, update, touch } = useApp();
  const [from, setFrom] = useState<Lang>('en'); const [to, setTo] = useState<Lang>('xon');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<Entry | null>(null);
  const spin = useRef(new Animated.Value(0)).current;
  const res = useMemo(() => search(q, from, 8), [q, from]);
  const out = (e: Entry) => ({ en: e.e, xon: e.x, am: e.a })[to];
  const pickFrom = (l: Lang) => { if (l === to) setTo(from); setFrom(l); };
  const pickTo = (l: Lang) => { if (l === from) setFrom(to); setTo(l); };
  const swap = () => { setFrom(to); setTo(from); Animated.timing(spin, { toValue: 1, duration: 280, useNativeDriver: true }).start(() => spin.setValue(0)); };
  useEffect(() => {
    if (q.trim().length < 2 || !res.length) return;
    const id = setTimeout(() => { touch(); update((o) => ({ tHistory: [{ q: q.trim(), from, to }, ...o.tHistory.filter((h) => !(h.q === q.trim() && h.from === from && h.to === to))].slice(0, 12) })); }, 1600);
    return () => clearTimeout(id);
  }, [q, from, to, res.length]);
  const correct = (e: Entry) => router.push({ pathname: '/community', params: { en: e.e, x: e.x, am: e.a } });
  return (
    <Screen title="Translate" sub="Only from dictionary records. Nothing is invented">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Picker label="From" value={from} options={LANGS} onChange={pickFrom} />
        <Animated.View style={{ transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}><IconBtn icon="swap-horizontal" label="Swap languages" variant="tonal" onPress={swap} /></Animated.View>
        <Picker label="To" value={to} options={LANGS} onChange={pickTo} />
      </View>
      <ChipRow>{['Karatte', 'Faasha', 'Tuuro', 'Xolme'].map((d) => <Chip key={d} label={d === 'Karatte' ? d : `${d} · no data`} on={d === 'Karatte'} disabled={d !== 'Karatte'} onPress={() => {}} />)}</ChipRow>
      <Card>
        <Text style={{ color: t.mute, fontSize: 12, fontWeight: '700' }}>{LANG_NAME[from].toUpperCase()}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
          <TextInput value={q} onChangeText={setQ} placeholder="Type a word" placeholderTextColor={t.mute} accessibilityLabel={`Text in ${LANG_NAME[from]}`} selectionColor={t.accent}
            autoCapitalize="none" multiline style={{ flex: 1, color: t.ink, fontSize: 22 * s.scale, minHeight: 56, paddingVertical: 8 }} />
          {q ? <IconBtn icon="close-circle" label="Clear text" variant="plain" onPress={() => setQ('')} /> : null}
        </View>
      </Card>
      {res.length > 0 ? (
        <FadeIn key={`${q}-${to}`}>
          <View style={{ backgroundColor: t.accentSoft, borderRadius: 18, padding: 16, gap: 6, borderWidth: 1, borderColor: t.accent }}>
            <Text style={{ color: t.accent, fontSize: 12, fontWeight: '700' }}>{LANG_NAME[to].toUpperCase()}</Text>
            <Text selectable style={{ color: t.ink, fontSize: 30 * s.scale, fontWeight: '700' }}>{out(res[0])}</Text>
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}><Chip kind="wa" label="Dictionary · not yet reviewed" /><Chip label="Karatte" /></View>
            <Text style={{ color: t.mute, fontSize: 12 }}>{SOURCE}, p. {res[0].g}</Text>
            <View style={{ flexDirection: 'row', marginTop: 4 }}><CopyBtn text={out(res[0])} label="Copy translation" /></View>
          </View>
          <View style={{ gap: 12, marginTop: 12 }}>
            <SectionLabel c={`Matching entries (${res.length})`} />
            {res.map((e, i) => <EntryCard key={e.i} e={e} delay={i * 40} onOpen={() => setSel(e)} />)}
          </View>
        </FadeIn>
      ) : q ? <EmptyState icon="help-circle-outline" title="No dictionary entry found" text="Konso-GPT will not guess a translation. You can submit this word in Community for native-speaker review." />
        : (<>
          <EmptyState icon="language-outline" title="Type a word to translate" text="Choose the languages above, then type. Every result shows its dictionary page." />
          {s.tHistory.length ? (<View style={{ gap: 8 }}><SectionLabel c="Recent translations" /><ChipRow>{s.tHistory.map((h) => <Chip key={`${h.q}${h.from}${h.to}`} icon="time-outline" label={h.q} onPress={() => { setFrom(h.from as Lang); setTo(h.to as Lang); setQ(h.q); }} />)}</ChipRow></View>) : null}
        </>)}
      <WordDetail e={sel} onClose={() => setSel(null)} onCorrect={correct} />
    </Screen>
  );
}
