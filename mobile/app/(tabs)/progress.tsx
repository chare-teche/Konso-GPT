import { Text, View, ImageBackground } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Btn, SectionLabel, ProgressRing } from '../../src/ui';
import { Bar, PopIn } from '../../src/anim';
import { useApp } from '../../src/store';
import { LESSONS } from '../../src/lessons';
import { ACHIEVEMENTS, currentStreak, level, points, dayKey } from '../../src/progress';
import { useMetrics } from '../../src/metrics';

export default function Progress() {
  const { t, s } = useApp();
  const m = useMetrics(); const p = points(m); const lv = level(p);
  const streak = currentStreak(s.activeDays);
  const week = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { k: dayKey(d), l: 'SMTWTFS'[d.getDay()] }; });
  const overall = Math.round(LESSONS.reduce((a, l) => a + (s.lessonDone[l.id] || 0), 0) / LESSONS.length);
  const unlocked = ACHIEVEMENTS.filter((a) => a.test(m)).length;
  const into = lv.next ? (p - lv.from) / (lv.next[1] - lv.from) : 1;
  return (
    <Screen title="Progress" sub="Everything here comes from your real activity">
      <Btn variant="outline" size="sm" icon="chevron-back" label="Back" onPress={() => router.back()} />
      <View style={{ alignItems: 'center', marginVertical: 4 }}><ProgressRing value={overall} size={150} sub="Overall" /></View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {([['medal-outline', unlocked, 'Badges'], ['school-outline', m.lessonsStarted, 'Lessons'], ['flame-outline', streak, 'Day streak']] as const).map(([ic, n, l]) => (
          <View key={l} style={{ flex: 1, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: 16, alignItems: 'center', paddingVertical: 12, gap: 2 }}><Ionicons name={ic} size={24} color={t.gold} /><Text style={{ color: t.ink, fontSize: 22, fontWeight: '700' }}>{n}</Text><Text style={{ color: t.mute, fontSize: 12 }}>{l}</Text></View>
        ))}
      </View>
      <Card bg={t.card}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}><Text style={{ color: t.gold, fontSize: 24, fontWeight: '700' }}>{lv.name} <Text style={{ color: t.mute, fontSize: 14, fontWeight: '400' }}>· {p} points</Text></Text></View>
        <View style={{ marginVertical: 8 }}><Bar value={into} color={t.gold} track={t.line} /></View>
        <Text style={{ color: t.mute, fontSize: 12 }}>{lv.next ? `${lv.next[1] - p} points to ${lv.next[0]}` : 'Top level reached'}. Points: 10 per correct answer, 50 per lesson mastered, 10 per lesson started, 5 per review or suggestion, 15 per recording.</Text>
      </Card>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View><Text style={{ color: t.accent, fontSize: 28, fontWeight: '700' }}>{streak}</Text><Text style={{ color: t.mute, fontSize: 12 }}>current streak</Text></View>
          <View><Text style={{ color: t.ink, fontSize: 28, fontWeight: '700' }}>{m.longest}</Text><Text style={{ color: t.mute, fontSize: 12 }}>longest streak</Text></View>
          <View><Text style={{ color: t.ink, fontSize: 28, fontWeight: '700' }}>{s.answered ? Math.round((s.correct / s.answered) * 100) : 0}%</Text><Text style={{ color: t.mute, fontSize: 12 }}>quiz accuracy</Text></View>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 }}>
          {week.map((d) => { const on = s.activeDays.includes(d.k); return (
            <View key={d.k} style={{ alignItems: 'center', gap: 4 }} accessibilityLabel={`${d.k} ${on ? 'active' : 'no activity'}`}>
              <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: on ? t.accent : t.card2, alignItems: 'center', justifyContent: 'center' }}>{on ? <Ionicons name="flame" size={18} color={t.onAccent} /> : null}</View>
              <Text style={{ color: t.mute, fontSize: 11 }}>{d.l}</Text>
            </View>); })}
        </View>
      </Card>
      <SectionLabel c="Lessons" />
      <Card>{LESSONS.map((l) => (
        <View key={l.id} style={{ marginBottom: 10 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: t.ink }}>{l.title}</Text><Text style={{ color: t.mute }}>{s.lessonDone[l.id] === undefined ? 'not started' : `best ${s.lessonDone[l.id]}%`}</Text></View><Bar value={(s.lessonDone[l.id] || 0) / 100} color={t.accent} track={t.line} /></View>
      ))}</Card>
      <SectionLabel c={`Achievements (${ACHIEVEMENTS.filter((a) => a.test(m)).length}/${ACHIEVEMENTS.length})`} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {ACHIEVEMENTS.map((a, i) => { const on = a.test(m); return (
          <View key={a.id} style={{ width: '48%' }}>
            <PopIn delay={i * 60}>
              <View accessibilityLabel={`${a.title}. ${a.desc}. ${on ? 'Unlocked' : 'Locked'}`} style={{ backgroundColor: on ? t.accentSoft : t.card, borderWidth: 1, borderColor: on ? t.gold : t.line, borderRadius: 16, padding: 12, gap: 4, opacity: on ? 1 : 0.65, minHeight: 112 }}>
                <Ionicons name={(on ? a.icon : 'lock-closed-outline') as never} size={24} color={on ? t.gold : t.mute} />
                <Text style={{ color: t.ink, fontWeight: '700' }}>{a.title}</Text><Text style={{ color: t.mute, fontSize: 12 }}>{a.desc}</Text>
              </View>
            </PopIn>
          </View>); })}
      </View>
    </Screen>
  );
}
