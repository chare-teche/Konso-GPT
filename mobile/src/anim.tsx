import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, PressableProps, View, ViewStyle, StyleProp } from 'react-native';

export function FadeIn({ children, delay = 0, y = 14, style }: { children: React.ReactNode; delay?: number; y?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 420, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }, []);
  return <Animated.View style={[{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) }] }, style]}>{children}</Animated.View>;
}
export function Press({ children, style, outer, ...rest }: Omit<PressableProps, 'style' | 'children'> & { children: React.ReactNode; style?: StyleProp<ViewStyle>; outer?: StyleProp<ViewStyle> }) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (n: number) => Animated.spring(s, { toValue: n, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  return (
    <Pressable {...rest} onPressIn={() => to(0.95)} onPressOut={() => to(1)} style={outer}>
      <Animated.View style={[{ transform: [{ scale: s }] }, style]}>{children}</Animated.View>
    </Pressable>
  );
}
export function Pulse({ children, active }: { children: React.ReactNode; active: boolean }) {
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!active) { v.setValue(1); return; }
    const l = Animated.loop(Animated.sequence([Animated.timing(v, { toValue: 1.15, duration: 600, useNativeDriver: true }), Animated.timing(v, { toValue: 1, duration: 600, useNativeDriver: true })]));
    l.start(); return () => l.stop();
  }, [active]);
  return <Animated.View style={{ transform: [{ scale: v }] }}>{children}</Animated.View>;
}
export function useShake() {
  const v = useRef(new Animated.Value(0)).current;
  const run = () => Animated.sequence([-10, 10, -8, 8, 0].map((x) => Animated.timing(v, { toValue: x, duration: 60, useNativeDriver: true }))).start();
  return { style: { transform: [{ translateX: v }] }, run };
}
export function usePop() {
  const v = useRef(new Animated.Value(1)).current;
  const run = () => Animated.sequence([Animated.timing(v, { toValue: 1.12, duration: 120, useNativeDriver: true }), Animated.spring(v, { toValue: 1, useNativeDriver: true })]).start();
  return { style: { transform: [{ scale: v }] }, run };
}
export function Dots({ color }: { color: string }) {
  const vs = useRef([0, 1, 2].map(() => new Animated.Value(0.3))).current;
  useEffect(() => {
    const ls = vs.map((v, i) => Animated.loop(Animated.sequence([Animated.delay(i * 150), Animated.timing(v, { toValue: 1, duration: 350, useNativeDriver: true }), Animated.timing(v, { toValue: 0.3, duration: 350, useNativeDriver: true })])));
    ls.forEach((l) => l.start()); return () => ls.forEach((l) => l.stop());
  }, []);
  return <View style={{ flexDirection: 'row', gap: 6, padding: 6 }}>{vs.map((v, i) => <Animated.View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color, opacity: v }} />)}</View>;
}
export function Bar({ value, color, track }: { value: number; color: string; track: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: value, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, [value]);
  return <View style={{ height: 8, borderRadius: 4, backgroundColor: track, overflow: 'hidden' }}><Animated.View style={{ height: 8, backgroundColor: color, width: v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} /></View>;
}
export function Logo({ size = 56, light = false }: { size?: number; light?: boolean }) {
  const vs = useRef([0, 1, 2, 3].map(() => new Animated.Value(0))).current;
  useEffect(() => { Animated.stagger(130, [...vs].reverse().map((v) => Animated.spring(v, { toValue: 1, useNativeDriver: true, bounciness: 10 }))).start(); }, []);
  const w = [0.24, 0.4, 0.56, 0.72];
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.26, backgroundColor: light ? '#FBF7F0' : '#F28A3C', alignItems: 'center', justifyContent: 'center', gap: size * 0.07 }}>
      {w.map((f, i) => <Animated.View key={i} style={{ width: size * f, height: size * 0.09, borderRadius: size * 0.05, backgroundColor: light ? '#B4491F' : '#1A1208', transform: [{ scaleX: vs[i] }] }} />)}
    </View>
  );
}
export function Flip({ flipped, front, back, height = 170 }: { flipped: boolean; front: React.ReactNode; back: React.ReactNode; height?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: flipped ? 1 : 0, duration: 380, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }).start(); }, [flipped]);
  const face = { position: 'absolute' as const, top: 0, left: 0, right: 0, bottom: 0, backfaceVisibility: 'hidden' as const };
  return (
    <View style={{ height }}>
      <Animated.View style={[face, { transform: [{ perspective: 900 }, { rotateY: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }]}>{front}</Animated.View>
      <Animated.View style={[face, { transform: [{ perspective: 900 }, { rotateY: v.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] }) }] }]}>{back}</Animated.View>
    </View>
  );
}
