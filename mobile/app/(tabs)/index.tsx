import { useMemo, useState } from 'react';
import { Text, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Card, Chip, SearchField, SectionLabel, IconBtn, CopyBtn } from '../../src/ui';
import { FadeIn, Press, Logo } from '../../src/anim';
import { useApp } from '../../src/store';
import { ENTRIES, SOURCE } from '../../src/dictionary';

type Tile = [string, string, string, keyof typeof Ionicons.glyphMap];
const TILES: Tile[] = [['AI Chat', 'Ask and explain', '/chat', 'chatbubbles'], ['Translate', 'EN · AM · Xonso', '/translate', 'language'], ['Dictionary', 'Search with sources', '/dictionary', 'book'], ['Learn', 'Lessons and quiz', '/learn', 'school']];
export default function Home() {
  const { t, s } = useApp();
  const [q, setQ] = useState('');
  const word = useMemo(() => {
    const pool = ENTRIES.filter((e) => !e.x.includes(' ') && !e.e.includes(' ') && e.t && !/[()]/.test(e.x));
    return pool[Math.floor(Date.now() / 86400000) % pool.length];
  }, []);
  const go = () => router.push({ pathname: '/dictionary', params: { q } });
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 28 }}>
        <SafeAreaView edges={['top']} style={{ backgroundColor: t.hero, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
          <View style={{ padding: 20, paddingBottom: 24, gap: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Logo size={52} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.isDark ? t.ink : '#fff', fontSize: 28, fontWeight: '700' }}>Konso-GPT</Text>
                <Text style={{ color: t.isDark ? t.mute : '#fff' }}>Afaa Xonso · አማርኛ · English</Text>
              </View>
              <IconBtn icon="settings-outline" label="Settings" variant="tonal" onPress={() => router.push('/settings' as never)} />
            </View>
            <FadeIn delay={200}><SearchField value={q} onChangeText={setQ} placeholder="Search a word in any language" onSubmit={go} /></FadeIn>
            <FadeIn delay={320}><Text style={{ color: t.isDark ? t.mute : '#fff', fontSize: 13 }}>{ENTRIES.length.toLocaleString()} dictionary entries · Karatte · {s.correct} quiz answers right</Text></FadeIn>
          </View>
        </SafeAreaView>
        <View style={{ padding: 20, gap: 14 }}>
          <SectionLabel c="Explore" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {TILES.map(([a, b, p, ic], i) => (
              <FadeIn key={a} delay={250 + i * 90} style={{ width: '47.5%' }}>
                <Press onPress={() => router.push(p as never)} accessibilityRole="button" accessibilityLabel={`${a}. ${b}`} style={{ backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: 20, padding: 16, gap: 10, minHeight: 124 }}>
                  <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={ic} size={24} color={t.accent} /></View>
                  <View><Text style={{ color: t.ink, fontWeight: '700', fontSize: 17 }}>{a}</Text><Text style={{ color: t.mute, fontSize: 13 }}>{b}</Text></View>
                </Press>
              </FadeIn>
            ))}
          </View>
          {word ? (<>
            <SectionLabel c="Word of the day" />
            <Card delay={600}>
              <Text selectable style={{ color: t.accent, fontSize: 32, fontWeight: '700' }}>{word.x}</Text>
              <Text style={{ color: t.ink, fontSize: 17 }}>{word.a}</Text>
              <Text style={{ color: t.mute }}>{word.e}</Text>
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 10, flexWrap: 'wrap', alignItems: 'center' }}><Chip kind="wa" label="Not yet reviewed" /><Chip label="Karatte" /></View>
              <Text style={{ color: t.mute, fontSize: 12, marginTop: 8 }}>{SOURCE}, p. {word.g}</Text>
              <View style={{ marginTop: 10, flexDirection: 'row' }}><CopyBtn text={`${word.x} — ${word.e} — ${word.a}`} /></View>
            </Card>
          </>) : null}
          <FadeIn delay={700}>
            <Press onPress={() => router.push('/community' as never)} accessibilityRole="button" accessibilityLabel="Community. Review words, record pronunciations, suggest corrections"
              style={{ backgroundColor: t.accentSoft, borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Ionicons name="people" size={28} color={t.accent} />
              <View style={{ flex: 1 }}><Text style={{ color: t.accent, fontWeight: '700', fontSize: 17 }}>Community</Text><Text style={{ color: t.ink, fontSize: 13 }}>Review words, record pronunciations, suggest corrections</Text></View>
              <Ionicons name="chevron-forward" size={20} color={t.accent} />
            </Press>
          </FadeIn>
          <Text style={{ color: t.mute, textAlign: 'center', fontSize: 12, marginTop: 4 }}>Designed by Chare</Text>
        </View>
      </ScrollView>
    </View>
  );
}
