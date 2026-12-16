import { useRef, useState } from 'react';
import { Text, View, ScrollView, Share, KeyboardAvoidingView, Platform, TextInput } from 'react-native';
import { Screen, Card, Chip, ChipRow, Btn, IconBtn, CopyBtn } from '../../src/ui';
import { FadeIn, Dots } from '../../src/anim';
import { useApp } from '../../src/store';
import { reply, Reply, SOURCE } from '../../src/dictionary';
import { api } from '../../src/api';

type Msg = { me: boolean; text: string; r?: Reply; note?: string };
const SUGGEST = ['cow', 'water', 'mother', 'crocodile'];
export default function Chat() {
  const { t, s, set } = useApp();
  const [msgs, setMsgs] = useState<Msg[]>([{ me: false, text: 'Ask me about a word in English, Afaa Xonso or Amharic. I answer only from the dictionary and tell you when I cannot find something.' }]);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const sc = useRef<ScrollView>(null);
  const toEnd = () => setTimeout(() => sc.current?.scrollToEnd({ animated: true }), 60);
  async function send(raw?: string) {
    const text = (raw ?? q).trim(); if (!text || busy) return;
    setQ(''); setBusy(true); setMsgs((m) => [...m, { me: true, text }]); toEnd();
    let r: Reply | null = null; let note: string | undefined;
    if (s.apiUrl) {
      try {
        const j = await api(s.apiUrl, '/chat', { method: 'POST', body: JSON.stringify({ message: text, dialect: s.dialect }) });
        r = { found: j.status !== 'NO_MATCH', text: j.answer, sources: [], explanation: j.explanation };
      } catch { note = 'Server not reachable. Answered from the offline dictionary.'; }
    }
    r = r || reply(text);
    setBusy(false); setMsgs((m) => [...m, { me: false, text: r!.text, r: r!, note }]); toEnd();
  }
  function submit(text: string) {
    set({ queue: [...s.queue, { id: String(Date.now()), kind: 'word', english: text, xonso: '', amharic: '', dialect: s.dialect, note: 'Requested from chat: no dictionary match', at: new Date().toISOString() }] });
    setMsgs((m) => [...m, { me: false, text: 'Added to your community queue for native-speaker review.' }]); toEnd();
  }
  return (
    <Screen title="AI Chat" sub="Answers always show their source" scroll={false}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={sc} style={{ flex: 1 }} contentContainerStyle={{ gap: 12, paddingBottom: 12 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
          {msgs.map((m, i) => (
            <FadeIn key={i} y={10} style={{ alignItems: m.me ? 'flex-end' : 'flex-start' }}>
              {m.me ? (
                <View style={{ maxWidth: '82%', backgroundColor: t.accent, borderRadius: 20, borderBottomRightRadius: 6, paddingHorizontal: 16, paddingVertical: 11 }}>
                  <Text selectable style={{ color: t.onAccent, fontSize: 16 }}>{m.text}</Text>
                </View>
              ) : (
                <View style={{ maxWidth: '94%', backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderLeftWidth: 3, borderLeftColor: t.accent, borderRadius: 18, borderBottomLeftRadius: 6, padding: 14, gap: 8 }}>
                  <Text selectable style={{ color: t.ink, fontSize: 16 * s.scale }}>{m.text}</Text>
                  {m.r ? (<>
                    <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}><Chip kind={m.r.found ? 'wa' : 'ai'} label={m.r.found ? 'Dictionary · not yet reviewed' : 'Needs confirmation'} /></View>
                    {m.r.explanation ? <View style={{ gap: 4, backgroundColor: t.card2, borderRadius: 12, padding: 10 }}><Chip kind="ai" label="AI explanation (not verified)" /><Text selectable style={{ color: t.ink }}>{m.r.explanation}</Text></View> : null}
                    {m.r.sources.length ? <Text style={{ color: t.mute, fontSize: 12 }}>{SOURCE}, p. {m.r.sources.map((x) => x.g).join(', ')}</Text> : null}
                    {m.note ? <Text style={{ color: t.wa, fontSize: 12 }}>{m.note}</Text> : null}
                    <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                      <CopyBtn text={m.text} />
                      <Btn size="sm" variant="outline" icon="share-outline" label="Share" onPress={() => Share.share({ message: m.text })} />
                      {!m.r.found ? <Btn size="sm" variant="secondary" icon="people-outline" label="Ask the community" onPress={() => submit(msgs[i - 1]?.text || '')} /> : null}
                    </View>
                  </>) : null}
                </View>
              )}
            </FadeIn>
          ))}
          {busy ? <View style={{ alignSelf: 'flex-start', backgroundColor: t.card, borderRadius: 18, borderWidth: 1, borderColor: t.line, paddingHorizontal: 12 }}><Dots color={t.accent} /></View> : null}
        </ScrollView>
        {msgs.length < 3 ? <View style={{ marginBottom: 8 }}><ChipRow>{SUGGEST.map((w) => <Chip key={w} icon="sparkles-outline" label={w} onPress={() => send(w)} />)}</ChipRow></View> : null}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, backgroundColor: t.card2, borderRadius: 28, borderWidth: 1, borderColor: t.line, paddingLeft: 16, paddingRight: 6, paddingVertical: 6 }}>
          <TextInput value={q} onChangeText={setQ} placeholder="Ask in any language" placeholderTextColor={t.mute} accessibilityLabel="Message" selectionColor={t.accent}
            multiline autoCapitalize="none" style={{ flex: 1, color: t.ink, fontSize: 16, maxHeight: 112, paddingVertical: 8 }} />
          <IconBtn icon="arrow-up" label="Send message" variant="filled" disabled={!q.trim()} loading={busy} onPress={() => send()} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
