import { useRef, useState } from 'react';
import { View, Text, ScrollView, useWindowDimensions, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useApp } from './store';
import { Btn, Field } from './ui';
import { FadeIn, Logo, SlowImageBackground } from './anim';

const SLIDES: { items: [keyof typeof Ionicons.glyphMap, string][]; title: string; body: string }[] = [
  { title: 'Our Language, Our Heritage, Our Pride.', body: 'Search, translate and learn Afaa Xonso from the 2022 English–Afaa Xonso–Amharic School Dictionary.', items: [['book', 'Learn the Konso language'], ['chatbubbles', 'Translate and chat with the dictionary'], ['business', 'Explore our culture']] },
  { title: 'Every answer shows its source', body: 'Words come with their dictionary page. Labels tell you what has been reviewed and what has not. Nothing is invented.', items: [['shield-checkmark', 'Dictionary page on every word'], ['eye', 'Clear review labels'], ['help-buoy', 'Honest when something is missing']] },
  { title: 'Help preserve it', body: 'Check words against the book, suggest corrections and, with your consent, record how words are pronounced.', items: [['people', 'Community suggestions'], ['mic', 'Consented recordings'], ['trophy', 'Streaks and badges']] },
];
export function Onboarding({ onDone }: { onDone: (name: string) => void }) {
  const { t } = useApp(); const { width } = useWindowDimensions();
  const [i, setI] = useState(0); const [name, setName] = useState(''); const sc = useRef<ScrollView>(null);
  const last = i === SLIDES.length - 1;
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setI(Math.round(e.nativeEvent.contentOffset.x / width));
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: t.bg }}>
      <View style={{ height: 250 }}>
        <SlowImageBackground source={{ uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Konso_village_in_the_Cultural_Landscape_of_Konso.jpg?width=1400' }} resizeMode="cover" style={{ width: '100%', height: '100%' }} accessibilityLabel="Documentary photograph of traditional houses in a Konso village" />
        <LinearGradient colors={['rgba(7,13,31,0.25)', 'rgba(7,13,31,0.05)', t.bg]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <SafeAreaView edges={['top']} style={{ position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center', paddingTop: 10 }}>
          <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: t.hero, borderWidth: 1.5, borderColor: t.gold, alignItems: 'center', justifyContent: 'center' }}><Logo size={56} /></View>
        </SafeAreaView>
      </View>
      <View style={{ paddingHorizontal: 22, marginTop: -26 }}>
        <Text style={{ color: t.mute }}>Welcome to</Text>
        <Text style={{ color: t.ink, fontSize: 34, fontWeight: '700' }}>Konso<Text style={{ color: t.gold }}>-GPT</Text></Text>
      </View>
      <ScrollView ref={sc} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onScroll} style={{ flex: 1 }}>
        {SLIDES.map((sl, k) => (
          <View key={k} style={{ width, paddingHorizontal: 22, paddingTop: 8, gap: 10 }}>
            <Text accessibilityRole="header" style={{ color: t.ink, fontSize: 20, fontWeight: '700' }}>{sl.title}</Text>
            <Text style={{ color: t.mute, fontSize: 15, lineHeight: 21 }}>{sl.body}</Text>
            {sl.items.map(([ic, l]) => (
              <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: 14, padding: 10 }}>
                <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={ic} size={18} color={t.accent} /></View>
                <Text style={{ color: t.ink, fontWeight: '600', flex: 1 }}>{l}</Text>
              </View>
            ))}
            {k === SLIDES.length - 1 ? <FadeIn><Field label="What should we call you? (optional)" value={name} onChangeText={setName} autoCapitalize="words" /></FadeIn> : null}
          </View>
        ))}
      </ScrollView>
      <SafeAreaView edges={['bottom']} style={{ paddingHorizontal: 22, paddingBottom: 10, gap: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>{SLIDES.map((_, k) => <View key={k} style={{ width: k === i ? 24 : 8, height: 8, borderRadius: 4, backgroundColor: k === i ? t.accent : t.line }} />)}</View>
        <Btn icon={last ? 'checkmark' : 'arrow-forward'} label={last ? 'Get Started' : 'Next'} onPress={() => (last ? onDone(name) : sc.current?.scrollTo({ x: width * (i + 1), animated: true }))} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {!last ? <View style={{ flex: 1 }}><Btn variant="outline" label="Skip" onPress={() => onDone(name)} /></View> : null}
          <View style={{ flex: 1 }}><Btn variant="secondary" icon="person-outline" label="I have an account" onPress={() => { onDone(name); router.push('/auth' as never); }} /></View>
        </View>
      </SafeAreaView>
    </View>
  );
}
