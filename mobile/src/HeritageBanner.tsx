import React from 'react';
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SlowImageBackground } from './anim';

type Scene = 'village' | 'homes' | 'walled' | 'terraces';
const SCENES: Record<Scene, { source: string; label: string; alt: string }> = {
  village: {
    source: 'https://commons.wikimedia.org/wiki/Special:FilePath/Konso_village_in_the_Cultural_Landscape_of_Konso.jpg?width=1400',
    label: 'KONSO CULTURAL LANDSCAPE',
    alt: 'Documentary photograph of a traditional Konso village',
  },
  homes: {
    source: 'https://commons.wikimedia.org/wiki/Special:FilePath/Traditional_houses_in_a_Konso_village,_Ethiopia.jpg?width=1200',
    label: 'TRADITIONAL KONSO HOMES',
    alt: 'Documentary photograph of traditional houses in Konso',
  },
  walled: {
    source: 'https://commons.wikimedia.org/wiki/Special:FilePath/Konso_Walled_Village,_Sth_Ethiopia_(52885119186).jpg?width=1200',
    label: 'WALLED SETTLEMENTS',
    alt: 'Documentary photograph of a walled Konso settlement',
  },
  terraces: {
    source: 'https://commons.wikimedia.org/wiki/Special:FilePath/Konzo2.jpg?width=1200',
    label: 'KONSO TERRACES',
    alt: 'Documentary photograph of agricultural terraces in Konso',
  },
};

export function HeritageBanner({ title, subtitle, scene = 'village' }: { title: string; subtitle: string; scene?: Scene }) {
  const photo = SCENES[scene];
  return (
    <View accessibilityLabel={photo.alt} style={{ height: 122, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: '#29496B', marginBottom: 4 }}>
      <SlowImageBackground source={{ uri: photo.source }} resizeMode="cover" style={{ flex: 1 }}>
        <LinearGradient colors={['rgba(4,8,18,0.08)', 'rgba(4,8,18,0.9)']} style={{ flex: 1, justifyContent: 'flex-end', padding: 14 }}>
          <Text style={{ color: '#F5C84C', fontSize: 10, fontWeight: '800', letterSpacing: 1.6 }}>{photo.label}</Text>
          <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '800', marginTop: 3 }}>{title}</Text>
          <Text numberOfLines={1} style={{ color: '#E3ECF8', fontSize: 11, marginTop: 2 }}>{subtitle}</Text>
        </LinearGradient>
      </SlowImageBackground>
    </View>
  );
}
