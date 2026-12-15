import { useMemo, useState } from 'react';
import { Text, View, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Screen, Card, Chip, Field } from '../../src/ui';
import { useApp } from '../../src/store';
import { ENTRIES, SOURCE, STATUS_LABEL } from '../../src/dictionary';

export default function Home() {
  const { t } = useApp();
  const [q, setQ] = useState('');
  const word = useMemo(() => {
    const pool = ENTRIES.filter((e) => !e.x.includes(' ') && !e.e.includes(' ') && e.t);
    return pool[Math.floor(Date.now() / 86400000) % pool.length];
  }, []);
  const tiles: [string, string, string][] = [['AI Chat', 'Ask and explain', '/chat'], ['Translate', 'EN · AM · Xonso', '/translate'], ['Dictionary', 'Search with sources', '/dictionary'], ['Learn', 'Practice quiz', '/learn']];
  return (
    <Screen title="Konso-GPT" sub="Afaa Xonso · አማርኛ · English">
      <Field placeholder="Search a word in any language" value={q} onChangeText={setQ} returnKeyType="search"
        onSubmitEditing={() => router.push({ pathname: '/dictionary', params: { q } })} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {tiles.map(([a, b, p]) => (
          <Pressable key={a} accessibilityRole="button" onPress={() => router.push(p as never)} style={{ width: '47.5%' }}>
            <Card><Text style={{ color: t.ink, fontWeight: '700' }}>{a}</Text><Text style={{ color: t.mute, fontSize: 13 }}>{b}</Text></Card>
          </Pressable>
        ))}
      </View>
      {word ? (
        <Card>
          <Text style={{ color: t.mute, fontSize: 12 }}>WORD FROM THE DICTIONARY</Text>
          <Text style={{ color: t.ink, fontSize: 28, fontWeight: '700' }}>{word.x}</Text>
          <Text style={{ color: t.ink }}>{word.e} · {word.a}</Text>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' }}><Chip kind="wa" label={STATUS_LABEL} /><Chip label="Karatte" /></View>
          <Text style={{ color: t.mute, fontSize: 12, marginTop: 6 }}>{SOURCE}, p. {word.g}</Text>
        </Card>
      ) : null}
      <Pressable accessibilityRole="button" onPress={() => router.push('/community' as never)}><Card><Text style={{ color: t.ink, fontWeight: '700' }}>Community</Text><Text style={{ color: t.mute }}>Suggest words and corrections</Text></Card></Pressable>
      <Pressable accessibilityRole="button" onPress={() => router.push('/settings' as never)}><Card><Text style={{ color: t.ink, fontWeight: '700' }}>Settings</Text><Text style={{ color: t.mute }}>Theme, dialect, text size, data</Text></Card></Pressable>
    </Screen>
  );
}
