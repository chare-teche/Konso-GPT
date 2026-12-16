import { useEffect, useMemo, useState } from 'react';
import { Text, View, Share } from 'react-native';
import { router } from 'expo-router';
import { Screen, Card, Chip, Field, Btn } from '../../src/ui';
import { FadeIn, Bar } from '../../src/anim';
import { useApp, ReviewRec } from '../../src/store';
import { api } from '../../src/api';
import { SOURCE } from '../../src/dictionary';
import FLAGGED from '../../assets/flagged.json';

type Flag = { id: string; english: string; part_of_speech: string; afaa_xonso: string; amharic: string; page: number; source_tag: string; issues: string[] };
const FL = FLAGGED as Flag[];
const LABEL: Record<string, string> = { no_headword: 'English word missing', no_pos: 'Part of speech missing', no_xonso: 'Afaa Xonso missing', no_amharic: 'Amharic missing', no_source_tag: 'Source tag missing', ethiopic_in_xonso: 'Amharic letters inside the Xonso field' };

export default function Review() {
  const { t, s, set } = useApp();
  const [skip, setSkip] = useState<string[]>([]);
  const done = useMemo(() => new Set(s.reviews.map((r) => r.id)), [s.reviews]);
  const pending = FL.filter((f) => !done.has(f.id));
  const order = [...pending.filter((f) => !skip.includes(f.id)), ...pending.filter((f) => skip.includes(f.id))];
  const cur = order[0];
  const [en, setEn] = useState(''); const [xo, setXo] = useState(''); const [am, setAm] = useState(''); const [note, setNote] = useState(''); const [msg, setMsg] = useState('');
  useEffect(() => { if (cur) { setEn(cur.english); setXo(cur.afaa_xonso); setAm(cur.amharic); setNote(''); } }, [cur?.id]);
  async function push(r: ReviewRec) {
    if (!s.apiUrl || !s.token) return false;
    try { await api(s.apiUrl, '/reviews', { method: 'POST', body: JSON.stringify({ entry_id: r.id, decision: r.decision, english: r.english, afaa_xonso: r.xonso, amharic: r.amharic, comment: r.comment }) }, s.token); return true; } catch { return false; }
  }
  async function save(decision: string) {
    const r: ReviewRec = { id: cur.id, decision, english: en, xonso: xo, amharic: am, comment: note, at: new Date().toISOString(), synced: false };
    r.synced = await push(r);
    set({ reviews: [...s.reviews, r] }); setMsg('');
  }
  async function sendAll() {
    if (!s.apiUrl || !s.token) { setMsg('Log in under Settings (with a server address) to send reviews.'); return; }
    const out: ReviewRec[] = [];
    for (const r of s.reviews) out.push(r.synced ? r : { ...r, synced: await push(r) });
    set({ reviews: out }); setMsg(`${out.filter((r) => r.synced).length} of ${out.length} reviews sent.`);
  }
  return (
    <Screen title="Review words" sub={`${s.reviews.length} of ${FL.length} checked`} color={t.tint.com[1]}>
      <Btn ghost label="‹ Back" onPress={() => router.back()} />
      <Bar value={FL.length ? s.reviews.length / FL.length : 0} color={t.tint.com[1]} track={t.line} />
      {cur ? (
        <FadeIn key={cur.id}>
          <Card>
            <Text style={{ color: t.ink, fontWeight: '700' }}>Compare with the book</Text>
            <Text style={{ color: t.mute, marginBottom: 6 }}>{SOURCE}, printed page {cur.page}{cur.source_tag ? `, tag {${cur.source_tag}}` : ''}</Text>
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>{cur.issues.map((x) => <Chip key={x} kind="wa" label={LABEL[x] || x} />)}</View>
            <View style={{ gap: 10 }}>
              <Field label="English" value={en} onChangeText={setEn} />
              <Field label="Afaa Xonso (keep the original spelling)" value={xo} onChangeText={setXo} autoCapitalize="none" />
              <Field label="Amharic" value={am} onChangeText={setAm} />
              <Field label="Note (optional)" value={note} onChangeText={setNote} />
            </View>
          </Card>
          <View style={{ gap: 8, marginTop: 12 }}>
            <Btn label="This matches the book" onPress={() => save('CONFIRMED')} />
            <Btn ghost label="Save my correction" onPress={() => save('CORRECTED')} />
            <Btn ghost label="I can’t tell" onPress={() => save('UNCLEAR')} />
            <Btn ghost label="Skip for now" onPress={() => setSkip([...skip, cur.id])} />
          </View>
        </FadeIn>
      ) : <Card><Text style={{ color: t.ink }}>All flagged words are checked. Thank you!</Text></Card>}
      <Card>
        <Text style={{ color: t.mute, fontSize: 13 }}>Your checks are saved on this device. They stay “needs review” until a reviewer approves them, so nothing becomes verified by one person alone.</Text>
        <View style={{ gap: 8, marginTop: 8 }}>
          <Btn ghost label={`Send my reviews to the server (${s.reviews.filter((r) => !r.synced).length} unsent)`} onPress={sendAll} />
          <Btn ghost label="Export my reviews (JSON)" onPress={() => Share.share({ message: JSON.stringify(s.reviews, null, 1) })} />
        </View>
        {msg ? <Text style={{ color: t.mute, marginTop: 6 }}>{msg}</Text> : null}
      </Card>
    </Screen>
  );
}
