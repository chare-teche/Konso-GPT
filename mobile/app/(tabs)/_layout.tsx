import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../../src/store';

type N = keyof typeof Ionicons.glyphMap;
const icon = (on: N, off: N) => ({ color, size, focused }: { color: string; size: number; focused: boolean }) => <Ionicons name={focused ? on : off} color={color} size={size} />;
export default function TabsLayout() {
  const { t } = useApp();
  const ins = useSafeAreaInsets();
  const bottom = Math.max(ins.bottom, 8);
  return (
    <Tabs screenOptions={{
      headerShown: false, animation: 'fade', lazy: true, sceneStyle: { backgroundColor: t.bg },
      tabBarActiveTintColor: t.accent, tabBarInactiveTintColor: t.mute,
      tabBarLabelStyle: { fontSize: 10.5, fontWeight: '600' },
      tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line, borderTopWidth: 1, height: 56 + bottom, paddingBottom: bottom, paddingTop: 6 },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home', 'home-outline') }} />
      <Tabs.Screen name="chat" options={{ title: 'Chat', tabBarIcon: icon('chatbubbles', 'chatbubbles-outline') }} />
      <Tabs.Screen name="translate" options={{ title: 'Translate', tabBarIcon: icon('language', 'language-outline') }} />
      <Tabs.Screen name="dictionary" options={{ title: 'Dictionary', tabBarIcon: icon('book', 'book-outline') }} />
      <Tabs.Screen name="learn" options={{ title: 'Learn', tabBarIcon: icon('school', 'school-outline') }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: icon('grid', 'grid-outline') }} />
      {['community', 'settings', 'review', 'audio', 'lesson', 'favorites', 'progress', 'profile', 'about'].map((n) => <Tabs.Screen key={n} name={n} options={{ href: null }} />)}
    </Tabs>
  );
}
