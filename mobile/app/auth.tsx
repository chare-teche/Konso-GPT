import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen, Card, Chip, Field, Btn, IconBtn } from '../src/ui';
import { Logo } from '../src/anim';
import { useApp } from '../src/store';
import { api } from '../src/api';

export default function Auth() {
  const { t, s, set } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState(s.email); const [pw, setPw] = useState(''); const [show, setShow] = useState(false);
  const [server, setServer] = useState(s.apiUrl); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  async function submit() {
    if (!server.trim()) { setMsg('Enter your Konso-GPT server address first.'); return; }
    if (!email.trim() || pw.length < 8) { setMsg('Enter an email and a password of at least 8 characters.'); return; }
    setBusy(true); setMsg('');
    try {
      const j = await api(server.trim(), `/auth/${mode}`, { method: 'POST', body: JSON.stringify({ email: email.trim(), password: pw }) });
      set({ apiUrl: server.trim(), token: j.token, email: j.email, role: j.role }); setPw(''); router.replace('/');
    } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  }
  async function deleteAccount() {
    try { await api(s.apiUrl, '/auth/me', { method: 'DELETE' }, s.token); set({ token: '', email: '', role: '', recordings: [] }); setMsg('Account and recordings deleted.'); } catch (e) { setMsg((e as Error).message); }
  }
  return (
    <Screen title="Account" icon="person" sub="Optional. Everything works offline without one">
      <View style={{ alignItems: 'center' }}><Logo size={92} /></View>
      {s.token ? (
        <Card style={{ gap: 10 }}>
          <Text style={{ color: t.ink, fontSize: 16 }}>Signed in as {s.email} ({s.role})</Text>
          <Btn variant="outline" icon="log-out-outline" label="Log out" onPress={() => { set({ token: '', email: '', role: '' }); setMsg('Logged out.'); }} />
          <Btn variant="danger" icon="trash-outline" label="Delete my account and recordings" onPress={() => Alert.alert('Delete account?', 'Your account and uploaded recordings will be removed from the server. This cannot be undone.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: deleteAccount }])} />
        </Card>
      ) : (<>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}><Btn variant={mode === 'login' ? 'primary' : 'outline'} label="Login" onPress={() => setMode('login')} /></View>
          <View style={{ flex: 1 }}><Btn variant={mode === 'register' ? 'primary' : 'outline'} label="Register" onPress={() => setMode('register')} /></View>
        </View>
        <Field label="Server address (e.g. https://konso.example.org)" value={server} onChangeText={setServer} autoCapitalize="none" keyboardType="url" />
        <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
          <View style={{ flex: 1 }}><Field label="Password (8+ characters)" value={pw} onChangeText={setPw} secureTextEntry={!show} autoCapitalize="none" autoComplete="password" /></View>
          <IconBtn icon={show ? 'eye-off' : 'eye'} label={show ? 'Hide password' : 'Show password'} variant="tonal" onPress={() => setShow(!show)} />
        </View>
        <Btn icon="arrow-forward" label={mode === 'login' ? 'Login' : 'Create account'} loading={busy} onPress={submit} />
      </>)}
      {msg ? <Text accessibilityLiveRegion="polite" style={{ color: t.wa }}>{msg}</Text> : null}
      <Btn variant="secondary" label="Continue without an account" onPress={() => router.replace('/')} />
      <Text style={{ color: t.mute, fontSize: 12 }}>Accounts need a Konso-GPT server. Passwords are never stored in the app; only a sign-in token is kept on this device.</Text>
    </Screen>
  );
}
