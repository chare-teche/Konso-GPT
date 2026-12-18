import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Btn, EmptyState } from '../../src/ui';
import { useApp } from '../../src/store';
import { useMetrics } from '../../src/metrics';
import { ACHIEVEMENTS, currentStreak } from '../../src/progress';

type Item = { icon: string; title: string; text: string; gold?: boolean };
export default function Notifications() {
  const { t, s } = useApp();
  const m = useMetrics(); const streak = currentStreak(s.activeDays);
  const items: Item[] = [];
  const unsentReviews = s.reviews.filter((r) => !r.synced).length; const unsentRec = s.recordings.filter((r) => !r.serverId).length;
  if (streak > 0) items.push({ icon: 'flame', title: `${streak}-day streak`, text: 'Learn something today to keep it going.' });
  if (s.queue.length) items.push({ icon: 'people', title: `${s.queue.length} suggestion${s.queue.length === 1 ? '' : 's'} in your community queue`, text: 'They are sent to reviewers when you are signed in.' });
  if (unsentReviews) items.push({ icon: 'eye', title: `${unsentReviews} review${unsentReviews === 1 ? '' : 's'} not sent yet`, text: 'Open More › Community › Review flagged words to send them.' });
  if (unsentRec) items.push({ icon: 'mic', title: `${unsentRec} recording${unsentRec === 1 ? '' : 's'} on this device only`, text: 'Upload them from Voice when you are signed in.' });
  ACHIEVEMENTS.filter((a) => a.test(m)).forEach((a) => items.push({ icon: a.icon, title: `Achievement unlocked: ${a.title}`, text: a.desc, gold: true }));
  return (
    <Screen title="Notifications" icon="notifications" sub="From your own activity in the app">
      <Btn variant="outline" size="sm" icon="chevron-back" label="Back" onPress={() => router.back()} />
      {items.length ? items.map((it, i) => (
        <Card key={i} delay={i * 50} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: it.gold ? 'rgba(246,196,83,0.15)' : t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={it.icon as never} size={20} color={it.gold ? t.gold : t.accent} /></View>
          <View style={{ flex: 1 }}><Text style={{ color: t.ink, fontWeight: '700' }}>{it.title}</Text><Text style={{ color: t.mute, fontSize: 13 }}>{it.text}</Text></View>
        </Card>
      )) : <EmptyState icon="notifications-off-outline" title="Nothing new" text="Learn, take a quiz or suggest a word and updates will appear here." />}
      <Card style={{ alignItems: 'center', gap: 4 }}><Ionicons name="alarm-outline" size={24} color={t.gold} /><Text style={{ color: t.ink, fontWeight: '700' }}>Daily word reminders</Text><Text style={{ color: t.mute, fontSize: 13, textAlign: 'center' }}>Push reminders are not available yet.</Text></Card>
    </Screen>
  );
}
