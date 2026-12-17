import { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen, Card, Btn, Field, Chip } from '../../src/ui';
import { useApp } from '../../src/store';
import { currentStreak, level, points } from '../../src/progress';
import { useMetrics } from '../../src/metrics';

export default function Profile() {
  const { t, s, set } = useApp();
  const [name, setName] = useState(s.name); const [saved, setSaved] = useState(false); const [edit, setEdit] = useState(false);
  const m = useMetrics(); const p = points(m); const lv = level(p);
  return (
    <Screen title="Profile">
      <Btn variant="outline" size="sm" icon="chevron-back" label="Back" onPress={() => router.back()} />
      <Card style={{ alignItems: 'center', gap: 6, borderColor: t.gold }}>
        <Text style={{ color: t.gold, fontSize: 16, fontWeight: '700', alignSelf: 'flex-start' }}>User Profile</Text>
        <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: t.accentSoft, borderWidth: 2, borderColor: t.gold, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: t.gold, fontSize: 38, fontWeight: '700' }}>{(s.name || s.email || 'K').trim().charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={{ color: t.ink, fontSize: 22, fontWeight: '700' }}>{s.name || 'Konso learner'}</Text>
        <Text style={{ color: t.mute }}>{s.token ? `${s.email} · ${s.role}` : 'Konso Learner · not signed in'}</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', alignSelf: 'stretch', marginTop: 10 }}>
          <View style={{ alignItems: 'center' }}><Text style={{ color: t.mute, fontSize: 12 }}>Level</Text><Text style={{ color: t.gold, fontWeight: '700', fontSize: 20 }}>{lv.name}</Text></View>
          <View style={{ alignItems: 'center' }}><Text style={{ color: t.mute, fontSize: 12 }}>Streak</Text><Text style={{ color: t.ink, fontWeight: '700', fontSize: 20 }}>{currentStreak(s.activeDays)}</Text></View>
          <View style={{ alignItems: 'center' }}><Text style={{ color: t.mute, fontSize: 12 }}>Points</Text><Text style={{ color: t.ink, fontWeight: '700', fontSize: 20 }}>{p.toLocaleString()}</Text></View>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch', marginTop: 10 }}>
          <View style={{ flex: 1 }}><Btn variant="outline" icon="create-outline" label="Edit Profile" onPress={() => setEdit(!edit)} /></View>
          <View style={{ flex: 1 }}><Btn variant="outline" icon="settings-outline" label="Settings" onPress={() => router.push('/settings' as never)} /></View>
        </View>
      </Card>
      {edit ? (<><Field label="Display name" value={name} onChangeText={(v) => { setName(v); setSaved(false); }} autoCapitalize="words" />
      <Btn icon={saved ? 'checkmark' : 'save-outline'} label={saved ? 'Saved' : 'Save name'} onPress={() => { set({ name: name.trim() }); setSaved(true); }} /></>) : null}
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}><Chip label={`Dialect: ${s.dialect}`} /></View>
      <Btn variant="outline" icon="stats-chart-outline" label="Progress and achievements" onPress={() => router.push('/progress' as never)} />
    </Screen>
  );
}
