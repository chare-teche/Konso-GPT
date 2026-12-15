import { useEffect, useMemo, useState } from 'react';
import { Text, View, FlatList } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen, Chip, Field, EntryCard, s as st } from '../../src/ui';
import { useApp } from '../../src/store';
import { search, Lang, ENTRIES } from '../../src/dictionary';

export default function Dictionary() {
  const { t } = useApp();
  const params = useLocalSearchParams<{ q?: string }>();
  const [q, setQ] = useState('');
  const [lang, setLang] = useState<Lang | 'any'>('any');
  useEffect(() => { if (params.q) setQ(String(params.q)); }, [params.q]);
  const res = useMemo(() => search(q, lang, 40), [q, lang]);
  return (
    <Screen title="Dictionary" sub={`${ENTRIES.length} entries · Karatte · unreviewed extraction`} scroll={false}>
      <Field placeholder="Search English, Afaa Xonso or Amharic" value={q} onChangeText={setQ} autoCapitalize="none" />
      <View style={st.row}>
        {([['any', 'All'], ['en', 'English'], ['xon', 'Xonso'], ['am', 'አማርኛ']] as const).map(([k, l]) => <Chip key={k} label={l} on={lang === k} onPress={() => setLang(k)} />)}
      </View>
      <View style={st.row}>{['Karatte', 'Faasha', 'Tuuro', 'Xolme'].map((d) => <Chip key={d} label={d === 'Karatte' ? d : `${d} · no data yet`} on={d === 'Karatte'} />)}</View>
      <FlatList data={res} keyExtractor={(e) => e.i} contentContainerStyle={{ gap: 10, paddingBottom: 40 }} keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={{ color: t.mute }}>{q ? 'No entry found. We will not guess; you can suggest it in Community.' : 'Type to search.'}</Text>}
        renderItem={({ item }) => <EntryCard e={item} onCorrect={() => router.push({ pathname: '/community', params: { en: item.e, x: item.x, am: item.a } })} />} />
    </Screen>
  );
}
