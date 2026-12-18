import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Btn } from '../../src/ui';
import { FadeIn, Press } from '../../src/anim';
import { useApp } from '../../src/store';

const ROWS: [string, string, keyof typeof Ionicons.glyphMap, string][] = [
  ['Dictionary', 'Search 3,411 words with sources', 'book-outline', '/dictionary'], ['Voice', 'Record how a word is said', 'mic-outline', '/voice'],
  ['Culture', 'Konso heritage', 'business-outline', '/culture'], ['Progress', 'Streak, points, badges', 'stats-chart-outline', '/progress'],
  ['Favourites', 'Words you saved', 'star-outline', '/favorites'], ['Profile', 'Your name and level', 'person-outline', '/profile'],
  ['Community', 'Suggest words and corrections', 'people-outline', '/community'], ['Review flagged words', 'Compare with the book', 'eye-outline', '/review'],
  ['Notifications', 'Updates from your activity', 'notifications-outline', '/notifications'], ['Settings', 'Theme, dialect, account, data', 'settings-outline', '/settings'],
  ['About and support', 'Mission, credits, what works', 'information-circle-outline', '/about'],
];
export default function More() {
  const { t } = useApp();
  return (
    <Screen title="More" icon="grid" sub="Everything else in Konso-GPT">
      <Card style={{ borderColor: t.gold, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flex: 1 }}><Text style={{ color: t.gold, fontWeight: '700', fontSize: 16 }}>Premium · coming soon</Text><Text style={{ color: t.mute, fontSize: 12.5 }}>Nothing can be bought yet. All current features stay free.</Text></View>
        <Btn size="sm" disabled label="Soon" onPress={() => {}} />
      </Card>
      {ROWS.map(([a, b, ic, p], i) => (
        <FadeIn key={a} delay={i * 35}>
          <Press onPress={() => router.push(p as never)} accessibilityRole="button" accessibilityLabel={`${a}. ${b}`} style={{ backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: 18, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60 }}>
            <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={ic} size={21} color={t.accent} /></View>
            <View style={{ flex: 1 }}><Text style={{ color: t.ink, fontWeight: '700', fontSize: 15.5 }}>{a}</Text><Text style={{ color: t.mute, fontSize: 12.5 }}>{b}</Text></View>
            <Ionicons name="chevron-forward" size={18} color={t.mute} />
          </Press>
        </FadeIn>
      ))}
    </Screen>
  );
}
