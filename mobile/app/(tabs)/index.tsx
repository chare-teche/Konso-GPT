import { useMemo, useState } from 'react';
import { Text, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Card, Chip, SearchField, SectionLabel, IconBtn, CopyBtn, Btn } from '../../src/ui';
import { FadeIn, Press, Logo, Bar } from '../../src/anim';
import { useApp } from '../../src/store';
import { ENTRIES, SOURCE, findEntry } from '../../src/dictionary';
import { LESSONS } from '../../src/lessons';
import { currentStreak } from '../../src/progress';

type Tile = [string, string, string, string, keyof typeof Ionicons.glyphMap];
const TILES: Tile[] = [['AI Chat', 'Talk with the dictionary', '/chat', 'chat', 'chatbubbles'], ['Translate', 'EN · AM · Xonso', '/translate', 'tr', 'language'], ['Dictionary', 'Search words', '/dictionary', 'dict', 'book'], ['Learn', 'Lessons and quizzes', '/learn', 'learn', 'school']];
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
export default function Home() {
  const { t, s } = useApp();
  const [q, setQ] = useState('');
  const word = useMemo(() => {
    const pool = ENTRIES.filter((e) => !e.x.includes(' ') && !e.e.includes(' ') && e.t && !/[()]/.test(e.x));
    return pool[Math.floor(Date.now() / 86400000) % pool.length];
  }, []);
  const phrase = useMemo(() => findEntry('good morning'), []);
  const streak = currentStreak(s.activeDays);
  const mastered = LESSONS.filter((l) => (s.lessonDone[l.id] || 0) >= 100).length;
  const last = LESSONS.find((l) => l.id === s.lastLesson);
  const recent = s.chat.filter((m) => m.me).slice(-3).reverse();
  const go = () => router.push({ pathname: '/dictionary', params: { q } });
  const quick: [string, keyof typeof Ionicons.glyphMap, string][] = [['Favourites', 'star', '/favorites'], ['Progress', 'stats-chart', '/progress'], ['Community', 'people', '/community'], ['Profile', 'person', '/profile']];
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 28 }}>
        <SafeAreaView edges={['top']} style={{ backgroundColor: t.hero, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
          <View style={{ padding: 20, paddingBottom: 22, gap: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Logo size={54} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.isDark ? t.ink : '#fff', fontSize: 26, fontWeight: '700' }}>Konso<Text style={{ color: t.isDark ? t.gold : '#FFE2B8' }}>-GPT</Text></Text>
                <Text style={{ color: t.isDark ? t.gold : '#fff', fontSize: 13 }}>Learn • Speak • Preserve</Text>
              </View>
              <IconBtn icon="settings-outline" label="Settings" variant="tonal" onPress={() => router.push('/settings' as never)} />
            </View>
            <FadeIn delay={150}><Text style={{ color: t.isDark ? t.ink : '#fff', fontSize: 20, fontWeight: '600' }}>{greeting()}{s.name ? `, ${s.name}` : ''}</Text></FadeIn>
            <FadeIn delay={250}><SearchField value={q} onChangeText={setQ} placeholder="Search a word in any language" onSubmit={go} /></FadeIn>
          </View>
        </SafeAreaView>
        <View style={{ padding: 20, gap: 14 }}>
          {phrase ? (
            <FadeIn delay={300}>
              <View style={{ backgroundColor: t.accentSoft, borderRadius: 20, padding: 16, gap: 4, borderWidth: 1, borderColor: t.accent }}>
                <Text style={{ color: t.accent, fontSize: 12, fontWeight: '700' }}>PHRASE TO TRY · {phrase.e.toUpperCase()}</Text>
                <Text selectable style={{ color: t.ink, fontSize: 26, fontWeight: '700' }}>{phrase.x}</Text>
                <Text style={{ color: t.mute, fontSize: 13 }}>{SOURCE}, p. {phrase.g} · not yet reviewed</Text>
              </View>
            </FadeIn>
          ) : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {TILES.map(([a, b, p, k, ic], i) => (
              <FadeIn key={a} delay={350 + i * 90} style={{ width: '47.5%' }}>
                <Press onPress={() => router.push(p as never)} accessibilityRole="button" accessibilityLabel={`${a}. ${b}`} style={{ backgroundColor: t.feature[k][0], borderRadius: 20, padding: 16, gap: 10, minHeight: 118 }}>
                  <Ionicons name={ic} size={30} color={t.feature[k][1]} />
                  <View><Text style={{ color: t.feature[k][1], fontWeight: '700', fontSize: 17 }}>{a}</Text><Text style={{ color: t.feature[k][1], fontSize: 12.5 }}>{b}</Text></View>
                </Press>
              </FadeIn>
            ))}
          </View>
          <SectionLabel c="Your learning" />
          <Card delay={500}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View><Text style={{ color: t.gold, fontSize: 28, fontWeight: '700' }}>{streak}</Text><Text style={{ color: t.mute, fontSize: 12 }}>day streak</Text></View>
              <View><Text style={{ color: t.ink, fontSize: 28, fontWeight: '700' }}>{mastered}/{LESSONS.length}</Text><Text style={{ color: t.mute, fontSize: 12 }}>lessons mastered</Text></View>
              <View><Text style={{ color: t.ink, fontSize: 28, fontWeight: '700' }}>{s.correct}</Text><Text style={{ color: t.mute, fontSize: 12 }}>quiz answers right</Text></View>
            </View>
            <View style={{ marginTop: 12 }}><Bar value={mastered / LESSONS.length} color={t.accent} track={t.line} /></View>
            <View style={{ marginTop: 12 }}>
              <Btn icon="play" label={last ? `Continue: ${last.title}` : 'Start your first lesson'} onPress={() => router.push(last ? { pathname: '/lesson', params: { id: last.id } } : ('/learn' as never))} />
            </View>
          </Card>
          {word ? (<>
            <SectionLabel c="Word of the day" />
            <Card delay={600}>
              <Text selectable style={{ color: t.accent, fontSize: 30, fontWeight: '700' }}>{word.x}</Text>
              <Text style={{ color: t.ink, fontSize: 17 }}>{word.a}</Text>
              <Text style={{ color: t.mute }}>{word.e}</Text>
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 10, flexWrap: 'wrap', alignItems: 'center' }}><Chip kind="wa" label="Not yet reviewed" /><Chip label="Karatte" /></View>
              <Text style={{ color: t.mute, fontSize: 12, marginTop: 8 }}>{SOURCE}, p. {word.g}</Text>
              <View style={{ marginTop: 10, flexDirection: 'row' }}><CopyBtn text={`${word.x} — ${word.e} — ${word.a}`} /></View>
            </Card>
          </>) : null}
          {recent.length ? (<>
            <SectionLabel c="Recent conversations" />
            {recent.map((m, i) => (
              <Press key={i} onPress={() => router.push('/chat' as never)} accessibilityRole="button" accessibilityLabel={`Open chat: ${m.text}`} style={{ backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: 16, padding: 14, flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                <Ionicons name="chatbubble-outline" size={20} color={t.accent} /><Text numberOfLines={1} style={{ color: t.ink, flex: 1 }}>{m.text}</Text><Ionicons name="chevron-forward" size={18} color={t.mute} />
              </Press>
            ))}
          </>) : null}
          <SectionLabel c="Quick actions" />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {quick.map(([l, ic, p]) => (
              <Press key={l} outer={{ flex: 1 }} onPress={() => router.push(p as never)} accessibilityRole="button" accessibilityLabel={l} style={{ backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: 16, paddingVertical: 14, alignItems: 'center', gap: 6 }}>
                <Ionicons name={ic} size={22} color={t.gold} /><Text style={{ color: t.ink, fontSize: 12, fontWeight: '600' }}>{l}</Text>
              </Press>
            ))}
          </View>
          <Text style={{ color: t.mute, textAlign: 'center', fontSize: 12, marginTop: 6 }}>Our Language, Our Heritage, Our Pride.{'\n'}Konso-GPT by Chare Tech</Text>
        </View>
      </ScrollView>
    </View>
  );
}
