import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, PressableProps, View, ViewStyle, StyleProp, ImageBackground, ImageBackgroundProps, ImageSourcePropType, ImageStyle } from 'react-native';

// Reduced motion: when the Android "remove animations" setting is on, every animation here jumps to its end state.
let REDUCED = false;
AccessibilityInfo.isReduceMotionEnabled().then((v) => { REDUCED = v; }).catch(() => {});
AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => { REDUCED = v; });
type Cfg = { ms?: number; delay?: number; spring?: boolean; native?: boolean; easing?: (x: number) => number };
export function go(v: Animated.Value, to: number, c: Cfg = {}, done?: () => void) {
  if (REDUCED) { v.setValue(to); done?.(); return; }
  const native = c.native !== false;
  (c.spring ? Animated.spring(v, { toValue: to, useNativeDriver: native, bounciness: 8, speed: 14, delay: c.delay })
    : Animated.timing(v, { toValue: to, duration: c.ms ?? 400, delay: c.delay, easing: c.easing ?? Easing.out(Easing.cubic), useNativeDriver: native })).start(done ? () => done() : undefined);
}
export function FadeIn({ children, delay = 0, y = 14, style }: { children: React.ReactNode; delay?: number; y?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { go(v, 1, { ms: 420, delay }); }, []);
  return <Animated.View style={[{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) }] }, style]}>{children}</Animated.View>;
}
export function PopIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { go(v, 1, { spring: true, delay }); }, []);
  return <Animated.View style={{ opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] }}>{children}</Animated.View>;
}
export function Press({ children, style, outer, ...rest }: Omit<PressableProps, 'style' | 'children'> & { children: React.ReactNode; style?: StyleProp<ViewStyle>; outer?: StyleProp<ViewStyle> }) {
  const s = useRef(new Animated.Value(1)).current;
  return (
    <Pressable {...rest} onPressIn={() => go(s, 0.96, { spring: true })} onPressOut={() => go(s, 1, { spring: true })} style={outer}>
      <Animated.View style={[{ transform: [{ scale: s }] }, style]}>{children}</Animated.View>
    </Pressable>
  );
}
export function Pulse({ children, active }: { children: React.ReactNode; active: boolean }) {
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!active || REDUCED) { v.setValue(1); return; }
    const l = Animated.loop(Animated.sequence([Animated.timing(v, { toValue: 1.15, duration: 600, useNativeDriver: true }), Animated.timing(v, { toValue: 1, duration: 600, useNativeDriver: true })]));
    l.start(); return () => l.stop();
  }, [active]);
  return <Animated.View style={{ transform: [{ scale: v }] }}>{children}</Animated.View>;
}
export function useShake() {
  const v = useRef(new Animated.Value(0)).current;
  const run = () => { if (REDUCED) return; Animated.sequence([-10, 10, -8, 8, 0].map((x) => Animated.timing(v, { toValue: x, duration: 60, useNativeDriver: true }))).start(); };
  return { style: { transform: [{ translateX: v }] }, run };
}
export function usePop() {
  const v = useRef(new Animated.Value(1)).current;
  const run = () => { if (REDUCED) return; Animated.sequence([Animated.timing(v, { toValue: 1.12, duration: 120, useNativeDriver: true }), Animated.spring(v, { toValue: 1, useNativeDriver: true })]).start(); };
  return { style: { transform: [{ scale: v }] }, run };
}
export function Dots({ color }: { color: string }) {
  const vs = useRef([0, 1, 2].map(() => new Animated.Value(0.3))).current;
  useEffect(() => {
    if (REDUCED) { vs.forEach((v) => v.setValue(0.8)); return; }
    const ls = vs.map((v, i) => Animated.loop(Animated.sequence([Animated.delay(i * 150), Animated.timing(v, { toValue: 1, duration: 350, useNativeDriver: true }), Animated.timing(v, { toValue: 0.3, duration: 350, useNativeDriver: true })])));
    ls.forEach((l) => l.start()); return () => ls.forEach((l) => l.stop());
  }, []);
  return <View style={{ flexDirection: 'row', gap: 6, padding: 6 }} accessibilityLabel="Thinking">{vs.map((v, i) => <Animated.View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color, opacity: v }} />)}</View>;
}
export function Skeleton({ width = '100%', height = 14, color }: { width?: number | string; height?: number; color: string }) {
  const v = useRef(new Animated.Value(0.35)).current;
  useEffect(() => {
    if (REDUCED) { v.setValue(0.5); return; }
    const l = Animated.loop(Animated.sequence([Animated.timing(v, { toValue: 0.8, duration: 700, useNativeDriver: true }), Animated.timing(v, { toValue: 0.35, duration: 700, useNativeDriver: true })]));
    l.start(); return () => l.stop();
  }, []);
  return <Animated.View style={{ width: width as never, height, borderRadius: 7, backgroundColor: color, opacity: v }} />;
}
export function Bar({ value, color, track }: { value: number; color: string; track: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { go(v, Math.max(0, Math.min(1, value)), { ms: 500, native: false }); }, [value]);
  return <View style={{ height: 8, borderRadius: 4, backgroundColor: track, overflow: 'hidden' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}><Animated.View style={{ height: 8, backgroundColor: color, width: v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} /></View>;
}
export function Logo({ size = 56 }: { size?: number; light?: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0.25)).current;
  useEffect(() => {
    go(v, 1, { spring: true });
    if (REDUCED) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 0.85, duration: 1500, useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0.25, duration: 1500, useNativeDriver: true }),
    ]));
    loop.start(); return () => loop.stop();
  }, []);
  return (
    <View style={{ width: size * 1.12, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', width: size * 0.88, height: size * 0.88, borderRadius: size, backgroundColor: '#167BFF', opacity: glow, transform: [{ scale: 1.08 }] }} />
      <Animated.Image accessibilityLabel="Konso-GPT logo" resizeMode="contain" source={require('../assets/brand/logo.png')} style={{ width: size * 1.02, height: size, opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }} />
    </View>
  );
}
const AnimatedImageBackground = Animated.createAnimatedComponent(ImageBackground);
export function SlowImageBackground(props: ImageBackgroundProps) {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (REDUCED) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(scale, { toValue: 1.045, duration: 7000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 7000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start(); return () => loop.stop();
  }, []);
  return <AnimatedImageBackground {...props} style={[props.style, { transform: [{ scale }] }]} />;
}
export function SlowImage({ source, style, resizeMode = 'cover', accessibilityLabel }: { source: ImageSourcePropType; style?: StyleProp<ImageStyle>; resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center'; accessibilityLabel?: string }) {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (REDUCED) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(scale, { toValue: 1.04, duration: 6500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 6500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start(); return () => loop.stop();
  }, []);
  return <Animated.Image accessibilityLabel={accessibilityLabel} source={source} resizeMode={resizeMode} style={[style, { transform: [{ scale }] }]} />;
}
export function Flip({ flipped, front, back, height = 170 }: { flipped: boolean; front: React.ReactNode; back: React.ReactNode; height?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { go(v, flipped ? 1 : 0, { ms: 380, easing: Easing.inOut(Easing.cubic) }); }, [flipped]);
  const face = { position: 'absolute' as const, top: 0, left: 0, right: 0, bottom: 0, backfaceVisibility: 'hidden' as const };
  return (
    <View style={{ height }}>
      <Animated.View style={[face, { transform: [{ perspective: 900 }, { rotateY: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }]}>{front}</Animated.View>
      <Animated.View style={[face, { transform: [{ perspective: 900 }, { rotateY: v.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] }) }] }]}>{back}</Animated.View>
    </View>
  );
}
