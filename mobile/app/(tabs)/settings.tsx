import { useState } from 'react';
import { Alert, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Btn, Choice, Sheet } from '../../src/ui';
import { Press, Logo } from '../../src/anim';
import { useApp } from '../../src/store';

type N = keyof typeof Ionicons.glyphMap;
const SIZES: [number, string][] = [[0.9, 'Small'], [1, 'Medium'], [1.2, 'Large'], [1.4, 'Extra large']];
export default function Settings() {
  const { t, s, set, reset } = useApp();
  const [sheet, setSheet] = useState<'dialect' | 'size' | null>(null);
  const Row = ({ icon, label, value, onPress, right, disabled }: { icon: N; label: string; value?: string; onPress?: () => void; right?: React.ReactNode; disabled?: boolean }) => (
    <Press onPress={onPress || (() => {})} disabled={!onPress} accessibilityRole={onPress ? 'button' : 'text'} accessibilityLabel={`${label}${value ? ': ' + value : ''}`} accessibilityState={{ disabled: !!disabled }}
      style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, opacity: disabled ? 0.6 : 1 }}>
      <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={icon} size={19} color={t.accent} /></View>
      <Text style={{ color: t.ink, fontSize: 15.5, fontWeight: '600', flex: 1 }}>{label}</Text>
      {right ?? (<><Text style={{ color: t.mute, fontSize: 14 }}>{value}</Text>{onPress ? <Ionicons name="chevron-forward" size={17} color={t.mute} /> : null}</>)}
    </Press>
  );
  const sep = <View style={{ height: 1, backgroundColor: t.line, marginHorizontal: 14 }} />;
  const sizeLabel = SIZES.find(([v]) => v === s.scale)?.[1] || 'Medium';
  return (
    <Screen title="Settings" icon="settings">
      <Btn variant="outline" size="sm" icon="chevron-back" label="Back" onPress={() => router.back()} />
      <Card style={{ padding: 0 }}>
        <Row icon="globe-outline" label="Dialect" value={s.dialect} onPress={() => setSheet('dialect')} />{sep}
        <Row icon="moon-outline" label="Dark mode" onPress={() => set({ theme: t.isDark ? 'light' : 'dark' })} right={<Switch value={t.isDark} onValueChange={(v) => set({ theme: v ? 'dark' : 'light' })} trackColor={{ false: t.line, true: '#2563EB' }} thumbColor="#fff" accessibilityLabel="Dark mode" />} />{sep}
        <Row icon="text-outline" label="Text size" value={sizeLabel} onPress={() => setSheet('size')} />{sep}
        <Row icon="cloud-download-outline" label="Offline dictionary" value="Always on" />{sep}
        <Row icon="notifications-outline" label="Notifications" value="Coming soon" disabled />{sep}
        <Row icon="mic-outline" label="Voice and recordings" onPress={() => router.push('/voice' as never)} />{sep}
        <Row icon="person-outline" label={s.token ? `Account · ${s.email}` : 'Account (server)'} onPress={() => router.push('/auth' as never)} />{sep}
        <Row icon="information-circle-outline" label="About and support" onPress={() => router.push('/about' as never)} />
      </Card>
      <Text style={{ color: t.mute, fontSize: 12.5 }}>Only Karatte data exists so far. Other dialects are kept separate and are never merged without evidence.</Text>
      <Btn variant="outline" icon="refresh" label="Reset All Settings" onPress={() => Alert.alert('Reset all settings?', 'Theme, text size and dialect return to their defaults. Your progress, favourites and recordings are kept.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Reset', style: 'destructive', onPress: () => set({ theme: 'dark', dialect: 'Karatte', scale: 1 }) }])} />
      <Btn variant="danger" icon="trash-outline" label="Delete my local data" onPress={() => Alert.alert('Delete local data?', 'Settings, progress, favourites, chat history, your community queue and recordings on this device will be removed. This cannot be undone.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: reset }])} />
      <Text style={{ color: t.mute, fontSize: 12 }}>Konso-GPT 0.6.0 · by Chare Tech. Everything is stored on this device unless you sign in and upload.</Text>
      <Sheet visible={sheet === 'dialect'} onClose={() => setSheet(null)} title="Dialect">
        {['Karatte', 'Faasha', 'Tuuro', 'Xolme'].map((d) => <Choice key={d} label={d === 'Karatte' ? d : `${d} · no data yet`} state={s.dialect === d ? 'correct' : 'idle'} onPress={() => { set({ dialect: d }); setSheet(null); }} />)}
      </Sheet>
      <Sheet visible={sheet === 'size'} onClose={() => setSheet(null)} title="Text size">
        {SIZES.map(([v, l]) => <Choice key={l} label={l} state={s.scale === v ? 'correct' : 'idle'} onPress={() => { set({ scale: v }); setSheet(null); }} />)}
      </Sheet>
    </Screen>
  );
}
