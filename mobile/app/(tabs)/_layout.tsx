import { Tabs } from 'expo-router';
import { useApp } from '../../src/store';
import { TabBar } from '../../src/TabBar';

export default function TabsLayout() {
  const { t } = useApp();
  return (
    <Tabs tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false, animation: 'fade', lazy: true, sceneStyle: { backgroundColor: t.bg } }}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="learn" options={{ title: 'Learn' }} />
      <Tabs.Screen name="chat" options={{ title: 'Chat' }} />
      <Tabs.Screen name="translate" options={{ title: 'Translate' }} />
      <Tabs.Screen name="more" options={{ title: 'More' }} />
      {['dictionary', 'culture', 'voice', 'notifications', 'favorites', 'progress', 'profile', 'settings', 'about', 'community', 'review', 'lesson'].map((n) => <Tabs.Screen key={n} name={n} options={{ href: null, title: n }} />)}
    </Tabs>
  );
}
