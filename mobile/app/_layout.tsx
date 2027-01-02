import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider, useApp } from '../src/store';
import { Logo, go, SlowImageBackground } from '../src/anim';
import { Onboarding } from '../src/Onboarding';

function Splash({ onDone }: { onDone: () => void }) {
  const o = useRef(new Animated.Value(1)).current;
  const up = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    go(up, 1, { ms: 700, delay: 450 });
    const id = setTimeout(() => go(o, 0, { ms: 500 }, onDone), 2300);
    return () => clearTimeout(id);
  }, []);
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFillObject, { backgroundColor: '#05070D', opacity: o }]}>
      <View style={{ flex: 1, alignItems: 'center', paddingTop: 70 }}>
        <Logo size={150} />
        <Animated.View style={{ opacity: up, alignItems: 'center', marginTop: 12, transform: [{ translateY: up.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>
          <Text style={{ color: '#C9D4E2', fontSize: 38, fontWeight: '800', letterSpacing: -0.7 }}>Konso-GPT</Text>
          <Text style={{ color: '#F5C84C', marginTop: 4, fontSize: 16, fontWeight: '800', letterSpacing: 1.2 }}>AFAA XONSO • AI • CULTURE</Text>
          <Text style={{ color: '#C9D4E2', marginTop: 2, fontSize: 13 }}>Learn • Speak • Preserve</Text>
        </Animated.View>
      </View>
      <View style={{ height: '46%' }}>
        <SlowImageBackground source={{ uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Konso_village_in_the_Cultural_Landscape_of_Konso.jpg?width=1400' }} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
        <LinearGradient colors={['#05070D', 'rgba(5,7,13,0)', 'rgba(5,7,13,0.88)']} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFillObject} />
        <View style={{ position: 'absolute', bottom: 28, left: 0, right: 0, alignItems: 'center', gap: 8 }}>
          <ActivityIndicator color="#C9D4E2" size="large" />
          <Text style={{ color: '#F5F1E8', fontSize: 13 }}>Preserving language. Connecting generations.</Text>
        </View>
      </View>
    </Animated.View>
  );
}
function Inner() {
  const { t, s, ready, set } = useApp();
  const [splash, setSplash] = useState(true);
  return (<><StatusBar style={t.isDark ? 'light' : 'dark'} /><Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: t.bg } }}><Stack.Screen name="(tabs)" /><Stack.Screen name="auth" options={{ animation: 'slide_from_bottom' }} /></Stack>{ready && !s.onboarded && !splash ? <Onboarding onDone={(name) => set({ onboarded: true, name: name.trim() })} /> : null}{splash ? <Splash onDone={() => setSplash(false)} /> : null}</>);
}
export default function Root() { return (<Provider><Inner /></Provider>); }
