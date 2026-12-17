import { useMemo, useState } from 'react';
import { Text, View, ScrollView, ImageBackground, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Card, Chip, SearchField, SectionLabel, IconBtn, CopyBtn, Btn, Tile, SoonBtn, Sheet, EmptyState } from '../../src/ui';
import { FadeIn, Press, Logo, Bar } from '../../src/anim';
import { useApp } from '../../src/store';
import { ENTRIES, SOURCE, findEntry } from '../../src/dictionary';
import { LESSONS } from '../../src/lessons';
import { currentStreak } from '../../src/progress';

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
export default function Home() {
  const { t, s } = useApp();
  const [q, setQ] = useState(''); const [bell, setBell] = useState(false);
  const word = useMemo(() => {
    const pool = ENTRIES.filter((e) => !e.x.includes(' ') && !e.e.includes(' ') && e.t && !/[()]/.test(e.x));
    return pool[Math.floor(Date.now() / 86400000) % pool.length];
  }, []);
  const morning = new Date().getHours() < 12;
  const phrase = useMemo(() => findEntry(morning ? 'good morning' : 'thank you'), []);
  const streak = currentStreak(s.activeDays);
  const mastered = LESSONS.filter((l) => (s.lessonDone[l.id] || 0) >= 100).length;
  const last = LESSONS.find((l) => l.id === s.lastLesson);
  const recent = s.chat.filter((m) => m.me).slice(-3).reverse();
  const go = () => router.push({ pathname: '/dictionary', params: { q } });
  const quick: [string, keyof typeof Ionicons.glyphMap, string][] = [['Favourites', 'star', '/favorites'], ['Progress', 'stats-chart', '/progress'], ['Community', 'people', '/community'], ['Profile', 'person', '/profile']];
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 28 }}>
        <SafeAreaView edges={['top']}>
          <View style={{ paddingHorizontal: 16, paddingTop: 8, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <IconBtn icon="menu" label="Open menu" variant="plain" onPress={() => router.push('/more' as never)} />
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Logo size={42} />
              <View><Text style={{ color: t.gold, fontSize: 22, fontWeight: '700' }}>Konso-GPT</Text><Text style={{ color: t.mute, fontSize: 11.5 }}>Learn • Speak • Preserve</Text></View>
            </View>
            <IconBtn icon="notifications-outline" label="Notifications" variant="plain" onPress={() => setBell(true)} />
          </View>
        </SafeAreaView>
        <View style={{ padding: 20, paddingTop: 12, gap: 14 }}>
          <FadeIn><SearchField value={q} onChangeText={setQ} placeholder="Search a word in any language" onSubmit={go} mic /></FadeIn>
          <FadeIn delay={120}>
            <Press onPress={() => router.push({ pathname: '/dictionary', params: { q: phrase?.e || '' } })} accessibilityRole="button" accessibilityLabel={`${greeting()}. Phrase: ${phrase?.x} means ${phrase?.e}`} style={{ borderRadius: 22, overflow: 'hidden', height: 168, borderWidth: 1, borderColor: t.gold }}>
              <ImageBackground source={require('../../assets/brand/hero-hut.jpg')} resizeMode="cover" style={{ flex: 1 }}>
                <LinearGradient colors={['rgba(7,13,31,0.94)', 'rgba(7,13,31,0.6)', 'rgba(7,13,31,0.05)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1, padding: 18, justifyContent: 'center', gap: 2 }}>
                  <Text style={{ color: t.mute, fontSize: 13 }}>{greeting()}{s.name ? `, ${s.name}` : ''}</Text>
                  {phrase ? (<>
                    <Text style={{ color: t.gold, fontSize: 28, fontWeight: '700' }}>{cap(phrase.x)}</Text>
                    <Text style={{ color: t.ink, fontSize: 17 }}>{cap(phrase.e)}</Text>
                    <Text style={{ color: t.mute, fontSize: 12, marginTop: 6 }}>Dictionary p. {phrase.g} · not yet reviewed</Text>
                  </>) : null}
                </LinearGradient>
              </ImageBackground>
            </Press>
          </FadeIn>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            <Tile k="chat" title="AI Chat" sub="Talk with the dictionary" icon="chatbubbles" delay={200} onPress={() => router.push('/chat' as never)} />
            <Tile k="tr" title="Translate" sub="Any language" icon="language" delay={280} onPress={() => router.push('/translate' as never)} />
            <Tile k="dict" title="Dictionary" sub="Search words" icon="book" delay={360} onPress={() => router.push('/dictionary' as never)} />
            <Tile k="learn" title="Learn" sub="Take lessons" icon="school" delay={440} onPress={() => router.push('/learn' as never)} />
          </View>
          {word ? (<>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: t.ink, fontSize: 18, fontWeight: '700' }}>Word of the Day</Text>
              <Press onPress={() => router.push('/dictionary' as never)} accessibilityRole="button" accessibilityLabel="View all words"><Text style={{ color: t.gold, fontWeight: '600' }}>View All ›</Text></Press>
            </View>
            <Card delay={500} style={{ borderColor: t.gold }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="star" size={22} color={t.gold} /></View>
                <View style={{ flex: 1 }}><Text selectable style={{ color: t.ink, fontSize: 22, fontWeight: '700' }}>{cap(word.x)}</Text><Text style={{ color: t.mute }}>{word.e} · {word.a}</Text></View>
                <SoonBtn />
              </View>
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 10, flexWrap: 'wrap', alignItems: 'center' }}><Chip kind="wa" label="Not yet reviewed" /><Chip label="Karatte" /></View>
              <Text style={{ color: t.mute, fontSize: 12, marginTop: 8 }}>{SOURCE}, p. {word.g}</Text>
              <View style={{ marginTop: 10, flexDirection: 'row' }}><CopyBtn text={`${word.x} — ${word.e} — ${word.a}`} /></View>
            </Card>
          </>) : null}
          <SectionLabel c="Your learning" />
          <Card delay={560}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View><Text style={{ color: t.gold, fontSize: 28, fontWeight: '700' }}>{streak}</Text><Text style={{ color: t.mute, fontSize: 12 }}>day streak</Text></View>
              <View><Text style={{ color: t.ink, fontSize: 28, fontWeight: '700' }}>{mastered}/{LESSONS.length}</Text><Text style={{ color: t.mute, fontSize: 12 }}>lessons mastered</Text></View>
              <View><Text style={{ color: t.ink, fontSize: 28, fontWeight: '700' }}>{s.correct}</Text><Text style={{ color: t.mute, fontSize: 12 }}>quiz answers right</Text></View>
            </View>
            <View style={{ marginTop: 12 }}><Bar value={mastered / LESSONS.length} color={t.accent} track={t.line} /></View>
            <View style={{ marginTop: 12 }}><Btn icon="play" label={last ? `Continue: ${last.title}` : 'Start your first lesson'} onPress={() => router.push(last ? { pathname: '/lesson', params: { id: last.id } } : ('/learn' as never))} /></View>
          </Card>
          {recent.length ? (<>
            <SectionLabel c="Recent conversations" />
            {recent.map((m, i) => (
              <Press key={i} onPress={() => router.push('/chat' as never)} accessibilityRole="button" accessibilityLabel={`Open chat: ${m.text}`} style={{ backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: 16, padding: 14, flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                <Ionicons name="chatbubble-outline" size={20} color={t.accent} /><Text numberOfLines={1} style={{ color: t.ink, flex: 1 }}>{m.text}</Text><Ionicons name="chevron-forward" size={18} color={t.mute} />
              </Press>
            ))}
          </>) : null}
          <SectionLabel c="Culture and heritage" />
          <Press onPress={() => router.push('/about' as never)} accessibilityRole="button" accessibilityLabel="Preserve, learn, share. About Konso-GPT" style={{ borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: t.line }}>
            <Image source={require('../../assets/brand/culture.jpg')} resizeMode="cover" style={{ width: '100%', height: 150 }} />
          </Press>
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
      <Sheet visible={bell} onClose={() => setBell(false)} title="Notifications">
        <EmptyState icon="notifications-off-outline" title="Nothing new" text="Daily word reminders are not available yet. Achievements you unlock appear in Progress." />
        <Btn variant="outline" icon="stats-chart-outline" label="Open progress" onPress={() => { setBell(false); router.push('/progress' as never); }} />
      </Sheet>
    </View>
  );
}
