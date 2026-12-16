import { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen, Card, Btn, Field, Chip } from '../../src/ui';
import { useApp } from '../../src/store';
import { currentStreak, level, points } from '../../src/progress';
import { useMetrics } from '../../src/metrics';

export default function Profile() {
  const { t, s, set } = useApp();
  const [name, setName] = useState(s.name); const [saved, setSaved] = useState(false);
  const m = useMetrics(); const p = points(m); const lv = level(p);
  return (
    <Screen title="Profile">
      <Btn variant="outline" size="sm" icon="chevron-back" label="Back" onPress={() => router.back()} />
      <Card style={{ alignItems: 'center', gap: 6 }}>
        <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: t.accentSoft, borderWidth: 2, borderColor: t.gold, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: t.gold, fontSize: 36, fontWeight: '700' }}>{(s.name || s.email || 'K').trim().charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={{ color: t.ink, fontSize: 22, fontWeight: '700' }}>{s.name || 'Konso learner'}</Text>
        <Text style={{ color: t.mute }}>{s.token ? `${s.email} · ${s.role}` : 'Not signed in (everything stays on this device)'}</Text>
        <View style={{ flexDirection: 'row', gap: 28, marginTop: 10 }}>
          <View style={{ alignItems: 'center' }}><Text style={{ color: t.gold, fontWeight: '700', fontSize: 18 }}>{lv.name}</Text><Text style={{ color: t.mute, fontSize: 12 }}>level</Text></View>
          <View style={{ alignItems: 'center' }}><Text style={{ color: t.accent, fontWeight: '700', fontSize: 18 }}>{currentStreak(s.activeDays)}</Text><Text style={{ color: t.mute, fontSize: 12 }}>streak</Text></View>
          <View style={{ alignItems: 'center' }}><Text style={{ color: t.ink, fontWeight: '700', fontSize: 18 }}>{p}</Text><Text style={{ color: t.mute, fontSize: 12 }}>points</Text></View>
        </View>
      </Card>
      <Field label="Display name" value={name} onChangeText={(v) => { setName(v); setSaved(false); }} autoCapitalize="words" />
      <Btn icon={saved ? 'checkmark' : 'save-outline'} label={saved ? 'Saved' : 'Save name'} onPress={() => { set({ name: name.trim() }); setSaved(true); }} />
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}><Chip label={`Dialect: ${s.dialect}`} /></View>
      <Btn variant="outline" icon="settings-outline" label="Account, theme and data" onPress={() => router.push('/settings' as never)} />
      <Btn variant="outline" icon="stats-chart-outline" label="Progress and achievements" onPress={() => router.push('/progress' as never)} />
    </Screen>
  );
}
