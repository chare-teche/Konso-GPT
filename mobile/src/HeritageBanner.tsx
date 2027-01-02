import React from 'react';
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SlowImageBackground } from './anim';

const KNSO_HERITAGE = { uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Konso_village_in_the_Cultural_Landscape_of_Konso.jpg?width=1400' };

export function HeritageBanner({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={{ height: 122, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: '#29496B', marginBottom: 4 }}>
      <SlowImageBackground source={KNSO_HERITAGE} resizeMode="cover" style={{ flex: 1 }}>
        <LinearGradient colors={['rgba(4,8,18,0.08)', 'rgba(4,8,18,0.9)']} style={{ flex: 1, justifyContent: 'flex-end', padding: 14 }}>
          <Text style={{ color: '#F5C84C', fontSize: 10, fontWeight: '800', letterSpacing: 1.6 }}>KONSO CULTURAL LANDSCAPE</Text>
          <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '800', marginTop: 3 }}>{title}</Text>
          <Text numberOfLines={1} style={{ color: '#E3ECF8', fontSize: 11, marginTop: 2 }}>{subtitle}</Text>
        </LinearGradient>
      </SlowImageBackground>
    </View>
  );
}
