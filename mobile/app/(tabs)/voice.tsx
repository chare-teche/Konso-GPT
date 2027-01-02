import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { Screen, Card, Chip, ChipRow, Field, Btn, SectionLabel } from '../../src/ui';
import { Pulse, Press } from '../../src/anim';
import { useApp, Rec } from '../../src/store';
import { api } from '../../src/api';
import { HeritageBanner } from '../../src/HeritageBanner';

export const CONSENT = 'I agree that my voice recording and the name I enter may be stored by the Konso-GPT project to build a pronunciation dataset for the Afaa Xonso language. Recordings stay private until a reviewer approves them, and are never published without that approval. I can delete a recording at any time, or delete my account and all my recordings.';
const BARS = 24;
const fmt = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
export default function Voice() {
  const { t, s, set, touch } = useApp();
  const [agree, setAgree] = useState(false); const [speaker, setSpeaker] = useState(s.name); const [word, setWord] = useState(''); const [dialect, setDialect] = useState(s.dialect);
  const [rec, setRec] = useState<Audio.Recording | null>(null); const [uri, setUri] = useState<string | null>(null); const [msg, setMsg] = useState('');
  const [levels, setLevels] = useState<number[]>(Array(BARS).fill(0.08)); const [ms, setMs] = useState(0);
  const snd = useRef<Audio.Sound | null>(null);
  useEffect(() => () => { snd.current?.unloadAsync(); rec?.stopAndUnloadAsync().catch(() => {}); }, []);
  const ready = agree && !!speaker.trim() && !!word.trim();
  async function start() {
    try {
      const p = await Audio.requestPermissionsAsync();
      if (!p.granted) { setMsg('Microphone permission was denied. You can allow it in Android settings.'); return; }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync({ ...Audio.RecordingOptionsPresets.HIGH_QUALITY, isMeteringEnabled: true }, (st) => {
        if (!st.isRecording) return;
        setMs(st.durationMillis);
        const lvl = Math.max(0.06, Math.min(1, ((st.metering ?? -60) + 60) / 60));
        setLevels((l) => [...l.slice(-(BARS - 1)), lvl]);
      }, 100);
      setRec(recording); setUri(null); setMsg(''); setMs(0);
    } catch { setMsg('Could not start recording.'); }
  }
  async function stop() {
    if (!rec) return;
    try { await rec.stopAndUnloadAsync(); setUri(rec.getURI()); } catch { setMsg('Could not stop recording.'); }
    setRec(null); setLevels(Array(BARS).fill(0.08));
  }
  async function play(u: string, rate = 1) {
    try { await snd.current?.unloadAsync(); const { sound } = await Audio.Sound.createAsync({ uri: u }, { shouldPlay: true, rate, shouldCorrectPitch: true }); snd.current = sound; } catch { setMsg('Could not play this recording.'); }
  }
  function save() {
    if (!uri) return; touch();
    const r: Rec = { id: String(Date.now()), uri, word: word.trim(), dialect, speaker: speaker.trim(), at: new Date().toISOString() };
    set({ recordings: [...s.recordings, r] }); setUri(null); setWord(''); setMsg('Saved on this device.');
  }
  async function upload(r: Rec) {
    if (!s.apiUrl || !s.token) { setMsg('Log in with your server address first (More › Settings › Account).'); return; }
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
    <Screen title="Voice" icon="mic" sub="Record how a word is said, with your consent">
      <HeritageBanner title="Preserve every voice" subtitle="Help build a consented Afaa Xonso pronunciation archive" scene="terraces" />
      <Btn variant="outline" size="sm" icon="chevron-back" label="Back" onPress={() => router.back()} />
      <Card style={{ gap: 8 }}>
        <Text style={{ color: t.ink, fontWeight: '700' }}>Consent</Text><Text style={{ color: t.mute, fontSize: 13 }}>{CONSENT}</Text>
        <View style={{ flexDirection: 'row' }}><Chip label={agree ? 'I agree' : 'I agree'} on={agree} onPress={() => setAgree(!agree)} /></View>
      </Card>
      <Field label="Your name (as the speaker)" value={speaker} onChangeText={setSpeaker} />
      <Field label="Word or phrase you will say" value={word} onChangeText={setWord} autoCapitalize="none" />
      <ChipRow>{['Karatte', 'Faasha', 'Tuuro', 'Xolme'].map((d) => <Chip key={d} label={d} on={dialect === d} onPress={() => setDialect(d)} />)}</ChipRow>
      <View style={{ alignItems: 'center', gap: 10, marginVertical: 6 }}>
        <Pulse active={!!rec}>
          <Press disabled={!ready} onPress={rec ? stop : start} accessibilityRole="button" accessibilityLabel={rec ? 'Stop recording' : 'Start recording'}
            style={{ width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: rec ? '#E5484D' : t.gold, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center', opacity: ready ? 1 : 0.4, shadowColor: t.gold, shadowOpacity: 0.6, shadowRadius: 18, elevation: 8 }}>
            <Ionicons name={rec ? 'stop' : 'mic'} size={52} color={rec ? '#E5484D' : t.gold} />
          </Press>
        </Pulse>
        <Text style={{ color: t.ink, fontSize: 20, fontWeight: '700' }}>{rec ? `Recording…  ${fmt(ms)}` : uri ? 'Recorded. Play, then save.' : 'Tap to record'}</Text>
        <View accessibilityLabel={rec ? 'Live sound level' : undefined} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, height: 84 }}>
          {levels.map((v, i) => <View key={i} style={{ width: 5, height: 8 + v * 74, borderRadius: 3, backgroundColor: rec ? t.accent : t.line }} />)}
        </View>
        {!ready ? <Text style={{ color: t.mute, fontSize: 13, textAlign: 'center' }}>Agree, add your name and the word to enable recording.</Text> : null}
      </View>
      {uri ? <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}><Btn variant="outline" icon="play" label="Play" onPress={() => play(uri)} /><Btn variant="outline" icon="speedometer-outline" label="Slow" onPress={() => play(uri, 0.7)} /><Btn icon="save-outline" label="Save" onPress={save} /></View> : null}
      {msg ? <Text accessibilityLiveRegion="polite" style={{ color: t.mute }}>{msg}</Text> : null}
      <Card><Text style={{ color: t.mute, fontSize: 12.5 }}>Speech recognition for Afaa Xonso is not available yet. Recordings are saved for community review and will help build it.</Text></Card>
      <SectionLabel c={`My recordings (${s.recordings.length})`} />
      {s.recordings.map((r) => (
        <Card key={r.id}><Text style={{ color: t.ink, fontWeight: '700' }}>{r.word} · {r.dialect}</Text><Text style={{ color: t.mute, fontSize: 12 }}>{r.speaker} · {r.serverId ? 'uploaded, awaiting review' : 'on this device only'}</Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 8 }}><Btn size="sm" variant="outline" icon="play" label="Play" onPress={() => play(r.uri)} /><Btn size="sm" variant="outline" icon="speedometer-outline" label="Slow" onPress={() => play(r.uri, 0.7)} />
            {!r.serverId ? <Btn size="sm" variant="secondary" icon="cloud-upload-outline" label="Upload" onPress={() => upload(r)} /> : null}<Btn size="sm" variant="danger" icon="trash-outline" label="Delete" onPress={() => remove(r)} /></View></Card>
      ))}
    </Screen>
  );
}
