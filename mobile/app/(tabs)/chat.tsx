import { useRef, useState } from 'react';
import { Text, View, ScrollView, Share, KeyboardAvoidingView, Platform, TextInput, Alert, Image } from 'react-native';
import { Screen, Chip, ChipRow, Btn, IconBtn, CopyBtn, BotAvatar, soon, LISTEN_WHY } from '../../src/ui';
import { FadeIn, Dots, Skeleton } from '../../src/anim';
import { useApp, ChatMsg } from '../../src/store';
import { reply, SOURCE } from '../../src/dictionary';
import { api } from '../../src/api';

const WELCOME: ChatMsg = { me: false, text: 'I’m here to help you learn Afaa Xonso! Ask me about a word in English, Afaa Xonso or Amharic. I answer only from the dictionary and tell you when I cannot find something.' };
const QUICK = ['Hello', 'Thank you', 'Good morning'];
export default function Chat() {
  const { t, s, set, update, touch } = useApp();
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);\n  const [imageMode, setImageMode] = useState(false);
  const sc = useRef<ScrollView>(null);
  const toEnd = () => setTimeout(() => sc.current?.scrollToEnd({ animated: true }), 60);
  async function answerFor(text: string): Promise<ChatMsg> {
    let note: string | undefined;
    if (s.apiUrl) {
      try {
        const j = await api(s.apiUrl, '/chat', { method: 'POST', body: JSON.stringify({ message: text, dialect: s.dialect }) });
        return { me: false, text: j.answer, found: j.status !== 'NO_MATCH', explanation: j.explanation };
      } catch { note = 'Server not reachable. Answered from the offline dictionary.'; }
    }
    const r = reply(text);
    return { me: false, text: r.text, found: r.found, pages: r.sources.map((x) => x.g), note };
  }
  async function send(raw?: string) {
    const text = (raw ?? q).trim(); if (!text || busy) return;
    setQ(''); touch(); setBusy(true); update((o) => ({ chat: [...o.chat, { me: true, text }] })); toEnd();
    if (imageMode) {
      try {
        const j = await api(s.apiUrl, '/images/generate', { method: 'POST', body: JSON.stringify({ prompt: text, size: '1024x1024' }) });
        setBusy(false); setImageMode(false);
        update((o) => ({ chat: [...o.chat, { me: false, text: 'Image created from your prompt.', imageUrl: j.image_url, found: true }] }));
      } catch (e) {
        setBusy(false);
        Alert.alert('Image generation unavailable', e instanceof Error ? e.message : 'Check image-provider setup on the server.');
      }
      toEnd(); return;
    }
    const m = await answerFor(text);
    setBusy(false); update((o) => ({ chat: [...o.chat, m] })); toEnd();
  }
  async function regenerate() {
    let idx = -1; s.chat.forEach((m, k) => { if (!m.me) idx = k; });
    if (idx < 1 || busy) return;
    const user = s.chat[idx - 1]; setBusy(true);
    update((o) => ({ chat: o.chat.slice(0, idx) })); toEnd();
    const m = await answerFor(user.text);
    setBusy(false); update((o) => ({ chat: [...o.chat, m] })); toEnd();
  }
  const setFb = (k: number, fb: 'up' | 'down') => update((o) => ({ chat: o.chat.map((m, i) => (i === k ? { ...m, fb: m.fb === fb ? undefined : fb } : m)) }));
  function report(k: number) {
    const m = s.chat[k]; const asked = s.chat[k - 1]?.text || '';
    update((o) => ({ queue: [...o.queue, { id: String(Date.now()), kind: 'correction', english: asked, xonso: '', amharic: '', dialect: o.dialect, note: `Reported chat answer: ${m.text}`, at: new Date().toISOString() }] }));
    Alert.alert('Thank you', 'The answer was added to your community queue for review.');
  }
  function ask(text: string) {
    update((o) => ({ queue: [...o.queue, { id: String(Date.now()), kind: 'word', english: text, xonso: '', amharic: '', dialect: o.dialect, note: 'Requested from chat: no dictionary match', at: new Date().toISOString() }], chat: [...o.chat, { me: false, text: 'Added to your community queue for native-speaker review.' }] })); toEnd();
  }
  const clear = () => Alert.alert('Clear conversation?', 'This removes the chat history on this device.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Clear', style: 'destructive', onPress: () => set({ chat: [] }) }]);
  let lastAi = -1; s.chat.forEach((m, k) => { if (!m.me && m.found !== undefined) lastAi = k; });
  const all = [WELCOME, ...s.chat];
  return (
    <Screen title="AI Chat" sub="Answers always show their source" icon="hardware-chip" scroll={false} right={s.chat.length ? <IconBtn icon="trash-outline" label="Clear conversation" variant="tonal" onPress={clear} /> : undefined}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={sc} style={{ flex: 1 }} contentContainerStyle={{ gap: 14, paddingBottom: 12 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" onContentSizeChange={() => sc.current?.scrollToEnd({ animated: false })}>
          {all.map((m, ai) => {
            const k = ai - 1;
            return (
              <FadeIn key={ai} y={10}>
                {m.me ? (
                  <View style={{ alignSelf: 'flex-end', maxWidth: '82%', backgroundColor: '#2563EB', borderRadius: 20, borderBottomRightRadius: 6, paddingHorizontal: 16, paddingVertical: 11 }}><Text selectable style={{ color: '#fff', fontSize: 16 }}>{m.text}</Text></View>
                ) : (
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start', maxWidth: '96%' }}>
                    <BotAvatar />
                    <View style={{ flexShrink: 1, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: 18, borderTopLeftRadius: 6, padding: 14, gap: 8 }}>
                      <Text selectable style={{ color: t.ink, fontSize: 16 * s.scale }}>{m.text}</Text>
                      {m.imageUrl ? <Image source={{ uri: m.imageUrl }} resizeMode="cover" style={{ width: 248, height: 248, borderRadius: 16, backgroundColor: t.card2 }} /> : null}
                      {m.found !== undefined ? (<>
                        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}><Chip kind={m.found ? 'wa' : 'ai'} label={m.found ? 'Dictionary · not yet reviewed' : 'Needs confirmation'} /></View>
                        {m.explanation ? <View style={{ gap: 4, backgroundColor: t.card2, borderRadius: 12, padding: 10 }}><Chip kind="ai" label="AI explanation (not verified)" /><Text selectable style={{ color: t.ink }}>{m.explanation}</Text></View> : null}
                        {m.pages?.length ? <Text style={{ color: t.mute, fontSize: 12 }}>{SOURCE}, p. {m.pages.join(', ')}</Text> : null}
                        {m.note ? <Text style={{ color: t.wa, fontSize: 12 }}>{m.note}</Text> : null}
                        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                          <CopyBtn text={m.text} />
                          <Btn size="sm" variant="outline" icon="volume-high-outline" label="Listen" onPress={() => soon('Listening', LISTEN_WHY)} />
                          {k === lastAi ? <Btn size="sm" variant="outline" icon="refresh" label="Regenerate" disabled={busy} onPress={regenerate} /> : null}
                          <Btn size="sm" variant="outline" icon="share-outline" label="Share" onPress={() => Share.share({ message: m.text })} />
                          {!m.found ? <Btn size="sm" variant="secondary" icon="people-outline" label="Ask the community" onPress={() => ask(s.chat[k - 1]?.text || '')} /> : null}
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                          <IconBtn icon={m.fb === 'up' ? 'thumbs-up' : 'thumbs-up-outline'} label="Helpful" variant={m.fb === 'up' ? 'tonal' : 'plain'} onPress={() => setFb(k, 'up')} />
                          <IconBtn icon={m.fb === 'down' ? 'thumbs-down' : 'thumbs-down-outline'} label="Not helpful" variant={m.fb === 'down' ? 'tonal' : 'plain'} onPress={() => setFb(k, 'down')} />
                          {m.fb === 'down' ? <Btn size="sm" variant="secondary" icon="flag-outline" label="Report to reviewers" onPress={() => report(k)} /> : null}
                        </View>
                      </>) : null}
                    </View>
                  </View>
                )}
              </FadeIn>
            );
          })}
          {busy ? <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><BotAvatar /><View style={{ backgroundColor: t.card, borderRadius: 18, borderWidth: 1, borderColor: t.line, padding: 12, gap: 8, width: 190 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Dots color={t.blue} /><Text style={{ color: t.mute }}>Thinking...</Text></View>{s.apiUrl ? <><Skeleton color={t.line} /><Skeleton color={t.line} width="70%" /></> : null}</View></View> : null}
        </ScrollView>
        <View style={{ marginBottom: 8 }}><ChipRow>{QUICK.map((w) => <Chip key={w} label={w} onPress={() => send(w)} />)}</ChipRow></View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, backgroundColor: t.card2, borderRadius: 28, borderWidth: 1, borderColor: imageMode ? t.blue : t.accent, paddingLeft: 10, paddingRight: 6, paddingVertical: 6 }}>
          <IconBtn icon="image-outline" label={imageMode ? "Exit image creation" : "Create an image"} variant={imageMode ? "filled" : "tonal"} onPress={() => setImageMode((v) => !v)} />
          <TextInput value={q} onChangeText={setQ} placeholder={imageMode ? "Describe the image to create..." : "Type your message..."} placeholderTextColor={t.mute} accessibilityLabel="Message" selectionColor={t.accent}
            multiline autoCapitalize="none" style={{ flex: 1, color: t.ink, fontSize: 16, maxHeight: 112, paddingVertical: 8 }} />
          <IconBtn icon="send" label="Send message" variant="filled" disabled={!q.trim()} loading={busy} onPress={() => send()} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
