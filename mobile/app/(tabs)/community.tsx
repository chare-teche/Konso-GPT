import { useEffect, useState } from 'react';
import { Text, View, Share } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen, Card, Chip, Field, Btn, s as st } from '../../src/ui';
import { useApp } from '../../src/store';

const KINDS = ['word', 'translation', 'correction', 'dialect_variant'];
export default function Community() {
  const { t, s, set } = useApp();
  const p = useLocalSearchParams<{ en?: string; x?: string; am?: string }>();
  const [kind, setKind] = useState(p.en ? 'correction' : 'word');
  const [en, setEn] = useState(''); const [xo, setXo] = useState(''); const [am, setAm] = useState(''); const [note, setNote] = useState('');
  const [dialect, setDialect] = useState(s.dialect); const [msg, setMsg] = useState('');
  useEffect(() => { if (p.en) setEn(String(p.en)); if (p.x) setXo(String(p.x)); if (p.am) setAm(String(p.am)); }, [p.en, p.x, p.am]);
  async function save() {
    if (!en && !xo && !am) { setMsg('Enter at least one word.'); return; }
    const c = { id: String(Date.now()), kind, english: en, xonso: xo, amharic: am, dialect, note, at: new Date().toISOString() };
    set({ queue: [...s.queue, c] });
    let synced = false;
    if (s.apiUrl) {
      try { const r = await fetch(`${s.apiUrl.replace(/\/$/, '')}/contributions`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, english: en, afaa_xonso: xo, amharic: am, dialect, note }) }); synced = r.ok; } catch { /* queued locally */ }
    }
    setMsg(synced ? 'Sent for review.' : 'Saved on this device. It is sent when a server is set in Settings.');
    setEn(''); setXo(''); setAm(''); setNote('');
  }
  return (
    <Screen title="Community" sub="Submissions are reviewed before anything is published">
      <Card bg={t.tint.com[0]}><Text style={{ color: t.tint.com[1], fontWeight: '700' }}>Help check the dictionary</Text><Text style={{ color: t.tint.com[1], marginBottom: 8 }}>Compare flagged words with the book, or record how a word is said.</Text>
        <View style={st.row}><Btn label="Review flagged words" onPress={() => router.push('/review' as never)} /><Btn ghost label="Record a word" onPress={() => router.push('/audio' as never)} /></View></Card>
      <View style={st.row}>{KINDS.map((k) => <Chip key={k} label={k.replace('_', ' ')} on={kind === k} onPress={() => setKind(k)} />)}</View>
      <View style={st.row}>{['Karatte', 'Faasha', 'Tuuro', 'Xolme'].map((d) => <Chip key={d} label={d} on={dialect === d} onPress={() => setDialect(d)} />)}</View>
      <Field label="English" value={en} onChangeText={setEn} />
      <Field label="Afaa Xonso" value={xo} onChangeText={setXo} autoCapitalize="none" />
      <Field label="Amharic" value={am} onChangeText={setAm} />
      <Field label="Note (where you heard it, who uses it)" value={note} onChangeText={setNote} multiline />
      <Btn label="Submit for review" onPress={save} />
      {msg ? <Text style={{ color: t.mute }}>{msg}</Text> : null}
      <Card><Text style={{ color: t.ink, fontWeight: '700' }}>Your queue ({s.queue.length})</Text>
        {s.queue.slice(-5).map((c) => <Text key={c.id} style={{ color: t.mute, marginTop: 4 }}>{c.kind}: {c.english} {c.xonso} {c.amharic} · {c.dialect}</Text>)}
        {s.queue.length ? <View style={{ marginTop: 8 }}><Btn ghost label="Export queue (JSON)" onPress={() => Share.share({ message: JSON.stringify(s.queue, null, 1) })} /></View> : null}
      </Card>
    </Screen>
  );
}
