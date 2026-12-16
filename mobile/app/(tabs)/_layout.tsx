import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../src/store';

const icon = (n: keyof typeof Ionicons.glyphMap) => ({ color, size }: { color: string; size: number }) => <Ionicons name={n} color={color} size={size} />;
export default function TabsLayout() {
  const { t } = useApp();
  const o = (title: string, ic: keyof typeof Ionicons.glyphMap, k?: string) => ({ title, tabBarIcon: icon(ic), tabBarActiveTintColor: k ? t.tint[k][1] : t.accent });
  return (
    <Tabs screenOptions={{ headerShown: false, animation: 'shift', tabBarActiveTintColor: t.accent, tabBarInactiveTintColor: t.mute, tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line, height: 62, paddingBottom: 8, paddingTop: 6 } }}>
      <Tabs.Screen name="index" options={o('Home', 'home-outline')} />
      <Tabs.Screen name="chat" options={o('Chat', 'chatbubbles-outline', 'chat')} />
      <Tabs.Screen name="translate" options={o('Translate', 'language-outline', 'tr')} />
      <Tabs.Screen name="dictionary" options={o('Dictionary', 'book-outline', 'dict')} />
      <Tabs.Screen name="learn" options={o('Learn', 'school-outline', 'learn')} />
      {['community', 'settings', 'review', 'audio', 'lesson'].map((n) => <Tabs.Screen key={n} name={n} options={{ href: null }} />)}
    </Tabs>
  );
}
