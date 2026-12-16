import { useRef, useState } from 'react';
import { Text, View, ScrollView, Share, KeyboardAvoidingView, Platform } from 'react-native';
import { Screen, Card, Chip, Field, Btn } from '../../src/ui';
import { useApp } from '../../src/store';
import { FadeIn, Dots } from '../../src/anim';
import { reply, Reply, SOURCE, STATUS_LABEL } from '../../src/dictionary';

type Msg = { me: boolean; text: string; r?: Reply };
export default function Chat() {
  const { t, s, set } = useApp();
  const [msgs, setMsgs] = useState<Msg[]>([{ me: false, text: 'Ask me about a word in English, Afaa Xonso or Amharic. I answer only from the dictionary and tell you when I cannot find something.' }]);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const sc = useRef<ScrollView>(null);
  async function send() {
    const text = q.trim(); if (!text) return;
    setQ(''); setBusy(true); setMsgs((m) => [...m, { me: true, text }]);
    let r: Reply | null = null;
    if (s.apiUrl) {
      try {
        const res = await fetch(`${s.apiUrl.replace(/\/$/, '')}/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: text, dialect: s.dialect }) });
        const j = await res.json();
        r = { found: j.status !== 'NO_MATCH', text: j.answer, sources: [], explanation: j.explanation };
      } catch { /* fall back to the offline dictionary */ }
    }
    r = r || reply(text);
    setBusy(false); setMsgs((m) => [...m, { me: false, text: r!.text, r: r! }]);
    setTimeout(() => sc.current?.scrollToEnd({ animated: true }), 50);
  }
  function submit(text: string) {
    set({ queue: [...s.queue, { id: String(Date.now()), kind: 'word', english: text, xonso: '', amharic: '', dialect: s.dialect, note: 'Requested from chat: no dictionary match', at: new Date().toISOString() }] });
    setMsgs((m) => [...m, { me: false, text: 'Added to your community queue for native-speaker review.' }]);
  }
  return (
    <Screen title="AI Chat" sub="Answers show their source" scroll={false}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={sc} style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingBottom: 12 }}>
          {msgs.map((m, i) => <FadeIn key={i} y={10} style={{ alignItems: m.me ? 'flex-end' : 'flex-start' }}>{m.me ? (
            <View style={{ maxWidth: '82%', backgroundColor: t.accent, borderRadius: 16, padding: 12 }}><Text style={{ color: t.onAccent }}>{m.text}</Text></View>
          ) : (
            <Card style={{ maxWidth: '94%' }}>
              <Text style={{ color: t.ink, fontSize: 16 * s.scale }}>{m.text}</Text>
              {m.r ? (
                <View style={{ marginTop: 8, gap: 6 }}>
                  <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                    <Chip kind={m.r.found ? 'wa' : 'ai'} label={m.r.found ? STATUS_LABEL : 'Needs confirmation'} />
                  </View>
                  {m.r.explanation ? <View style={{ gap: 4 }}><Chip kind="ai" label="AI explanation (not verified)" /><Text style={{ color: t.ink }}>{m.r.explanation}</Text></View> : null}
                  {m.r.sources.length ? <Text style={{ color: t.mute, fontSize: 12 }}>{SOURCE}, p. {m.r.sources.map((x) => x.g).join(', ')}</Text> : null}
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {!m.r.found ? <Btn label="Ask the community" onPress={() => submit(msgs[i - 1]?.text || '')} /> : null}
                    <Btn ghost label="Share" onPress={() => Share.share({ message: m.text })} />
                  </View>
                </View>
              ) : null}
            </Card>
          )}</FadeIn>)}
          {busy ? <Dots color={t.mute} /> : null}
        </ScrollView>
        <Field placeholder="Ask in any language" value={q} onChangeText={setQ} onSubmitEditing={send} returnKeyType="send" autoCapitalize="none" />
        <View style={{ height: 8 }} /><Btn label="Send" onPress={send} />
      </KeyboardAvoidingView>
    </Screen>
  );
}
