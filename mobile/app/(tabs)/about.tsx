import { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Btn, Field, SectionLabel } from '../../src/ui';
import { Logo } from '../../src/anim';
import { useApp } from '../../src/store';

const WORKS = ['Offline dictionary of 3,411 entries with page references', 'Search and translation between English, Afaa Xonso and Amharic (dictionary lookups only)', 'AI chat that answers from the dictionary and says when it cannot', 'Draft lessons, flashcards, quizzes, streaks, points and badges', 'Favourites, history, review of flagged words, community suggestions', 'Culture page (sourced from UNESCO), consented voice recording with live waveform, accounts and an admin panel on your own server'];
const SOON = ['Text-to-speech and voice input for Afaa Xonso (needs native-speaker recordings first)', 'Pronunciation scoring', 'More culture content (needs community review and sources)', 'Daily word notifications, cloud sync, downloadable lesson packs', 'Premium plans and payments', 'Verified Faasha, Tuuro and Xolme data'];
export default function About() {
  const { t, update } = useApp();
  const [msg, setMsg] = useState(''); const [sent, setSent] = useState(false);
  const List = ({ items, icon, color }: { items: string[]; icon: keyof typeof Ionicons.glyphMap; color: string }) => <View style={{ gap: 8 }}>{items.map((x) => <View key={x} style={{ flexDirection: 'row', gap: 10 }}><Ionicons name={icon} size={18} color={color} /><Text style={{ color: t.ink, flex: 1 }}>{x}</Text></View>)}</View>;
  return (
    <Screen title="About and support">
      <Btn variant="outline" size="sm" icon="chevron-back" label="Back" onPress={() => router.back()} />
      <Card style={{ alignItems: 'center', gap: 6 }}>
        <Logo size={96} />
        <Text style={{ color: t.ink, fontSize: 28, fontWeight: '700' }}>Konso<Text style={{ color: t.gold }}>-GPT</Text></Text>
        <Text style={{ color: t.gold, fontWeight: '600' }}>Learn • Speak • Preserve</Text>
        <Text style={{ color: t.mute, textAlign: 'center' }}>Our Language, Our Heritage, Our Pride.</Text>
        <Text style={{ color: t.mute, fontSize: 12 }}>Version 0.6.0 · by Chare Tech</Text>
      </Card>
      <Card><Text style={{ color: t.ink, fontWeight: '700', marginBottom: 6 }}>Mission</Text><Text style={{ color: t.mute }}>Preserve, teach, understand, document and promote Afaa Xonso through technology, with the Konso community. Accuracy and sources come before speed.</Text></Card>
      <SectionLabel c="Works today" /><Card><List items={WORKS} icon="checkmark-circle" color={t.ok} /></Card>
      <SectionLabel c="Not built yet" /><Card><List items={SOON} icon="time-outline" color={t.wa} /></Card>
      <SectionLabel c="Data source" /><Card><Text style={{ color: t.mute }}>English – Afaa Xonso – Amharic School Dictionary (2022), Borale Matewos; editors Haileyesus Karshaba and Gezahagn Germo. Entries were extracted automatically and are marked not yet reviewed until people check them.</Text></Card>
      <SectionLabel c="Send feedback" />
      <Field label="Tell us what to fix or add" value={msg} onChangeText={(v) => { setMsg(v); setSent(false); }} multiline />
      <Btn icon={sent ? 'checkmark' : 'send'} disabled={!msg.trim()} label={sent ? 'Added to your queue' : 'Send feedback'} onPress={() => { update((o) => ({ queue: [...o.queue, { id: String(Date.now()), kind: 'correction', english: '', xonso: '', amharic: '', dialect: o.dialect, note: `App feedback: ${msg.trim()}`, at: new Date().toISOString() }] })); setMsg(''); setSent(true); }} />
      <Text style={{ color: t.mute, fontSize: 12 }}>Feedback is kept in your community queue and sent to the server when you are signed in (Settings).</Text>
    </Screen>
  );
}
