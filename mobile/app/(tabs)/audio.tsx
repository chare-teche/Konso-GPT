import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Audio } from 'expo-av';
import { Screen, Card, Chip, Field, Btn, s as st } from '../../src/ui';
import { Pulse, Press } from '../../src/anim';
import { useApp, Rec } from '../../src/store';
import { api } from '../../src/api';

export const CONSENT = 'I agree that my voice recording and the name I enter may be stored by the Konso-GPT project to build a pronunciation dataset for the Afaa Xonso language. Recordings stay private until a reviewer approves them, and are never published without that approval. I can delete a recording at any time, or delete my account and all my recordings.';
export default function AudioScreen() {
  const { t, s, set } = useApp();
  const [agree, setAgree] = useState(false); const [speaker, setSpeaker] = useState(''); const [word, setWord] = useState(''); const [dialect, setDialect] = useState(s.dialect);
  const [rec, setRec] = useState<Audio.Recording | null>(null); const [uri, setUri] = useState<string | null>(null); const [msg, setMsg] = useState('');
  const snd = useRef<Audio.Sound | null>(null);
  useEffect(() => () => { snd.current?.unloadAsync(); rec?.stopAndUnloadAsync().catch(() => {}); }, []);
  const ready = agree && speaker.trim() && word.trim();
  async function start() {
    try {
      const p = await Audio.requestPermissionsAsync();
      if (!p.granted) { setMsg('Microphone permission was denied.'); return; }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      setRec(recording); setUri(null); setMsg('');
    } catch { setMsg('Could not start recording.'); }
  }
  async function stop() {
    if (!rec) return;
    try { await rec.stopAndUnloadAsync(); setUri(rec.getURI()); } catch { setMsg('Could not stop recording.'); }
    setRec(null);
  }
  async function play(u: string, rate = 1) {
    try { await snd.current?.unloadAsync(); const { sound } = await Audio.Sound.createAsync({ uri: u }, { shouldPlay: true, rate, shouldCorrectPitch: true }); snd.current = sound; } catch { setMsg('Could not play this recording.'); }
  }
  function save() {
    if (!uri) return;
    const r: Rec = { id: String(Date.now()), uri, word: word.trim(), dialect, speaker: speaker.trim(), at: new Date().toISOString() };
    set({ recordings: [...s.recordings, r] }); setUri(null); setWord(''); setMsg('Saved on this device.');
  }
  async function upload(r: Rec) {
    if (!s.apiUrl || !s.token) { setMsg('Set a server address and log in under Settings to upload.'); return; }
    try {
      const fd = new FormData();
      fd.append('file', { uri: r.uri, name: `${r.id}.m4a`, type: 'audio/mp4' } as never);
      fd.append('word', r.word); fd.append('dialect', r.dialect); fd.append('speaker_name', r.speaker); fd.append('consent', 'true'); fd.append('consent_text', CONSENT);
      const j = await api(s.apiUrl, '/audio', { method: 'POST', body: fd }, s.token);
      set({ recordings: s.recordings.map((x) => (x.id === r.id ? { ...x, serverId: j.id } : x)) }); setMsg('Uploaded for review.');
    } catch (e) { setMsg(`Upload failed: ${(e as Error).message}`); }
  }
  async function remove(r: Rec) {
    if (r.serverId && s.apiUrl && s.token) { try { await api(s.apiUrl, `/audio/${r.serverId}`, { method: 'DELETE' }, s.token); } catch { /* still remove locally */ } }
    set({ recordings: s.recordings.filter((x) => x.id !== r.id) });
  }
  return (
    <Screen title="Record a word" sub="Pronunciation contributions need your consent" color={t.tint.chat[1]}>
      <Btn ghost label="‹ Back" onPress={() => router.back()} />
      <Card><Text style={{ color: t.ink, fontWeight: '700' }}>Consent</Text><Text style={{ color: t.mute, marginTop: 4 }}>{CONSENT}</Text>
        <View style={{ marginTop: 10 }}><Chip label={agree ? '✓ I agree' : 'I agree'} on={agree} onPress={() => setAgree(!agree)} /></View></Card>
      <Field label="Your name (as the speaker)" value={speaker} onChangeText={setSpeaker} />
      <Field label="Word or phrase you will say" value={word} onChangeText={setWord} autoCapitalize="none" />
      <View style={st.row}>{['Karatte', 'Faasha', 'Tuuro', 'Xolme'].map((d) => <Chip key={d} label={d} on={dialect === d} onPress={() => setDialect(d)} />)}</View>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Pulse active={!!rec}>
          <Press disabled={!ready} onPress={rec ? stop : start} accessibilityRole="button" accessibilityLabel={rec ? 'Stop recording' : 'Start recording'}
            style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: rec ? '#B3261E' : t.accent, alignItems: 'center', justifyContent: 'center', opacity: ready ? 1 : 0.4 }}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>{rec ? 'Stop' : 'Record'}</Text>
          </Press>
        </Pulse>
        {!ready ? <Text style={{ color: t.mute, fontSize: 13 }}>Agree, add your name and the word to enable recording.</Text> : null}
      </View>
      {uri ? <View style={st.row}><Btn ghost label="Play" onPress={() => play(uri)} /><Btn ghost label="Slow" onPress={() => play(uri, 0.7)} /><Btn label="Save" onPress={save} /></View> : null}
      {msg ? <Text style={{ color: t.mute }}>{msg}</Text> : null}
      <Text style={{ color: t.mute, fontSize: 12, fontWeight: '700' }}>MY RECORDINGS ({s.recordings.length})</Text>
      {s.recordings.map((r) => (
        <Card key={r.id}><Text style={{ color: t.ink, fontWeight: '700' }}>{r.word} · {r.dialect}</Text><Text style={{ color: t.mute, fontSize: 12 }}>{r.speaker} · {r.serverId ? 'uploaded, awaiting review' : 'on this device only'}</Text>
          <View style={[st.row, { marginTop: 8 }]}><Btn ghost label="Play" onPress={() => play(r.uri)} /><Btn ghost label="Slow" onPress={() => play(r.uri, 0.7)} />
            {!r.serverId ? <Btn ghost label="Upload" onPress={() => upload(r)} /> : null}<Btn ghost label="Delete" onPress={() => remove(r)} /></View></Card>
      ))}
    </Screen>
  );
}
