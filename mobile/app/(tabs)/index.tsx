import { useMemo, useState } from 'react';
import { Text, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Card, Chip, Field } from '../../src/ui';
import { FadeIn, Press, Logo } from '../../src/anim';
import { useApp } from '../../src/store';
import { ENTRIES, SOURCE, STATUS_LABEL } from '../../src/dictionary';

export default function Home() {
  const { t, s } = useApp();
  const [q, setQ] = useState('');
  const word = useMemo(() => {
    const pool = ENTRIES.filter((e) => !e.x.includes(' ') && !e.e.includes(' ') && e.t && !/[()]/.test(e.x));
    return pool[Math.floor(Date.now() / 86400000) % pool.length];
  }, []);
  const tiles: [string, string, string, string, keyof typeof Ionicons.glyphMap][] = [
    ['AI Chat', 'Ask and explain', '/chat', 'chat', 'chatbubbles'], ['Translate', 'EN · AM · Xonso', '/translate', 'tr', 'language'],
    ['Dictionary', 'Search with sources', '/dictionary', 'dict', 'book'], ['Learn', 'Lessons and quiz', '/learn', 'learn', 'school']];
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 30 }}>
        <SafeAreaView edges={['top']} style={{ backgroundColor: t.hero, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 }}>
          <View style={{ padding: 20, paddingBottom: 26, gap: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Logo light size={54} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#fff', fontSize: 28, fontWeight: '700' }}>Konso-GPT</Text>
                <Text style={{ color: '#fff' }}>Afaa Xonso · አማርኛ · English</Text>
              </View>
              <Press onPress={() => router.push('/settings' as never)} accessibilityRole="button" accessibilityLabel="Settings"><Ionicons name="settings-outline" size={26} color="#fff" /></Press>
            </View>
            <FadeIn delay={250}>
              <Field placeholder="Search a word in any language" value={q} onChangeText={setQ} returnKeyType="search" onSubmitEditing={() => router.push({ pathname: '/dictionary', params: { q } })} />
            </FadeIn>
            <FadeIn delay={400}><Text style={{ color: '#fff', fontSize: 13 }}>{ENTRIES.length.toLocaleString()} dictionary entries · Karatte · {s.correct} quiz answers right</Text></FadeIn>
          </View>
        </SafeAreaView>
        <View style={{ padding: 20, gap: 14 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {tiles.map(([a, b, p, k, ic], i) => (
              <FadeIn key={a} delay={300 + i * 100} style={{ width: '47.5%' }}>
                <Press onPress={() => router.push(p as never)} accessibilityRole="button" style={{ backgroundColor: t.tint[k][0], borderRadius: 20, padding: 16, gap: 8, minHeight: 112 }}>
                  <Ionicons name={ic} size={28} color={t.tint[k][1]} />
                  <Text style={{ color: t.tint[k][1], fontWeight: '700', fontSize: 17 }}>{a}</Text>
                  <Text style={{ color: t.tint[k][1], fontSize: 13 }}>{b}</Text>
                </Press>
              </FadeIn>
            ))}
          </View>
          {word ? (
            <Card delay={700}>
              <Text style={{ color: t.mute, fontSize: 12 }}>WORD OF THE DAY</Text>
              <Text style={{ color: t.accent, fontSize: 30, fontWeight: '700' }}>{word.x}</Text>
              <Text style={{ color: t.ink }}>{word.e} · {word.a}</Text>
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' }}><Chip kind="wa" label={STATUS_LABEL} /><Chip label="Karatte" /></View>
              <Text style={{ color: t.mute, fontSize: 12, marginTop: 6 }}>{SOURCE}, p. {word.g}</Text>
            </Card>
          ) : null}
          <FadeIn delay={800}>
            <Press onPress={() => router.push('/community' as never)} accessibilityRole="button" style={{ backgroundColor: t.tint.com[0], borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Ionicons name="people" size={28} color={t.tint.com[1]} />
              <View style={{ flex: 1 }}><Text style={{ color: t.tint.com[1], fontWeight: '700', fontSize: 17 }}>Community</Text><Text style={{ color: t.tint.com[1], fontSize: 13 }}>Review words, record pronunciations, suggest corrections</Text></View>
            </Press>
          </FadeIn>
          <FadeIn delay={900}><Text style={{ color: t.mute, textAlign: 'center', fontSize: 12, marginTop: 6 }}>Designed by Chare</Text></FadeIn>
        </View>
      </ScrollView>
    </View>
  );
}
