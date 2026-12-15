import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen, Card, Chip, Field, EntryCard, s as st } from '../../src/ui';
import { useApp } from '../../src/store';
import { search, Lang, LANG_NAME } from '../../src/dictionary';

const PAIRS: [Lang, Lang][] = [['en', 'xon'], ['xon', 'en'], ['xon', 'am'], ['am', 'xon'], ['en', 'am'], ['am', 'en']];
export default function Translate() {
  const { t } = useApp();
  const [pair, setPair] = useState<[Lang, Lang]>(PAIRS[0]);
  const [q, setQ] = useState('');
  const res = useMemo(() => search(q, pair[0], 6), [q, pair]);
  const out = (e: (typeof res)[number]) => ({ en: e.e, xon: e.x, am: e.a })[pair[1]];
  return (
    <Screen title="Translate" sub="Only from dictionary records; nothing is invented">
      <View style={st.row}>{PAIRS.map((p) => <Chip key={p.join()} label={`${LANG_NAME[p[0]]} → ${LANG_NAME[p[1]]}`} on={p === pair} onPress={() => setPair(p)} />)}</View>
      <View style={st.row}>{['Karatte', 'Faasha', 'Tuuro', 'Xolme'].map((d) => <Chip key={d} label={d === 'Karatte' ? d : `${d} · no data`} on={d === 'Karatte'} />)}</View>
      <Field label={LANG_NAME[pair[0]]} value={q} onChangeText={setQ} placeholder="Type a word" autoCapitalize="none" />
      {res.length > 0 ? (
        <>
          <Card><Text style={{ color: t.mute, fontSize: 13 }}>{LANG_NAME[pair[1]]}</Text><Text style={{ color: t.ink, fontSize: 28, fontWeight: '700' }}>{out(res[0])}</Text></Card>
          <Text style={{ color: t.mute }}>Matching entries ({res.length})</Text>
          {res.map((e) => <EntryCard key={e.i} e={e} onCorrect={() => router.push({ pathname: '/community', params: { en: e.e, x: e.x, am: e.a } })} />)}
        </>
      ) : q ? <Card><Text style={{ color: t.ink }}>No dictionary entry found. Konso-GPT will not guess a translation. You can submit this word in Community for native-speaker review.</Text></Card> : null}
    </Screen>
  );
}
