import { useEffect, useMemo, useRef, useState } from 'react';
import { Text, View, TextInput, Animated, Share, ImageBackground } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { Screen, Card, Chip, ChipRow, EntryCard, EmptyState, Picker, IconBtn, CopyBtn, SectionLabel, WordDetail, Btn, SoonBtn, soon, VOICE_WHY, LISTEN_WHY } from '../../src/ui';
import { FadeIn, Press, Skeleton, go } from '../../src/anim';
import { useApp } from '../../src/store';
import { HeritageBanner } from '../../src/HeritageBanner';
import { search, Lang, LANG_NAME, Entry, SOURCE } from '../../src/dictionary';

const LANGS: { k: Lang; label: string }[] = [{ k: 'en', label: '🇬🇧 English' }, { k: 'xon', label: '🇪🇹 Afaa Xonso' }, { k: 'am', label: '🇪🇹 አማርኛ' }];
export default function Translate() {
  const { t, s, update, touch } = useApp();
  const [from, setFrom] = useState<Lang>('en'); const [to, setTo] = useState<Lang>('xon');
  const [q, setQ] = useState(''); const [done, setDone] = useState(''); const [loading, setLoading] = useState(false);
  const [sel, setSel] = useState<Entry | null>(null);
  const spin = useRef(new Animated.Value(0)).current;
  const res = useMemo(() => (done ? search(done, from, 8) : []), [done, from]);
  const out = (e: Entry) => ({ en: e.e, xon: e.x, am: e.a })[to];
  const pickFrom = (l: Lang) => { if (l === to) setTo(from); setFrom(l); };
  const pickTo = (l: Lang) => { if (l === from) setFrom(to); setTo(l); };
  const swap = () => { setFrom(to); setTo(from); spin.setValue(0); go(spin, 1, { ms: 280 }); };
  const run = () => {
    const text = q.trim(); if (!text || loading) return;
    setLoading(true); touch();
    setTimeout(() => {
      setDone(text); setLoading(false);
      update((o) => ({ tHistory: [{ q: text, from, to }, ...o.tHistory.filter((h) => !(h.q === text && h.from === from && h.to === to))].slice(0, 12) }));
    }, 350);
  };
  useEffect(() => { setDone((d) => (q.trim() ? d : '')); }, [q]);
  const correct = (e: Entry) => router.push({ pathname: '/community', params: { en: e.e, x: e.x, am: e.a } });
  const text = res[0] ? out(res[0]) : '';
  return (
    <Screen title="Translate" sub="Only from dictionary records. Nothing is invented" icon="swap-horizontal">
      <HeritageBanner title="Words connect generations" subtitle="Look up meanings from the reviewed dictionary source" scene="homes" />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Picker label="From" value={from} options={LANGS} onChange={pickFrom} />
        <Animated.View style={{ transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}><IconBtn icon="swap-horizontal" label="Swap languages" variant="tonal" onPress={swap} /></Animated.View>
        <Picker label="To" value={to} options={LANGS} onChange={pickTo} />
      </View>
      <ChipRow>{['Karatte', 'Faasha', 'Tuuro', 'Xolme'].map((d) => <Chip key={d} label={d === 'Karatte' ? d : `${d} · no data`} on={d === 'Karatte'} disabled={d !== 'Karatte'} onPress={() => {}} />)}</ChipRow>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 4 }}>
          <TextInput value={q} onChangeText={setQ} placeholder="Type a word" placeholderTextColor={t.mute} accessibilityLabel={`Text in ${LANG_NAME[from]}`} selectionColor={t.accent}
            autoCapitalize="none" multiline onSubmitEditing={run} blurOnSubmit style={{ flex: 1, color: t.ink, fontSize: 22 * s.scale, minHeight: 72, paddingVertical: 8, textAlignVertical: 'top' }} />
          {q ? <IconBtn icon="close" label="Clear text" variant="plain" onPress={() => { setQ(''); setDone(''); }} /> : null}
        </View>
        <View style={{ alignItems: 'flex-end' }}><IconBtn icon="mic" label="Voice input (not available yet)" variant="tonal" onPress={() => soon('Voice input', VOICE_WHY)} /></View>
      </Card>
      <Btn size="md" icon="language" label="Translate" loading={loading} disabled={!q.trim()} onPress={run} />
      {loading ? <Card><View style={{ gap: 10 }}><Skeleton color={t.line} height={26} width="60%" /><Skeleton color={t.line} /></View></Card> : null}
      {!loading && res.length > 0 ? (
        <FadeIn key={`${done}-${to}`}>
          <View style={{ backgroundColor: t.card, borderRadius: 18, padding: 16, gap: 8, borderWidth: 1, borderColor: t.gold }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><SoonBtn /><Text style={{ color: t.mute, fontSize: 12, fontWeight: '700', flex: 1 }}>{LANG_NAME[to].toUpperCase()}</Text></View>
            <Text selectable style={{ color: t.ink, fontSize: 30 * s.scale, fontWeight: '700' }}>{text}</Text>
            <Text style={{ color: t.mute }}>{done}</Text>
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}><Chip kind="wa" label="Dictionary · not yet reviewed" /><Chip label="Karatte" /></View>
            <Text style={{ color: t.mute, fontSize: 12 }}>{SOURCE}, p. {res[0].g}</Text>
          </View>
          <View style={{ gap: 12, marginTop: 14 }}>
            <SectionLabel c="Quick actions" />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {([['Copy', 'copy-outline'], ['Listen', 'volume-high-outline'], ['Share', 'share-social-outline']] as const).map(([l, ic]) => (
                <Press key={l} outer={{ flex: 1 }} accessibilityRole="button" accessibilityLabel={l === 'Listen' ? 'Listen (not available yet)' : l}
                  onPress={async () => { if (l === 'Listen') soon('Listening', LISTEN_WHY); else if (l === 'Share') Share.share({ message: `${done} → ${text}` }); else { try { await Clipboard.setStringAsync(text); } catch { /* clipboard unavailable */ } } }}
                  style={{ backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: 16, paddingVertical: 14, alignItems: 'center', gap: 6 }}>
                  <Ionicons name={ic} size={22} color={t.gold} /><Text style={{ color: t.ink, fontSize: 12, fontWeight: '600' }}>{l}</Text>
                </Press>
              ))}
            </View>
            <SectionLabel c={`Matching entries (${res.length})`} />
            {res.map((e, i) => <EntryCard key={e.i} e={e} delay={i * 40} onOpen={() => setSel(e)} />)}
          </View>
        </FadeIn>
      ) : null}
      {!loading && done && !res.length ? <EmptyState icon="help-circle-outline" title="No dictionary entry found" text="Konso-GPT will not guess a translation. You can submit this word in Community for native-speaker review." /> : null}
      {!loading && !done ? (<>
        <EmptyState icon="language-outline" title="Type a word, then tap Translate" text="Choose the languages above. Every result shows its dictionary page." />
        {s.tHistory.length ? (<View style={{ gap: 8 }}><SectionLabel c="Recent translations" /><ChipRow>{s.tHistory.map((h) => <Chip key={`${h.q}${h.from}${h.to}`} icon="time-outline" label={h.q} onPress={() => { setFrom(h.from as Lang); setTo(h.to as Lang); setQ(h.q); setDone(h.q); }} />)}</ChipRow></View>) : null}
      </>) : null}
      <WordDetail e={sel} onClose={() => setSel(null)} onCorrect={correct} />
    </Screen>
  );
}
