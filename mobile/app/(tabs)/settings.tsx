import { Text, View, Alert } from 'react-native';
import { router } from 'expo-router';
import { Screen, Card, Chip, Field, Btn, s as st } from '../../src/ui';
import { useState } from 'react';
import { useApp } from '../../src/store';
import { api } from '../../src/api';

export default function Settings() {
  const { t, s, set, reset } = useApp();
  const [em, setEm] = useState(s.email); const [pw, setPw] = useState(''); const [am, setAm] = useState('');
  async function auth(kind: 'login' | 'register') {
    if (!s.apiUrl) { setAm('Enter the server address first.'); return; }
    try { const j = await api(s.apiUrl, `/auth/${kind}`, { method: 'POST', body: JSON.stringify({ email: em, password: pw }) }); set({ token: j.token, email: j.email, role: j.role }); setPw(''); setAm(`Signed in as ${j.email} (${j.role}).`); } catch (e) { setAm((e as Error).message); }
  }
  async function deleteAccount() {
    try { await api(s.apiUrl, '/auth/me', { method: 'DELETE' }, s.token); set({ token: '', email: '', role: '', recordings: [] }); setAm('Account and recordings deleted.'); } catch (e) { setAm((e as Error).message); }
  }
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
      <H c="Account (optional)" />
      <Card style={{ gap: 10 }}>
        {s.token ? (<>
          <Text style={{ color: t.ink }}>Signed in as {s.email} ({s.role})</Text>
          <Btn ghost label="Log out" onPress={() => { set({ token: '', email: '', role: '' }); setAm(''); }} />
          <Btn ghost label="Delete my account and recordings" onPress={() => Alert.alert('Delete account?', 'Your account and uploaded recordings will be removed from the server.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: deleteAccount }])} />
        </>) : (<>
          <Field label="Email" value={em} onChangeText={setEm} autoCapitalize="none" keyboardType="email-address" />
          <Field label="Password (8+ characters)" value={pw} onChangeText={setPw} secureTextEntry />
          <View style={st.row}><View style={{ flex: 1 }}><Btn label="Log in" onPress={() => auth('login')} /></View><View style={{ flex: 1 }}><Btn ghost label="Register" onPress={() => auth('register')} /></View></View>
        </>)}
        {am ? <Text style={{ color: t.mute }}>{am}</Text> : null}
      </Card>
      <H c="Privacy and data" />
      <Card style={{ gap: 8 }}>
        <Text style={{ color: t.mute, fontSize: 13 }}>Everything is stored on this device unless you log in and upload. Audio is only recorded after you give consent.</Text>
        <Btn ghost label="Delete all my local data" onPress={() => Alert.alert('Delete local data?', 'Settings, progress and your community queue will be removed.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: reset }])} />
      </Card>
      <H c="About" />
      <Card><Text style={{ color: t.ink }}>Konso-GPT 0.2.0 · Designed by Chare</Text>
        <Text style={{ color: t.mute, fontSize: 13 }}>Source: English – Afaa Xonso – Amharic School Dictionary (2022), Borale Matewos. Entries come from automatic extraction and are marked as not yet reviewed.</Text></Card>
    </Screen>
  );
}
