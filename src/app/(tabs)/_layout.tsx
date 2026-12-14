import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/TabBar';
import { colors } from '@/theme/tokens';

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.ground } }}>
      <Tabs.Screen name="accueil" />
      <Tabs.Screen name="repetitions" />
      <Tabs.Screen name="academy" />
      <Tabs.Screen name="famille" />
      <Tabs.Screen name="chorale" />
    </Tabs>
  );
}
