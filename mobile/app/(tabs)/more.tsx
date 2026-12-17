import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Btn } from '../../src/ui';
import { FadeIn, Press } from '../../src/anim';
import { useApp } from '../../src/store';

const ROWS: [string, string, keyof typeof Ionicons.glyphMap, string][] = [
  ['Favourites', 'Words you saved', 'star-outline', '/favorites'], ['Progress and achievements', 'Streak, points, badges', 'stats-chart-outline', '/progress'],
  ['Profile', 'Your name, level and account', 'person-outline', '/profile'], ['Community', 'Suggest words and corrections', 'people-outline', '/community'],
  ['Review flagged words', 'Compare with the book', 'eye-outline', '/review'], ['Record a word', 'With your consent', 'mic-outline', '/audio'],
  ['Settings', 'Theme, dialect, account, data', 'settings-outline', '/settings'], ['About and support', 'Mission, credits, what works', 'information-circle-outline', '/about'],
];
export default function More() {
  const { t } = useApp();
  return (
    <Screen title="More" icon="grid" sub="Everything else in Konso-GPT">
      <Card style={{ borderColor: t.gold, gap: 6 }}>
        <Text style={{ color: t.gold, fontWeight: '700', fontSize: 17 }}>Premium · coming soon</Text>
        <Text style={{ color: t.mute, fontSize: 13 }}>Planned: downloadable lesson packs, premium content, voice features and no ads. Nothing here can be bought yet, and all current features stay free.</Text>
        <View style={{ marginTop: 6 }}><Btn disabled label="Coming soon" onPress={() => {}} /></View>
      </Card>
      {ROWS.map(([a, b, ic, p], i) => (
        <FadeIn key={a} delay={i * 50}>
          <Press onPress={() => router.push(p as never)} accessibilityRole="button" accessibilityLabel={`${a}. ${b}`} style={{ backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: 18, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64 }}>
            <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={ic} size={22} color={t.accent} /></View>
            <View style={{ flex: 1 }}><Text style={{ color: t.ink, fontWeight: '700', fontSize: 16 }}>{a}</Text><Text style={{ color: t.mute, fontSize: 13 }}>{b}</Text></View>
            <Ionicons name="chevron-forward" size={18} color={t.mute} />
          </Press>
        </FadeIn>
      ))}
    </Screen>
  );
}
