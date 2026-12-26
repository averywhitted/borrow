import { Tabs } from 'expo-router';
import { TabBar } from '../../components/TabBar';
import { useLayout, usePalette } from '../../store/theme';

export default function TabLayout() {
  const { sidebar } = useLayout();
  const { bg } = usePalette();
  return (
    <Tabs tabBar={() => <TabBar />} screenOptions={{ headerShown: false, tabBarPosition: sidebar ? 'left' : 'bottom', sceneStyle: { backgroundColor: bg } }}>
      <Tabs.Screen name="index" options={{ title: 'Browse' }} />
      <Tabs.Screen name="library" options={{ title: 'Library' }} />
      <Tabs.Screen name="messages" options={{ title: 'Messages' }} />
      <Tabs.Screen name="profile" options={{ title: 'You' }} />
    </Tabs>
  );
}
