import { useEffect, useMemo, useState } from 'react';
import { Text, FlatList, ImageBackground, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen, Chip, ChipRow, SearchField, EntryCard, EmptyState, WordDetail, Fab } from '../../src/ui';
import { useApp } from '../../src/store';
import { HeritageBanner } from '../../src/HeritageBanner';
import { search, Lang, ENTRIES, Entry } from '../../src/dictionary';

const FILTERS: [Lang | 'any', string][] = [['any', 'All'], ['xon', 'Xonso'], ['en', 'English'], ['am', 'Amharic']];
export default function Dictionary() {
  const { t } = useApp();
  const params = useLocalSearchParams<{ q?: string }>();
  const [q, setQ] = useState('');
  const [lang, setLang] = useState<Lang | 'any'>('any');
  const [sel, setSel] = useState<Entry | null>(null);
  useEffect(() => { if (params.q) setQ(String(params.q)); }, [params.q]);
  const res = useMemo(() => search(q, lang, 60), [q, lang]);
  return (
    <Screen title="Dictionary" icon="book" sub={`${ENTRIES.length.toLocaleString()} entries · Karatte · unreviewed extraction`} scroll={false}>
      <HeritageBanner title="Afaa Xonso Dictionary" subtitle="Search English, Afaa Xonso and Amharic entries" scene="village" />
      <SearchField value={q} onChangeText={setQ} placeholder="Search a word..." mic />
      <ChipRow>{FILTERS.map(([k, l]) => <Chip key={k} label={l} on={lang === k} onPress={() => setLang(k)} />)}</ChipRow>
      <ChipRow>{['Karatte', 'Faasha', 'Tuuro', 'Xolme'].map((d) => <Chip key={d} label={d === 'Karatte' ? d : `${d} · no data yet`} on={d === 'Karatte'} disabled={d !== 'Karatte'} onPress={() => {}} />)}</ChipRow>
      {q ? <Text style={{ color: t.mute, fontSize: 13 }} accessibilityLiveRegion="polite">{res.length} result{res.length === 1 ? '' : 's'}{res.length === 60 ? ' (showing the first 60)' : ''}</Text> : null}
      <FlatList style={{ flex: 1 }} data={res} keyExtractor={(e) => e.i} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerStyle={{ gap: 10, paddingBottom: 24, flexGrow: 1 }}
        ListEmptyComponent={q ? <EmptyState icon="search-outline" title="No entry found" text="We will not guess. You can suggest this word in Community." /> : <EmptyState icon="book-outline" title="Search the dictionary" text="Type a word in English, Afaa Xonso or Amharic. Tap a result for details." />}
        renderItem={({ item }) => <EntryCard e={item} onOpen={() => setSel(item)} />} />
      <Fab label="Suggest a word" onPress={() => router.push('/community' as never)} />
      <WordDetail e={sel} onClose={() => setSel(null)} onCorrect={(e) => router.push({ pathname: '/community', params: { en: e.e, x: e.x, am: e.a } })} />
    </Screen>
  );
}
