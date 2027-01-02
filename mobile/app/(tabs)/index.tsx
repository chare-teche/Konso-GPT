import { useMemo, useState } from 'react';
import { Text, View, ScrollView, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Card, Chip, SearchField, SectionLabel, IconBtn, CopyBtn, Btn, Tile } from '../../src/ui';
import { FadeIn, Press, Logo, Bar, SlowImageBackground } from '../../src/anim';
import { useApp } from '../../src/store';
import { ENTRIES, SOURCE, findEntry } from '../../src/dictionary';
import { LESSONS } from '../../src/lessons';
import { currentStreak } from '../../src/progress';

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

export default function Home() {
  const { t, s } = useApp();
  const [q, setQ] = useState('');
  const word = useMemo(() => {
    const pool = ENTRIES.filter((e) => !e.x.includes(' ') && !e.e.includes(' ') && e.t && !/[()]/.test(e.x));
    return pool[Math.floor(Date.now() / 86400000) % pool.length];
  }, []);
  const morning = new Date().getHours() < 12;
  const phrase = useMemo(() => findEntry(morning ? 'good morning' : 'thank you'), [morning]);
  const streak = currentStreak(s.activeDays);
  const mastered = LESSONS.filter((l) => (s.lessonDone[l.id] || 0) >= 100).length;
  const last = LESSONS.find((l) => l.id === s.lastLesson);
  const recent = s.chat.filter((m) => m.me).slice(-3).reverse();
  const go = () => router.push({ pathname: '/dictionary', params: { q } });
  const quick: [string, keyof typeof Ionicons.glyphMap, string][] = [['Favourites', 'star-outline', '/favorites'], ['Progress', 'stats-chart-outline', '/progress'], ['Community', 'people-outline', '/community'], ['Profile', 'person-outline', '/profile']];

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 30 }}>
        <SafeAreaView edges={['top']}>
          <View style={{ paddingHorizontal: 18, paddingTop: 8, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <IconBtn icon="menu" label="Open menu" variant="plain" onPress={() => router.push('/more' as never)} />
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 }}>
              <Logo size={40} />
              <View>
                <Text style={{ color: t.ink, fontSize: 21, fontWeight: '800', letterSpacing: 0.2 }}>Konso-GPT</Text>
                <Text style={{ color: t.mute, fontSize: 10.5, letterSpacing: 1.3 }}>LEARN · SPEAK · PRESERVE</Text>
              </View>
            </View>
            <IconBtn icon="notifications-outline" label="Notifications" variant="plain" onPress={() => router.push('/notifications' as never)} />
          </View>
        </SafeAreaView>

        <View style={{ paddingHorizontal: 18, paddingTop: 12, gap: 16 }}>
          <FadeIn>
            <View style={{ gap: 5 }}>
              <Text style={{ color: t.mute, fontSize: 13 }}>{greeting()}{s.name ? `, ${s.name}` : ''}</Text>
              <Text style={{ color: t.ink, fontSize: 25, fontWeight: '800', letterSpacing: -0.4 }}>Keep Afaa Xonso alive.</Text>
              <Text style={{ color: t.mute, fontSize: 13 }}>Your language. Your knowledge. Your heritage.</Text>
            </View>
          </FadeIn>

          <FadeIn delay={90}>
            <SearchField value={q} onChangeText={setQ} placeholder="Search English, Afaa Xonso or Amharic" onSubmit={go} mic />
          </FadeIn>

          <FadeIn delay={150}>
            <Press onPress={() => router.push('/dictionary' as never)} accessibilityRole="button" accessibilityLabel="Open today's phrase" style={{ borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: t.line }}>
              <SlowImageBackground source={{ uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Konso_village_in_the_Cultural_Landscape_of_Konso.jpg?width=1400' }} imageStyle={{ borderRadius: 24 }} resizeMode="cover"><LinearGradient colors={['rgba(4,8,18,0.55)', 'rgba(4,8,18,0.92)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 19, minHeight: 164, justifyContent: 'space-between' }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                    <Ionicons name="sparkles-outline" size={16} color="#78B7FF" />
                    <Text style={{ color: '#B9D8FF', fontSize: 11, fontWeight: '800', letterSpacing: 1.4 }}>TODAY IN AFAA XONSO</Text>
                  </View>
                  <Ionicons name="arrow-up-right" size={19} color="#C9D4E2" />
                </View>
                {phrase ? (
                  <View style={{ gap: 4, marginTop: 18 }}>
                    <Text style={{ color: '#F4F7FB', fontSize: 28, fontWeight: '800' }}>{cap(phrase.x)}</Text>
                    <Text style={{ color: '#B9C7D9', fontSize: 16 }}>{cap(phrase.e)}</Text>
                    <Text style={{ color: '#91A6C0', fontSize: 11, marginTop: 7 }}>Dictionary source · p. {phrase.g} · review status shown in details</Text>
                  </View>
                ) : <Text style={{ color: '#F4F7FB', fontSize: 18, marginTop: 22 }}>Explore the dictionary</Text>}
              </LinearGradient></SlowImageBackground>
            </Press>
          </FadeIn>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 11 }}>
            <Tile k="dict" title="Dictionary" sub="Search 3,415 records" icon="book" delay={180} onPress={() => router.push('/dictionary' as never)} />
            <Tile k="chat" title="AI Chat" sub="Ask with source context" icon="chatbubbles" delay={230} onPress={() => router.push('/chat' as never)} />
            <Tile k="learn" title="Learn" sub="Lessons and quizzes" icon="school" delay={280} onPress={() => router.push('/learn' as never)} />
            <Tile k="tr" title="Translate" sub="Explore word meanings" icon="language" delay={330} onPress={() => router.push('/translate' as never)} />
          </View>

          {word ? (
            <View style={{ gap: 9 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ color: t.ink, fontSize: 17, fontWeight: '800' }}>Word of the day</Text>
                <Press onPress={() => router.push('/dictionary' as never)} accessibilityRole="button"><Text style={{ color: t.blue, fontWeight: '700' }}>Browse all ›</Text></Press>
              </View>
              <Card style={{ borderRadius: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: t.blueSoft, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="book-outline" size={23} color={t.blue} />
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text selectable style={{ color: t.ink, fontSize: 22, fontWeight: '800' }}>{cap(word.x)}</Text>
                    <Text style={{ color: t.mute }}>{word.e} · {word.a}</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 7, marginTop: 12, flexWrap: 'wrap' }}>
                  <Chip kind="wa" label="Not yet reviewed" />
                  <Chip label="Karatte" />
                </View>
                <Text style={{ color: t.mute, fontSize: 11, marginTop: 9 }}>{SOURCE}, p. {word.g}</Text>
                <View style={{ marginTop: 10, flexDirection: 'row' }}><CopyBtn text={`${word.x} — ${word.e} — ${word.a}`} /></View>
              </Card>
            </View>
          ) : null}

          <View style={{ gap: 9 }}>
            <SectionLabel c="Your learning" />
            <Card style={{ borderRadius: 20 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: t.blue, fontSize: 27, fontWeight: '800' }}>{streak}</Text>
                  <Text style={{ color: t.mute, fontSize: 11 }}>day streak</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: t.ink, fontSize: 27, fontWeight: '800' }}>{mastered}/{LESSONS.length}</Text>
                  <Text style={{ color: t.mute, fontSize: 11 }}>mastered</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: t.ink, fontSize: 27, fontWeight: '800' }}>{s.correct}</Text>
                  <Text style={{ color: t.mute, fontSize: 11 }}>correct answers</Text>
                </View>
              </View>
              <View style={{ marginTop: 13 }}><Bar value={mastered / LESSONS.length} color={t.blue} track={t.line} /></View>
              <View style={{ marginTop: 13 }}>
                <Btn icon="play" label={last ? `Continue: ${last.title}` : 'Start your first lesson'} onPress={() => router.push(last ? { pathname: '/lesson', params: { id: last.id } } : ('/learn' as never))} />
              </View>
            </Card>
          </View>

          {recent.length ? (
            <View style={{ gap: 9 }}>
              <SectionLabel c="Recent conversations" />
              {recent.map((m, i) => (
                <Press key={i} onPress={() => router.push('/chat' as never)} accessibilityRole="button" accessibilityLabel={`Open chat: ${m.text}`} style={{ backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: 16, padding: 14, flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                  <Ionicons name="chatbubble-ellipses-outline" size={19} color={t.blue} />
                  <Text numberOfLines={1} style={{ color: t.ink, flex: 1 }}>{m.text}</Text>
                  <Ionicons name="chevron-forward" size={17} color={t.mute} />
                </Press>
              ))}
            </View>
          ) : null}

          <View style={{ gap: 9 }}>
            <SectionLabel c="Culture and heritage" />
            <Press onPress={() => router.push('/culture' as never)} accessibilityRole="button" accessibilityLabel="Explore Konso culture and heritage" style={{ borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: t.line }}>
              <LinearGradient colors={['#111D30', '#0A1322']} style={{ padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <View style={{ width: 52, height: 52, borderRadius: 17, backgroundColor: '#1A3555', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="earth-outline" size={27} color="#9CCBFF" />
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ color: '#F3F6FA', fontSize: 16, fontWeight: '800' }}>Konso culture & heritage</Text>
                  <Text style={{ color: '#A5B9D0', fontSize: 12 }}>Explore history, traditions and community knowledge.</Text>
                </View>
                <Ionicons name="chevron-forward" size={19} color="#C9D4E2" />
              </LinearGradient>
            </Press>
          </View>

          <View style={{ gap: 9 }}>
            <SectionLabel c="Quick access" />
            <View style={{ flexDirection: 'row', gap: 9 }}>
              {quick.map(([label, icon, path]) => (
                <Press key={label} outer={{ flex: 1 }} onPress={() => router.push(path as never)} accessibilityRole="button" accessibilityLabel={label} style={{ backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: 15, paddingVertical: 13, alignItems: 'center', gap: 7 }}>
                  <Ionicons name={icon} size={21} color={t.gold} />
                  <Text style={{ color: t.ink, fontSize: 11, fontWeight: '700' }}>{label}</Text>
                </Press>
              ))}
            </View>
          </View>

          <Text style={{ color: t.mute, textAlign: 'center', fontSize: 11, marginTop: 3 }}>Our Language. Our Heritage. Our Pride.\nKonso-GPT by Chare Tech</Text>
        </View>
      </ScrollView>
    </View>
  );
}
