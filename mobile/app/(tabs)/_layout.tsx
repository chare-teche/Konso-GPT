import { Tabs } from 'expo-router';
import { useApp } from '../../src/store';
import { TabBar } from '../../src/TabBar';

export default function TabsLayout() {
  const { t } = useApp();
  return (
    <Tabs tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false, animation: 'fade', lazy: true, sceneStyle: { backgroundColor: t.bg } }}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="dictionary" options={{ title: 'Search' }} />
      <Tabs.Screen name="chat" options={{ title: 'AI' }} />
      <Tabs.Screen name="favorites" options={{ title: 'Library' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
      {['learn', 'translate', 'more', 'culture', 'voice', 'notifications', 'progress', 'settings', 'about', 'community', 'review', 'lesson'].map((n) => <Tabs.Screen key={n} name={n} options={{ href: null, title: n }} />)}
    </Tabs>
  );
}
