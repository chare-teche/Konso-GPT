import { Text, View, Alert } from 'react-native';
import { router } from 'expo-router';
import { Screen, Card, Chip, Field, Btn, s as st } from '../../src/ui';
import { useApp } from '../../src/store';

export default function Settings() {
  const { t, s, set, reset } = useApp();
  const H = ({ c }: { c: string }) => <Text style={{ color: t.mute, fontSize: 12, fontWeight: '700', marginTop: 6 }}>{c.toUpperCase()}</Text>;
  return (
    <Screen title="Settings">
      <Btn ghost label="‹ Back" onPress={() => router.back()} />
      <H c="Appearance" />
      <Card style={{ gap: 10 }}>
        <View style={st.row}>{(['light', 'dark', 'system'] as const).map((m) => <Chip key={m} label={m} on={s.theme === m} onPress={() => set({ theme: m })} />)}</View>
        <Text style={{ color: t.mute }}>Text size</Text>
        <View style={st.row}>{[[0.9, 'Small'], [1, 'Medium'], [1.2, 'Large'], [1.4, 'Extra large']].map(([v, l]) => <Chip key={String(l)} label={String(l)} on={s.scale === v} onPress={() => set({ scale: v as number })} />)}</View>
      </Card>
      <H c="Language data" />
      <Card style={{ gap: 10 }}>
        <Text style={{ color: t.mute }}>Default dialect</Text>
        <View style={st.row}>{['Karatte', 'Faasha', 'Tuuro', 'Xolme'].map((d) => <Chip key={d} label={d} on={s.dialect === d} onPress={() => set({ dialect: d })} />)}</View>
        <Text style={{ color: t.mute, fontSize: 13 }}>Only Karatte data exists so far. Other dialects are kept separate and are never merged without evidence.</Text>
      </Card>
      <H c="Server (optional)" />
      <Card><Field label="API address, e.g. https://example.com" value={s.apiUrl} onChangeText={(v) => set({ apiUrl: v })} autoCapitalize="none" keyboardType="url" />
        <Text style={{ color: t.mute, fontSize: 13, marginTop: 6 }}>Leave empty to use the offline dictionary only.</Text></Card>
      <H c="Privacy and data" />
      <Card style={{ gap: 8 }}>
        <Text style={{ color: t.mute, fontSize: 13 }}>Everything is stored on this device. No audio is recorded or collected.</Text>
        <Btn ghost label="Delete all my local data" onPress={() => Alert.alert('Delete local data?', 'Settings, progress and your community queue will be removed.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: reset }])} />
      </Card>
      <H c="About" />
      <Card><Text style={{ color: t.ink }}>Konso-GPT 0.1.0</Text>
        <Text style={{ color: t.mute, fontSize: 13 }}>Source: English – Afaa Xonso – Amharic School Dictionary (2022), Borale Matewos. Entries come from automatic extraction and are marked as not yet reviewed.</Text></Card>
    </Screen>
  );
}
