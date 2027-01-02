import { useEffect, useRef } from 'react';
import { Animated, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useApp } from './store';
import { Press, go, Logo } from './anim';

type N = keyof typeof Ionicons.glyphMap;
// Exactly five permanent tabs. Every other screen belongs to one of them so the right tab stays highlighted.
const MAIN: [string, string, N, N][] = [['index', 'Home', 'home', 'home-outline'], ['dictionary', 'Search', 'search', 'search-outline'], ['chat', 'AI', 'chatbubbles', 'chatbubbles-outline'], ['favorites', 'Library', 'book', 'book-outline'], ['profile', 'Profile', 'person', 'person-outline']];
const OWNER: Record<string, string> = { learn: 'index', lesson: 'index', translate: 'dictionary', more: 'profile', culture: 'profile', voice: 'profile', notifications: 'profile', progress: 'profile', settings: 'profile', about: 'profile', community: 'profile', review: 'profile' };

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const { t } = useApp(); const ins = useSafeAreaInsets(); const { width } = useWindowDimensions();
  const cur = state.routes[state.index]?.name;
  const active = Math.max(0, MAIN.findIndex((m) => m[0] === (OWNER[cur] || cur)));
  const w = width / MAIN.length;
  const x = useRef(new Animated.Value(active * w)).current;
  useEffect(() => { go(x, active * w, { spring: true }); }, [active, w]);
  const open = (name: string) => {
    const route = state.routes.find((r) => r.name === name); if (!route) return;
    const ev = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (!ev.defaultPrevented) navigation.navigate(name as never);
  };
  return (
    <View accessibilityRole="tablist" style={{ backgroundColor: t.card, borderTopWidth: 1, borderTopColor: t.isDark ? 'rgba(246,196,83,0.35)' : t.line, paddingBottom: Math.max(ins.bottom, 8), paddingTop: 6, elevation: 12 }}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', top: -1, left: 0, width: w, alignItems: 'center', transform: [{ translateX: x }] }}>
        <View style={{ width: 30, height: 3, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, backgroundColor: t.gold }} />
      </Animated.View>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 12, left: 0, width: w, alignItems: 'center', transform: [{ translateX: x }] }}>
        <View style={{ width: 54, height: 30, borderRadius: 15, backgroundColor: t.isDark ? 'rgba(246,196,83,0.16)' : t.accentSoft }} />
      </Animated.View>
      <View style={{ flexDirection: 'row' }}>
        {MAIN.map(([name, label, on, off], i) => {
          const sel = i === active;
          return (
            <Press key={name} outer={{ flex: 1 }} onPress={() => open(name)} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: sel }} style={{ alignItems: 'center', gap: 2, paddingTop: 6, minHeight: 56 }}>
              <View style={{ height: 34, minWidth: 34, justifyContent: 'center', alignItems: 'center' }}>{name === 'chat' ? <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: '#0A1930', borderWidth: 1, borderColor: t.gold, alignItems: 'center', justifyContent: 'center', marginTop: -11 }}><Logo size={32} /></View> : <Ionicons name={sel ? on : off} size={23} color={sel ? t.gold : t.mute} />}</View>
              <Text numberOfLines={1} style={{ fontSize: 10.5, fontWeight: sel ? '800' : '600', color: sel ? t.gold : t.mute }}>{label}</Text>
            </Press>
          );
        })}
      </View>
    </View>
  );
}
