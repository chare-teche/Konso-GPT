import { Linking, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Screen, Card, Btn } from '../../src/ui';
import { FadeIn, SlowImage } from '../../src/anim';
import { useApp } from '../../src/store';

const URL = 'https://whc.unesco.org/en/list/1333';
const FACTS: [keyof typeof Ionicons.glyphMap, string, string][] = [
  ['layers-outline', 'Stone-walled terraces', 'Dry-stone terraces, in places up to about 5 metres high, hold soil and water for farming on the Konso hills.'],
  ['shield-outline', 'Walled towns and moras', 'Fortified settlements called paletas have communal cultural spaces called moras at their centre.'],
  ['ribbon-outline', 'Generation stones', 'Stones called daga-hela are raised to mark the handover of responsibility from one generation to the next.'],
  ['person-outline', 'Wooden statues', 'Carved wooden statues honour respected members of the community and heroic events.'],
  ['water-outline', 'Shared water reservoirs', 'Reservoirs called harda are built and looked after by the community, like the terraces.'],
];
export default function Culture() {
  const { t } = useApp();
  return (
    <Screen title="Konso Culture" icon="business" sub="Heritage of the Konso people">
      <Btn variant="outline" size="sm" icon="chevron-back" label="Back" onPress={() => router.back()} />
      <FadeIn>
        <View style={{ height: 190, borderRadius: 22, overflow: 'hidden', borderWidth: 1, borderColor: t.line }}>
          <SlowImage source={{ uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Konso_village_in_the_Cultural_Landscape_of_Konso.jpg?width=1400' }} resizeMode="cover" style={{ width: '100%', height: '100%' }} accessibilityLabel="Stone houses in a Konso village" />
          <LinearGradient colors={['rgba(7,13,31,0)', 'rgba(7,13,31,0.92)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 14 }}>
            <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>Konso Cultural Landscape</Text>
            <Text style={{ color: t.gold, fontSize: 12.5, fontWeight: '600' }}>UNESCO World Heritage Site · inscribed 2011</Text>
          </LinearGradient>
        </View>
      </FadeIn>
      <FadeIn>
        <View style={{ height: 176, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: t.line }}>
          <SlowImage source={{ uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Traditional_houses_in_a_Konso_village,_Ethiopia.jpg?width=1000' }} resizeMode="cover" style={{ width: '100%', height: '100%' }} accessibilityLabel="Traditional houses in a Konso village, Ethiopia" />
          <LinearGradient colors={['rgba(4,8,18,0)', 'rgba(4,8,18,0.88)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 12 }}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>Traditional Konso homes</Text>
            <Text style={{ color: '#E4C66E', fontSize: 11 }}>Wikimedia Commons · CC BY-SA 4.0</Text>
          </LinearGradient>
        </View>
      </FadeIn>
      <View style={{ flexDirection: 'row', gap: 9 }}>
        <View style={{ flex: 1, height: 132, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: t.line }}>
          <SlowImage source={{ uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Konso_Walled_Village,_Sth_Ethiopia_(52885119186).jpg?width=700' }} resizeMode="cover" style={{ width: '100%', height: '100%' }} accessibilityLabel="Konso walled village" />
        </View>
        <View style={{ flex: 1, height: 132, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: t.line }}>
          <SlowImage source={{ uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Konzo2.jpg?width=700' }} resizeMode="cover" style={{ width: '100%', height: '100%' }} accessibilityLabel="Agricultural terraces in Konso" />
        </View>
      </View>
      <Text style={{ color: t.mute, fontSize: 10.5 }}>Village and terrace photographs: Rod Waddington / MauritsV, Wikimedia Commons, CC BY-SA 2.0. See photo credits.</Text>
      <Card><Text style={{ color: t.ink, lineHeight: 21 }}>The Konso Cultural Landscape in the Konso highlands of Ethiopia is described by UNESCO as a living cultural tradition stretching back 21 generations, more than 400 years, in a dry and demanding environment.</Text></Card>
      {FACTS.map(([ic, title, text], i) => (
        <Card key={title} delay={i * 70} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={ic} size={21} color={t.accent} /></View>
          <View style={{ flex: 1 }}><Text style={{ color: t.ink, fontWeight: '700', fontSize: 15.5 }}>{title}</Text><Text style={{ color: t.mute, fontSize: 13.5, lineHeight: 19, marginTop: 2 }}>{text}</Text></View>
        </Card>
      ))}
      <Text style={{ color: t.mute, fontSize: 12 }}>Source: UNESCO World Heritage Centre, “Konso Cultural Landscape” (paraphrased). Photograph: JosepMGracia, Wikimedia Commons, CC BY-SA 4.0. Additional cultural photographs are credited in the app’s photo credits. The community is invited to review and extend this page.</Text>
      <Btn icon="open-outline" variant="secondary" label="Read more on UNESCO" onPress={() => Linking.openURL(URL)} />
    </Screen>
  );
}
