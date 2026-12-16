import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider, useApp } from '../src/store';
import { Logo } from '../src/anim';
import { Onboarding } from '../src/Onboarding';

function Splash({ onDone }: { onDone: () => void }) {
  const o = useRef(new Animated.Value(1)).current;
  const up = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(up, { toValue: 1, duration: 700, delay: 500, useNativeDriver: true }).start();
    const id = setTimeout(() => Animated.timing(o, { toValue: 0, duration: 500, useNativeDriver: true }).start(onDone), 1800);
    return () => clearTimeout(id);
  }, []);
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFillObject, { backgroundColor: '#0A1020', alignItems: 'center', justifyContent: 'center', opacity: o }]}>
      <Logo size={132} />
      <Animated.View style={{ opacity: up, alignItems: 'center', marginTop: 20, transform: [{ translateY: up.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>
        <Text style={{ color: '#F6EFE6', fontSize: 32, fontWeight: '700' }}>Konso-GPT</Text>
        <Text style={{ color: '#F6C453', marginTop: 4 }}>Learn • Speak • Preserve</Text>
        <Text style={{ color: '#F6C453', marginTop: 18, fontSize: 13 }}>by Chare Tech</Text>
      </Animated.View>
    </Animated.View>
  );
}
function Inner() {
  const { t, s, ready, set } = useApp();
  const [splash, setSplash] = useState(true);
  return (<><StatusBar style={t.isDark ? 'light' : 'dark'} /><Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: t.bg } }} />{ready && !s.onboarded && !splash ? <Onboarding onDone={(name) => set({ onboarded: true, name: name.trim() })} /> : null}{splash ? <Splash onDone={() => setSplash(false)} /> : null}</>);
}
export default function Root() { return (<Provider><Inner /></Provider>); }
