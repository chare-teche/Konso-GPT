import { useRef, useState } from 'react';
import { View, Text, ScrollView, useWindowDimensions, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from './store';
import { Btn, Field } from './ui';
import { FadeIn, Logo } from './anim';

const SLIDES: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string }[] = [
  { icon: 'book', title: 'Our Language, Our Heritage, Our Pride.', body: 'Search, translate and learn Afaa Xonso from the 2022 English–Afaa Xonso–Amharic School Dictionary.' },
  { icon: 'shield-checkmark', title: 'Every answer shows its source', body: 'Words come with their dictionary page. Labels tell you what has been reviewed and what has not. Nothing is invented.' },
  { icon: 'people', title: 'Help preserve it', body: 'Check words against the book, suggest corrections and, with your consent, record how words are pronounced.' },
];
export function Onboarding({ onDone }: { onDone: (name: string) => void }) {
  const { t } = useApp(); const { width } = useWindowDimensions();
  const [i, setI] = useState(0); const [name, setName] = useState(''); const sc = useRef<ScrollView>(null);
  const last = i === SLIDES.length - 1;
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setI(Math.round(e.nativeEvent.contentOffset.x / width));
  return (
    <SafeAreaView style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: t.bg }}>
      <View style={{ alignItems: 'center', paddingTop: 24 }}><Logo size={84} /><Text style={{ color: t.ink, fontSize: 26, fontWeight: '700', marginTop: 8 }}>Konso<Text style={{ color: t.gold }}>-GPT</Text></Text><Text style={{ color: t.gold, marginTop: 2 }}>Learn • Speak • Preserve</Text></View>
      <ScrollView ref={sc} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onScroll} style={{ flex: 1 }}>
        {SLIDES.map((sl, k) => (
          <View key={k} style={{ width, padding: 28, justifyContent: 'center', gap: 14 }}>
            <View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={sl.icon} size={32} color={t.accent} /></View>
            <Text accessibilityRole="header" style={{ color: t.ink, fontSize: 26, fontWeight: '700' }}>{sl.title}</Text>
            <Text style={{ color: t.mute, fontSize: 16, lineHeight: 23 }}>{sl.body}</Text>
            {k === SLIDES.length - 1 ? <FadeIn><Field label="What should we call you? (optional)" value={name} onChangeText={setName} autoCapitalize="words" /></FadeIn> : null}
          </View>
        ))}
      </ScrollView>
      <View style={{ padding: 20, gap: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>{SLIDES.map((_, k) => <View key={k} style={{ width: k === i ? 24 : 8, height: 8, borderRadius: 4, backgroundColor: k === i ? t.accent : t.line }} />)}</View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {!last ? <View style={{ flex: 1 }}><Btn variant="outline" label="Skip" onPress={() => onDone(name)} /></View> : null}
          <View style={{ flex: 1 }}><Btn icon={last ? 'checkmark' : 'arrow-forward'} label={last ? 'Get started' : 'Next'} onPress={() => (last ? onDone(name) : sc.current?.scrollTo({ x: width * (i + 1), animated: true }))} /></View>
        </View>
      </View>
    </SafeAreaView>
  );
}
